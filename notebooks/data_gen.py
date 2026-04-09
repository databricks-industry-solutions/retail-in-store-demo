"""
Retail In-Store Demo — Lakebase data generator.

Self-contained script that runs on a Databricks cluster via a Lakeflow Job.
Connects to a Lakebase (Databricks Database) instance, creates tables, and
inserts realistic Dutch pharmacy demo data.

Usage (from DAB job):
    spark_python_task:
        python_file: ./data_gen.py
        parameters: ["--instance-name", "retail-in-store-demo"]
"""

import argparse
import random
import sys
import time
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from typing import Optional
from uuid import UUID, uuid4

from faker import Faker
from sqlalchemy import Column, create_engine, event, text
from sqlalchemy import types as sa_types
from sqlmodel import Field, Session, SQLModel, select, func

from databricks.sdk import WorkspaceClient

# ============================================================
# Configuration
# ============================================================

SEED = 42
random.seed(SEED)

fake = Faker("nl_NL")
Faker.seed(SEED)

# Story window
RANGE_START = datetime(2025, 11, 15, tzinfo=timezone.utc)
RANGE_END = datetime(2026, 2, 5, tzinfo=timezone.utc)

DUTCH_CITIES = [
	"Amsterdam", "Rotterdam", "Utrecht", "Den Haag", "Eindhoven",
	"Groningen", "Maastricht", "Nijmegen", "Haarlem", "Amersfoort",
	"Leiden", "Tilburg", "Breda", "Arnhem", "Almere",
]

DUTCH_POSTCODES = [
	"1012 AB", "1017 HN", "1071 BG", "1081 HV", "1091 GD",
	"3011 AA", "3013 BK", "3021 HC", "3511 EP", "3521 AZ",
	"2511 BT", "2514 JC", "5611 AZ", "5616 HG", "6211 AC",
	"6511 DK", "9711 JB", "9712 NK", "2011 HR", "3811 EG",
]

ACTIVITY_TYPES = ["visit", "email", "app_open", "purchase", "call"]

LOYALTY_TIERS = ["Standard", "Premium"]

RETURN_REASONS = [
	"Product did not meet expectations",
	"Wrong product purchased",
	"Allergic reaction",
	"Changed mind",
	"Found cheaper alternative",
	"Product expired soon after purchase",
]

COMPLAINT_SUBJECTS = [
	"Long wait time",
	"Product out of stock",
	"Incorrect price at register",
	"Rude staff member",
	"Dirty store",
	"Wrong advice given",
	"Online order issue",
	"Loyalty points not credited",
]

RECOMMENDATION_REASONS = [
	"Based on purchase history",
	"Seasonal recommendation",
	"Complements your recent purchase",
	"Newsletter Opt-in for 10% off",
	"New product in your preferred category",
	"Refill reminder",
	"Trending in your area",
	"Staff pick of the week",
]

# ============================================================
# Fixed UUIDs — must match seed_data.py exactly
# ============================================================

EMPLOYEE_FLORIAN_ID = UUID("00000000-0000-0000-0000-000000000001")

CUSTOMER_MARIJE_ID = UUID("00000000-0000-0000-0000-000000000101")
CUSTOMER_JAN_ID = UUID("00000000-0000-0000-0000-000000000102")
CUSTOMER_LISA_ID = UUID("00000000-0000-0000-0000-000000000103")
CUSTOMER_BRAM_ID = UUID("00000000-0000-0000-0000-000000000104")
CUSTOMER_ANNA_ID = UUID("00000000-0000-0000-0000-000000000105")

BRAND_RELIEFPLUS_ID = UUID("00000000-0000-0000-0000-000000000201")
BRAND_GINGERROOT_ID = UUID("00000000-0000-0000-0000-000000000202")
BRAND_NUTRIBALANCE_ID = UUID("00000000-0000-0000-0000-000000000203")
BRAND_VITAWELL_ID = UUID("00000000-0000-0000-0000-000000000204")
BRAND_PHARMACARE_ID = UUID("00000000-0000-0000-0000-000000000205")
BRAND_THROATEASE_ID = UUID("00000000-0000-0000-0000-000000000206")
BRAND_HERBAVITA_ID = UUID("00000000-0000-0000-0000-000000000207")

PRODUCT_IBUPROFEN_ID = UUID("00000000-0000-0000-0000-000000000301")
PRODUCT_PARACETAMOL_ID = UUID("00000000-0000-0000-0000-000000000302")
PRODUCT_VITAMIN_D_ID = UUID("00000000-0000-0000-0000-000000000303")
PRODUCT_THROAT_LOZENGE_ID = UUID("00000000-0000-0000-0000-000000000304")
PRODUCT_MAGNESIUM_ID = UUID("00000000-0000-0000-0000-000000000305")
PRODUCT_ATROSAN_ID = UUID("00000000-0000-0000-0000-000000000306")
PRODUCT_MENSTRUAL_RELIEF_ID = UUID("00000000-0000-0000-0000-000000000307")
PRODUCT_MULTIVITAMIN_ID = UUID("00000000-0000-0000-0000-000000000308")
PRODUCT_VITAMIN_C_ID = UUID("00000000-0000-0000-0000-000000000309")
PRODUCT_OMEGA3_ID = UUID("00000000-0000-0000-0000-000000000310")
PRODUCT_ZINC_ID = UUID("00000000-0000-0000-0000-000000000311")
PRODUCT_MELATONIN_ID = UUID("00000000-0000-0000-0000-000000000312")
PRODUCT_PROBIOTICS_ID = UUID("00000000-0000-0000-0000-000000000313")
PRODUCT_IRON_ID = UUID("00000000-0000-0000-0000-000000000314")
PRODUCT_CALCIUM_ID = UUID("00000000-0000-0000-0000-000000000315")
PRODUCT_ELDERBERRY_ID = UUID("00000000-0000-0000-0000-000000000316")
PRODUCT_GINGER_ID = UUID("00000000-0000-0000-0000-000000000317")
PRODUCT_ECHINACEA_ID = UUID("00000000-0000-0000-0000-000000000318")
PRODUCT_VALERIAN_ID = UUID("00000000-0000-0000-0000-000000000319")
PRODUCT_KINDER_PARACETAMOL_ID = UUID("00000000-0000-0000-0000-000000000320")

