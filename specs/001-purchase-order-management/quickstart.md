# Quickstart: Purchase Order Management Validation

## Purpose
Validate the Purchase Order Management feature end-to-end against the approved
specification, data model, and API contracts.

## References
- Spec: [spec.md](./spec.md)
- Plan: [plan.md](./plan.md)
- Research decisions: [research.md](./research.md)
- Data model: [data-model.md](./data-model.md)
- API contract: [contracts/purchase-orders.openapi.yaml](./contracts/purchase-orders.openapi.yaml)

## Prerequisites
- Node.js 22+
- npm 10+
- SQLite 3.x available in runtime environment

## Setup
1. Install dependencies:
   - `npm install`
2. Install backend/frontend workspaces (if monorepo scripts are split):
   - `npm run install:all`
3. Apply database migrations:
   - `npm run db:migrate`
4. Seed minimal test data (branches, buyers, suppliers, approvers):
   - `npm run db:seed:test`
5. Start backend and frontend locally:
   - `npm run dev:backend`
   - `npm run dev:frontend`

## Validation Sequence
1. Contract tests first (must initially fail before implementation, then pass):
   - `npm run test:contract`
2. Backend unit and integration tests with Vitest + real SQLite:
   - `npm run test:backend`
3. Frontend unit/component tests with Vitest:
   - `npm run test:frontend`
4. End-to-end tests with Playwright:
   - `npm run test:e2e`
5. Full test suite:
   - `npm test`

## Scenario A: Create and Submit PO <= $10,000
1. Create a draft PO with 2 line items totaling <= $10,000 via `POST /purchase-orders`.
2. Submit via `POST /purchase-orders/{purchaseOrderId}/submit`.
3. Expected outcomes:
   - Status transitions to `Approved` automatically.
   - Supplier email notification record is created.
   - Status history contains Draft -> Approved transition.

## Scenario B: Submit PO > $10,000 and Approve
1. Create draft PO with total > $10,000.
2. Submit PO.
3. Record approval decision via `POST /purchase-orders/{purchaseOrderId}/approval-decision` with `outcome=Approved`.
4. Expected outcomes:
   - Post-submit status is `Submitted` until decision.
   - After decision, status becomes `Approved`.
   - Exactly one approval decision exists for that PO.

## Scenario C: Reject High-Value PO
1. Create and submit PO > $10,000.
2. Record approval decision with `outcome=Rejected`.
3. Expected outcomes:
   - PO status becomes `Cancelled`.
   - Rejection reason is present in decision/audit history.

## Scenario D: Fulfill Approved PO
1. Start with Approved PO.
2. Call `POST /purchase-orders/{purchaseOrderId}/fulfill`.
3. Expected outcomes:
   - Status becomes `Fulfilled`.
   - Further transitions are blocked.

## Scenario E: Cancellation Authorization Rules
1. Buyer cancels own Draft PO: allowed.
2. Buyer cancels own Submitted PO: allowed.
3. Buyer attempts to cancel another buyer's PO: forbidden.
4. Approver cancels Approved PO: allowed.
5. Expected outcomes:
   - Authorization behavior matches FR-013.
   - Cancellation reason is required and captured.

## Scenario F: Immutability After Submission
1. Submit a PO.
2. Attempt to modify line items, quantity, or expected price.
3. Expected outcomes:
   - Request is rejected with validation/business-rule error.
   - User must cancel and recreate a new PO for content changes.

## Exit Criteria
- All contract tests pass against [contracts/purchase-orders.openapi.yaml](./contracts/purchase-orders.openapi.yaml).
- All backend integration tests pass using real SQLite.
- Playwright E2E scenarios pass for create/submit/approve/cancel flows across UI and API.
- Lifecycle, approval, notification, cancellation authorization, and immutability
  scenarios pass as described.
