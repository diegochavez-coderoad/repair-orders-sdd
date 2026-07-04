# Research: Purchase Order Management System

## Decision 1: Use Express.js for REST API layer
- Decision: Use Express.js as the backend HTTP framework.
- Rationale: The requested stack explicitly requires Express.js, and it supports straightforward REST endpoint construction that can align with existing codebase patterns.
- Alternatives considered:
  - Fastify: good performance and typing, but does not match requested stack.
  - NestJS: adds framework-level abstraction beyond requested architecture.

## Decision 2: Use SQLite with repository-backed access
- Decision: Use SQLite as primary persistence with repository interfaces for data access.
- Rationale: Constitution mandates real SQLite integration testing, while requested architecture requires a repository layer.
- Alternatives considered:
  - Service-level direct SQL calls: simpler but conflicts with requested repository architecture.
  - In-memory mocks: rejected by constitution for integration validation.

## Decision 3: OpenAPI-first contract workflow
- Decision: Author and maintain OpenAPI 3.1 contract in specs contracts folder, then implement endpoints to satisfy it.
- Rationale: Constitution requires REST + OpenAPI, and clarified workflow requires contract tests before implementation.
- Alternatives considered:
  - Code-first API docs generation: can drift from intended contract behavior.
  - Post-implementation documentation: violates contract-first and increases rework.

## Decision 4: Single-step approval for totals above $10,000
- Decision: Require exactly one approver decision for POs with total expected value > $10,000.
- Rationale: Clarified requirement from stakeholder, aligns with governance controls while minimizing process complexity.
- Alternatives considered:
  - Multi-step approval tiers: deferred to future iterations as policy complexity is not currently required.

## Decision 5: Immutable submitted/approved order contents
- Decision: Disallow edits to line items, quantities, and expected prices once PO leaves Draft.
- Rationale: Clarified requirement enforces auditability, deterministic approval basis, and reduced workflow complexity.
- Alternatives considered:
  - Re-approval on edit: valid pattern, but higher complexity and out of scope for v1.
  - Free-form edits after submission: unacceptable control/audit risk.

## Decision 6: Supplier notification via email only in v1
- Decision: Send email notification on PO submission using Nodemailer with transport stub for v1; if delivery fails, record failure and retry.
- Rationale: Clarified requirement specifies email-only channel, and requested stack explicitly includes Nodemailer stub.
- Alternatives considered:
  - In-app notifications: requires supplier portal assumptions not in scope.
  - Webhooks: adds integration overhead and operational complexity.

## Decision 7: Test strategy with Vitest + Playwright
- Decision: Implement tests in this order: contract tests -> Vitest integration tests (real SQLite) -> Vitest unit tests -> Playwright end-to-end tests.
- Rationale: Requested stack mandates Vitest and Playwright while constitution requires contract-first and real SQLite integration coverage.
- Alternatives considered:
  - Unit-only strategy: insufficient for lifecycle and UI workflow validation.
  - Mock-heavy integration strategy: rejected by constitution.

## Decision 8: Dependency discipline
- Decision: Keep dependency set minimal to requested libraries only (Express, React, OpenAPI tooling, Nodemailer, Vitest, Playwright) and avoid additional architectural frameworks.
- Rationale: Constitution requires dependency discipline; requested architecture is achievable without queue engines or heavy state libraries.
- Alternatives considered:
  - Job queue infrastructure: useful at higher scale, but unnecessary complexity for current scope.

## Decision 9: React frontend with Context state management
- Decision: Build a React TypeScript frontend and use React Context for purchase-order workflow state (list/detail/create/submit transitions).
- Rationale: Requested architecture explicitly calls for React Context and responsive UI consistent with existing design system.
- Alternatives considered:
  - Redux or Zustand: capable, but unnecessary additional dependency/abstraction for current scope.
  - Local component state only: can become fragmented for cross-page workflow coordination.