THEME_HEADACHE_ID = UUID("00000000-0000-0000-0000-000000000401")
THEME_FATIGUE_ID = UUID("00000000-0000-0000-0000-000000000402")
THEME_MUSCLE_ID = UUID("00000000-0000-0000-0000-000000000403")
THEME_SKIN_ID = UUID("00000000-0000-0000-0000-000000000404")
THEME_SLEEP_ID = UUID("00000000-0000-0000-0000-000000000405")
THEME_CRAMP_ID = UUID("00000000-0000-0000-0000-000000000406")

MODULE_CONNECTED_STORES_ID = UUID("00000000-0000-0000-0000-000000000501")
MODULE_OMNI_CHANNEL_ID = UUID("00000000-0000-0000-0000-000000000502")
MODULE_MOBILE_POS_ID = UUID("00000000-0000-0000-0000-000000000503")

FOLDER_CURRENT_ID = UUID("00000000-0000-0000-0000-000000000601")


# ============================================================
# SQLModel table definitions (mirrors models.py)
# ============================================================

class Employee(SQLModel, table=True):
	__tablename__ = "employees"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	first_name: str
	avatar_url: Optional[str] = None
	rank_level: int = Field(default=1)
	points: int = Field(default=0)
	badges_count: int = Field(default=0)
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Customer(SQLModel, table=True):
	__tablename__ = "customers"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	first_name: str
	last_name: str
	city: str
	postcode: str
	avatar_url: Optional[str] = None
	loyalty_tier: str = Field(default="Standard")
	loyalty_points: int = Field(default=0)
	notes: Optional[str] = None
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Brand(SQLModel, table=True):
	__tablename__ = "brands"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	name: str
	logo_url: Optional[str] = None
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Product(SQLModel, table=True):
	__tablename__ = "products"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	name: str
	description: Optional[str] = None
	price: Decimal = Field(max_digits=10, decimal_places=2)
	image_url: Optional[str] = None
	category: str
	brand_id: UUID = Field(foreign_key="brands.id")
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Purchase(SQLModel, table=True):
	__tablename__ = "purchases"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	customer_id: UUID = Field(foreign_key="customers.id")
	product_id: UUID = Field(foreign_key="products.id")
	employee_id: UUID = Field(foreign_key="employees.id")
	quantity: int = Field(default=1)
	price_paid: Decimal = Field(max_digits=10, decimal_places=2)
	is_favorite: bool = Field(default=False)
	purchased_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Wishlist(SQLModel, table=True):
	__tablename__ = "wishlists"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	customer_id: UUID = Field(foreign_key="customers.id")
	product_id: UUID = Field(foreign_key="products.id")
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CustomerActivity(SQLModel, table=True):
	__tablename__ = "customer_activities"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	customer_id: UUID = Field(foreign_key="customers.id")
	activity_type: str
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Return(SQLModel, table=True):
	__tablename__ = "returns"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	customer_id: UUID = Field(foreign_key="customers.id")
	purchase_id: UUID = Field(foreign_key="purchases.id")
	reason: str
	returned_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class Complaint(SQLModel, table=True):
	__tablename__ = "complaints"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	customer_id: UUID = Field(foreign_key="customers.id")
	subject: str
	description: str
	resolved: bool = Field(default=False)
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class HealthTheme(SQLModel, table=True):
	__tablename__ = "health_themes"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	name: str
	icon: Optional[str] = None
	order_priority: int = Field(default=0)
	summary: str = ""
	tips: list[str] = Field(default_factory=list, sa_column=Column(sa_types.JSON))
	when_to_refer: str = ""
	recommended_products: list[str] = Field(
		default_factory=list, sa_column=Column(sa_types.JSON)
	)


class AdviceArticle(SQLModel, table=True):
	__tablename__ = "advice_articles"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	theme_id: UUID = Field(foreign_key="health_themes.id")
	title: str
	content: str
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class TrainingModule(SQLModel, table=True):
	__tablename__ = "training_modules"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	name: str
	description: str
	points_reward: int = Field(default=0)
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class EmployeeTrainingProgress(SQLModel, table=True):
	__tablename__ = "employee_training_progress"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	employee_id: UUID = Field(foreign_key="employees.id")
	module_id: UUID = Field(foreign_key="training_modules.id")
	progress_percent: int = Field(default=0)
	updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ProductRecommendation(SQLModel, table=True):
	__tablename__ = "product_recommendations"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	customer_id: UUID = Field(foreign_key="customers.id")
	product_id: UUID = Field(foreign_key="products.id")
	reason: str
	priority: int = Field(default=0)
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class LoyaltyStat(SQLModel, table=True):
	__tablename__ = "loyalty_stats"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	employee_id: UUID = Field(foreign_key="employees.id")
	date: date
	new_members_count: int = Field(default=0)
	customers_served: int = Field(default=0)
	created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class PromotionalFolder(SQLModel, table=True):
	__tablename__ = "promotional_folders"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	name: str
	image_url: Optional[str] = None
	start_date: date
	end_date: date
	is_active: bool = Field(default=True)


class Notification(SQLModel, table=True):
	__tablename__ = "notifications"
	id: UUID = Field(default_factory=uuid4, primary_key=True)
	icon: str
	message: str


class ThemeConfig(SQLModel, table=True):
	__tablename__ = "theme_config"
	id: str = Field(default="default", primary_key=True)
	name: str = Field(default="Store")
	logo_url: str = Field(default="")
	color_primary: str = Field(default="#a36943")
	color_dark: str = Field(default="#4A3728")
	color_accent: str = Field(default="#e5bea5")
	color_info: str = Field(default="#4A6B8A")
	color_background: str = Field(default="#FAF7F2")


# ============================================================
# Lakebase connection
# ============================================================


def register_lakebase_catalog(instance_name: str, catalog_name: str | None = None, database_name: str = "databricks_postgres", branch: str = "production"):
	"""Register the Lakebase database as a read-only Unity Catalog catalog."""
	if catalog_name is None:
		catalog_name = instance_name.replace("-", "_")

	ws = WorkspaceClient()
	db_resource = f"projects/{instance_name}/branches/{branch}/databases/{database_name}"
	try:
		ws.api_client.do(
			"POST",
			"/api/2.0/postgres/catalogs",
			body={"name": catalog_name, "database": db_resource},
		)
		print(f"  Registered Lakebase catalog: {catalog_name}")
	except Exception as e:
		if "already exists" in str(e).lower():
			print(f"  Lakebase catalog '{catalog_name}' already exists — dropping and re-registering...")
			try:
				ws.catalogs.delete(catalog_name, force=True)
				ws.api_client.do(
					"POST",
					"/api/2.0/postgres/catalogs",
					body={"name": catalog_name, "database": db_resource},
				)
				print(f"  Re-registered Lakebase catalog: {catalog_name}")
			except Exception as re_err:
				print(f"  Warning: Could not re-register catalog: {re_err}")
		else:
			print(f"  Warning: Could not register Lakebase catalog: {e}")
			print("  You can register manually via Catalog Explorer > Create Catalog > Lakebase Postgres")


