"""
Setup Genie Space for Retail In-Store Demo.

Creates a Genie space configured to use the Lakebase database tables,
including general instructions, join definitions, SQL expressions,
and curated example queries.

Usage:
    python setup_genie_space.py --instance-name retail-in-store-demo --warehouse-id <warehouse-id>
"""

import argparse
import json
import sys
import textwrap
from uuid import uuid4

from databricks.sdk import WorkspaceClient


TABLE_DESCRIPTIONS = {
    "customers": "Customer information including names, addresses, loyalty tier, and loyalty points",
    "employees": "Store employees with their rank level, points, and badges",
    "products": "Product catalog with names, descriptions, prices, categories, and brand information",
    "brands": "Product brands with logos",
    "purchases": "Customer purchase history with product, quantity, price paid, and purchase date",
    "wishlists": "Customer wishlist items",
    "customer_activities": "Customer activity timeline including visits, emails, app opens, purchases, and calls",
    "returns": "Product returns with reasons",
    "complaints": "Customer complaints with subjects and resolution status",
    "health_themes": "Health and wellness themes with summaries, tips, and when to refer",
    "advice_articles": "Health advice articles linked to themes",
    "training_modules": "Employee training modules",
    "employee_training_progress": "Employee training progress and completion",
    "product_recommendations": "Product recommendations for customers with reasons and priority",
    "loyalty_stats": "Daily loyalty program statistics per employee",
    "promotional_folders": "Current promotional folders and campaigns",
    "notifications": "System notifications",
}


GENERAL_INSTRUCTIONS = textwrap.dedent("""\
    This is a dataset for a pharmacy and drugstore retail chain.
    The store name is configured by the user and is not stored in this dataset. If asked about the store name or brand, explain that you don't have this information — the store administrator sets it separately.
    Customer data is Dutch: cities like Amsterdam, Utrecht, Rotterdam; postcodes follow the Dutch format (e.g. '1012 AB').
    Loyalty tiers are 'Standard' and 'Premium'.
    Activity types in the customer_activities table are: visit, email, app_open, purchase, call.
    When asked about revenue or spend, always calculate as price_paid * quantity from the purchases table.
    Return reasons include: Changed mind, Product did not meet expectations, Allergic reaction, Found cheaper alternative, Wrong product purchased, Product expired soon after purchase.
    Complaint subjects include: Long wait time, Product out of stock, Incorrect price at register, Rude staff member, Dirty store, Wrong advice given, Online order issue, Loyalty points not credited.
    Data ranges from November 2025 to February 2026.
    Product categories include vitamins, pain relief, supplements, herbal remedies, and children's medicine.

    **Join rules — always join on UUID ID columns, never on name strings:**
    - purchases → customers: purchases.customer_id = customers.id
    - purchases → products: purchases.product_id = products.id
    - purchases → employees: purchases.employee_id = employees.id
    - products → brands: products.brand_id = brands.id
    - wishlists → customers: wishlists.customer_id = customers.id
    - wishlists → products: wishlists.product_id = products.id
    - customer_activities → customers: customer_activities.customer_id = customers.id
    - returns → customers: returns.customer_id = customers.id
    - returns → purchases: returns.purchase_id = purchases.id
    - complaints → customers: complaints.customer_id = customers.id
    - advice_articles → health_themes: advice_articles.theme_id = health_themes.id
    - employee_training_progress → employees: employee_training_progress.employee_id = employees.id
    - employee_training_progress → training_modules: employee_training_progress.module_id = training_modules.id
    - product_recommendations → customers: product_recommendations.customer_id = customers.id
    - product_recommendations → products: product_recommendations.product_id = products.id
    - loyalty_stats → employees: loyalty_stats.employee_id = employees.id
""")



