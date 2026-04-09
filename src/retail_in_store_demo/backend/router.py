from datetime import datetime, timedelta
from functools import lru_cache
from typing import Annotated, Literal
from uuid import UUID

from databricks.sdk import WorkspaceClient
from databricks.sdk.service.iam import User as UserOut
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlmodel import func, select, text

from .._metadata import api_prefix
from .config import AppConfig
from .dependencies import ConfigDep, SessionDep, get_obo_ws
from .logger import logger
from .models import (
    AdviceArticle,
    AdviceArticleOut,
    Brand,
    BrandOut,
    Complaint,
    Customer,
    CustomerActivity,
    CustomerActivityOut,
    CustomerIn,
    CustomerNotesUpdate,
    CustomerOut,
    CustomerSearchOut,
    Employee,
    EmployeeOut,
    EmployeeTrainingProgress,
    HealthTheme,
    HealthThemeOut,
    LoyaltyStat,
    LoyaltyStatOut,
    Notification,
    NotificationOut,
    Product,
    ProductOut,
    ProductRecommendation,
    ProductRecommendationOut,
    PromotionalFolder,
    PromotionalFolderOut,
    Purchase,
    PurchaseOut,
    Return,
    ThemeConfig,
    ThemeConfigIn,
    ThemeConfigOut,
    ThemePresetOut,
    TrainingModule,
    TrainingProgressOut,
    VersionOut,
    Wishlist,
    WishlistOut,
)
from .seed_data import EMPLOYEE_FLORIAN_ID

api = APIRouter(prefix=api_prefix)


# =============================================================================
# Helpers
# =============================================================================


def _to_product_out(product: Product, brand: Brand) -> ProductOut:
    """Convert a Product + Brand row pair into a ProductOut."""
    return ProductOut(
        id=product.id,
        name=product.name,
        description=product.description,
        price=product.price,
        image_url=product.image_url,
        category=product.category,
        brand_name=brand.name,
    )


_phone_column_check: bool | None = None


def _has_phone_number_column(session: SessionDep) -> bool:
    """Check if the customers table has a phone_number column (cached after first check)."""
    global _phone_column_check
    if _phone_column_check is None:
        try:
            result = session.exec(
                text(
                    "SELECT column_name FROM information_schema.columns "
                    "WHERE table_name = 'customers' AND column_name = 'phone_number'"
                )
            )
            _phone_column_check = len(result.all()) > 0
        except Exception:
            _phone_column_check = False
    return _phone_column_check


def _get_phone_number(session: SessionDep, customer_id: UUID) -> str | None:
    """Fetch phone_number for a customer if the column exists."""
    if not _has_phone_number_column(session):
        return None
    try:
        row = session.exec(
            text("SELECT phone_number FROM customers WHERE id = :cid"),
            params={"cid": str(customer_id)},
        ).first()
        return row[0] if row else None
    except Exception:
        return None


def _to_customer_out(customer: Customer, session: SessionDep) -> CustomerOut:
    """Convert a Customer row into a CustomerOut with calculated sentiment."""
    return CustomerOut(
        id=customer.id,
        first_name=customer.first_name,
        last_name=customer.last_name,
        city=customer.city,
        postcode=customer.postcode,
        avatar_url=customer.avatar_url,
        loyalty_tier=customer.loyalty_tier,
        loyalty_points=customer.loyalty_points,
        phone_number=_get_phone_number(session, customer.id),
        notes=customer.notes,
        sentiment_score=_calculate_sentiment_score(session, customer.id),
    )