def wait_for_catalog_tables(
	catalog_name: str,
	schema_name: str = "public",
	timeout_seconds: int = 300,
	poll_interval: int = 15,
):
	"""Block until the Lakebase-backed catalog tables are resolvable in Unity Catalog."""
	ws = WorkspaceClient()
	expected = set(SQLModel.metadata.tables.keys()) - {"theme_config"}
	deadline = time.time() + timeout_seconds

	print(f"  Waiting for {len(expected)} tables to appear in {catalog_name}.{schema_name} ...")

	while time.time() < deadline:
		try:
			found = {t.name for t in ws.tables.list(catalog_name, schema_name) if t.name in expected}
		except Exception:
			found = set()

		if found >= expected:
			print(f"  All {len(expected)} tables visible in Unity Catalog")
			return

		remaining = round(deadline - time.time())
		print(f"  {len(found)}/{len(expected)} tables visible — retrying in {poll_interval}s ({remaining}s left)")
		time.sleep(poll_interval)

	missing = expected - found
	raise TimeoutError(
		f"Timed out after {timeout_seconds}s waiting for tables in {catalog_name}.{schema_name}. "
		f"Missing: {', '.join(sorted(missing))}. "
		f"The catalog may need more time to propagate — try running setup-genie-space again in a few minutes."
	)


def grant_app_db_access(engine, app_name: str):
	"""Create a Postgres role for the app's service principal so it can authenticate via OAuth."""
	ws = WorkspaceClient()
	try:
		app = ws.apps.get(app_name)
		sp_client_id = app.service_principal_client_id
		if not sp_client_id:
			print(f"  Warning: App '{app_name}' has no service principal, skipping DB role creation")
			return
		print(f"  App '{app_name}' service principal: {sp_client_id}")
	except Exception as e:
		print(f"  Warning: Could not look up app '{app_name}': {e}")
		print("  The app's service principal needs a Postgres role manually. See docs:")
		print("  https://docs.databricks.com/aws/en/oltp/projects/tutorial-databricks-apps-autoscaling")
		return

	with engine.connect() as conn:
		conn.execute(text("CREATE EXTENSION IF NOT EXISTS databricks_auth"))
		conn.commit()

		try:
			conn.execute(text(f"SELECT databricks_create_role('{sp_client_id}', 'service_principal')"))
			conn.commit()
			print(f"  Created Postgres role for SP {sp_client_id}")
		except Exception as e:
			conn.rollback()
			if "already exists" in str(e).lower():
				print(f"  Postgres role for SP {sp_client_id} already exists")
			else:
				print(f"  Warning: Could not create Postgres role: {e}")
				return

		quoted_id = f'"{sp_client_id}"'
		conn.execute(text(f"GRANT CONNECT ON DATABASE databricks_postgres TO {quoted_id}"))
		conn.execute(text(f"GRANT USAGE ON SCHEMA public TO {quoted_id}"))
		conn.execute(text(f"GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO {quoted_id}"))
		conn.execute(text(f"ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO {quoted_id}"))
		conn.commit()
		print(f"  Granted database permissions to SP {sp_client_id}")


def connect_to_lakebase(instance_name: str, branch: str = "production"):
	"""Connect to a Databricks Lakebase (autoscaling) instance and return an engine."""
	ws = WorkspaceClient()
	endpoint_name = f"projects/{instance_name}/branches/{branch}/endpoints/primary"
	endpoint = ws.postgres.get_endpoint(endpoint_name)

	host = endpoint.status.hosts.host
	port = 5432
	database = "databricks_postgres"
	username = (
		ws.config.client_id
		if ws.config.client_id
		else ws.current_user.me().user_name
	)

	url = f"postgresql+psycopg://{username}:@{host}:{port}/{database}"

	engine = create_engine(
		url,
		pool_recycle=45 * 60,
		connect_args={"sslmode": "require"},
		pool_size=4,
	)

	def _before_connect(dialect, conn_rec, cargs, cparams):
		cred = ws.postgres.generate_database_credential(endpoint=endpoint_name)
		cparams["password"] = cred.token

	event.listens_for(engine, "do_connect")(_before_connect)
	return engine


# ============================================================
# Helper functions
# ============================================================

def _random_datetime(start: datetime, end: datetime) -> datetime:
	"""Generate a random datetime between start and end."""
	delta = end - start
	random_seconds = random.randint(0, int(delta.total_seconds()))
	return start + timedelta(seconds=random_seconds)


def _random_date(start: date, end: date) -> date:
	"""Generate a random date between start and end."""
	delta = end - start
	random_days = random.randint(0, delta.days)
	return start + timedelta(days=random_days)


def _batch_insert(session: Session, objects: list, table_name: str, batch_size: int = 500):
	"""Insert objects in batches, skipping duplicates by primary key."""
	total = len(objects)
	inserted = 0
	for i in range(0, total, batch_size):
		batch = objects[i:i + batch_size]
		for obj in batch:
			session.add(obj)
		try:
			session.commit()
			inserted += len(batch)
		except Exception:
			session.rollback()
			# Fall back to one-by-one insert for this batch
			for obj in batch:
				try:
					session.add(obj)
					session.commit()
					inserted += 1
				except Exception:
					session.rollback()
	print(f"  {table_name}: {inserted}/{total} rows inserted")
	return inserted


# ============================================================
# Data generators
# ============================================================

def _unsplash(photo_id: str, w: int = 200, h: int = 200) -> str:
	"""Generate an Unsplash direct image URL."""
	return f"https://images.unsplash.com/{photo_id}?w={w}&h={h}&fit=crop&auto=format"