SQL_MEASURES = [
    {
        "display_name": "purchases.total_revenue",
        "sql": "SUM(purchases.price_paid * purchases.quantity)",
        "instruction": "Total revenue from purchases, calculated as price_paid times quantity.",
    },
    {
        "display_name": "purchases.avg_order_value",
        "sql": "AVG(purchases.price_paid * purchases.quantity)",
        "instruction": "Average value per purchase line item.",
    },
    {
        "display_name": "purchases.total_quantity_sold",
        "sql": "SUM(purchases.quantity)",
        "instruction": "Total number of product units sold.",
    },
    {
        "display_name": "purchases.unique_customers",
        "sql": "COUNT(DISTINCT purchases.customer_id)",
        "instruction": "Number of distinct customers who made purchases.",
    },
    {
        "display_name": "returns.return_count",
        "sql": "COUNT(DISTINCT returns.id)",
        "instruction": "Total number of product returns.",
    },
    {
        "display_name": "returns.return_rate",
        "sql": "CAST(COUNT(DISTINCT returns.id) AS DOUBLE) / NULLIF(COUNT(DISTINCT purchases.id), 0)",
        "instruction": "Ratio of returns to purchases. Requires joining returns and purchases.",
    },
    {
        "display_name": "complaints.resolution_rate",
        "sql": "CAST(SUM(CASE WHEN complaints.resolved THEN 1 ELSE 0 END) AS DOUBLE) / NULLIF(COUNT(*), 0)",
        "instruction": "Fraction of complaints that have been resolved.",
    },
    {
        "display_name": "loyalty_stats.total_new_members",
        "sql": "SUM(loyalty_stats.new_members_count)",
        "instruction": "Total number of new loyalty program members enrolled.",
    },
    {
        "display_name": "loyalty_stats.total_customers_served",
        "sql": "SUM(loyalty_stats.customers_served)",
        "instruction": "Total number of customers served across all days.",
    },
]


CURATED_QUERIES = [
    {
        "question": "What are the top 5 customers by total purchase value?",
        "sql": textwrap.dedent("""\
            SELECT
                c.first_name || ' ' || c.last_name AS customer_name,
                SUM(p.price_paid * p.quantity) AS total_spent
            FROM customers c
            JOIN purchases p ON c.id = p.customer_id
            GROUP BY c.id, c.first_name, c.last_name
            ORDER BY total_spent DESC
            LIMIT 5"""),
    },
    {
        "question": "Which products are most frequently purchased?",
        "sql": textwrap.dedent("""\
            SELECT
                pr.name AS product_name,
                COUNT(*) AS purchase_count,
                SUM(p.quantity) AS total_quantity_sold
            FROM products pr
            JOIN purchases p ON pr.id = p.product_id
            GROUP BY pr.id, pr.name
            ORDER BY purchase_count DESC
            LIMIT 10"""),
    },
    {
        "question": "What is the average purchase value by customer loyalty tier?",
        "sql": textwrap.dedent("""\
            SELECT
                c.loyalty_tier,
                COUNT(DISTINCT p.id) AS purchase_count,
                AVG(p.price_paid * p.quantity) AS avg_purchase_value
            FROM customers c
            JOIN purchases p ON c.id = p.customer_id
            GROUP BY c.loyalty_tier
            ORDER BY avg_purchase_value DESC"""),
    },
    {
        "question": "What are the most common return reasons?",
        "sql": textwrap.dedent("""\
            SELECT
                reason,
                COUNT(*) AS return_count
            FROM returns
            GROUP BY reason
            ORDER BY return_count DESC"""),
    },
    {
        "question": "How many returns per week over the last 3 months?",
        "sql": textwrap.dedent("""\
            SELECT
                DATE_TRUNC('week', returned_at) AS week_start,
                COUNT(*) AS num_returns
            FROM returns
            WHERE returned_at >= CURRENT_DATE - INTERVAL '3 months'
            GROUP BY week_start
            ORDER BY week_start"""),
    },
    {
        "question": "Which employees have the highest training completion?",
        "sql": textwrap.dedent("""\
            SELECT
                e.first_name AS employee_name,
                AVG(etp.progress_percent) AS avg_progress,
                COUNT(*) AS modules_started
            FROM employees e
            JOIN employee_training_progress etp ON e.id = etp.employee_id
            GROUP BY e.id, e.first_name
            ORDER BY avg_progress DESC"""),
    },
    {
        "question": "What is the total revenue by product category?",
        "sql": textwrap.dedent("""\
            SELECT
                pr.category,
                SUM(p.price_paid * p.quantity) AS total_revenue,
                COUNT(*) AS purchase_count
            FROM products pr
            JOIN purchases p ON pr.id = p.product_id
            GROUP BY pr.category
            ORDER BY total_revenue DESC"""),
    },
    {
        "question": "How many unresolved complaints do we have?",
        "sql": textwrap.dedent("""\
            SELECT
                subject,
                COUNT(*) AS complaint_count
            FROM complaints
            WHERE resolved = FALSE
            GROUP BY subject
            ORDER BY complaint_count DESC"""),
    },
]


def get_warehouse_id(ws: WorkspaceClient, warehouse_name: str | None = None):
    """Get SQL warehouse ID by name or return the first available."""
    warehouse_list = list(ws.warehouses.list())

    if warehouse_name:
        for w in warehouse_list:
            if w.name == warehouse_name:
                return w.id
        raise ValueError(f"Warehouse '{warehouse_name}' not found")

    for w in warehouse_list:
        wtype = w.warehouse_type.value if w.warehouse_type else ""
        if wtype in ("PRO", "CLASSIC"):
            return w.id

    if warehouse_list:
        return warehouse_list[0].id

    raise ValueError("No SQL warehouse found. Please create a SQL warehouse first.")



