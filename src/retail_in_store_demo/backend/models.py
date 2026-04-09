from datetime import date, datetime, timezone
from decimal import Decimal
from uuid import UUID, uuid4

from pydantic import BaseModel
from sqlalchemy import Column
from sqlalchemy import types as sa_types
from sqlmodel import Field, SQLModel

from .. import __version__


# =============================================================================
# Version Model (existing)
# =============================================================================


class VersionOut(BaseModel):
    version: str

    @classmethod
    def from_metadata(cls):
        return cls(version=__version__)


# =============================================================================
# Core Tables
# =============================================================================


class Employee(SQLModel, table=True):
    __tablename__ = "employees"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    first_name: str
    avatar_url: str | None = None
    rank_level: int = Field(default=1, ge=1, le=5)
    points: int = Field(default=0)
    badges_count: int = Field(default=0)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class EmployeeOut(BaseModel):
    id: UUID
    first_name: str
    avatar_url: str | None
    rank_level: int
    points: int
    badges_count: int

    model_config = {"from_attributes": True}


class Customer(SQLModel, table=True):
    __tablename__ = "customers"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    first_name: str
    last_name: str
    city: str
    postcode: str
    avatar_url: str | None = None
    loyalty_tier: str = Field(default="Standard")
    loyalty_points: int = Field(default=0)
    notes: str | None = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CustomerIn(BaseModel):
    first_name: str
    last_name: str
    city: str
    postcode: str
    avatar_url: str | None = None
    loyalty_tier: str = "Standard"
    loyalty_points: int = 0


class CustomerOut(BaseModel):
    id: UUID
    first_name: str
    last_name: str
    city: str
    postcode: str
    avatar_url: str | None
    loyalty_tier: str
    loyalty_points: int
    phone_number: str | None = None
    notes: str | None
    sentiment_score: int  # Calculated field (1-5)

    model_config = {"from_attributes": True}


class CustomerSearchOut(BaseModel):
    id: UUID
    first_name: str
    last_name: str
    city: str
    postcode: str
    avatar_url: str | None
    loyalty_tier: str
    loyalty_points: int
    phone_number: str | None = None

    model_config = {"from_attributes": True}


class Brand(SQLModel, table=True):
    __tablename__ = "brands"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str
    logo_url: str | None = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class BrandOut(BaseModel):
    id: UUID
    name: str
    logo_url: str | None

    model_config = {"from_attributes": True}


class Product(SQLModel, table=True):
    __tablename__ = "products"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str
    description: str | None = None
    price: Decimal = Field(max_digits=10, decimal_places=2)
    image_url: str | None = None
    category: str
    brand_id: UUID = Field(foreign_key="brands.id")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ProductOut(BaseModel):
    id: UUID
    name: str
    description: str | None
    price: Decimal
    image_url: str | None
    category: str
    brand_name: str | None = None

    model_config = {"from_attributes": True}


# =============================================================================
# Transaction & History Tables
# =============================================================================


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


class PurchaseOut(BaseModel):
    id: UUID
    product_id: UUID
    product_name: str
    product_image_url: str | None
    quantity: int
    price_paid: Decimal
    is_favorite: bool
    purchased_at: datetime
    brand_name: str | None = None

    model_config = {"from_attributes": True}


class Wishlist(SQLModel, table=True):
    __tablename__ = "wishlists"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    customer_id: UUID = Field(foreign_key="customers.id")
    product_id: UUID = Field(foreign_key="products.id")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class WishlistOut(BaseModel):
    id: UUID
    product_id: UUID
    product_name: str
    product_image_url: str | None
    product_price: Decimal
    created_at: datetime
    brand_name: str | None = None

    model_config = {"from_attributes": True}


class CustomerActivity(SQLModel, table=True):
    __tablename__ = "customer_activities"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    customer_id: UUID = Field(foreign_key="customers.id")
    activity_type: str  # visit, email, app_open, purchase, call
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class CustomerActivityOut(BaseModel):
    id: UUID
    activity_type: str
    created_at: datetime

    model_config = {"from_attributes": True}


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