def _brand_logo_svg(name: str) -> str:
	"""Generate an inline SVG data URL with the brand name as a text wordmark."""
	from urllib.parse import quote
	svg = (
		f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {len(name) * 11 + 10} 30">'
		f'<text x="5" y="22" font-family="system-ui,sans-serif" font-size="18" font-weight="600" fill="#333">{name}</text>'
		f'</svg>'
	)
	return f"data:image/svg+xml,{quote(svg)}"


def generate_employees() -> list[Employee]:
	"""Generate employees including the fixed Florian entity."""
	employees = [
		Employee(
			id=EMPLOYEE_FLORIAN_ID,
			first_name="Florian",
			avatar_url="https://randomuser.me/api/portraits/men/32.jpg",
			rank_level=2,
			points=14125,
			badges_count=23,
		),
	]
	first_names = [
		"Emma", "Daan", "Sophie", "Liam", "Julia", "Noah", "Mila", "Sem",
		"Tess", "Lucas", "Eva", "Finn", "Sara", "Luuk", "Anna", "Jesse",
		"Lotte", "Milan", "Isa", "Bram",
	]
	avatar_base = "https://randomuser.me/api/portraits"
	for i, name in enumerate(first_names):
		gender = "women" if i % 2 == 0 else "men"
		employees.append(Employee(
			first_name=name,
			avatar_url=f"{avatar_base}/{gender}/{40 + i}.jpg",
			rank_level=random.randint(1, 5),
			points=random.randint(500, 20000),
			badges_count=random.randint(0, 40),
		))
	return employees


def generate_customers() -> list[Customer]:
	"""Generate customers including the 5 fixed entities."""
	customers = [
		Customer(
			id=CUSTOMER_MARIJE_ID,
			first_name="Marije", last_name="De Bruin",
			city="Amsterdam", postcode="1012 AB",
			avatar_url="https://randomuser.me/api/portraits/women/44.jpg",
			loyalty_tier="Premium", loyalty_points=500,
			notes="Prefers natural products. Has vitamin D deficiency.",
		),
		Customer(
			id=CUSTOMER_JAN_ID,
			first_name="Jan", last_name="Jansen",
			city="Rotterdam", postcode="3011 AA",
			avatar_url="https://randomuser.me/api/portraits/men/46.jpg",
			loyalty_tier="Premium", loyalty_points=1250,
		),
		Customer(
			id=CUSTOMER_LISA_ID,
			first_name="Lisa", last_name="van Dijk",
			city="Utrecht", postcode="3511 EP",
			avatar_url="https://randomuser.me/api/portraits/women/65.jpg",
			loyalty_tier="Standard", loyalty_points=150,
		),
		Customer(
			id=CUSTOMER_BRAM_ID,
			first_name="Bram", last_name="de Groot",
			city="Den Haag", postcode="2511 BT",
			avatar_url="https://randomuser.me/api/portraits/men/67.jpg",
			loyalty_tier="Premium", loyalty_points=875,
		),
		Customer(
			id=CUSTOMER_ANNA_ID,
			first_name="Anna", last_name="Bakker",
			city="Eindhoven", postcode="5611 AZ",
			avatar_url="https://randomuser.me/api/portraits/women/33.jpg",
			loyalty_tier="Standard", loyalty_points=50,
		),
	]

	avatar_base = "https://randomuser.me/api/portraits"
	for i in range(80):
		first = fake.first_name()
		last = fake.last_name()
		gender = "women" if i % 2 == 0 else "men"
		customers.append(Customer(
			first_name=first,
			last_name=last,
			city=random.choice(DUTCH_CITIES),
			postcode=random.choice(DUTCH_POSTCODES),
			avatar_url=f"{avatar_base}/{gender}/{(i + 70) % 100}.jpg",
			loyalty_tier=random.choice(LOYALTY_TIERS),
			loyalty_points=random.randint(0, 2000),
			notes=random.choice([None, None, None, "Frequent buyer", "Prefers store brand", "Interested in supplements"]),
			created_at=_random_datetime(RANGE_START, RANGE_END),
		))
	return customers


def generate_brands() -> list[Brand]:
	"""Generate synthetic brands."""
	return [
		Brand(id=BRAND_RELIEFPLUS_ID, name="ReliefPlus", logo_url=_brand_logo_svg("ReliefPlus")),
		Brand(id=BRAND_GINGERROOT_ID, name="GingerRoot Co.", logo_url=_brand_logo_svg("GingerRoot Co.")),
		Brand(id=BRAND_NUTRIBALANCE_ID, name="NutriBalance", logo_url=_brand_logo_svg("NutriBalance")),
		Brand(id=BRAND_VITAWELL_ID, name="VitaWell", logo_url=_brand_logo_svg("VitaWell")),
		Brand(id=BRAND_PHARMACARE_ID, name="PharmaCare", logo_url=_brand_logo_svg("PharmaCare")),
		Brand(id=BRAND_THROATEASE_ID, name="ThroatEase", logo_url=_brand_logo_svg("ThroatEase")),
		Brand(id=BRAND_HERBAVITA_ID, name="HerbaVita", logo_url=_brand_logo_svg("HerbaVita")),
	]


