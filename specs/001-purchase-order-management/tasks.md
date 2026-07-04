# Tasks: Purchase Order Management System

**Input**: Design documents from `/specs/001-purchase-order-management/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Contract and integration tests are REQUIRED by constitution. Author tests first, verify failing state, then implement. Playwright E2E tests are also required by the implementation plan.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize backend/frontend workspaces and baseline tooling.

- [X] T001 Create monorepo workspace manifests and scripts in package.json, backend/package.json, and frontend/package.json
- [X] T002 Initialize Express TypeScript backend scaffolding in backend/src/server.ts, backend/src/app.ts, and backend/tsconfig.json
- [X] T003 [P] Initialize React TypeScript frontend scaffolding in frontend/src/main.tsx, frontend/src/App.tsx, and frontend/tsconfig.json
- [X] T004 [P] Configure Playwright E2E project in e2e/playwright/playwright.config.ts and e2e/playwright/package.json
- [X] T005 [P] Configure shared lint/format and test commands in .eslintrc.cjs, .prettierrc, and package.json

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build core platform components required by all user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T006 Create SQLite schema migration for purchase orders domain in backend/src/db/migrations/001_purchase_orders.sql
- [X] T007 Implement SQLite client and transaction helpers in backend/src/db/sqlite/client.ts
- [X] T008 [P] Define shared domain and API DTO types in backend/src/types/purchase-order.ts and frontend/src/types/purchase-order.ts
- [X] T009 Implement authorization middleware for buyer/approver role checks in backend/src/api/middleware/authorization.ts
- [X] T010 [P] Implement Express error handling, request validation, and structured logging in backend/src/api/middleware/error-handler.ts and backend/src/api/middleware/request-validator.ts
- [X] T011 [P] Wire OpenAPI contract serving and route registration in backend/src/api/openapi.ts and backend/src/server.ts
- [X] T012 [P] Create responsive frontend app shell aligned with design system in frontend/src/components/layout/AppShell.tsx and frontend/src/App.tsx
- [X] T013 Implement purchase-order React Context baseline state/actions in frontend/src/context/PurchaseOrderContext.tsx

**Checkpoint**: Foundation ready. User story implementation can proceed.

---

## Phase 3: User Story 1 - Create and Submit Purchase Order (Priority: P1) 🎯 MVP

**Goal**: Buyers can create draft POs with line items, submit them, and trigger supplier email notifications with threshold-aware status behavior.

**Independent Test**: Create PO with multiple line items, submit at <= $10,000 and > $10,000, verify status and notification behavior.

### Tests for User Story 1 (REQUIRED) ⚠️

- [X] T014 [P] [US1] Add contract tests for POST /purchase-orders and POST /purchase-orders/{purchaseOrderId}/submit in backend/tests/contract/purchase-orders.create-submit.contract.test.ts
- [X] T015 [P] [US1] Add contract test for GET /purchase-orders/{purchaseOrderId} in backend/tests/contract/purchase-orders.get.contract.test.ts
- [X] T016 [P] [US1] Add SQLite integration tests for draft create and threshold-based submit transitions in backend/tests/integration/purchase-orders.create-submit.integration.test.ts
- [X] T017 [P] [US1] Add Playwright E2E for buyer create/submit flow in e2e/playwright/us1-create-submit.spec.ts

### Implementation for User Story 1

- [X] T018 [P] [US1] Implement purchase-order and line-item repository methods in backend/src/repositories/purchase-orders/PurchaseOrderRepository.ts
- [X] T019 [P] [US1] Implement supplier notification repository for enqueue/retry state in backend/src/repositories/notifications/SupplierNotificationRepository.ts
- [X] T020 [US1] Implement create/get/submit business logic with threshold rule in backend/src/services/purchase-orders/PurchaseOrderService.ts
- [X] T021 [US1] Implement email notification service using Nodemailer stub in backend/src/services/notifications/SupplierNotificationService.ts
- [X] T022 [US1] Implement Express create/get/submit routes in backend/src/api/purchase-orders/routes.ts
- [X] T023 [US1] Implement PO creation page and line item editor in frontend/src/pages/purchase-orders/CreatePurchaseOrderPage.tsx and frontend/src/components/purchase-orders/LineItemsEditor.tsx
- [X] T024 [US1] Implement frontend API client and context actions for create/get/submit in frontend/src/services/purchase-ordersApi.ts and frontend/src/context/PurchaseOrderContext.tsx
- [X] T025 [US1] Enforce non-draft content immutability guardrails in backend/src/services/purchase-orders/PurchaseOrderService.ts

**Checkpoint**: User Story 1 is independently functional and testable.

---

## Phase 4: User Story 2 - Approve High-Value Purchase Orders (Priority: P2)

**Goal**: Approvers can record exactly one decision for high-value POs and produce auditable outcomes.

**Independent Test**: Submit PO > $10,000, approve or reject once, verify state transition and decision history.

### Tests for User Story 2 (REQUIRED) ⚠️

- [X] T026 [P] [US2] Add contract test for POST /purchase-orders/{purchaseOrderId}/approval-decision in backend/tests/contract/purchase-orders.approval.contract.test.ts
- [X] T027 [P] [US2] Add SQLite integration tests for approve/reject transitions and single-decision constraint in backend/tests/integration/purchase-orders.approval.integration.test.ts
- [X] T028 [P] [US2] Add Playwright E2E for approver decision workflow in e2e/playwright/us2-approval.spec.ts

### Implementation for User Story 2

- [X] T029 [P] [US2] Implement approval decision repository with unique-per-PO enforcement in backend/src/repositories/approvals/ApprovalDecisionRepository.ts
- [X] T030 [US2] Implement approval workflow service for approve/reject transitions in backend/src/services/approvals/ApprovalService.ts
- [X] T031 [US2] Implement approval decision route/controller in backend/src/api/approvals/routes.ts
- [X] T032 [US2] Implement frontend approval queue and decision actions in frontend/src/pages/approvals/ApprovalQueuePage.tsx and frontend/src/services/approvalsApi.ts
- [X] T033 [US2] Integrate approval state changes into purchase-order context and status badge UI in frontend/src/context/PurchaseOrderContext.tsx and frontend/src/components/purchase-orders/StatusBadge.tsx

**Checkpoint**: User Stories 1 and 2 are independently functional and testable.

---

## Phase 5: User Story 3 - Track Fulfillment and Finalize Orders (Priority: P3)

**Goal**: Users can track PO lifecycle, fulfill approved orders, and apply role-aware cancellation rules with complete audit history.

**Independent Test**: Fulfill approved PO, cancel according to role/state rules, and verify terminal-state behavior and timeline visibility.

### Tests for User Story 3 (REQUIRED) ⚠️

- [X] T034 [P] [US3] Add contract tests for POST /purchase-orders/{purchaseOrderId}/fulfill and POST /purchase-orders/{purchaseOrderId}/cancel in backend/tests/contract/purchase-orders.lifecycle.contract.test.ts
- [X] T035 [P] [US3] Add SQLite integration tests for fulfill/cancel authorization and terminal-state guards in backend/tests/integration/purchase-orders.lifecycle.integration.test.ts
- [X] T036 [P] [US3] Add Playwright E2E for lifecycle tracking and cancellation rules in e2e/playwright/us3-lifecycle.spec.ts

### Implementation for User Story 3

- [X] T037 [P] [US3] Implement status-history repository and persistence helpers in backend/src/repositories/purchase-orders/PurchaseOrderStatusHistoryRepository.ts
- [X] T038 [US3] Implement fulfill/cancel lifecycle service methods with role checks in backend/src/services/purchase-orders/PurchaseOrderLifecycleService.ts
- [X] T039 [US3] Implement fulfill and cancel routes/controllers in backend/src/api/purchase-orders/lifecycleRoutes.ts
- [X] T040 [US3] Implement PO detail page with lifecycle timeline and actions in frontend/src/pages/purchase-orders/PurchaseOrderDetailPage.tsx
- [X] T041 [US3] Implement frontend edit-lock behavior for submitted/approved orders in frontend/src/components/purchase-orders/PurchaseOrderEditor.tsx

**Checkpoint**: All user stories are independently functional and testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improve quality across stories and validate readiness.

- [X] T042 [P] Update OpenAPI examples and add API usage notes in specs/001-purchase-order-management/contracts/purchase-orders.openapi.yaml and docs/api/purchase-orders.md
- [X] T043 [P] Add targeted unit tests for service edge cases in backend/tests/unit/purchase-orders.service.unit.test.ts and backend/tests/unit/approval.service.unit.test.ts
- [X] T044 [P] Add Playwright responsive layout regression tests in e2e/playwright/responsive-layout.spec.ts
- [X] T045 Run quickstart scenarios and document outcomes in specs/001-purchase-order-management/quickstart-validation.md
- [X] T046 Perform query/performance cleanup for PO read/write hotspots in backend/src/repositories/purchase-orders/PurchaseOrderRepository.ts

---

## Phase 7: User Story 2 - Search and Browse Orders (Priority: P1) 🎯 MVP UI

**Goal**: Buyers and operations users can land on a dashboard-style orders page, search purchase orders, and inspect compact status-rich rows without opening a detail view first.

**Independent Test**: Load the orders page, type a search term, and verify the table filters to matching rows while status badges and summary fields remain visible at desktop and mobile widths.

### Tests for User Story 2 (REQUIRED) ⚠️

- [X] T047 [P] [US2] Add contract tests for GET /purchase-orders list and search filters in backend/tests/contract/purchase-orders.list.contract.test.ts
- [X] T048 [P] [US2] Add SQLite integration tests for list ordering and search filtering in backend/tests/integration/purchase-orders.list.integration.test.ts
- [X] T049 [P] [US2] Add Playwright E2E for dashboard load, search, and row filtering in e2e/playwright/us2-search-orders.spec.ts

### Implementation for User Story 2

- [X] T050 [P] [US2] Implement purchase-order list/query repository methods in backend/src/repositories/purchase-orders/PurchaseOrderRepository.ts
- [X] T051 [US2] Implement list/search service orchestration and GET /purchase-orders route handling in backend/src/services/purchase-orders/PurchaseOrderService.ts and backend/src/api/purchase-orders/routes.ts
- [X] T052 [P] [US2] Extend frontend purchase-order API and context for dashboard list loading and search state in frontend/src/services/purchase-ordersApi.ts and frontend/src/context/PurchaseOrderContext.tsx
- [X] T053 [US2] Implement the dashboard shell, search field, compact orders table, and status badges in frontend/src/components/layout/AppShell.tsx and frontend/src/pages/purchase-orders/OrdersDashboardPage.tsx
- [ ] T054 [P] [US2] Update responsive layout regression coverage for the dashboard search experience in e2e/playwright/responsive-layout.spec.ts

**Checkpoint**: User Story 2 is independently functional and testable.

---

## Phase 8: User Story 3 - Create Purchase Order From Modal (Priority: P1) 🎯 MVP UI

**Goal**: Buyers can click a primary Create Purchase Order button on the dashboard, open a modal, enter draft data, and save or cancel without leaving the orders page.

**Independent Test**: Open the create modal from the dashboard, enter valid order data, save a draft, and confirm the modal closes and the new order is reflected in the orders table.

### Tests for User Story 3 (REQUIRED) ⚠️

- [X] T055 [P] [US3] Add Playwright E2E for modal open, save, and cancel flows in e2e/playwright/us3-create-modal.spec.ts
- [X] T056 [P] [US3] Add frontend render coverage for the dashboard modal entry point in frontend/tests/app.smoke.test.ts

### Implementation for User Story 3

- [X] T057 [P] [US3] Implement a reusable purchase-order create modal component in frontend/src/components/purchase-orders/PurchaseOrderCreateModal.tsx
- [X] T058 [US3] Wire the dashboard create button to open the modal and save drafts through the existing create flow in frontend/src/pages/purchase-orders/OrdersDashboardPage.tsx and frontend/src/context/PurchaseOrderContext.tsx
- [X] T059 [US3] Reuse the line-item editor and status badge components inside the modal-backed dashboard flow in frontend/src/components/purchase-orders/LineItemsEditor.tsx and frontend/src/components/purchase-orders/StatusBadge.tsx
- [X] T060 [US3] Update the root app composition so the dashboard becomes the primary entrypoint and detail views remain secondary in frontend/src/App.tsx and frontend/src/components/layout/AppShell.tsx

**Checkpoint**: User Story 3 is independently functional and testable.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Validate the new dashboard/search/modal UI and keep contract documentation aligned with the added list endpoint.

- [ ] T061 [P] Update OpenAPI examples and API usage notes for purchase-order listing in specs/001-purchase-order-management/contracts/purchase-orders.openapi.yaml and docs/api/purchase-orders.md
- [ ] T062 [P] Add focused frontend unit coverage for dashboard search state and modal cancel/save edge cases in frontend/tests/dashboard.test.ts
- [ ] T063 [P] Run quickstart scenarios for dashboard search and modal creation, then document outcomes in specs/001-purchase-order-management/quickstart-validation.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies, can begin immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1 and blocks all user stories.
- **Phase 3 (US1)**: Depends on Phase 2.
- **Phase 4 (US2)**: Depends on Phase 2 and integrates with US1 submission behavior.
- **Phase 5 (US3)**: Depends on Phase 2 and lifecycle states established in US1/US2.
- **Phase 6 (Polish)**: Depends on completion of all desired user stories.
- **Phase 7 (US2 Search/Browse)**: Depends on Phase 2 and can be built in parallel with approval/lifecycle work once the backend list surface exists.
- **Phase 8 (US3 Modal Create)**: Depends on Phase 2 and the US2 dashboard shell because the modal is opened from the dashboard entry point.
- **Phase 9 (Polish)**: Depends on completion of all desired user stories.

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational phase; no dependency on other user stories.
- **US2 (P1)**: Can start after Foundational phase; only depends on the purchase-order list surface and shared layout components.
- **US3 (P1)**: Can start after US2 or in parallel if the modal is implemented as a dashboard child component, but the dashboard shell should be stable first.
- **US4 (P2)**: Can start after Foundational phase; relies on high-value submitted POs generated by US1 paths.
- **US5 (P3)**: Can start after Foundational phase; uses approved/submitted lifecycle states produced by US1/US4.
- The dashboard list/search work can be developed alongside the modal component once the list API and shared dashboard shell are defined.

### Within Each User Story

- Contract, integration, and E2E tests are written before implementation and must fail first.
- Repository implementations precede service-layer orchestration.
- Service-layer implementations precede API route wiring.
- Frontend integration follows stable backend contracts.

## Parallel Opportunities

- Setup tasks marked [P] (T003-T005) can run concurrently.
- Foundational tasks marked [P] (T008, T010-T012) can run concurrently after DB baseline starts.
- In each user story, contract/integration/E2E tests marked [P] can be developed in parallel.
- Repository tasks marked [P] within each story can run in parallel before service integration.
- Frontend and backend implementation tasks can run in parallel once contracts are stable.

## Parallel Example: User Story 1

```bash
# Contract + integration + E2E tests in parallel:
Task: "T014 [US1] contract tests for create/submit"
Task: "T015 [US1] contract test for get by id"
Task: "T016 [US1] SQLite integration tests for create/submit"
Task: "T017 [US1] Playwright buyer flow"

