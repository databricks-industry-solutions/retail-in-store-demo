# Retail In-Store CRM Demo

[![Databricks](https://img.shields.io/badge/Databricks-Solution_Accelerator-FF3621?style=for-the-badge&logo=databricks)](https://databricks.com)
[![Unity Catalog](https://img.shields.io/badge/Unity_Catalog-Enabled-00A1C9?style=for-the-badge)](https://docs.databricks.com/en/data-governance/unity-catalog/index.html)
[![Serverless](https://img.shields.io/badge/Serverless-Compute-00C851?style=for-the-badge)](https://docs.databricks.com/en/compute/serverless.html)
[![Lakebase](https://img.shields.io/badge/Lakebase-PostgreSQL-336791?style=for-the-badge)](https://docs.databricks.com/en/lakebase/index.html)
[![Databricks Apps](https://img.shields.io/badge/Databricks_Apps-Full_Stack-FF8C00?style=for-the-badge)](https://docs.databricks.com/en/apps/index.html)

A full-stack in-store CRM application for retail pharmacy, built as a Databricks App. Helps store employees manage customers, track purchases, provide health advice, and monitor loyalty programs. Data is stored in Databricks Lakebase (managed PostgreSQL) and the app integrates Databricks Genie for natural language querying.

Built with [apx](https://github.com/databricks-solutions/apx) -- Python/FastAPI backend, React/shadcn/ui frontend, auto-generated TypeScript API client.

## Architecture

```
                   ┌───────────────────────────────────────────────┐
                   │             Databricks Workspace              │
                   │                                               │
┌──────────┐       │  ┌─────────────────────────────────────────┐  │
│  Store   │──────►│  │          Databricks App (apx)           │  │
│ Employee │       │  │                                         │  │
└──────────┘       │  │  ┌────────────┐    ┌─────────────────┐  │  │
                   │  │  │  React 19  │    │ FastAPI Backend │  │  │
                   │  │  │ shadcn/ui  │    │    SQLModel     │  │  │
                   │  │  └────────────┘    └─────────────────┘  │  │
                   │  └─────────────────────────────────────────┘  │
                   │         │ SQLModel/psycopg     │ SDK          │
                   │         ▼                      ▼              │
                   │  ┌──────────────────┐   ┌──────────────────┐  │
                   │  │     Lakebase     │   │     Genie AI     │  │
                   │  │  PostgreSQL 17   │   │     NL → SQL     │  │
                   │  │  (autoscaling)   │   │                  │  │
                   │  └──────────────────┘   └──────────────────┘  │
                   │         ▲                      ▲              │
                   │  ┌──────────────────┐   ┌──────────────────┐  │
                   │  │   Lakeflow Job   │   │   Lakeflow Job   │  │
                   │  │    Seed Data     │   │   Setup Genie    │  │
                   │  └──────────────────┘   └──────────────────┘  │
                   └───────────────────────────────────────────────┘
```

| Component | Technology |
|-----------|-----------|
| Backend | Python, FastAPI, SQLModel |
| Frontend | React 19, TypeScript, TanStack Router/Query, shadcn/ui |
| Database | Databricks Lakebase (PostgreSQL 17, autoscaling) |
| AI | Databricks Genie (natural language to SQL) |
| Deployment | Databricks Apps via Asset Bundles |

## Project Structure

```
retail-in-store-demo/
├── src/retail_in_store_demo/    # Application source code
│   ├── backend/                 # FastAPI backend (models, routes, config)
│   └── ui/                      # React frontend (components, routes, styles)
├── notebooks/                   # Data pipeline and setup scripts
│   ├── data_gen.py              # Seeds Lakebase with demo data
│   ├── setup_genie_space.py     # Configures Genie AI space
│   └── demo_branching.py        # Demonstrates Lakebase branching
├── tests/                       # Backend tests
├── databricks.yml               # Asset Bundle configuration
├── pyproject.toml               # Python project configuration
└── package.json                 # Frontend dependencies
```

## Installation Guidelines

1. Clone the project into your Databricks Workspace
2. Open the Asset Bundle Editor in the Databricks UI
3. Click "Deploy" to provision Lakebase, jobs, and the app
4. Navigate to the Deployments tab and run the **seed-lakebase** job to populate demo data
5. Run the **setup-genie-space** job to configure AI-powered natural language querying
6. In the app settings, add a Genie space resource with key `genie-space` and permission "Can run"
7. Start the app from the Deployments tab

### CLI Deployment

```bash
# 1. Deploy the bundle (provisions Lakebase, jobs, and app)
databricks bundle deploy -p <your-profile>

# 2. Seed demo data
databricks bundle run seed-lakebase -p <your-profile>

# 3. Create Genie Space
databricks bundle run setup-genie-space -p <your-profile>

# 4. Add Genie space as App Resource in Databricks UI:
#    App Settings > Resources > Add Genie space with key "genie-space"

# 5. Start the app
databricks bundle run retail-in-store-demo-app -p <your-profile>
```

## Local Development

```bash
# Configure Databricks auth
databricks auth login --profile <your-profile>
echo "DATABRICKS_CONFIG_PROFILE=<your-profile>" > .env

# Start dev servers (backend + frontend + OpenAPI watcher)
uv run apx dev start

# Monitor
uv run apx dev status    # Check server status
uv run apx dev logs -f   # Stream logs live
uv run apx dev stop      # Stop all servers
```

## Contributing

1. **git clone** this project locally
2. Utilize the Databricks CLI to test your changes against a Databricks workspace of your choice
3. Contribute to repositories with pull requests (PRs), ensuring that you always have a second-party review from a capable teammate

## IDE Agent Support

This project includes `.cursor/` and `.claude/` directories that configure local AI coding agents. They set up the [apx](https://github.com/databricks-solutions/apx) MCP server, which lets agents read app logs, search components, check for errors, and look up Databricks SDK docs automatically during development.

## Project Support

This project is provided for exploration and demonstration purposes only. It is not formally supported by Databricks with a service level agreement (SLA). Issues should be filed as GitHub issues. The maintainers will address them on a best-effort basis.

## Third-Party Package Licenses

&copy; 2025-2026 Databricks, Inc. All rights reserved. The source in this project is provided subject to the Databricks License [https://databricks.com/db-license-source]. All included or referenced third party libraries are subject to the licenses set forth below.

| Package | License | Copyright |
|---------|---------|-----------|
| FastAPI | MIT | (c) 2018 Sebastian Ramirez |
| SQLModel | MIT | (c) 2021 Sebastian Ramirez |
| Pydantic | MIT | (c) 2017 Samuel Colvin |
| uvicorn | BSD-3-Clause | (c) 2017 Encode OSS Ltd. |
| psycopg | LGPL-3.0 | (c) 2020 Daniele Varrazzo |
| React | MIT | (c) Meta Platforms, Inc. |
| TanStack Router | MIT | (c) 2021 Tanner Linsley |
| TanStack React Query | MIT | (c) 2021 Tanner Linsley |
| Radix UI | MIT | (c) 2022 WorkOS |
| Tailwind CSS | MIT | (c) Tailwind Labs, Inc. |
| Recharts | MIT | (c) 2015 recharts |
| Vite | MIT | (c) 2019 Evan You |