def _build_sql_snippets() -> dict:
    measures = []
    for m in SQL_MEASURES:
        measures.append({
            "id": uuid4().hex[:32],
            "sql": [m["sql"] + "\n"],
            "display_name": m["display_name"],
            "instruction": [m["instruction"] + "\n"],
        })
    measures.sort(key=lambda s: s["id"])
    return {"measures": measures}


def _build_curated_queries() -> list[dict]:
    queries = []
    for q in CURATED_QUERIES:
        queries.append({
            "id": uuid4().hex[:32],
            "question": [q["question"]],
            "sql": [q["sql"]],
        })
    queries.sort(key=lambda s: s["id"])
    return queries


def build_serialized_space(
    catalog: str,
    schema: str,
):
    """Build Genie serialized_space payload with full instructions."""
    table_identifiers = sorted(
        f"{catalog}.{schema}.{table_name}" for table_name in TABLE_DESCRIPTIONS
    )

    sample_questions = [
        {
            "id": uuid4().hex,
            "question": [q["question"]],
        }
        for q in CURATED_QUERIES
    ]

    serialized_payload = {
        "version": 1,
        "config": {
            "sample_questions": sample_questions,
        },
        "data_sources": {
            "tables": [{"identifier": ident} for ident in table_identifiers],
        },
        "instructions": {
            "text_instructions": [
                {
                    "id": uuid4().hex[:32],
                    "content": [GENERAL_INSTRUCTIONS],
                }
            ],
            "sql_snippets": _build_sql_snippets(),
            "example_question_sqls": _build_curated_queries(),
        },
    }
    return json.dumps(serialized_payload)


def create_genie_space(
    ws: WorkspaceClient,
    instance_name: str,
    warehouse_id: str,
    catalog: str = "main",
    schema: str = "public",
):
    """Create a Genie space configured for the Lakebase database."""
    print(f"Attempting to create Genie space for instance: {instance_name}")

    title = f"Retail In-Store Demo - {instance_name}"
    description = (
        "Genie space for querying retail in-store demo data. "
        "Contains customer data, product catalog, purchase history, "
        "employee information, health themes, and loyalty program data."
    )

    serialized_space = build_serialized_space(catalog=catalog, schema=schema)
    space = ws.genie.create_space(
        warehouse_id=warehouse_id,
        serialized_space=serialized_space,
        title=title,
        description=description,
    )

    space_id = getattr(space, "space_id", None) or getattr(space, "id", None)
    if space_id:
        print(f"Successfully created Genie space: {space_id}")
    else:
        print("Genie space created but ID not found in response")
    return space


def main():
    parser = argparse.ArgumentParser(
        description="Setup Genie space for Retail In-Store Demo"
    )
    parser.add_argument(
        "--instance-name",
        default="retail-in-store-demo",
        help="Lakebase instance name",
    )
    parser.add_argument(
        "--warehouse-id",
        help="SQL warehouse ID (if not provided, will use first available)",
    )
    parser.add_argument(
        "--warehouse-name",
        help="SQL warehouse name (alternative to warehouse-id)",
    )
    parser.add_argument(
        "--catalog",
        default=None,
        help="Unity Catalog catalog name (defaults to instance name with hyphens replaced by underscores)",
    )
    parser.add_argument(
        "--schema",
        default="public",
        help="Schema name",
    )

    args = parser.parse_args()

    if args.catalog is None:
        args.catalog = args.instance_name.replace("-", "_")

    ws = WorkspaceClient()

    try:
        if args.warehouse_id:
            warehouse_id = args.warehouse_id
        else:
            warehouse_id = get_warehouse_id(ws, args.warehouse_name)
            print(f"Using warehouse ID: {warehouse_id}")
    except Exception as e:
        print(f"Failed to get warehouse ID: {e}")
        sys.exit(1)

    space = create_genie_space(
        ws=ws,
        instance_name=args.instance_name,
        warehouse_id=warehouse_id,
        catalog=args.catalog,
        schema=args.schema,
    )

    space_id = getattr(space, "space_id", None) or getattr(space, "id", None)
    if space_id:
        print(f"\nGenie space setup complete!")
        print(f"GENIE_SPACE_ID={space_id}")
    else:
        print("\nGenie space created — check the Genie UI for the Space ID.")


if __name__ == "__main__":
    main()