# Repository implementations in parallel:
Task: "T018 [US1] purchase-order repository"
Task: "T019 [US1] supplier notification repository"
```

## Parallel Example: User Story 2

```bash
# Tests in parallel:
Task: "T026 [US2] approval decision contract test"
Task: "T027 [US2] approval integration tests"
Task: "T028 [US2] approver E2E"

# Backend/frontend split in parallel after service contract is stable:
Task: "T031 [US2] approval API route"
Task: "T032 [US2] approval queue frontend"
```

## Parallel Example: User Story 3

```bash
# Tests in parallel:
Task: "T034 [US3] lifecycle contract tests"
Task: "T035 [US3] lifecycle integration tests"
Task: "T036 [US3] lifecycle E2E"

# Implementation split in parallel:
Task: "T037 [US3] status history repository"
Task: "T040 [US3] PO detail timeline UI"
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup).
2. Complete Phase 2 (Foundational).
3. Complete Phase 3 (US1).
4. Validate US1 independently through contract, integration, and E2E tests.
5. Demo/deploy MVP increment.

### Incremental Delivery

1. Deliver MVP with US1.
2. Add US2 for high-value approval controls and re-validate existing flows.
3. Add US3 for lifecycle completion and operational tracking.
4. Finish with Phase 6 polish and quickstart validation.

### Parallel Team Strategy

1. Team completes Setup and Foundational phases together.
2. After Phase 2:
   - Developer A focuses on backend US1/US2 services and routes.
   - Developer B focuses on frontend US1/US2/US3 pages and context.
   - Developer C focuses on contract/integration/E2E test suites.
3. Integrate per story checkpoints and validate independently.

## Notes

- [P] tasks indicate no dependency conflict and separate-file work.
- [US#] labels map each task to a single user story for traceability.
- Every task includes an explicit file path to support immediate execution.
- Contract + SQLite integration tests are mandatory per constitution and spec.
