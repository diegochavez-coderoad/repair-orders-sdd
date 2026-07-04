<!--
Sync Impact Report
- Version change: template placeholders -> 1.0.0
- Modified principles:
	- Placeholder Principle 1 -> I. Library-First Architecture
	- Placeholder Principle 2 -> II. TypeScript-First Type Safety
	- Placeholder Principle 3 -> III. Test-Driven Development (Non-Negotiable)
	- Placeholder Principle 4 -> IV. Integration Over Mocks (Real SQLite)
	- Placeholder Principle 5 -> V. Simplicity Over Abstraction
	- Added: VI. REST API Contract with OpenAPI
	- Added: VII. Minimal Dependency Policy
- Added sections:
	- Technical Standards
	- Delivery Workflow & Quality Gates
- Removed sections:
	- None
- Templates requiring updates:
	- ✅ updated: .specify/templates/plan-template.md
	- ✅ updated: .specify/templates/spec-template.md
	- ✅ updated: .specify/templates/tasks-template.md
	- ⚠ pending: .specify/templates/commands/*.md (directory not present)
- Follow-up TODOs:
	- None
-->

# OctoCAT Supply Chain Constitution

## Core Principles

### I. Library-First Architecture
All business capabilities MUST be implemented as reusable libraries before
application-level composition. Each library MUST expose a clear API,
maintain isolated tests, and include concise usage documentation. Teams MUST
reuse existing internal libraries when fit-for-purpose before creating new ones.
Rationale: library-first design improves maintainability, portability, and
delivery speed through reuse.

### II. TypeScript-First Type Safety
Production code for this application MUST be written in TypeScript with strict
type checking enabled. Public interfaces, domain models, and API contracts MUST
use explicit types; untyped boundaries MUST be isolated and documented.
Rationale: strong static typing reduces runtime defects and protects evolving
supply chain workflows.

### III. Test-Driven Development (Non-Negotiable)
Development MUST follow Red-Green-Refactor. Tests MUST be authored and reviewed
before implementation, MUST fail for the intended reason, and MUST pass only
after minimal production code is introduced. Contract tests for API behavior
MUST exist before endpoint implementation begins.
Rationale: TDD enforces requirement clarity and prevents regressions.

### IV. Integration Over Mocks (Real SQLite)
Integration tests MUST validate real component interactions using a real SQLite
database instance. Mocks MAY be used only for external systems that cannot be
executed locally, and such use MUST be justified in the plan. Data access,
transactions, and schema behavior MUST be validated in integration tests.
Rationale: real integration catches failures that mocked persistence hides.

### V. Simplicity Over Abstraction
Teams MUST prefer direct framework capabilities over custom abstraction layers.
Indirection, wrappers, and patterns beyond immediate need MUST NOT be introduced
without a documented, measurable justification. Architectural decisions MUST
optimize for readability and operability by default.
Rationale: simpler systems are easier to change, debug, and onboard.

### VI. REST API Contract with OpenAPI
HTTP services MUST follow RESTful resource-oriented design and MUST publish an
OpenAPI specification that matches implemented behavior. Contract updates MUST
occur in the same change set as code updates, and contract tests MUST validate
documented request/response semantics.
Rationale: explicit contracts improve interoperability and safer integrations.

### VII. Minimal Dependency Policy
New third-party dependencies MUST be evaluated before adoption for necessity,
maintenance health, security posture, and bundle/runtime impact. Additions MUST
include documented justification in the plan and lockfile updates in the same
change. Unused dependencies MUST be removed promptly.
Rationale: dependency discipline lowers security risk and operational complexity.

## Technical Standards

- Runtime and application layers MUST use TypeScript.
- Data-layer integration tests MUST execute against real SQLite.
- APIs MUST provide and maintain OpenAPI documentation.
- New dependencies MUST pass documented evaluation before merge.
- Proposed abstraction layers MUST include explicit complexity justification.

## Delivery Workflow & Quality Gates

1. Define or update OpenAPI contracts for impacted endpoints.
2. Author contract and integration tests first; confirm failing state.
3. Implement minimal code to satisfy tests while preserving library reuse.
4. Refactor for clarity without weakening test coverage or type guarantees.
5. Verify end-to-end behavior against SQLite-backed integration tests.
6. Review dependency changes and architecture choices against this constitution.

## Governance

This constitution is the highest-priority engineering policy for OctoCAT Supply
Chain. All plans, specs, tasks, and pull requests MUST demonstrate compliance.

Amendment procedure:
1. Submit a proposed amendment with rationale and impacted artifacts.
2. Obtain approval from at least one project maintainer.
3. Update dependent templates and guidance files in the same change.
4. Record version and amendment date updates in this document.

Versioning policy:
- MAJOR: incompatible governance changes or principle removals/redefinitions.
- MINOR: new principle or materially expanded mandatory guidance.
- PATCH: wording clarifications, typo fixes, and non-semantic refinements.

Compliance review expectations:
- Every feature plan MUST pass a constitution gate before implementation.
- Every task set MUST include contract and SQLite-backed integration coverage.
- Every review MUST verify OpenAPI sync, TypeScript discipline, simplicity, and
	dependency justification where applicable.

**Version**: 1.0.0 | **Ratified**: 2026-07-03 | **Last Amended**: 2026-07-03