def generate_products() -> list[Product]:
	"""Generate synthetic products with stock photos from Unsplash."""
	return [
		Product(id=PRODUCT_IBUPROFEN_ID, name="Ibuprofen 400mg Liquid Caps", description="Fast-acting pain relief for headaches and muscle pain", price=Decimal("4.19"), image_url=_unsplash("photo-1584308666744-24d5c474f2ae"), category="Pain Relief", brand_id=BRAND_PHARMACARE_ID),
		Product(id=PRODUCT_PARACETAMOL_ID, name="Paracetamol 500mg", description="Gentle pain and fever relief", price=Decimal("2.99"), image_url=_unsplash("photo-1587854692152-cbe660dbde88"), category="Pain Relief", brand_id=BRAND_PHARMACARE_ID),
		Product(id=PRODUCT_KINDER_PARACETAMOL_ID, name="Children's Pain Relief Syrup", description="Gentle pain relief for children", price=Decimal("4.19"), image_url=_unsplash("photo-1643741862113-eb204c80c366"), category="Pain Relief", brand_id=BRAND_PHARMACARE_ID),
		Product(id=PRODUCT_VITAMIN_D_ID, name="Vitamin D3 50+ Formula", description="Essential vitamin D for bone health and immune system", price=Decimal("16.49"), image_url=_unsplash("photo-1687200266725-8c2b257c524f"), category="Vitamins", brand_id=BRAND_VITAWELL_ID),
		Product(id=PRODUCT_THROAT_LOZENGE_ID, name="Soothing Throat Lozenges", description="Sugar-free throat lozenges for irritation relief", price=Decimal("6.99"), image_url=_unsplash("photo-1585406777536-626aee43d377"), category="Throat Care", brand_id=BRAND_THROATEASE_ID),
		Product(id=PRODUCT_MAGNESIUM_ID, name="Magnesium 400mg Tablets", description="High-quality magnesium supplement for muscle function", price=Decimal("13.99"), image_url=_unsplash("photo-1574043948184-144f2ef80fe3"), category="Minerals", brand_id=BRAND_NUTRIBALANCE_ID),
		Product(id=PRODUCT_ATROSAN_ID, name="Joint & Muscle Support", description="Natural joint and muscle support formula", price=Decimal("20.99"), image_url=_unsplash("photo-1532092367580-3bd5bc78dd9d"), category="Joint Care", brand_id=BRAND_HERBAVITA_ID),
		Product(id=PRODUCT_MENSTRUAL_RELIEF_ID, name="Menstrual Pain Relief", description="Targeted relief for menstrual pain", price=Decimal("4.09"), image_url=_unsplash("photo-1609720597021-1498d6216a55"), category="Pain Relief", brand_id=BRAND_RELIEFPLUS_ID),
		Product(id=PRODUCT_MULTIVITAMIN_ID, name="Complete Daily Multivitamin", description="Complete daily multivitamin for overall wellness", price=Decimal("12.99"), image_url=_unsplash("photo-1687200267036-518c7b676e17"), category="Vitamins", brand_id=BRAND_VITAWELL_ID),
		Product(id=PRODUCT_VITAMIN_C_ID, name="Vitamin C 1000mg", description="High-dose vitamin C for immune support", price=Decimal("8.49"), image_url=_unsplash("photo-1649333243484-df91ff7b73ad"), category="Vitamins", brand_id=BRAND_PHARMACARE_ID),
		Product(id=PRODUCT_OMEGA3_ID, name="Omega-3 Fish Oil", description="Premium fish oil for heart and brain health", price=Decimal("15.99"), image_url=_unsplash("photo-1731942717171-c3db2b0af0a8"), category="Supplements", brand_id=BRAND_NUTRIBALANCE_ID),
		Product(id=PRODUCT_ZINC_ID, name="Zinc 25mg Tablets", description="Zinc supplement for immune system and skin health", price=Decimal("6.49"), image_url=_unsplash("photo-1596177583101-26b7dada4f5c"), category="Minerals", brand_id=BRAND_PHARMACARE_ID),
		Product(id=PRODUCT_MELATONIN_ID, name="Melatonin Sleep Support", description="Natural sleep support supplement", price=Decimal("9.99"), image_url=_unsplash("photo-1631312113214-8f2f03a6962f"), category="Sleep", brand_id=BRAND_NUTRIBALANCE_ID),
		Product(id=PRODUCT_PROBIOTICS_ID, name="Probiotic Daily Capsules", description="Probiotic supplement for gut health", price=Decimal("11.49"), image_url=_unsplash("photo-1631824681694-60908ffbbff6"), category="Digestive Health", brand_id=BRAND_PHARMACARE_ID),
		Product(id=PRODUCT_IRON_ID, name="Iron Plus Vitamins", description="Iron supplement for energy and vitality", price=Decimal("7.99"), image_url=_unsplash("photo-1555633514-abcee6ab92e1"), category="Minerals", brand_id=BRAND_VITAWELL_ID),
		Product(id=PRODUCT_CALCIUM_ID, name="Calcium + Vitamin D3", description="Calcium with vitamin D for strong bones", price=Decimal("10.99"), image_url=_unsplash("photo-1544829885-9a58b457fd5a"), category="Minerals", brand_id=BRAND_NUTRIBALANCE_ID),
		Product(id=PRODUCT_ELDERBERRY_ID, name="Echinacea Immune Drops", description="Natural immune support with echinacea extract", price=Decimal("14.99"), image_url=_unsplash("photo-1594676436855-b65940b2d824"), category="Immune Support", brand_id=BRAND_HERBAVITA_ID),
		Product(id=PRODUCT_GINGER_ID, name="Ginger Extract Capsules", description="Ginger supplement for digestion and nausea", price=Decimal("8.99"), image_url=_unsplash("photo-1549477752-31cd7327aed0"), category="Digestive Health", brand_id=BRAND_GINGERROOT_ID),
		Product(id=PRODUCT_ECHINACEA_ID, name="Herbal Immune Support", description="Herbal blend for immune system support", price=Decimal("7.49"), image_url=_unsplash("photo-1612120899319-dd0e3edfcf32"), category="Immune Support", brand_id=BRAND_PHARMACARE_ID),
		Product(id=PRODUCT_VALERIAN_ID, name="Valerian Sleep Aid", description="Natural sleep aid with valerian root", price=Decimal("12.99"), image_url=_unsplash("photo-1579911098863-2324d6914c01"), category="Sleep", brand_id=BRAND_HERBAVITA_ID),
	]


def generate_purchases(
	customer_ids: list[UUID],
	product_map: dict[UUID, Product],
	employee_ids: list[UUID],
	n: int = 800,
) -> list[Purchase]:
	"""Generate purchase history."""
	product_ids = list(product_map.keys())
	purchases = []
	for _ in range(n):
		prod_id = random.choice(product_ids)
		prod = product_map[prod_id]
		qty = random.choices([1, 2, 3], weights=[0.75, 0.20, 0.05])[0]
		base_price = float(prod.price)
		# slight variance
		paid = round(base_price * qty * random.uniform(0.90, 1.0), 2)
		purchases.append(Purchase(
			customer_id=random.choice(customer_ids),
			product_id=prod_id,
			employee_id=random.choice(employee_ids),
			quantity=qty,
			price_paid=Decimal(str(paid)),
			is_favorite=random.random() < 0.15,
			purchased_at=_random_datetime(RANGE_START, RANGE_END),
		))
	return purchases


def generate_wishlists(
	customer_ids: list[UUID],
	product_ids: list[UUID],
	n: int = 120,
) -> list[Wishlist]:
	"""Generate wishlists."""
	wishlists = []
	seen = set()
	for _ in range(n):
		cid = random.choice(customer_ids)
		pid = random.choice(product_ids)
		key = (cid, pid)
		if key in seen:
			continue
		seen.add(key)
		wishlists.append(Wishlist(
			customer_id=cid,
			product_id=pid,
			created_at=_random_datetime(RANGE_START, RANGE_END),
		))
	return wishlists


