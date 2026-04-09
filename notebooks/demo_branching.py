"""
Lakebase Autoscaling Branching Demo
====================================

Interactive script that demonstrates the dev-to-prod branching workflow
for Databricks Lakebase Autoscaling. Designed for live presentations.

Prerequisites:
  - Databricks CLI authenticated
  - Lakebase project "retail-in-store-demo" deployed with data on production
  - Dev branch created (via `databricks bundle deploy -t dev`)

Usage:
  python demo_branching.py --instance-name retail-in-store-demo
"""

import argparse
import random
import sys
import textwrap

from databricks.sdk import WorkspaceClient
from sqlalchemy import create_engine, event, text


BANNER_WIDTH = 60

DUTCH_PHONE_NUMBERS = [
	"+31 6 12345678",
	"+31 6 98765432",
	"+31 6 23456789",
	"+31 6 87654321",
	"+31 6 34567890",
]


def banner(step: int, title: str):
	print()
	print("=" * BANNER_WIDTH)
	print(f"  Step {step}: {title}")
	print("=" * BANNER_WIDTH)
	print()


def pause(message: str = "Press Enter to continue..."):
	try:
		input(f"  \u23f8  {message}")
	except (EOFError, KeyboardInterrupt):
		print()
		sys.exit(0)
	print()


def get_engine(ws: WorkspaceClient, instance_name: str, branch: str):
	"""Create a SQLAlchemy engine connected to a specific Lakebase branch."""
	endpoint_name = f"projects/{instance_name}/branches/{branch}/endpoints/primary"
	endpoint = ws.postgres.get_endpoint(endpoint_name)

	host = endpoint.status.hosts.host
	username = (
		ws.config.client_id
		if ws.config.client_id
		else ws.current_user.me().user_name
	)
	url = f"postgresql+psycopg://{username}:@{host}:5432/databricks_postgres"

	engine = create_engine(
		url,
		pool_recycle=45 * 60,
		connect_args={"sslmode": "require"},
		pool_size=2,
	)

	def _before_connect(dialect, conn_rec, cargs, cparams):
		cred = ws.postgres.generate_database_credential(endpoint=endpoint_name)
		cparams["password"] = cred.token

	event.listens_for(engine, "do_connect")(_before_connect)
	return engine


def show_customers(engine, limit: int = 5):
	"""Query and display customers, detecting whether phone_number exists."""
	with engine.connect() as conn:
		cols = conn.execute(text(
			"SELECT column_name FROM information_schema.columns "
			"WHERE table_name = 'customers' ORDER BY ordinal_position"
		)).fetchall()
		col_names = [r[0] for r in cols]

		has_phone = "phone_number" in col_names

		if has_phone:
			rows = conn.execute(text(
				f"SELECT first_name, last_name, city, phone_number "
				f"FROM customers ORDER BY first_name LIMIT {limit}"
			)).fetchall()
			print(f"  {'Name':<25} {'City':<15} {'Phone'}")
			print(f"  {'\u2500' * 25} {'\u2500' * 15} {'\u2500' * 18}")
			for r in rows:
				phone = r[3] or "\u2014"
				print(f"  {r[0] + ' ' + r[1]:<25} {r[2]:<15} {phone}")
		else:
			rows = conn.execute(text(
				f"SELECT first_name, last_name, city "
				f"FROM customers ORDER BY first_name LIMIT {limit}"
			)).fetchall()
			print(f"  {'Name':<25} {'City':<15}")
			print(f"  {'\u2500' * 25} {'\u2500' * 15}")
			for r in rows:
				print(f"  {r[0] + ' ' + r[1]:<25} {r[2]:<15}")

		print()
		return has_phone


def has_column(engine, table: str, column: str) -> bool:
	with engine.connect() as conn:
		result = conn.execute(text(
			"SELECT 1 FROM information_schema.columns "
			f"WHERE table_name = '{table}' AND column_name = '{column}'"
		)).fetchone()
		return result is not None


def add_phone_column(engine):
	"""Run the schema migration: add phone_number column and populate sample data."""
	with engine.connect() as conn:
		conn.execute(text(
			"ALTER TABLE customers ADD COLUMN phone_number TEXT"
		))
		conn.commit()
		print("  \u2713 ALTER TABLE customers ADD COLUMN phone_number TEXT")

		random.seed(42)
		rows = conn.execute(text(
			"SELECT id FROM customers ORDER BY first_name LIMIT 5"
		)).fetchall()
		for row in rows:
			phone = random.choice(DUTCH_PHONE_NUMBERS)
			conn.execute(text(
				f"UPDATE customers SET phone_number = :phone WHERE id = :id"
			), {"phone": phone, "id": str(row[0])})
		conn.commit()
		count = len(rows)
		print(f"  \u2713 Updated {count} customers with sample Dutch phone numbers")
		print()


def drop_phone_column(engine):
	"""Reverse the migration (for cleanup / reruns)."""
	with engine.connect() as conn:
		conn.execute(text("ALTER TABLE customers DROP COLUMN IF EXISTS phone_number"))
		conn.commit()