def _calculate_sentiment_score(session: SessionDep, customer_id: UUID) -> int:
    """
    Calculate customer sentiment score (1-5) based on historical data.

    Factors:
    - Purchase frequency (positive)
    - Return rate (negative)
    - Complaint history (negative, especially unresolved)
    - Activity engagement (positive)
    """
    score = 3.0  # Start with neutral

    # Purchase count (last 90 days)
    ninety_days_ago = datetime.now() - timedelta(days=90)
    purchase_count = session.exec(
        select(func.count(Purchase.id))
        .where(Purchase.customer_id == customer_id)
        .where(Purchase.purchased_at >= ninety_days_ago)
    ).one()

    if purchase_count >= 5:
        score += 1.0
    elif purchase_count >= 2:
        score += 0.5

    # Return rate
    total_purchases = session.exec(
        select(func.count(Purchase.id)).where(Purchase.customer_id == customer_id)
    ).one()
    return_count = session.exec(
        select(func.count(Return.id)).where(Return.customer_id == customer_id)
    ).one()

    if total_purchases > 0:
        return_rate = return_count / total_purchases
        if return_rate > 0.3:
            score -= 1.5
        elif return_rate > 0.1:
            score -= 0.5

    # Unresolved complaints
    unresolved_complaints = session.exec(
        select(func.count(Complaint.id))
        .where(Complaint.customer_id == customer_id)
        .where(Complaint.resolved == False)  # noqa: E712
    ).one()

    if unresolved_complaints >= 2:
        score -= 1.5
    elif unresolved_complaints == 1:
        score -= 0.75

    # Activity engagement (visits, app opens, emails)
    activity_count = session.exec(
        select(func.count(CustomerActivity.id))
        .where(CustomerActivity.customer_id == customer_id)
        .where(CustomerActivity.created_at >= ninety_days_ago)
    ).one()

    if activity_count >= 5:
        score += 0.5
    elif activity_count >= 2:
        score += 0.25

    # Clamp to 1-5 range
    return max(1, min(5, round(score)))


# =============================================================================
# System Endpoints
# =============================================================================


@api.get("/version", response_model=VersionOut, operation_id="version")
async def version():
    return VersionOut.from_metadata()


@api.get("/current-user", response_model=UserOut, operation_id="currentUser")
def me(obo_ws: Annotated[WorkspaceClient, Depends(get_obo_ws)]):
    return obo_ws.current_user.me()


# =============================================================================
# Theme Endpoints
# =============================================================================


@api.get("/theme", response_model=ThemeConfigOut | None, operation_id="getTheme")
def get_theme(session: SessionDep):
    """Get the app's stored theme configuration."""
    try:
        theme = session.get(ThemeConfig, "default")
    except Exception:
        return None
    if not theme:
        return None
    return ThemeConfigOut.model_validate(theme)


@api.put("/theme", response_model=ThemeConfigOut, operation_id="updateTheme")
def update_theme(theme_in: ThemeConfigIn, session: SessionDep):
    """Create or update the app's theme configuration."""
    try:
        theme = session.get(ThemeConfig, "default")
    except Exception:
        # Table doesn't exist yet -- try to create it
        session.rollback()
        session.exec(text(
            "CREATE TABLE IF NOT EXISTS theme_config ("
            "id VARCHAR PRIMARY KEY, name VARCHAR NOT NULL, logo_url VARCHAR NOT NULL, "
            "color_primary VARCHAR NOT NULL, color_dark VARCHAR NOT NULL, "
            "color_accent VARCHAR NOT NULL, color_info VARCHAR NOT NULL, "
            "color_background VARCHAR NOT NULL)"
        ))
        session.commit()
        theme = None
    if theme:
        theme.name = theme_in.name
        theme.logo_url = theme_in.logo_url
        theme.color_primary = theme_in.color_primary
        theme.color_dark = theme_in.color_dark
        theme.color_accent = theme_in.color_accent
        theme.color_info = theme_in.color_info
        theme.color_background = theme_in.color_background
    else:
        theme = ThemeConfig(id="default", **theme_in.model_dump())
    session.add(theme)
    session.commit()
    session.refresh(theme)
    return ThemeConfigOut.model_validate(theme)


@api.get(
    "/theme/presets",
    response_model=list[ThemePresetOut],
    operation_id="getThemePresets",
)
def get_theme_presets(session: SessionDep):
    """Get all saved theme presets (excludes the active 'default' theme)."""
    try:
        presets = session.exec(
            select(ThemeConfig).where(ThemeConfig.id != "default")
        ).all()
    except Exception:
        return []
    return [ThemePresetOut.model_validate(p) for p in presets]


@api.post(
    "/theme/presets",
    response_model=ThemePresetOut,
    operation_id="createThemePreset",
)
def create_theme_preset(theme_in: ThemeConfigIn, session: SessionDep):
    """Save the current theme configuration as a named preset."""
    from uuid import uuid4
    preset_id = str(uuid4())[:8]
    preset = ThemeConfig(id=preset_id, **theme_in.model_dump())
    session.add(preset)
    session.commit()
    session.refresh(preset)
    return ThemePresetOut.model_validate(preset)


