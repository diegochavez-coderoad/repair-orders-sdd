# Apollo Purchase Orders

Apollo is a full-stack purchase-order management workspace for branch buyers,
approvers, and operations users. It provides a dashboard-style orders screen,
modal-based purchase order creation, approval handling for high-value orders,
fulfillment and cancellation workflows, and an OpenAPI-documented REST backend.

## Highlights

- Dashboard-style orders page with search, compact rows, and status badges.
- Primary Create Purchase Order action that opens a modal entry flow.
- Draft, Submitted, Approved, Fulfilled, and Cancelled lifecycle support.
- Single-approval workflow for purchase orders over $10,000.
- Supplier email notification behavior on submit.
- OpenAPI contract, backend tests, frontend smoke coverage, and Playwright E2E.

## Repository Layout

```text
backend/          Express API, repositories, services, tests, and database code
frontend/         React application, dashboard UI, modal create flow, and tests
e2e/playwright/   Playwright browser tests and configuration
specs/            Spec Kit feature artifacts, contracts, and validation notes
docs/             API usage notes and supporting documentation
```

## Tech Stack

- TypeScript 5.x
- Express.js backend
- React 18 frontend with Vite
- OpenAPI 3.1 documentation
- Vitest for backend and frontend tests
- Playwright for browser validation
- Nodemailer for supplier notification stubs

## Prerequisites

- Node.js 22 or newer
- npm 10 or newer

## Installation

Install dependencies from the repository root:

```bash
npm install
```

If you want to force workspace installation explicitly, use:

```bash
npm run install:all
```

## Local Development

Run the backend and frontend in separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

By default:

- Backend API: `http://localhost:3001`
- Frontend app: `http://localhost:5173`
- OpenAPI docs: `http://localhost:3001/docs`

## Database Setup

Apply the database migration and seed test data before exercising the app:

```bash
npm run db:migrate
npm run db:seed:test
```

Note: the current workspace uses a lightweight SQLite-shaped in-memory adapter
for local execution in this environment, while keeping the repository and test
interfaces aligned with the SQLite design in the feature spec.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run install:all` | Install all workspace dependencies |
| `npm run dev:backend` | Start the Express backend in watch mode |
| `npm run dev:frontend` | Start the Vite frontend dev server |
| `npm run build` | Build backend and frontend production bundles |
| `npm run db:migrate` | Apply the purchase-order schema migration |
| `npm run db:seed:test` | Seed minimal test data |
| `npm run test:contract` | Run backend contract tests |
| `npm run test:backend` | Run backend Vitest suites |
| `npm run test:frontend` | Run frontend Vitest suites |
| `npm run test:e2e` | Run Playwright browser tests |
| `npm test` | Run backend and frontend test suites |
| `npm run lint` | Run workspace lint checks |

## Testing Workflow

Recommended order:

1. `npm run test:contract`
2. `npm run test:backend`
3. `npm run test:frontend`
4. `npm run test:e2e`

The Playwright configuration starts the frontend dev server automatically. For
browser tests that hit the API, keep the backend running on port 3001.

## Main User Flows

### Orders Dashboard

The dashboard is the primary entry point. It shows recent purchase orders in a
searchable table, status badges, and summary metrics. Use it to quickly locate
orders by supplier, buyer, branch, or status.

### Create Purchase Order

Click Create Purchase Order on the dashboard to open a modal, enter the branch,
buyer, supplier, and line items, then save a draft without leaving the page.

### Approval Workflow

Purchase orders over $10,000 remain Submitted until an approver records a
single decision. Orders at or below $10,000 move directly to Approved after
submission.

### Fulfillment and Cancellation

Approved orders can be marked Fulfilled. Draft, Submitted, and Approved orders
support role-aware cancellation rules with audit history.

## API Overview

The backend exposes a REST API documented in the OpenAPI contract at:

- `specs/001-purchase-order-management/contracts/purchase-orders.openapi.yaml`

Core endpoints:

- `POST /purchase-orders`
- `GET /purchase-orders`
- `GET /purchase-orders/{purchaseOrderId}`
- `POST /purchase-orders/{purchaseOrderId}/submit`
- `POST /purchase-orders/{purchaseOrderId}/approval-decision`
- `POST /purchase-orders/{purchaseOrderId}/fulfill`
- `POST /purchase-orders/{purchaseOrderId}/cancel`

Protected endpoints require the following headers:

- `x-actor-id`
- `x-actor-role` (`buyer` or `approver`)

## Feature Artifacts

The specification-driven source of truth for this feature lives under:

- `specs/001-purchase-order-management/spec.md`
- `specs/001-purchase-order-management/plan.md`
- `specs/001-purchase-order-management/data-model.md`
- `specs/001-purchase-order-management/research.md`
- `specs/001-purchase-order-management/tasks.md`
- `specs/001-purchase-order-management/quickstart.md`

## Troubleshooting

- If the frontend cannot load data, make sure the backend is running on port
  3001.
- If Playwright tests fail to find the dashboard, confirm the frontend server is
  available on port 5173.
- If you changed the schema or seed data, rerun `npm run db:migrate` and
  `npm run db:seed:test`.

## License

This workspace is intended for internal development and evaluation.