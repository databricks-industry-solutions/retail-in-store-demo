from collections.abc import Generator
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import StaticPool
from sqlmodel import Session, SQLModel, create_engine

from retail_in_store_demo.backend.app import app
from retail_in_store_demo.backend.dependencies import get_session
from retail_in_store_demo.backend.models import (
    Brand,
    Complaint,
    Customer,
    CustomerActivity,
    Employee,
    HealthTheme,
    LoyaltyStat,
    Notification,
    Product,
    PromotionalFolder,
    Purchase,
    Return,
    TrainingModule,
    EmployeeTrainingProgress,
)
from retail_in_store_demo.backend.seed_data import EMPLOYEE_FLORIAN_ID

CUSTOMER_A_ID = UUID("00000000-0000-0000-0000-100000000001")
CUSTOMER_B_ID = UUID("00000000-0000-0000-0000-100000000002")
BRAND_ID = UUID("00000000-0000-0000-0000-200000000001")
PRODUCT_ID = UUID("00000000-0000-0000-0000-300000000001")


@pytest.fixture(name="engine")
def engine_fixture():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)
    return engine


@pytest.fixture(name="session")
def session_fixture(engine) -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session


@pytest.fixture(name="seeded_session")
def seeded_session_fixture(session: Session) -> Session:
    """Session pre-loaded with demo data for integration tests."""
    now = datetime.now(timezone.utc)

    employee = Employee(
        id=EMPLOYEE_FLORIAN_ID,
        first_name="Florian",
        rank_level=2,
        points=14125,
        badges_count=23,
    )

    brand = Brand(id=BRAND_ID, name="ReliefPlus")
    product = Product(
        id=PRODUCT_ID,
        name="Ibuprofen 400mg",
        description="Pain relief tablets",
        price=Decimal("8.99"),
        category="Pain Relief",
        brand_id=BRAND_ID,
    )

    customer_a = Customer(
        id=CUSTOMER_A_ID,
        first_name="Marije",
        last_name="Jansen",
        city="Amsterdam",
        postcode="1012 AB",
        loyalty_tier="Gold",
        loyalty_points=1250,
    )
    customer_b = Customer(
        id=CUSTOMER_B_ID,
        first_name="Jan",
        last_name="de Vries",
        city="Rotterdam",
        postcode="3011 AA",
    )

    notification = Notification(icon="info", message="Welcome to the demo")
    theme = HealthTheme(
        name="Headache",
        icon="brain",
        order_priority=1,
        summary="Common headache causes and remedies",
        tips=["Rest", "Hydrate"],
        when_to_refer="Persistent pain for >3 days",
        recommended_products=["Ibuprofen"],
    )
    folder = PromotionalFolder(
        name="Spring Sale",
        start_date=date.today() - timedelta(days=5),
        end_date=date.today() + timedelta(days=25),
        is_active=True,
    )

    # Purchases for customer A (5 recent = high engagement)
    for i in range(5):
        session.add(
            Purchase(
                customer_id=CUSTOMER_A_ID,
                product_id=PRODUCT_ID,
                employee_id=EMPLOYEE_FLORIAN_ID,
                quantity=1,
                price_paid=Decimal("8.99"),
                purchased_at=now - timedelta(days=i * 10),
            )
        )

    # One return and one unresolved complaint for customer B
    purchase_b = Purchase(
        customer_id=CUSTOMER_B_ID,
        product_id=PRODUCT_ID,
        employee_id=EMPLOYEE_FLORIAN_ID,
        quantity=1,
        price_paid=Decimal("8.99"),
        purchased_at=now - timedelta(days=30),
    )
    session.add(purchase_b)
    session.flush()

    session.add(Return(customer_id=CUSTOMER_B_ID, purchase_id=purchase_b.id, reason="Allergic"))
    session.add(Complaint(customer_id=CUSTOMER_B_ID, subject="Bad reaction", description="Rash", resolved=False))
    session.add(CustomerActivity(customer_id=CUSTOMER_A_ID, activity_type="visit"))

    session.add_all([employee, brand, product, customer_a, customer_b, notification, theme, folder])
    session.commit()
    return session


@pytest.fixture(name="client")
def client_fixture(seeded_session: Session):
    """FastAPI TestClient with database session overridden."""

    def get_session_override() -> Generator[Session, None, None]:
        yield seeded_session

    app.dependency_overrides[get_session] = get_session_override
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()