@api.delete(
    "/theme/presets/{preset_id}",
    status_code=204,
    operation_id="deleteThemePreset",
)
def delete_theme_preset(preset_id: str, session: SessionDep):
    """Delete a saved theme preset."""
    if preset_id == "default":
        raise HTTPException(status_code=400, detail="Cannot delete the active theme")
    preset = session.get(ThemeConfig, preset_id)
    if not preset:
        raise HTTPException(status_code=404, detail="Preset not found")
    session.delete(preset)
    session.commit()


# =============================================================================
# Employee Endpoints
# =============================================================================


@api.get("/employees/current", response_model=EmployeeOut, operation_id="getCurrentEmployee")
def get_current_employee(session: SessionDep):
    """Get the current demo employee."""
    employee = session.exec(
        select(Employee).where(Employee.id == EMPLOYEE_FLORIAN_ID)
    ).first()
    if not employee:
        return EmployeeOut(
            id=EMPLOYEE_FLORIAN_ID,
            first_name="Florian",
            avatar_url=None,
            rank_level=2,
            points=14125,
            badges_count=23,
        )
    return EmployeeOut.model_validate(employee)


@api.get(
    "/employees/{employee_id}/training-progress",
    response_model=list[TrainingProgressOut],
    operation_id="getEmployeeTrainingProgress",
)
def get_employee_training_progress(employee_id: UUID, session: SessionDep):
    """Get training modules and progress for an employee."""
    results = session.exec(
        select(EmployeeTrainingProgress, TrainingModule)
        .join(TrainingModule, EmployeeTrainingProgress.module_id == TrainingModule.id)  # type: ignore[arg-type]
        .where(EmployeeTrainingProgress.employee_id == employee_id)
    ).all()

    return [
        TrainingProgressOut(
            id=progress.id,
            module_id=module.id,
            module_name=module.name,
            module_description=module.description,
            points_reward=module.points_reward,
            progress_percent=progress.progress_percent,
        )
        for progress, module in results
    ]


@api.get(
    "/employees/{employee_id}/loyalty-stats",
    response_model=list[LoyaltyStatOut],
    operation_id="getEmployeeLoyaltyStats",
)
def get_employee_loyalty_stats(
    employee_id: UUID,
    session: SessionDep,
    days: int = Query(default=30, ge=1, le=365),
):
    """Get loyalty member stats for chart."""
    cutoff_date = datetime.now().date() - timedelta(days=days)
    stats = session.exec(
        select(LoyaltyStat)
        .where(LoyaltyStat.employee_id == employee_id)
        .where(LoyaltyStat.date >= cutoff_date)
        .order_by(LoyaltyStat.date)  # type: ignore[arg-type]
    ).all()
    return [LoyaltyStatOut.model_validate(stat) for stat in stats]


# =============================================================================
# Customer Endpoints
# =============================================================================


@api.get(
    "/customers/search",
    response_model=list[CustomerSearchOut],
    operation_id="searchCustomers",
)
def search_customers(
    session: SessionDep,
    name: str | None = Query(default=None),
    postcode: str | None = Query(default=None),
):
    """Search customers by name or postcode."""
    query = select(Customer)

    if name:
        name_filter = f"%{name.lower()}%"
        query = query.where(
            (func.lower(Customer.first_name).like(name_filter))
            | (func.lower(Customer.last_name).like(name_filter))
        )

    if postcode:
        postcode_filter = f"%{postcode}%"
        query = query.where(Customer.postcode.like(postcode_filter))  # type: ignore[union-attr]

    customers = session.exec(query.limit(20)).all()
    return [CustomerSearchOut.model_validate(c) for c in customers]