def generate_customer_activities(
	customer_ids: list[UUID],
	n: int = 2000,
) -> list[CustomerActivity]:
	"""Generate customer activity timeline."""
	activities = []
	type_weights = [0.30, 0.15, 0.20, 0.25, 0.10]  # visit, email, app_open, purchase, call
	for _ in range(n):
		activities.append(CustomerActivity(
			customer_id=random.choice(customer_ids),
			activity_type=random.choices(ACTIVITY_TYPES, weights=type_weights)[0],
			created_at=_random_datetime(RANGE_START, RANGE_END),
		))
	return activities


def generate_returns(
	purchase_ids: list[tuple[UUID, UUID]],
	n: int = 40,
) -> list[Return]:
	"""Generate returns. purchase_ids is list of (purchase_id, customer_id)."""
	if not purchase_ids:
		return []
	n = min(n, len(purchase_ids))
	selected = random.sample(purchase_ids, n)
	returns = []
	for pur_id, cust_id in selected:
		returns.append(Return(
			customer_id=cust_id,
			purchase_id=pur_id,
			reason=random.choice(RETURN_REASONS),
			returned_at=_random_datetime(RANGE_START, RANGE_END),
		))
	return returns


def generate_complaints(
	customer_ids: list[UUID],
	n: int = 25,
) -> list[Complaint]:
	"""Generate customer complaints."""
	complaints = []
	for _ in range(n):
		subject = random.choice(COMPLAINT_SUBJECTS)
		complaints.append(Complaint(
			customer_id=random.choice(customer_ids),
			subject=subject,
			description=f"{subject} — customer reported issue during store visit.",
			resolved=random.random() < 0.60,
			created_at=_random_datetime(RANGE_START, RANGE_END),
		))
	return complaints


def generate_health_themes() -> list[HealthTheme]:
	"""Generate health themes matching seed_data exactly."""
	return [
		HealthTheme(
			id=THEME_HEADACHE_ID, name="Headache", icon="\U0001f915", order_priority=1,
			summary="Headache is one of the most common complaints among customers. Tension headaches and migraines are the most frequently reported types.",
			tips=["Recommend paracetamol (500 mg) as first-choice pain relief", "Suggest adequate hydration", "Advise rest in a quiet, dimly lit environment for migraine sufferers", "For recurring headaches, recommend keeping a headache diary"],
			when_to_refer="Refer to a GP if headaches are sudden and severe, occur daily for more than two weeks, or are accompanied by fever, confusion, or vision changes.",
			recommended_products=["Menstrual Pain Relief", "Paracetamol 500mg"],
		),
		HealthTheme(
			id=THEME_FATIGUE_ID, name="Fatigue", icon="\U0001f634", order_priority=2,
			summary="Many customers report persistent tiredness, especially during winter months. Fatigue can have dietary, lifestyle, or medical causes.",
			tips=["Ask about sleep habits", "Recommend vitamin D and iron supplements", "Suggest regular light exercise", "Advise limiting caffeine after 14:00"],
			when_to_refer="Refer to a GP if fatigue persists for more than 4 weeks without clear cause.",
			recommended_products=["Vitamin D3 50+ Formula", "Iron Plus Vitamins"],
		),
		HealthTheme(
			id=THEME_MUSCLE_ID, name="Muscle strain", icon="\U0001f4aa", order_priority=3,
			summary="Muscle strains frequently arise from sports, heavy lifting, or prolonged sedentary work.",
			tips=["Advise the RICE method", "Recommend ibuprofen gel", "Suggest gentle stretching", "Recommend magnesium supplements"],
			when_to_refer="Refer to a GP if the pain is severe or worsening after 3 days.",
			recommended_products=["Ibuprofen 400mg Liquid Caps", "Magnesium 400mg Tablets"],
		),
		HealthTheme(
			id=THEME_SKIN_ID, name="Skin rash", icon="\U0001fa79", order_priority=4,
			summary="Skin rashes are a common reason for seeking in-store advice.",
			tips=["Ask about recent changes in soap or skincare", "Recommend fragrance-free moisturiser", "Suggest hydrocortisone cream (1%)", "Advise against scratching"],
			when_to_refer="Refer to a GP if the rash spreads rapidly or is accompanied by fever.",
			recommended_products=["Hydrocortisone Cream 1%", "Moisturising Cream"],
		),
		HealthTheme(
			id=THEME_SLEEP_ID, name="Poor sleep", icon="\U0001f62a", order_priority=5,
			summary="Sleep difficulties are increasingly reported. Common causes include stress, screen use before bed, and irregular schedules.",
			tips=["Suggest a consistent bedtime routine", "Recommend melatonin for short-term use", "Advise avoiding screens before bed", "Suggest calming herbal teas"],
			when_to_refer="Refer to a GP if insomnia persists for more than 3 weeks.",
			recommended_products=["Melatonin Sleep Support", "Valerian Sleep Aid"],
		),
		HealthTheme(
			id=THEME_CRAMP_ID, name="Cramp", icon="\u26a1", order_priority=6,
			summary="Muscle cramps \u2014 especially calf cramps at night \u2014 are a frequent complaint among older customers and pregnant women.",
			tips=["Recommend magnesium supplements", "Advise stretching the calves before bed", "Suggest adequate hydration", "For acute cramps, stretch and massage the muscle"],
			when_to_refer="Refer to a GP if cramps are very frequent or accompanied by muscle weakness.",
			recommended_products=["Magnesium 400mg Tablets", "Ginger Extract Capsules"],
		),
	]


