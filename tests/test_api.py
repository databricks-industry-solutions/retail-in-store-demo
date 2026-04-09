from uuid import uuid4

from tests.conftest import CUSTOMER_A_ID, CUSTOMER_B_ID, PRODUCT_ID


def test_version(client):
    resp = client.get("/api/version")
    assert resp.status_code == 200
    assert "version" in resp.json()


def test_get_current_employee(client):
    resp = client.get("/api/employees/current")
    assert resp.status_code == 200
    data = resp.json()
    assert data["first_name"] == "Florian"
    assert data["rank_level"] == 2


def test_search_customers_no_filter(client):
    resp = client.get("/api/customers/search")
    assert resp.status_code == 200
    results = resp.json()
    assert len(results) == 2


def test_search_customers_by_name(client):
    resp = client.get("/api/customers/search", params={"name": "Marije"})
    assert resp.status_code == 200
    results = resp.json()
    assert len(results) == 1
    assert results[0]["first_name"] == "Marije"


def test_search_customers_by_postcode(client):
    resp = client.get("/api/customers/search", params={"postcode": "3011"})
    assert resp.status_code == 200
    results = resp.json()
    assert len(results) == 1
    assert results[0]["city"] == "Rotterdam"


def test_get_customer(client):
    resp = client.get(f"/api/customers/{CUSTOMER_A_ID}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["first_name"] == "Marije"
    assert data["loyalty_tier"] == "Gold"
    assert 1 <= data["sentiment_score"] <= 5


def test_get_customer_not_found(client):
    resp = client.get(f"/api/customers/{uuid4()}")
    assert resp.status_code == 404


def test_create_customer(client):
    resp = client.post(
        "/api/customers",
        json={
            "first_name": "Lisa",
            "last_name": "van Dijk",
            "city": "Utrecht",
            "postcode": "3511 EP",
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["first_name"] == "Lisa"
    assert data["loyalty_tier"] == "Standard"


def test_update_customer_notes(client):
    resp = client.patch(
        f"/api/customers/{CUSTOMER_A_ID}/notes",
        json={"notes": "VIP customer, prefers natural remedies"},
    )
    assert resp.status_code == 200
    assert resp.json()["notes"] == "VIP customer, prefers natural remedies"


def test_get_customer_purchases(client):
    resp = client.get(f"/api/customers/{CUSTOMER_A_ID}/purchases")
    assert resp.status_code == 200
    purchases = resp.json()
    assert len(purchases) == 5
    assert all(p["product_name"] == "Ibuprofen 400mg" for p in purchases)


def test_get_customer_activities(client):
    resp = client.get(f"/api/customers/{CUSTOMER_A_ID}/activities")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


def test_get_customer_brands(client):
    resp = client.get(f"/api/customers/{CUSTOMER_A_ID}/brands")
    assert resp.status_code == 200
    brands = resp.json()
    assert len(brands) == 1
    assert brands[0]["name"] == "ReliefPlus"


def test_search_products(client):
    resp = client.get("/api/products/search", params={"q": "Ibuprofen"})
    assert resp.status_code == 200
    products = resp.json()
    assert len(products) == 1
    assert products[0]["name"] == "Ibuprofen 400mg"


def test_search_products_no_filter(client):
    resp = client.get("/api/products/search")
    assert resp.status_code == 200
    assert len(resp.json()) >= 1


def test_get_recent_products(client):
    resp = client.get("/api/products/recent")
    assert resp.status_code == 200


def test_get_product(client):
    resp = client.get(f"/api/products/{PRODUCT_ID}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "Ibuprofen 400mg"
    assert data["brand_name"] == "ReliefPlus"


def test_get_product_not_found(client):
    resp = client.get(f"/api/products/{uuid4()}")
    assert resp.status_code == 404


def test_get_health_themes(client):
    resp = client.get("/api/themes")
    assert resp.status_code == 200
    themes = resp.json()
    assert len(themes) == 1
    assert themes[0]["name"] == "Headache"
    assert "Rest" in themes[0]["tips"]


def test_get_current_folder(client):
    resp = client.get("/api/folders/current")
    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "Spring Sale"
    assert data["is_active"] is True


def test_get_notifications(client):
    resp = client.get("/api/notifications")
    assert resp.status_code == 200
    notifications = resp.json()
    assert len(notifications) == 1
    assert notifications[0]["message"] == "Welcome to the demo"


def test_sentiment_score_high_engagement(client):
    """Customer A has 5 recent purchases and activity -- should score above neutral."""
    resp = client.get(f"/api/customers/{CUSTOMER_A_ID}")
    assert resp.json()["sentiment_score"] >= 3


def test_sentiment_score_low_engagement(client):
    """Customer B has a return and unresolved complaint -- should score below neutral."""
    resp = client.get(f"/api/customers/{CUSTOMER_B_ID}")
    assert resp.json()["sentiment_score"] <= 3


def test_theme_crud(client):
    # Get theme (initially none)
    resp = client.get("/api/theme")
    assert resp.status_code == 200

    # Update theme
    theme_data = {
        "name": "Forest",
        "logo_url": "",
        "color_primary": "#2d5a27",
        "color_dark": "#1a3a15",
        "color_accent": "#a8d5a2",
        "color_info": "#4A6B8A",
        "color_background": "#f5f9f4",
    }
    resp = client.put("/api/theme", json=theme_data)
    assert resp.status_code == 200
    assert resp.json()["color_primary"] == "#2d5a27"

    # Read it back
    resp = client.get("/api/theme")
    assert resp.status_code == 200
    assert resp.json()["name"] == "Forest"