@api.get("/customers/{customer_id}", response_model=CustomerOut, operation_id="getCustomer")
def get_customer(customer_id: UUID, session: SessionDep):
    """Get customer detail with calculated sentiment score."""
    customer = session.exec(
        select(Customer).where(Customer.id == customer_id)
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    return _to_customer_out(customer, session)


@api.post("/customers", response_model=CustomerSearchOut, operation_id="createCustomer")
def create_customer(customer_in: CustomerIn, session: SessionDep):
    """Create a new customer."""
    customer = Customer(
        first_name=customer_in.first_name,
        last_name=customer_in.last_name,
        city=customer_in.city,
        postcode=customer_in.postcode,
        avatar_url=customer_in.avatar_url,
        loyalty_tier=customer_in.loyalty_tier,
        loyalty_points=customer_in.loyalty_points,
    )
    session.add(customer)
    session.commit()
    session.refresh(customer)
    return CustomerSearchOut.model_validate(customer)


@api.patch(
    "/customers/{customer_id}/notes",
    response_model=CustomerOut,
    operation_id="updateCustomerNotes",
)
def update_customer_notes(
    customer_id: UUID, notes_update: CustomerNotesUpdate, session: SessionDep
):
    """Update customer notes."""
    customer = session.exec(
        select(Customer).where(Customer.id == customer_id)
    ).first()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    customer.notes = notes_update.notes
    session.add(customer)
    session.commit()
    session.refresh(customer)

    return _to_customer_out(customer, session)


@api.get(
    "/customers/{customer_id}/purchases",
    response_model=list[PurchaseOut],
    operation_id="getCustomerPurchases",
)
def get_customer_purchases(customer_id: UUID, session: SessionDep):
    """Get purchase history for a customer."""
    results = session.exec(
        select(Purchase, Product, Brand)
        .join(Product, Purchase.product_id == Product.id)  # type: ignore[arg-type]
        .join(Brand, Product.brand_id == Brand.id)  # type: ignore[arg-type]
        .where(Purchase.customer_id == customer_id)
        .order_by(Purchase.purchased_at.desc())  # type: ignore[union-attr]
    ).all()

    return [
        PurchaseOut(
            id=purchase.id,
            product_id=product.id,
            product_name=product.name,
            product_image_url=product.image_url,
            quantity=purchase.quantity,
            price_paid=purchase.price_paid,
            is_favorite=purchase.is_favorite,
            purchased_at=purchase.purchased_at,
            brand_name=brand.name,
        )
        for purchase, product, brand in results
    ]


@api.get(
    "/customers/{customer_id}/wishlist",
    response_model=list[WishlistOut],
    operation_id="getCustomerWishlist",
)
def get_customer_wishlist(customer_id: UUID, session: SessionDep):
    """Get wishlist items for a customer."""
    results = session.exec(
        select(Wishlist, Product, Brand)
        .join(Product, Wishlist.product_id == Product.id)  # type: ignore[arg-type]
        .join(Brand, Product.brand_id == Brand.id)  # type: ignore[arg-type]
        .where(Wishlist.customer_id == customer_id)
        .order_by(Wishlist.created_at.desc())  # type: ignore[union-attr]
    ).all()

    return [
        WishlistOut(
            id=wishlist.id,
            product_id=product.id,
            product_name=product.name,
            product_image_url=product.image_url,
            product_price=product.price,
            created_at=wishlist.created_at,
            brand_name=brand.name,
        )
        for wishlist, product, brand in results
    ]


@api.get(
    "/customers/{customer_id}/activities",
    response_model=list[CustomerActivityOut],
    operation_id="getCustomerActivities",
)
def get_customer_activities(customer_id: UUID, session: SessionDep):
    """Get activity timeline for a customer."""
    activities = session.exec(
        select(CustomerActivity)
        .where(CustomerActivity.customer_id == customer_id)
        .order_by(CustomerActivity.created_at.desc())  # type: ignore[union-attr]
        .limit(20)
    ).all()
    return [CustomerActivityOut.model_validate(a) for a in activities]


@api.get(
    "/customers/{customer_id}/recommendations",
    response_model=list[ProductRecommendationOut],
    operation_id="getCustomerRecommendations",
)
def get_customer_recommendations(customer_id: UUID, session: SessionDep):
    """Get product recommendations for a customer."""
    results = session.exec(
        select(ProductRecommendation, Product, Brand)
        .join(Product, ProductRecommendation.product_id == Product.id)  # type: ignore[arg-type]
        .join(Brand, Product.brand_id == Brand.id)  # type: ignore[arg-type]
        .where(ProductRecommendation.customer_id == customer_id)
        .order_by(ProductRecommendation.priority)  # type: ignore[arg-type]
    ).all()

    return [
        ProductRecommendationOut(
            id=rec.id,
            product_id=product.id,
            product_name=product.name,
            product_image_url=product.image_url,
            product_price=product.price,
            reason=rec.reason,
            priority=rec.priority,
            brand_name=brand.name,
        )
        for rec, product, brand in results
    ]


@api.get(
    "/customers/{customer_id}/brands",
    response_model=list[BrandOut],
    operation_id="getCustomerBrands",
)
def get_customer_brands(customer_id: UUID, session: SessionDep):
    """Get brands the customer frequently purchases."""
    results = session.exec(
        select(Brand)
        .join(Product, Brand.id == Product.brand_id)  # type: ignore[arg-type]
        .join(Purchase, Product.id == Purchase.product_id)  # type: ignore[arg-type]
        .where(Purchase.customer_id == customer_id)
        .distinct()
        .limit(10)
    ).all()

    return [BrandOut.model_validate(brand) for brand in results]


# =============================================================================
# Product Endpoints
# =============================================================================


@api.get("/products/search", response_model=list[ProductOut], operation_id="searchProducts")
def search_products(
    session: SessionDep,
    q: str | None = Query(default=None),
):
    """Search products by name."""
    query = select(Product, Brand).join(Brand, Product.brand_id == Brand.id)  # type: ignore[arg-type]

    if q:
        search_filter = f"%{q.lower()}%"
        query = query.where(func.lower(Product.name).like(search_filter))

    results = session.exec(query.limit(20)).all()
    return [_to_product_out(product, brand) for product, brand in results]


@api.get("/products/recent", response_model=list[ProductOut], operation_id="getRecentProducts")
def get_recent_products(session: SessionDep):
    """Get recently viewed/purchased products (mock: returns some products)."""
    results = session.exec(
        select(Product, Brand)
        .join(Brand, Product.brand_id == Brand.id)  # type: ignore[arg-type]
        .limit(5)
    ).all()
    return [_to_product_out(product, brand) for product, brand in results]


@api.get("/products/{product_id}", response_model=ProductOut, operation_id="getProduct")
def get_product(product_id: UUID, session: SessionDep):
    """Get product detail."""
    result = session.exec(
        select(Product, Brand)
        .join(Brand, Product.brand_id == Brand.id)  # type: ignore[arg-type]
        .where(Product.id == product_id)
    ).first()

    if not result:
        raise HTTPException(status_code=404, detail="Product not found")

    product, brand = result
    return _to_product_out(product, brand)


# =============================================================================
# Reference Data Endpoints
# =============================================================================


@api.get("/themes", response_model=list[HealthThemeOut], operation_id="getHealthThemes")
def get_health_themes(session: SessionDep):
    """Get all health themes with advice content."""
    themes = session.exec(
        select(HealthTheme).order_by(HealthTheme.order_priority)  # type: ignore[arg-type]
    ).all()
    return [HealthThemeOut.model_validate(t) for t in themes]


@api.get(
    "/themes/{theme_id}/articles",
    response_model=list[AdviceArticleOut],
    operation_id="getThemeArticles",
)
def get_theme_articles(theme_id: UUID, session: SessionDep):
    """Get advice articles for a theme."""
    articles = session.exec(
        select(AdviceArticle).where(AdviceArticle.theme_id == theme_id)
    ).all()
    return [AdviceArticleOut.model_validate(a) for a in articles]


@api.get(
    "/folders/current",
    response_model=PromotionalFolderOut | None,
    operation_id="getCurrentFolder",
)
def get_current_folder(session: SessionDep):
    """Get current promotional folder."""
    folder = session.exec(
        select(PromotionalFolder)
        .where(PromotionalFolder.is_active == True)  # noqa: E712
        .order_by(PromotionalFolder.start_date.desc())  # type: ignore[union-attr]
    ).first()

    if not folder:
        return None

    return PromotionalFolderOut.model_validate(folder)


@api.get(
    "/notifications",
    response_model=list[NotificationOut],
    operation_id="getNotifications",
)
def get_notifications(session: SessionDep):
    """Get all demo notifications."""
    notifications = session.exec(select(Notification)).all()
    return [NotificationOut.model_validate(n) for n in notifications]


# =============================================================================
# Genie Endpoints
# =============================================================================


class GenieQueryIn(BaseModel):
    query: str
    conversation_id: str | None = None


class GenieQueryOut(BaseModel):
    text_response: str | None = None
    sql_query: str | None = None
    sql_description: str | None = None
    columns: list[str] | None = None
    rows: list[list[str | None]] | None = None
    follow_up_question: str | None = None
    conversation_id: str | None = None
    message_id: str | None = None
    status: str = "OK"
    error: str | None = None


class GenieFeedbackIn(BaseModel):
    conversation_id: str
    message_id: str
    rating: Literal["POSITIVE", "NEGATIVE", "NONE"]


MAX_RESULT_ROWS = 100


def _parse_genie_response(
    ws: WorkspaceClient,
    space_id: str,
    conversation_id: str | None,
    message_id: str | None,
    result,
) -> GenieQueryOut:
    """Parse a GenieMessage into a structured GenieQueryOut."""
    out = GenieQueryOut(
        conversation_id=conversation_id,
        message_id=message_id,
    )

    attachments = getattr(result, "attachments", None) or []
    for att in attachments:
        att_id = getattr(att, "id", None) or getattr(att, "attachment_id", None)

        if hasattr(att, "text") and att.text and hasattr(att.text, "content"):
            purpose = getattr(att.text, "purpose", None)
            if purpose and str(purpose) == "FOLLOW_UP_QUESTION":
                out.follow_up_question = att.text.content
            else:
                out.text_response = att.text.content

        if hasattr(att, "query") and att.query:
            query_info = att.query
            out.sql_query = getattr(query_info, "query", None)
            out.sql_description = getattr(query_info, "description", None)

            if att_id and out.sql_query and conversation_id and message_id:
                try:
                    qr = ws.genie.get_message_attachment_query_result(
                        space_id=space_id,
                        conversation_id=conversation_id,
                        message_id=message_id,
                        attachment_id=att_id,
                    )
                    sr = getattr(qr, "statement_response", None)
                    if sr:
                        manifest = getattr(sr, "manifest", None)
                        if manifest and getattr(manifest, "schema", None):
                            cols = getattr(manifest.schema, "columns", None) or []
                            out.columns = [
                                getattr(c, "name", f"col_{i}")
                                for i, c in enumerate(cols)
                            ]
                        result_data = getattr(sr, "result", None)
                        if result_data:
                            data_array = getattr(result_data, "data_array", None) or []
                            out.rows = [list(row) for row in data_array[:MAX_RESULT_ROWS]]
                except Exception as e:
                    logger.warning(f"Could not fetch query result: {e}")

    if not out.text_response and not out.sql_query and not out.follow_up_question:
        out.text_response = "No response available."

    return out


@api.post(
    "/genie/query",
    response_model=GenieQueryOut,
    operation_id="queryGenie",
)
def query_genie(
    query_in: GenieQueryIn,
    config: ConfigDep,
):
    """Query Databricks Genie with a natural language question."""
    if not config.genie.space_id:
        raise HTTPException(
            status_code=424,
            detail="Add a Genie space as an App Resource with key 'genie-space' in the Databricks App settings.",
        )

    try:
        ws = WorkspaceClient()
        space_id = config.genie.space_id
        logger.info(f"Querying Genie space {space_id}: {query_in.query[:100]}")

        if query_in.conversation_id:
            result = ws.genie.create_message_and_wait(
                space_id=space_id,
                conversation_id=query_in.conversation_id,
                content=query_in.query,
            )
            conversation_id = query_in.conversation_id
        else:
            result = ws.genie.start_conversation_and_wait(
                space_id=space_id,
                content=query_in.query,
            )
            conversation_id = str(result.conversation_id) if hasattr(result, "conversation_id") else None

        message_id = str(result.id) if hasattr(result, "id") else None

        return _parse_genie_response(ws, space_id, conversation_id, message_id, result)

    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Error querying Genie: {e}")
        error_text = str(e)

        if "MessageStatus.FAILED" in error_text or "failed to reach COMPLETED" in error_text:
            raise HTTPException(
                status_code=422,
                detail=(
                    "Genie could not answer this query. "
                    "Try rephrasing with concrete business terms. "
                    f"Details: {error_text}"
                ),
            )

        raise HTTPException(
            status_code=500,
            detail=f"Error querying Genie: {error_text}",
        )


_FEEDBACK_RATING_MAP = {
    "POSITIVE": "POSITIVE",
    "NEGATIVE": "NEGATIVE",
    "NONE": "NONE",
}


@api.post(
    "/genie/feedback",
    status_code=204,
    operation_id="sendGenieFeedback",
)
def send_genie_feedback(
    feedback: GenieFeedbackIn,
    config: ConfigDep,
):
    """Send thumbs-up / thumbs-down feedback for a Genie message."""
    if not config.genie.space_id:
        raise HTTPException(status_code=424, detail="Genie space not configured.")

    try:
        from databricks.sdk.service.dashboards import GenieFeedbackRating

        ws = WorkspaceClient()
        rating = GenieFeedbackRating(_FEEDBACK_RATING_MAP[feedback.rating])
        ws.genie.send_message_feedback(
            space_id=config.genie.space_id,
            conversation_id=feedback.conversation_id,
            message_id=feedback.message_id,
            rating=rating,
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.exception(f"Error sending Genie feedback: {e}")
        raise HTTPException(status_code=500, detail=str(e))