def generate_advice_articles(theme_ids: list[UUID]) -> list[AdviceArticle]:
	"""Generate advice articles for each theme."""
	articles_data = {
		THEME_HEADACHE_ID: [
			("Headache with kids", "Managing headaches when caring for children can be challenging. Paracetamol (500 mg) is the first-choice pain reliever and is safe for most adults."),
			("Medicine dependant headache", "Overuse of pain medication (more than 2\u20133 days per week) can paradoxically cause 'rebound' headaches."),
			("Headache behind the ear", "Headaches behind the ear are often caused by tension in the neck and shoulder muscles."),
		],
		THEME_FATIGUE_ID: [
			("Fighting fatigue naturally", "Persistent tiredness often has multiple contributing factors. Start by checking sleep quality."),
			("Caffeine and energy: finding the balance", "While caffeine provides a temporary energy boost, excessive consumption can disrupt sleep quality."),
			("When tiredness is more than just tiredness", "If a customer reports fatigue lasting more than 4 weeks, it may be worth suggesting a GP visit."),
		],
		THEME_MUSCLE_ID: [
			("Recovery from muscle strain", "For acute muscle strains, the RICE method is the gold standard for the first 48 hours."),
			("Preventing sports injuries", "Many muscle strains can be prevented with a proper warm-up and cool-down stretches."),
			("Desk work and muscle tension", "Prolonged sitting causes tension in the neck, shoulders, and lower back."),
		],
		THEME_SKIN_ID: [
			("Common causes of skin irritation", "Contact dermatitis is one of the most frequent causes of skin rashes."),
			("Managing mild eczema at home", "Mild eczema can often be managed with consistent moisturising and avoiding triggers."),
			("Seasonal skin problems", "In winter, cold air and central heating lead to dry, itchy skin."),
		],
		THEME_SLEEP_ID: [
			("Tips for better sleep", "Good sleep starts with a consistent routine. Go to bed and wake up at the same time every day."),
			("Melatonin: when and how to use it", "Melatonin supplements can help reset the sleep-wake cycle, especially for jet lag or shift workers."),
			("Natural sleep aids from the store", "Valerian root and passionflower are traditional herbal remedies that may promote relaxation."),
		],
		THEME_CRAMP_ID: [
			("Night-time leg cramps: causes and relief", "Night-time calf cramps are especially common in older adults and during pregnancy."),
			("Hydration and cramps", "Dehydration and electrolyte imbalance are leading causes of muscle cramps."),
			("Cramps during pregnancy", "Leg cramps are very common during the second and third trimester."),
		],
	}
	articles = []
	for theme_id in theme_ids:
		for title, content in articles_data.get(theme_id, []):
			articles.append(AdviceArticle(
				theme_id=theme_id,
				title=title,
				content=content,
				created_at=_random_datetime(RANGE_START, RANGE_END),
			))
	return articles


def generate_training_modules() -> list[TrainingModule]:
	"""Generate training modules matching seed_data."""
	return [
		TrainingModule(id=MODULE_CONNECTED_STORES_ID, name="Connected Stores Module", description="Learn about connecting with other stores for inventory and customer sharing.", points_reward=800),
		TrainingModule(id=MODULE_OMNI_CHANNEL_ID, name="Omni Channel Personalisation", description="Discover how to provide unique customer experiences across all channels.", points_reward=600),
		TrainingModule(id=MODULE_MOBILE_POS_ID, name="Mobile Point of Sale", description="Discover how to do mobile transactions for faster customer service.", points_reward=600),
	]


def generate_employee_training_progress(
	employee_ids: list[UUID],
	module_ids: list[UUID],
) -> list[EmployeeTrainingProgress]:
	"""Generate training progress for employees."""
	# Florian's progress must match seed_data.py exactly for the UI
	florian_progress = {
		MODULE_CONNECTED_STORES_ID: 50,
		MODULE_OMNI_CHANNEL_ID: 0,
		MODULE_MOBILE_POS_ID: 0,
	}

	progress = []
	for emp_id in employee_ids:
		for mod_id in module_ids:
			if emp_id == EMPLOYEE_FLORIAN_ID:
				pct = florian_progress.get(mod_id, 0)
			elif random.random() < 0.6:  # 60% chance other employees have progress
				pct = random.choice([0, 0, 25, 50, 75, 100, 100])
			else:
				continue
			progress.append(EmployeeTrainingProgress(
				employee_id=emp_id,
				module_id=mod_id,
				progress_percent=pct,
				updated_at=_random_datetime(RANGE_START, RANGE_END),
			))
	return progress


def generate_product_recommendations(
	customer_ids: list[UUID],
	product_ids: list[UUID],
	n: int = 200,
) -> list[ProductRecommendation]:
	"""Generate product recommendations."""
	recommendations = []
	for _ in range(n):
		recommendations.append(ProductRecommendation(
			customer_id=random.choice(customer_ids),
			product_id=random.choice(product_ids),
			reason=random.choice(RECOMMENDATION_REASONS),
			priority=random.randint(1, 5),
			created_at=_random_datetime(RANGE_START, RANGE_END),
		))
	return recommendations


def generate_loyalty_stats(
	employee_ids: list[UUID],
	days: int = 30,
) -> list[LoyaltyStat]:
	"""Generate loyalty stats (employee-centric)."""
	today = date.today()
	stats = []
	for emp_id in employee_ids:
		for d in range(days):
			stat_date = today - timedelta(days=d)
			stats.append(LoyaltyStat(
				employee_id=emp_id,
				date=stat_date,
				new_members_count=random.randint(0, 8),
				customers_served=random.randint(20, 55),
				created_at=datetime.combine(stat_date, datetime.min.time(), tzinfo=timezone.utc),
			))
	return stats


def generate_promotional_folders() -> list[PromotionalFolder]:
	"""Generate promotional folders."""
	today = date.today()
	return [
		PromotionalFolder(
			id=FOLDER_CURRENT_ID,
			name="Current Folder",
			image_url=_unsplash("photo-1576602976047-174e57a47881", 400, 200),
			start_date=today - timedelta(days=7),
			end_date=today + timedelta(days=7),
			is_active=True,
		),
		PromotionalFolder(
			name="Winter Vitamins Week",
			image_url=_unsplash("photo-1585435557343-3b092031a831", 400, 200),
			start_date=today - timedelta(days=21),
			end_date=today - timedelta(days=14),
			is_active=False,
		),
		PromotionalFolder(
			name="New Year Health Boost",
			image_url=_unsplash("photo-1603706580932-6befcf7d8521", 400, 200),
			start_date=today + timedelta(days=7),
			end_date=today + timedelta(days=14),
			is_active=False,
		),
	]


