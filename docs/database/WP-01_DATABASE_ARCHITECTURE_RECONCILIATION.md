# WP-01 Database and Architecture Reconciliation Register

**Status:** In progress — design-level reconciliation only  
**Work package:** WP-01 — Architecture and Database Foundation  
**Last reviewed:** 2026-12-21  
**Branch:** development

## 1. Purpose and precedence

This register records consistency checks across the logical database schema, detailed data dictionaries and architecture specifications. It is not evidence of application implementation or testing.

Use the following document responsibilities:

1. `DATABASE_SCHEMA.md` — high-level entity inventory and relationships.
2. `DATA_DICTIONARY.md` — canonical field names, types, required conditions and field-level validation for core/system/portfolio/WBS/scheduling/progress/identity/document entities.
3. `PROJECT_CONTROLS_DATA_DICTIONARY.md` — detailed fields for risks, issues, deliverables, change requests, budgets, cost transactions and reports.
4. Focused architecture documents — authoritative behavior and calculation rules for progress, calendar/scheduling, identity/security, document isolation, backup/recovery and operation journal.

The schema's abbreviated “key fields” lists are summaries, not complete physical column specifications. Do not treat an omitted summary field as permission to omit a field defined in the detailed dictionary. Before implementation, produce one versioned physical sheet/table specification from the canonical dictionaries and resolve every open item below.

## 2. Reconciliation findings

| ID | Area | Finding | Action / status |
|---|---|---|---|
| DBR-01 | Role templates | The original schema described a fixed set of five roles and the data dictionary constrained Role_Name to those five values. This conflicted with Administrator-configurable feature/action access and reusable role templates. | Corrected in the schema and data dictionary: Roles now represents reusable templates, built-in defaults are retained, and Administrator-managed custom templates are allowed. Individual permissions and user overrides remain the actual configurable controls. |
| DBR-02 | Portfolio ownership | The schema summary places Portfolio_ID on Projects, while the detailed Projects dictionary treats portfolio assignment as a design decision/conditional field. | Open. Confirm whether every project must belong to exactly one portfolio, or whether unassigned projects are permitted. Do not infer from the abbreviated schema. |
| DBR-03 | Progress fields | The WBS schema summary lists Weight on hierarchy entities, while the detailed dictionary makes Weight conditional and the progress framework requires weights only for selected manual-weighted roll-ups or an explicitly chosen weighting basis. | Consistent when interpreted together: Weight is not universally required. Retain the conditional rule; do not add a competing Progress field to WBS records. |
| DBR-04 | Calendar versioning | The schema summary lists Effective_From and Calendar_Status; the scheduling design also requires controlled effective history and immutable calendar versions. | Partially aligned. Confirm whether Effective_To is required as a stored field or whether immutable versions plus status/history fully represent effective periods. |
| DBR-05 | Baseline approvals | Baseline_Approvals stores events, while baseline approver authority and separation-of-duties rules remain subject to reconciliation with Project Lead approval permissions. | Open. No approver role or self-approval exception is finalized here. |
| DBR-06 | Document register | Project-controls dictionary contains a legacy compact Project_Documents reference but explicitly says it is superseded by the canonical document/version/access-event model in the core data dictionary and security design. | Consistent only if the superseded definition is not implemented. Use one canonical document register and immutable versions; keep Drive private and delivery feasibility gated. |
| DBR-07 | Operation journal | The schema and core dictionary both define Operation_Journal and append-only Operation_Events, with idempotency and recovery safeguards. | Consistent at design level. Multi-sheet atomicity is not provided; isolated interruption/recovery evidence remains pending. |

## 3. Canonical hierarchy

The target hierarchy remains exactly:

**Project → Module → Activity → Task → Sub-Task**

The Project is the root record; it is not a separate WBS table. Each child must resolve through its parent chain to the same project. Legacy names are migration-source references only and must not appear as target entities.

## 4. Important implementation safeguards

