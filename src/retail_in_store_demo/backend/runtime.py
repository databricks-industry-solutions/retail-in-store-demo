import os
from functools import cached_property

from databricks.sdk import WorkspaceClient
from databricks.sdk.errors import NotFound
from sqlalchemy import Engine, create_engine, event
from sqlmodel import SQLModel, Session, text

from .config import AppConfig
from .logger import logger


class Runtime:
    def __init__(self, config: AppConfig) -> None:
        self.config = config

    @cached_property
    def _use_lakebase(self) -> bool:
        """PGAPPNAME in .env signals we should connect to remote Lakebase,
        even when apx dev start provides a local PGlite port."""
        return self.config.db.instance_name is not None

    @cached_property
    def _dev_db_port(self) -> int | None:
        port = os.environ.get("APX_DEV_DB_PORT")
        return int(port) if port else None

    @cached_property
    def ws(self) -> WorkspaceClient:
        return WorkspaceClient()

    @cached_property
    def _endpoint_name(self) -> str:
        if not self.config.db.instance_name:
            raise ValueError(
                "PGAPPNAME environment variable is required in production mode"
            )
        branch = self.config.db.branch_name
        return f"projects/{self.config.db.instance_name}/branches/{branch}/endpoints/primary"

    @cached_property
    def engine_url(self) -> str:
        if self._use_lakebase:
            logger.info(
                f"Using Databricks Lakebase instance: {self.config.db.instance_name} (branch: {self.config.db.branch_name})"
            )
            endpoint = self.ws.postgres.get_endpoint(self._endpoint_name)
            host = endpoint.status.hosts.host
            port = self.config.db.port
            database = self.config.db.database_name
            username = (
                self.ws.config.client_id
                if self.ws.config.client_id
                else self.ws.current_user.me().user_name
            )
            return f"postgresql+psycopg://{username}:@{host}:{port}/{database}"

        if self._dev_db_port:
            logger.info(f"Using local dev database at localhost:{self._dev_db_port}")
            username = "postgres"
            password = os.environ.get("APX_DEV_DB_PWD")
            if password is None:
                raise ValueError(
                    "APX server didn't provide a password, please check the dev server logs"
                )
            return f"postgresql+psycopg://{username}:{password}@localhost:{self._dev_db_port}/postgres?sslmode=disable"

        raise ValueError(
            "No database configured. Set PGAPPNAME for Lakebase or start with apx dev."
        )

    def _before_connect(self, dialect, conn_rec, cargs, cparams):
        cred = self.ws.postgres.generate_database_credential(
            endpoint=self._endpoint_name
        )
        cparams["password"] = cred.token

    @cached_property
    def engine(self) -> Engine:
        if self._use_lakebase:
            engine = create_engine(
                self.engine_url,
                pool_recycle=45 * 60,
                connect_args={"sslmode": "require"},
                pool_size=4,
            )
            event.listens_for(engine, "do_connect")(self._before_connect)
        else:
            engine = create_engine(
                self.engine_url,
                pool_size=1,
                max_overflow=0,
                pool_timeout=30,
                pool_pre_ping=True,
            )
        return engine

    def get_session(self) -> Session:
        return Session(self.engine)

    def validate_db(self) -> None:
        if self._use_lakebase:
            logger.info(
                f"Validating Lakebase endpoint: {self._endpoint_name}"
            )
            try:
                self.ws.postgres.get_endpoint(self._endpoint_name)
            except NotFound:
                raise ValueError(
                    f"Lakebase endpoint {self._endpoint_name} does not exist"
                )
        else:
            logger.info(
                f"Validating local dev database connection at localhost:{self._dev_db_port}"
            )

        try:
            with self.get_session() as session:
                session.connection().execute(text("SELECT 1"))
                session.close()
        except Exception:
            raise ConnectionError("Failed to connect to the database")

        if self._use_lakebase:
            logger.info(
                f"Lakebase connection to {self.config.db.instance_name} validated successfully"
            )
        else:
            logger.info("Local dev database connection validated successfully")

    def initialize_models(self) -> None:
        logger.info("Initializing database models")
        try:
            SQLModel.metadata.create_all(self.engine, checkfirst=True)
        except Exception as e:
            if "already exists" in str(e) or "UniqueViolation" in str(e):
                pass
            elif "permission denied" in str(e):
                logger.warning(
                    "Could not create some tables (permission denied). "
                    "Run the seed-lakebase job to create them."
                )
            else:
                raise
        logger.info("Database models initialized successfully")

        if not self._use_lakebase and self._dev_db_port:
            from .seed_data import seed_all

            logger.info("Seeding demo data (local dev mode)")
            with self.get_session() as session:
                seed_all(session)
            logger.info("Demo data seeded successfully")
        else:
            logger.info("Production mode: data loaded via Lakeflow Job")