def main():
	parser = argparse.ArgumentParser(
		description="Lakebase Autoscaling Branching Demo",
		formatter_class=argparse.RawDescriptionHelpFormatter,
		epilog=textwrap.dedent("""\
			Demo flow:
			  1. Show production schema (no phone_number)
			  2. Run migration on dev branch
			  3. Verify dev has phone_number
			  4. Verify production is untouched
			  5. Promote migration to production
			  6. Verify production now has phone_number
			  7. Reset dev branch & cleanup
		"""),
	)
	parser.add_argument(
		"--instance-name",
		default="retail-in-store-demo",
		help="Lakebase project name (default: retail-in-store-demo)",
	)
	parser.add_argument(
		"--dev-branch",
		default="dev",
		help="Name of the development branch (default: dev)",
	)
	parser.add_argument(
		"--cleanup",
		action="store_true",
		help="Drop phone_number column from both branches before starting",
	)
	args = parser.parse_args()

	print()
	print("\u2554" + "\u2550" * (BANNER_WIDTH - 2) + "\u2557")
	print("\u2551" + "Lakebase Autoscaling Branching Demo".center(BANNER_WIDTH - 2) + "\u2551")
	print("\u2551" + f"Project: {args.instance_name}".center(BANNER_WIDTH - 2) + "\u2551")
	print("\u255a" + "\u2550" * (BANNER_WIDTH - 2) + "\u255d")
	print()

	ws = WorkspaceClient()

	print("  Connecting to production branch...")
	prod_engine = get_engine(ws, args.instance_name, "production")
	print("  Connecting to dev branch...")
	dev_engine = get_engine(ws, args.instance_name, args.dev_branch)
	print("  \u2713 Connected to both branches")
	print()

	if args.cleanup:
		print("  Cleaning up previous runs...")
		drop_phone_column(prod_engine)
		drop_phone_column(dev_engine)
		print("  \u2713 Cleanup complete")
		print()

	if has_column(prod_engine, "customers", "phone_number"):
		print("  \u26a0  phone_number column already exists on production.")
		print("     Re-run with --cleanup to reset, or proceed manually.")
		print()
		sys.exit(1)

	# Step 1
	banner(1, "Production schema \u2014 current state")
	print("  Querying customers on the PRODUCTION branch:")
	print()
	show_customers(prod_engine)
	print("  \u2192 No phone_number column. This is our starting point.")
	pause()

	# Step 2
	banner(2, "Run migration on DEV branch")
	print("  The dev branch is an instant, zero-copy clone of production.")
	print("  We can safely make schema changes here without affecting prod.")
	print()
	pause("Press Enter to run the migration on dev...")
	add_phone_column(dev_engine)

	# Step 3
	banner(3, "Verify on DEV \u2014 phone numbers exist")
	print("  Querying customers on the DEV branch:")
	print()
	show_customers(dev_engine)
	print("  \u2192 phone_number column exists with data on the dev branch.")
	pause()

	# Step 4
	banner(4, "Verify PRODUCTION is untouched")
	print("  Querying customers on the PRODUCTION branch:")
	print()
	has_phone = show_customers(prod_engine)
	if not has_phone:
		print("  \u2192 Production is completely isolated \u2014 no phone_number column.")
	else:
		print("  \u26a0  Unexpected: phone_number exists on production!")
	pause()

	# Step 5
	banner(5, "Promote migration to PRODUCTION")
	print("  In a real workflow, this is your tested migration script")
	print("  running through CI/CD after passing all dev branch tests.")
	print()
	pause("Press Enter to apply the same migration to production...")
	add_phone_column(prod_engine)

	# Step 6
	banner(6, "Verify PRODUCTION \u2014 migration promoted")
	print("  Querying customers on the PRODUCTION branch:")
	print()
	show_customers(prod_engine)
	print("  \u2192 Production now has the phone_number column. Migration promoted!")
	pause()

	# Step 7
	banner(7, "Reset dev branch")
	print("  Branch reset refreshes the dev branch from production,")
	print("  giving you a clean slate for the next feature.")
	print()
	print("  SDK call:")
	print(f"    ws.postgres.reset_branch(")
	print(f'      name="projects/{args.instance_name}/branches/{args.dev_branch}"')
	print(f"    )")
	print()
	pause("Press Enter to reset the dev branch...")

	try:
		branch_name = f"projects/{args.instance_name}/branches/{args.dev_branch}"
		ws.api_client.do("POST", f"/api/2.0/postgres/branches/{branch_name}:reset")
		print("  \u2713 Dev branch reset to match production")
	except Exception as e:
		print(f"  \u26a0  Branch reset: {e}")
		print("     You can reset manually from the Lakebase UI.")

	print()
	print("=" * BANNER_WIDTH)
	print("  Demo complete!")
	print()
	print("  Key takeaways:")
	print("    \u2022 Branches are instant (copy-on-write, zero data copy)")
	print("    \u2022 Dev and production are fully isolated")
	print("    \u2022 You only pay for data that actually changes")
	print("    \u2022 Branch reset gives a clean slate instantly")
	print("    \u2022 All managed via infrastructure as code (databricks.yml)")
	print("=" * BANNER_WIDTH)
	print()


if __name__ == "__main__":
	main()