- Project_Members stores membership only. User_Roles stores scoped role-template assignments. Do not put Role_ID in Project_Members.
- Feature visibility is not authorization. Every protected read/write must be authorized server-side using verified identity, account state, membership, feature/action permission, record scope and workflow state.
- A user with no applicable Allow is denied. A direct Deny wins over inherited Allow. Client view-only safeguards cannot be overridden.
- Weight is conditional, not universally mandatory. Never substitute equal weights unless explicitly selected.
- Progress observations and calculation history preserve input/result provenance; do not add a second authoritative Progress field to WBS rows.
- Calendar and baseline versions are immutable after activation/approval or reference; changes create new versions.
- Project and parent-child relationships must be checked server-side. Sheets does not enforce relational foreign keys.
- Drive file IDs are locators, not authorization. Keep central Drive content private; no public links.
- Operation journal detects partial multi-sheet operations but does not create transaction atomicity.
- Preserve stable IDs and append-only history; ordinary Delete should not erase audit/history.

## 5. Items still required before WP-01 exit

1. Resolve DBR-02 portfolio assignment cardinality.
2. Resolve DBR-04 calendar effective-period representation.
3. Resolve DBR-05 baseline approver authority and self-approval/separation of duties.
4. Produce final physical table/column specification from the detailed dictionaries, including data types, unique constraints, indexes/lookup strategy, required/conditional rules, retention and migration treatment.
5. Reconcile all entity relationship cardinalities and cascade/archive behavior.
6. Complete synthetic identity, document isolation, capacity/concurrency and operation-recovery feasibility evidence.
7. Complete the formal WP-01 Exit Audit and obtain user acceptance.

## 6. Evidence boundary

This review is a source-document consistency review only. It is not a schema migration, application test, capacity test, security proof, deployment or production validation. No application source code or live data was changed by this reconciliation.


## 7. User-confirmed decision closure (2026-12-21)

- **DBR-02 / DEC-027 — Resolved:** Every Project belongs to exactly one Portfolio. `Projects.Portfolio_ID` is mandatory and must reference one existing Portfolio in the same organization. Unassigned and multi-portfolio projects are not supported in the initial design. Reassignment is controlled and audited.
- **DBR-04 / DEC-028 — Resolved:** Calendar versions have explicit inclusive `Effective_From` and `Effective_To`; only the current open-ended version may have a blank end date. Periods must not overlap. Schedule calculations and baselines retain the exact calendar version used, whose effective period must cover the governed schedule dates.
- **DBR-05 / DEC-029 — Resolved:** An independent second-person baseline approver is not mandatory. The submitter may also approve when explicitly granted the project-scoped Approve Baseline permission and the baseline is in Submitted state. Submitter/approver identity and timestamps remain audited.

These resolve the three previously open decisions at design level only. They do not close WP-01. The physical table/column specification, relationship/cascade reconciliation and outstanding identity, document, capacity and recovery feasibility evidence remain open.


## 8. Physical sheet mapping — first draft (2026-12-21)

Added `docs/database/PHYSICAL_DATABASE_SPECIFICATION.md`, a first-pass physical mapping of the logical model to 44 Google Sheets worksheet/table names. It records primary keys, known uniqueness rules, main lookup paths, relationship/archive policy, server-side validation and implementation blockers. It explicitly states that Sheets has no native relational indexes, foreign keys or multi-sheet transactions; listed lookup paths are application query patterns, not physical indexes.

The mapping is deliberately a draft, not an implementation-ready schema. Outstanding items include the idempotency composite key, effective-period overlap rules for permission/method assignments, WBS sequence uniqueness, dependency duplicate semantics, retention periods, and complete field-by-field validation/type reconciliation. The core and project-controls dictionaries remain authoritative for detailed field definitions. No workbook or application code was created.


## 9. Consolidated physical column register (2026-12-21)

Created `docs/database/PHYSICAL_COLUMN_REGISTER.md` from the two canonical data dictionaries. It covers 44 tables, 438 logical field rows and 442 separate physical columns after expanding grouped pairs such as Created_By/Created_At into individual columns. Each physical column has an order, field name, source type, required flag and source validation rule. The register is an implementation aid, not approval of any source rule still marked Proposed or open. Safe maximum lengths, numeric precision, JSON/snapshot storage limits, retention and some polymorphic validations still require review.