# =============================================================================
# Analytics & Content Tables
# =============================================================================


class HealthTheme(SQLModel, table=True):
    __tablename__ = "health_themes"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str
    icon: str | None = None
    order_priority: int = Field(default=0)
    summary: str = ""
    tips: list[str] = Field(default_factory=list, sa_column=Column(sa_types.JSON))
    when_to_refer: str = ""
    recommended_products: list[str] = Field(
        default_factory=list, sa_column=Column(sa_types.JSON)
    )


class HealthThemeOut(BaseModel):
    id: UUID
    name: str
    icon: str | None
    order_priority: int
    summary: str
    tips: list[str]
    when_to_refer: str
    recommended_products: list[str]

    model_config = {"from_attributes": True}


class AdviceArticle(SQLModel, table=True):
    __tablename__ = "advice_articles"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    theme_id: UUID = Field(foreign_key="health_themes.id")
    title: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class AdviceArticleOut(BaseModel):
    id: UUID
    theme_id: UUID
    title: str
    content: str

    model_config = {"from_attributes": True}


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
    progress_percent: int = Field(default=0, ge=0, le=100)
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class TrainingProgressOut(BaseModel):
    id: UUID
    module_id: UUID
    module_name: str
    module_description: str
    points_reward: int
    progress_percent: int

    model_config = {"from_attributes": True}


class ProductRecommendation(SQLModel, table=True):
    __tablename__ = "product_recommendations"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    customer_id: UUID = Field(foreign_key="customers.id")
    product_id: UUID = Field(foreign_key="products.id")
    reason: str
    priority: int = Field(default=0)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ProductRecommendationOut(BaseModel):
    id: UUID
    product_id: UUID
    product_name: str
    product_image_url: str | None
    product_price: Decimal
    reason: str
    priority: int
    brand_name: str | None = None

    model_config = {"from_attributes": True}


class LoyaltyStat(SQLModel, table=True):
    __tablename__ = "loyalty_stats"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    employee_id: UUID = Field(foreign_key="employees.id")
    date: date
    new_members_count: int = Field(default=0)
    customers_served: int = Field(default=0)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class LoyaltyStatOut(BaseModel):
    date: date
    new_members_count: int
    customers_served: int

    model_config = {"from_attributes": True}


class PromotionalFolder(SQLModel, table=True):
    __tablename__ = "promotional_folders"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    name: str
    image_url: str | None = None
    start_date: date
    end_date: date
    is_active: bool = Field(default=True)


class PromotionalFolderOut(BaseModel):
    id: UUID
    name: str
    image_url: str | None
    start_date: date
    end_date: date
    is_active: bool

    model_config = {"from_attributes": True}


# =============================================================================
# Notifications
# =============================================================================


class Notification(SQLModel, table=True):
    __tablename__ = "notifications"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    icon: str  # "warning" | "info"
    message: str


class NotificationOut(BaseModel):
    id: UUID
    icon: str
    message: str

    model_config = {"from_attributes": True}


# =============================================================================
# Theme Configuration
# =============================================================================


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


class ThemeConfigOut(BaseModel):
    name: str
    logo_url: str
    color_primary: str
    color_dark: str
    color_accent: str
    color_info: str
    color_background: str

    model_config = {"from_attributes": True}


class ThemePresetOut(BaseModel):
    id: str
    name: str
    logo_url: str
    color_primary: str
    color_dark: str
    color_accent: str
    color_info: str
    color_background: str

    model_config = {"from_attributes": True}


class ThemeConfigIn(BaseModel):
    name: str
    logo_url: str
    color_primary: str
    color_dark: str
    color_accent: str
    color_info: str
    color_background: str


# =============================================================================
# Notes Update Model
# =============================================================================


class CustomerNotesUpdate(BaseModel):
    notes: str | None
