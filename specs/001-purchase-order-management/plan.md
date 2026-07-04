# Implementation Plan: Purchase Order Management System

**Branch**: `001-purchase-order-management` | **Date**: 2026-07-03 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-purchase-order-management/spec.md`

## Summary

Deliver a RESTful purchase-order workflow for branch buyers and approvers,
including Draft-to-Fulfilled lifecycle management, single-step approval for
orders over $10,000, supplier email notifications on submission, and strict
post-submission immutability (cancel-and-recreate). Implementation will use a
TypeScript full-stack architecture: Express.js REST backend, SQLite persistence
through a repository layer, service-layer workflow orchestration, and a React
frontend with Context-based state management and responsive UI patterns.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode), Node.js 22 LTS

**Primary Dependencies**: Express.js (REST API), SQLite driver (repository
backing store), React + React DOM (frontend), OpenAPI/Swagger tooling (API
documentation), Nodemailer (email notification stub), Vitest, Playwright

**Storage**: SQLite (single primary database for app and integration tests),
accessed through repository interfaces

**Testing**: Vitest (unit/integration), contract tests against OpenAPI schemas,
Playwright (E2E), integration tests against real SQLite

**Target Platform**: Linux-based service runtime (local dev on macOS)

**Project Type**: Full-stack web application (Express backend + React frontend)

**Performance Goals**: PO create/submit p95 < 300ms; status retrieval p95 <
200ms; notification enqueue within 10s of submission; PO list/detail UI first
contentful render < 2s on baseline branch-office network

**Constraints**: No line-item or price edits after submission; approval
required only for totals > $10,000; email-only supplier notification in v1;
repository and service layers required; responsive UI aligned with existing
design system patterns; minimal dependencies and framework-native design

**Scale/Scope**: Initial rollout for tens of branches; expected volume up to
~5,000 POs/month with moderate concurrent usage

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Library-first impact assessed (domain logic in reusable libraries under
      backend/src/services and backend/src/repositories before route wiring)
- [x] TypeScript strict typing approach defined for all public interfaces
- [x] Contract tests and integration tests planned before implementation tasks
- [x] Integration strategy uses real SQLite; mock usage is explicitly justified
- [x] Design prefers framework-native patterns; extra abstractions are justified
- [x] REST resources and OpenAPI contract update scope identified
- [x] New dependency additions include necessity and risk evaluation

**Post-Design Re-check (Phase 1)**: PASS
- Research, data model, quickstart, and OpenAPI contract preserve all seven
      constitution principles with one documented and justified complexity
      exception (repository abstraction).

## Project Structure

### Documentation (this feature)

```text
specs/001-purchase-order-management/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── purchase-orders.openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── api/
│   │   ├── purchase-orders/
│   │   ├── approvals/
│   │   └── notifications/
│   ├── services/
│   │   ├── purchase-orders/
│   │   ├── approvals/
│   │   └── notifications/
│   ├── repositories/
│   │   ├── purchase-orders/
│   │   ├── approvals/
│   │   └── notifications/
│   ├── db/
│   │   ├── migrations/
│   │   └── sqlite/
│   └── types/
└── tests/
      ├── contract/
      ├── integration/
      └── unit/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── context/
│   ├── services/
│   └── types/
└── tests/

e2e/
└── playwright/
```

**Structure Decision**: Use a single backend service with clear separation
between Express route handlers, service-layer workflow logic, and repository
data access, plus a React frontend using Context for PO workflow state. This
follows the requested architecture while preserving constitution constraints via
explicit justification of the repository abstraction.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Repository layer abstraction | Requested architecture requires repository pattern for data access consistency and test seams across backend modules | Direct SQLite access in services is simpler, but does not satisfy requested architecture and increases query duplication risk across services |