def generate_notifications() -> list[Notification]:
	"""Generate notifications matching seed_data."""
	return [
		Notification(icon="warning", message="ThroatEase Lozenges stock running low in Aisle 2 \u2014 reorder recommended before end of day"),
		Notification(icon="info", message="New VitaWell Multivitamin promotion starts tomorrow \u2014 update shelf labels"),
		Notification(icon="warning", message="Paracetamol sales limit reminder: max 2 packs per customer (company policy)"),
		Notification(icon="info", message="Flu season peak: Echinacea and vitamin C products are trending 45% higher this week"),
		Notification(icon="info", message="Staff training \"Advising on supplements\" due by Friday \u2014 1 module remaining"),
		Notification(icon="info", message="Cold storage unit 3 temperature alert cleared \u2014 products safe, no action needed"),
		Notification(icon="info", message="Your customer satisfaction score this week: 4.8/5 \u2014 keep it up!"),
		Notification(icon="warning", message="NutriBalance Magnesium shelf tag shows old price \u2014 update to \u20ac9.49"),
		Notification(icon="info", message="New delivery expected at 14:00 \u2014 2 pallets of winter care products"),
		Notification(icon="info", message="Loyalty program: 12 new sign-ups today, target is 15 \u2014 almost there!"),
		Notification(icon="warning", message="ReliefPlus Pain Relief display near register is running empty \u2014 please restock"),
		Notification(icon="info", message="HerbaVita Joint Support added to the \"Joint Health\" advisor theme \u2014 check updated advice cards"),
	]


# ============================================================
# Main
# ============================================================

def main():
	parser = argparse.ArgumentParser(description="Generate demo data for Lakebase")
	parser.add_argument(
		"--instance-name",
		default="retail-in-store-demo",
		help="Lakebase instance name",
	)
	parser.add_argument(
		"--catalog",
		default=None,
		help="Unity Catalog name for Lakebase registration (defaults to instance name with underscores)",
	)
	parser.add_argument(
		"--branch",
		default="production",
		help="Lakebase branch to connect to (default: production)",
	)
	parser.add_argument(
		"--app-name",
		default=None,
		help="Databricks App name — creates a Postgres role for the app's service principal",
	)
	args = parser.parse_args()

	print(f"Connecting to Lakebase instance: {args.instance_name} (branch: {args.branch})")
	engine = connect_to_lakebase(args.instance_name, branch=args.branch)

	print("Creating tables...")
	SQLModel.metadata.create_all(engine)

	print("Granting table permissions...")
	with engine.connect() as conn:
		conn.execute(text("GRANT ALL ON ALL TABLES IN SCHEMA public TO PUBLIC"))
		conn.execute(text("ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO PUBLIC"))
		conn.commit()

	catalog_name = args.catalog or args.instance_name.replace("-", "_")

	print("Registering Lakebase database in Unity Catalog...")
	register_lakebase_catalog(args.instance_name, catalog_name=catalog_name, branch=args.branch)

	if args.app_name:
		print(f"Granting database access to app '{args.app_name}'...")
		grant_app_db_access(engine, args.app_name)

	print("Generating data...")

	# --- Core entities ---
	employees = generate_employees()
	customers = generate_customers()
	brands = generate_brands()
	products = generate_products()

	employee_ids = [e.id for e in employees]
	customer_ids = [c.id for c in customers]
	product_ids = [p.id for p in products]
	product_map = {p.id: p for p in products}

	# --- Reference data ---
	themes = generate_health_themes()
	theme_ids = [t.id for t in themes]
	articles = generate_advice_articles(theme_ids)
	modules = generate_training_modules()
	module_ids = [m.id for m in modules]
	notifications = generate_notifications()

	# --- Transaction data ---
	purchases = generate_purchases(customer_ids, product_map, employee_ids, n=800)
	wishlists = generate_wishlists(customer_ids, product_ids, n=120)
	activities = generate_customer_activities(customer_ids, n=2000)
	purchase_id_pairs = [(p.id, p.customer_id) for p in purchases]
	returns = generate_returns(purchase_id_pairs, n=40)
	complaints = generate_complaints(customer_ids, n=25)
	training_progress = generate_employee_training_progress(employee_ids, module_ids)
	recommendations = generate_product_recommendations(customer_ids, product_ids, n=200)
	loyalty_stats = generate_loyalty_stats(employee_ids, days=30)
	folders = generate_promotional_folders()

	# --- Insert in FK-safe order ---
	print("Inserting data into Lakebase...")
	with Session(engine) as session:
		# Check if data already exists
		existing_count = session.exec(select(func.count(Employee.id))).one()
		if existing_count > 0:
			print(f"  Database already has {existing_count} employees. Skipping insert to avoid duplicates.")
			print("  To re-seed, truncate all tables first.")
			return

		_batch_insert(session, employees, "employees")
		_batch_insert(session, brands, "brands")
		_batch_insert(session, products, "products")
		_batch_insert(session, customers, "customers")

		_batch_insert(session, themes, "health_themes")
		_batch_insert(session, articles, "advice_articles")
		_batch_insert(session, modules, "training_modules")
		_batch_insert(session, notifications, "notifications")

		_batch_insert(session, purchases, "purchases")
		_batch_insert(session, wishlists, "wishlists")
		_batch_insert(session, activities, "customer_activities")
		_batch_insert(session, returns, "returns")
		_batch_insert(session, complaints, "complaints")
		_batch_insert(session, training_progress, "employee_training_progress")
		_batch_insert(session, recommendations, "product_recommendations")
		_batch_insert(session, loyalty_stats, "loyalty_stats")
		_batch_insert(session, folders, "promotional_folders")

	print("\nVerifying catalog visibility in Unity Catalog...")
	wait_for_catalog_tables(catalog_name)

	print("\nData generation complete!")
	print(f"  Employees:         {len(employees)}")
	print(f"  Customers:         {len(customers)}")
	print(f"  Brands:            {len(brands)}")
	print(f"  Products:          {len(products)}")
	print(f"  Purchases:         {len(purchases)}")
	print(f"  Wishlists:         {len(wishlists)}")
	print(f"  Activities:        {len(activities)}")
	print(f"  Returns:           {len(returns)}")
	print(f"  Complaints:        {len(complaints)}")
	print(f"  Health Themes:     {len(themes)}")
	print(f"  Advice Articles:   {len(articles)}")
	print(f"  Training Modules:  {len(modules)}")
	print(f"  Training Progress: {len(training_progress)}")
	print(f"  Recommendations:   {len(recommendations)}")
	print(f"  Loyalty Stats:     {len(loyalty_stats)}")
	print(f"  Promo Folders:     {len(folders)}")
	print(f"  Notifications:     {len(notifications)}")


if __name__ == "__main__":
	main()
