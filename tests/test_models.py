from datetime import date, datetime, timezone
from decimal import Decimal
from uuid import uuid4

from pydantic import ValidationError
import pytest

from retail_in_store_demo.backend.models import (
    Customer,
    CustomerIn,
    CustomerOut,
    Employee,
    EmployeeOut,
    LoyaltyStat,
    Product,
    ThemeConfig,
    VersionOut,
)


def test_version_out_from_metadata():
    v = VersionOut.from_metadata()
    assert isinstance(v.version, str)
    assert len(v.version) > 0


def test_employee_defaults():
    emp = Employee(first_name="Test")
    assert emp.rank_level == 1
    assert emp.points == 0
    assert emp.badges_count == 0
    assert emp.id is not None


def test_employee_out_from_attributes():
    emp_id = uuid4()
    out = EmployeeOut(
        id=emp_id, first_name="Florian", avatar_url=None, rank_level=3, points=100, badges_count=5
    )
    assert out.first_name == "Florian"
    assert out.rank_level == 3


def test_customer_defaults():
    c = Customer(first_name="Jan", last_name="Smit", city="Utrecht", postcode="3511 AB")
    assert c.loyalty_tier == "Standard"
    assert c.loyalty_points == 0
    assert c.notes is None


def test_customer_in_validation():
    c = CustomerIn(first_name="A", last_name="B", city="C", postcode="1234 AB")
    assert c.loyalty_tier == "Standard"
    assert c.loyalty_points == 0


def test_customer_out_requires_sentiment():
    with pytest.raises(ValidationError):
        CustomerOut(
            id=uuid4(),
            first_name="A",
            last_name="B",
            city="C",
            postcode="1234",
            avatar_url=None,
            loyalty_tier="Standard",
            loyalty_points=0,
            notes=None,
            # missing sentiment_score
        )


def test_product_price_decimal():
    p = Product(
        name="Test",
        price=Decimal("12.50"),
        category="Test",
        brand_id=uuid4(),
    )
    assert p.price == Decimal("12.50")


def test_theme_config_defaults():
    t = ThemeConfig()
    assert t.id == "default"
    assert t.color_primary == "#a36943"
    assert t.color_background == "#FAF7F2"


def test_loyalty_stat_date_field():
    stat = LoyaltyStat(
        employee_id=uuid4(),
        date=date(2026, 1, 15),
        new_members_count=3,
        customers_served=12,
    )
    assert stat.date == date(2026, 1, 15)
