# WP-01 Work Package Exit Audit

**Work package:** WP-01 — Architecture and Database Foundation  
**Audit status:** Prepared and submitted — user acceptance pending  
**Audit date:** 2026-12-22  
**Auditor/reviewer:** Pending  
**User acceptance:** Pending

## 1. Purpose

Verify that WP-01 deliverables are complete, meet their acceptance criteria and have sufficient evidence before WP-02 begins.

## 2. Deliverable checklist

| ID | Deliverable | Evidence | Status |
|---|---|---|---|
| WP01-D01 | Architecture baseline | `docs/architecture/WP-01_ARCHITECTURE_BASELINE.md` | Draft |
| WP01-D02 | Logical database schema, including baseline snapshots and proposed approval/EVM rules | `docs/database/DATABASE_SCHEMA.md` | Updated draft |
| WP01-D03 | Core data dictionary and proposed calculation rules | `docs/database/DATA_DICTIONARY.md` | Updated draft |
| WP01-D04 | Project controls data dictionary | `docs/database/PROJECT_CONTROLS_DATA_DICTIONARY.md` | Draft |
| WP01-D05 | Zero-cost identity/data-access platform feasibility assessment | `docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md` and related feasibility reviews | Partial; runtime identity/security POC execution transferred to WP-02 |
| WP01-D06 | Zero-cost and resource register | `docs/governance/COST_AND_RESOURCE_REGISTER.md` | Draft |
| WP01-D07 | Backup and recovery design | `docs/governance/BACKUP_AND_RECOVERY_DESIGN.md` | Draft |
| WP01-D08 | WP-01 acceptance and audit record | This document | Pending |
| WP01-D09 | Progress configuration data-model reference | `docs/architecture/PROGRESS_CALCULATION_FRAMEWORK.md` and schema references | Reference only; progress behavior, calculation verification and service implementation transferred to WP-05 |
| WP01-D10 | Permission data-model reference | `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md` and schema references | Reference only; authentication, role/permission design finalization and enforcement transferred to WP-02 |

## 3. Acceptance criteria

| ID | Criterion | Evidence required | Result |
|---|---|---|---|
| AC-01 | Target hierarchy is consistent across the design | Architecture and schema review | Pending |
| AC-02 | Core entities, fields and relationships are defined | Schema and data dictionary | Pending |
| AC-03 | External Google identity approach is proven feasible | Security proof-of-concept results | Pending |
| AC-04 | Server-side role and project access model is defined | Security design and test results | Pending |
| AC-05 | Technology and quotas are compatible with zero additional cost | Cost and resource review | Pending |
| AC-06 | Backup and recovery approach is documented and tested in a safe environment | Recovery test evidence | Pending |
| AC-07 | Data integrity, history and ID rules are documented | Schema review | Pending |
| AC-08 | Risks and dependencies are recorded with owners/dispositions | Risk and dependency review | Pending |
| AC-09 | User approval is recorded for required design decisions | Explicit user approval | Pending |
| AC-10 | Baseline versions preserve frozen work-item planning values and append-only approval history | Review of Baseline_Items, Baseline_Approvals and approved-version protection rules; later non-live verification evidence | Pending |
| AC-11 | Baseline approval transitions and approver separation are defined and authorized | Approved workflow and WP-02 permission design | Pending |
| AC-12 | PV, EV, AC, SV, CV, SPI and CPI rules are defined and suitable for intended project use | Approved calculation specification and non-live examples | Pending |
| AC-13 | Progress entry and weighted roll-up avoid double counting and define missing-weight/status treatment | Approved progress rules and non-live calculation examples | Pending |
| AC-14 | Actual Cost includes only eligible actual transactions and approved linked adjustments, with Project Lead/Administrator approval authority | Approved finance rule, permission design and non-live transaction examples | Pending |
| AC-15 | Multiple selectable progress methods are defined, including duration, quantity, manual percentage, manually assigned weights and automatic weighted roll-up | Method definitions, input rules, mixed-method roll-up rules and non-live examples | Pending |
| AC-16 | Role and user-level access model reflects Project Lead, Management, Team Member, Administrator and Client requirements | Permission matrix, conflict rules and server-side authorization design | Pending |
| AC-17 | Configurable project calendars preserve historical versions used by approved baselines | Calendar/holiday schema and version-retention review | Pending |
| AC-18 | Manual backup and recovery workflow is documented with safe restore safeguards | User-initiated backup/restore procedure and separate test-restore evidence | Pending |
| AC-19 | Selectable progress methods and mixed-method roll-ups are defined and reproducible | Progress framework, method-specific non-live examples and calculation-history review | Pending |
| AC-20 | Administrator can configure per-user feature visibility and actions with scoped server-side enforcement | Permission model, feature/action catalogue, effective-access rules and non-live authorization evidence | Pending |
| AC-21 | Progress method arithmetic, boundary cases, mixed-method roll-ups and invalid-input behavior are specified consistently | `docs/architecture/WP-01_PROGRESS_CALCULATION_VERIFICATION_CASES.md`; design review and later non-live code evidence | Pending |
| AC-22 | Initial progress policy decisions are reviewed, approved and reflected consistently in the framework, schema and tracking records | User/design approval of parent override, automatic weighting bases, quantity review, duration/EV and cancelled/incomplete child rules | Pending |

## 4. Defects and unresolved matters

| ID | Description | Severity | Owner | Disposition |
|---|---|---|---|---|
| WP01-OPEN-01 | External Google identity approach not yet proven | High | Development | Open |
| WP01-OPEN-02 | Google Sheets capacity and concurrency not yet validated | Medium | Development | Open |
| WP01-OPEN-03 | Drive document access isolation not yet proven | High | Development | Open |
| WP01-OPEN-04 | Backup frequency, retention and recovery objectives not agreed | Medium | User/Design | Open |
| WP01-OPEN-05 | Final portfolio/project cardinality not approved | Medium | User/Design | Closed at design-decision level by DEC-027: every Project belongs to exactly one Portfolio; implementation enforcement remains pending |
| WP01-OPEN-06 | Baseline approval authority and workflow permissions require reconciliation | Medium | User/Design | Partially resolved: DEC-029 confirms permission-based submitter self-approval; detailed permission matrix and workflow-specific safeguards remain pending |
| WP01-OPEN-07 | Straight-line PV allocation needs confirmation against project types and financial planning needs | Medium | User/Design | Open |
| WP01-OPEN-08 | Weighted progress roll-up and cancelled-scope treatment are proposed but not approved or demonstrated | Medium | User/Design | Open |
| WP01-OPEN-09 | Signed actual-cost adjustment workflow and Project Lead/Administrator approver permission require detailed design and evidence | Medium | User/Design | Open |
| WP01-OPEN-10 | Selectable progress methods, formulas, mixed-method roll-ups and method-change history are not yet fully specified or demonstrated | High | Development/Design | Open |
| WP01-OPEN-11 | Detailed role/user permission matrix and conflict handling are not yet designed or verified | High | Development/Design | Open |
| WP01-OPEN-12 | Personal Google account ownership model requires identity, continuity and recovery feasibility checks | High | Development | Open |
| WP01-OPEN-13 | Manual backup/restore procedure and storage capacity require safe verification | Medium | Development/User | Open |
| WP01-OPEN-14 | Progress method formulas, weighting bases and mixed-method rules have design-level synthetic cases; application-level non-live verification remains outstanding | High | Development/Design | Open |
| WP01-OPEN-15 | Full feature/action catalogue, user-level override conflict rules and server-side permission enforcement require detailed design and evidence | High | Development/Design | Open |

## 5. Audit conclusion

**Current conclusion: NOT READY FOR EXIT.**

Apply the DEC-042 scope normalization at the end of this document. Only WP-01 architecture/database foundation, foundational integrity, zero-cost platform feasibility, capacity/concurrency feasibility, backup/recovery feasibility and the formal exit record are current WP-01 closure obligations. Progress, permission enforcement, WBS/scheduling, project-control, finance and reporting implementation are transferred to their owning later WPs and are not WP-01 blockers.

The remaining WP-01 blockers are the genuine foundation feasibility and schema/integrity items identified in the current-scope gate. Existing completed reviews and synthetic evidence must be reused. WP-01 remains open until the bounded criteria pass and the user accepts the exit audit; WP-02 remains gated and WP-09 remains final.

## 6. Approval record

- Auditor/reviewer: Pending
- User acceptance: Pending
- Date: Pending
- Exceptions: None recorded


## Additional WP-01 acceptance criterion

| AC-23 | Project calendar, date arithmetic, dependency constraints, lag, cycle prevention, parent summary dates and calendar-version baseline retention are defined consistently | `docs/architecture/PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md`; design review and later non-live code evidence | Pending |

AC-23 is not passed by the existence of the design document alone. User review/approval and implementation evidence remain outstanding. The document's synthetic examples are not executed application tests.



## Additional WP-01 acceptance criteria — platform feasibility

| AC-24 | External Google identity can be verified server-side using a production-suitable method at zero additional cost, without trusting browser-supplied identity | docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md; isolated synthetic proof-of-concept evidence | Pending |
| AC-25 | External Client data and document access are isolated by server-side project permissions without exposing central Sheets/Drive resources | Security proof-of-concept and isolated document-access evidence | Pending |
| AC-26 | Apps Script/Sheets/Drive capacity and quotas are assessed against an agreed synthetic workload and existing free-account limits | Quota review, workload assumptions and non-live capacity evidence | Pending |

AC-24 through AC-26 are not passed. Current research identifies constraints but does not prove a secure architecture or usable capacity. No deployment, live test or production data access has occurred.


## Additional WP-01 acceptance criterion — document access isolation

| AC-27 | Document metadata, versioning, Client visibility, server-side operation checks, Drive privacy and authenticated file delivery are defined and proven feasible without exposing central Sheets/Drive resources | `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md`, reconciled schema/data dictionary and isolated synthetic POC evidence for DOC-SEC-01 through DOC-SEC-15 | Pending |

AC-27 remains Pending. The design document alone does not prove Apps Script identity propagation or secure server-mediated file transfer. No live or production test has been performed.

## Additional WP-01 acceptance criterion — user database foundation

| AC-28 | User profile, verified external identity links, account lifecycle history, project membership and scoped role/permission assignments are represented consistently without conflating email, identity, membership and role | Database schema/data dictionary, Administrator permission model, identity POC and non-live authorization evidence | Pending |

AC-28 remains Pending. A documented data model is not proof of secure identity verification, session revocation or server-side authorization.


## Additional WP-01 acceptance criterion — manual backup and recovery procedure

| AC-29 | User-initiated backup package, independent manifest, verification checks, safe test restore and explicit production-restore authorization are defined and demonstrated in a non-live environment | `docs/governance/BACKUP_AND_RECOVERY_DESIGN.md`, Backup_Events schema/data dictionary and non-live restore evidence | Pending |

AC-29 remains Pending. The design document is not evidence that a backup or restore has been performed. Backup frequency, retention duration and recovery objectives remain open user decisions.


## Additional WP-01 acceptance criterion — canonical schema reconciliation

| AC-30 | Database schema, field dictionary and supporting design documents use one consistent canonical definition for every table, field, relationship, status and calculation input, with superseded/duplicate definitions explicitly retired | Reconciled `DATABASE_SCHEMA.md`, `DATA_DICTIONARY.md`, project-controls dictionary, progress framework, scheduling design and documented schema review | Pending |

AC-30 remains Pending until the canonical inventory and field-level definitions are fully reconciled and reviewed. This documentation check is not application testing.


**AC-30 reconciliation note:** The legacy generic Permissions table is superseded by the canonical Feature_Catalog + Action_Catalog + Permission_Catalog model. Role_Permissions and User_Permission_Overrides both reference the canonical Permission_ID. No duplicate permission catalogue may be implemented.


**AC-30 progress note:** The main schema inventory has now been aligned with the project-controls dictionary for Risks, Issues, Deliverables, Deliverable_Reviews, Change_Requests, Budgets, Cost_Transactions and Project_Reports. Added field-level definitions for Milestones and Backup_Events. AC-30 remains Pending because the remaining full field/relationship review and security/capacity gates are not yet complete.


## Additional WP-01 acceptance criterion — cross-table integrity

| AC-31 | Every foreign-key and polymorphic relationship has a defined server-side validation rule, same-project/scope checks, uniqueness rule where required, historical retention rule and recoverable multi-record update approach; Google Sheets limitations are explicitly assessed | Cross-table relationship and integrity rules in DATA_DICTIONARY.md, matching schema inventory, and later isolated synthetic feasibility evidence for concurrency/capacity | Pending |

AC-31 remains Pending. Documentation of a rule is not proof that the chosen platform can enforce it safely.


## Additional WP-01 acceptance criterion — Sheets capacity and concurrency feasibility

| AC-32 | Current platform limits are accurately documented; the expected workload and operating thresholds are defined; isolated synthetic evidence demonstrates acceptable latency, quota headroom, concurrent-write integrity and recovery from interrupted multi-sheet operations without paid services | Updated platform feasibility assessment, cost register, workload definition and test evidence from a separate dummy Apps Script project and dummy spreadsheet | Pending |

AC-32 remains Pending. The 20-million-cell Google Sheets ceiling is not a capacity guarantee. No test or production deployment has been performed.


**AC-32 evidence note:** A formal workload sizing and synthetic capacity test plan now exists at docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md. However, workload assumptions, numeric thresholds, row/cell estimate, test environment and execution evidence are still outstanding. AC-32 remains Pending.


## Additional WP-01 acceptance criterion — operation journal and interrupted-write recovery design

| AC-33 | Multi-step write operations have a canonical journal/event schema, idempotency rules, controlled state transitions, partial-failure detection and safe recovery/compensation rules; the design explicitly does not claim multi-sheet transaction atomicity | Operation_Journal and Operation_Events definitions in DATABASE_SCHEMA.md and DATA_DICTIONARY.md; interrupted-write synthetic evidence required before AC-32 can pass | Pending |

AC-33 remains Pending. A documented journal is not proof of correct recovery; isolated synthetic failure/retry testing is required.


**AC-24 / AC-25 / AC-27 / AC-28 security evidence update (2026-12-21):** Added `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md` based on current official Google documentation. The review clarifies ID-token signature/key-rotation, issuer/audience/expiry, `sub`, GIS CSRF, Apps Script request-interface and RPC/content-response constraints. It defines a detailed isolated synthetic test matrix. It does not prove the implementation. AC-24, AC-25, AC-27 and AC-28 remain Pending; no POC or deployment has been performed.


## Additional WP-01 acceptance criterion — Web App and database sharing boundary

| AC-34 | Public Web App availability, authenticated PPCS access, database sharing and private Drive document delivery are distinguished; unauthenticated visitors cannot retrieve protected data; any link-editable database option has its direct-edit bypass risk explicitly documented and accepted or is excluded from production | DEC-025; architecture baseline; identity/document-delivery assessment; synthetic POC evidence; explicit user risk disposition | Pending |

AC-34 remains Pending. The user preference for a Web App link accessible to anyone and a possible Anyone with the link — Editor spreadsheet setting is not production approval. The spreadsheet URL must not be intentionally distributed or exposed by the Web App, but anyone who obtains it can directly edit the spreadsheet and bypass application controls. No actual sharing setting has been changed. Any experiment must use synthetic resources only and must be explicitly authorized.
## Additional WP-01 acceptance criterion — Apps Script deployment access and execution model

| AC-35 | The selected Apps Script Web App access level (logged-in Google users versus anonymous visitors) and execution identity (deployer versus accessing user) are explicitly chosen, documented and proven compatible with verified PPCS identity, server-side authorization and private central data access without additional cost | DEC-026; identity/platform feasibility assessment; isolated synthetic deployment evidence; explicit user selection | Pending |

AC-35 remains Pending. Google documents `ANYONE` as any logged-in Google user and `ANYONE_ANONYMOUS` as any visitor including signed-out users. These settings only control entry to the Web App; neither grants PPCS data permissions. Execution as deployer versus accessing user is a separate setting with different data-access consequences. No deployment or setting change has been made.


## Additional WP-01 deliverable — repository-only synthetic security probe

| ID | Deliverable | Evidence | Status |
|---|---|---|---|
| WP01-D11 | Non-production Apps Script request-surface probe scaffold and safe preparation instructions | `poc/security-identity/README.md`, `Code.gs`, `Index.html` | Prepared; not deployed or executed |

## Additional WP-01 acceptance criterion — probe safety and evidence boundary

| AC-36 | The security probe is isolated from production, exposes no protected data or credentials, does not claim to authenticate or authorize users, and has documented execution/cost gates; any subsequent identity/CSRF/session test must be supported by actual isolated evidence | Repository code review; probe README; later isolated test evidence for any claimed capability | Pending |

**AC-36 status note:** The repository-only scaffold has been added and reviewed at source level. It is intentionally limited to static-shell/server-call and request-shape diagnostics. It does not inspect incoming cookie headers, verify GIS CSRF, validate ID-token signatures, create sessions, enforce permissions or deliver files. It has not been deployed or run. AC-36 remains Pending until the safety review and any required isolated evidence are formally assessed. AC-24, AC-25, AC-27, AC-28, AC-34 and AC-35 remain Pending; this scaffold does not close those gates.

**AC-36 source-review refinement (2026-12-21):** The probe's event parameter field is now explicitly described as an event-parameter-map observation only; it does not prove that a field was supplied in the POST body. It does not inspect headers/cookies or verify CSRF. Added `poc/security-identity/EVIDENCE_LOG_TEMPLATE.md` to prevent unsupported test claims. The probe remains unexecuted and AC-36 remains Pending.

## Additional WP-01 design deliverable — database/architecture reconciliation

| ID | Deliverable | Evidence | Status |
|---|---|---|---|
| WP01-D12 | Cross-document database and architecture reconciliation register | `docs/database/WP-01_DATABASE_ARCHITECTURE_RECONCILIATION.md` | Prepared; open decisions remain |

**Reconciliation note:** Corrected the fixed-five-role description so Roles are reusable templates and Administrator-managed custom templates are supported. Open items include mandatory vs optional portfolio assignment, calendar effective-period representation and baseline approver/self-approval rules. The detailed dictionaries remain the field-level basis; abbreviated schema tables are summaries. This is a document review only, not implementation or test evidence.

## Additional WP-01 design decisions — user confirmed (2026-12-21)

| ID | Decision / criterion | Evidence | Status |
|---|---|---|---|
| AC-37 | Every Project references exactly one existing Portfolio; `Projects.Portfolio_ID` is mandatory and validated server-side | DEC-027; schema/dictionary/reconciliation update | Design decision confirmed; field-level reconciliation pending |
| AC-38 | Calendar versions have explicit inclusive `Effective_From` / `Effective_To` periods aligned with the Project Schedule; periods do not overlap and baselines retain the exact version | DEC-028; calendar design/dictionary update | Design decision confirmed; field-level reconciliation pending |
| AC-39 | Independent second-person baseline approval is not mandatory; submitter may approve if explicitly granted project-scoped Approve Baseline permission | DEC-029; decision log and approval model | Design decision confirmed; field-level reconciliation pending |

These decisions close DBR-02, DBR-04 and DBR-05 only. They do not pass application, security, capacity or recovery acceptance criteria. WP-01 remains in progress; WP-02 remains gated by the full formal exit audit and user acceptance.


## Additional WP-01 physical database specification deliverable (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D13 | Initial physical sheet/table mapping covering the core and project-controls logical inventory | `docs/database/PHYSICAL_DATABASE_SPECIFICATION.md` — 44 logical worksheet/table mappings, primary-key registry, uniqueness rules, lookup patterns, relationship/archive policy and known blockers | Draft prepared; field-level validation and design closure pending |
| AC-40 | Physical mapping reconciles with the canonical dictionaries and does not misrepresent Google Sheets as a relational database | Physical specification v0.1; schema/dictionary references | Partial — mapping prepared; detailed types, constraints, workload and recovery remain unverified |

WP01-D13 and AC-40 are not exit approvals. No spreadsheet workbook has been created, no schema migration or application code has been run, and no capacity/security test has passed.


## Additional WP-01 physical column register deliverable (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D14 | Consolidated ordered physical column register derived from canonical dictionaries | `docs/database/PHYSICAL_COLUMN_REGISTER.md` — 44 tables, 440 logical field rows expanded to 444 physical columns, with field names, types, required flags and validation rules | Draft prepared; detailed type/limit review pending |
| AC-41 | Every physical sheet column has a distinct header; grouped dictionary pairs are expanded; header order is traceable to canonical dictionaries | Physical column register v0.1 and physical database specification | Partial — documentation reconciled; no workbook or migration has been created or validated |

WP01-D14 and AC-41 are documentary outputs only. They do not pass the identity, security, capacity, concurrency or recovery gates.


## Additional WP-01 relationship integrity reconciliation (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D15 | Reconciled cross-table relationship and integrity review, including confirmed cardinalities, polymorphic scope checks, history/archive safeguards and explicit unresolved key rules | `docs/database/WP-01_DATABASE_ARCHITECTURE_RECONCILIATION.md` Section 10; `DATA_DICTIONARY.md` Section 11; `PHYSICAL_DATABASE_SPECIFICATION.md` Sections 3–7 | Documentary review recorded; implementation and independent validation pending |
| AC-42 | The relationship register agrees with the confirmed portfolio/calendar/baseline decisions; every defined relationship has a server-side validation rule; unresolved business-key, effective-period, dependency-duplicate, idempotency and retention rules are explicitly identified rather than guessed | Reconciliation register Section 10; canonical relationship table; physical specification | Partial — document-level review completed; no automated integrity test or synthetic data test has been executed |

**AC-42 limitation:** The review does not prove the Apps Script implementation can enforce these constraints, and it does not close WP-01. Project_Code uniqueness is resolved by DEC-030. Effective-period rules and the operation idempotency composite/fingerprint are now documented, but implementation and synthetic retry/recovery verification remain pending. WBS sibling Sequence_No uniqueness is confirmed by DEC-031; implementation and synthetic validation remain pending. Dependency duplicate/cycle semantics are confirmed by DEC-032; implementation and synthetic verification remain pending; retention periods remain open. No workbook, migration, application code, deployment or live test was created or run.


## DEC-030 — Project Code uniqueness scope (2026-12-21)

**User decision:** Project_Code is unique only within its assigned Portfolio. Different Portfolios may reuse the same code. The canonical business key is (`Portfolio_ID`, `Project_Code`). Duplicate codes within one Portfolio must be rejected. Portfolio reassignment must validate destination-Portfolio uniqueness and be authorized/audited.

**Evidence:** DEC-030 in `docs/governance/DECISION_LOG.md`; `DATA_DICTIONARY.md`; `PHYSICAL_DATABASE_SPECIFICATION.md`; `PHYSICAL_COLUMN_REGISTER.md`; reconciliation register Section 10.

**Audit status:** Business-rule decision closed; documentary alignment updated. Implementation and automated duplicate/reassignment checks remain pending. This does not close WP-01 or satisfy its security/capacity/identity exit gates.


## Additional WP-01 integrity specification — effective periods and retry identity (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D16 | Define inclusive effective-period collision rules for roles, user overrides and progress-method assignments; define operation idempotency composite and same-key/different-intent detection | `DATA_DICTIONARY.md` Sections 2, 8, 11 and 13; `DATABASE_SCHEMA.md`; `PHYSICAL_DATABASE_SPECIFICATION.md`; `PHYSICAL_COLUMN_REGISTER.md` | Documentary design updated; synthetic implementation verification pending |
| AC-43 | The same role/override/method target cannot have ambiguous overlapping active periods; distinct roles/scopes retain intended overlap; operation retries are uniquely scoped and reject same-key/different-intent requests using a server-computed intent fingerprint | Data Dictionary effective-period rules; Operation_Journal + Operation_Events; reconciliation Section 11 | Partial — rules documented; no application code or interrupted-write test has been executed |

**AC-43 limitation:** `Intent_Fingerprint` is a proposed required field and its canonicalization/hash implementation remains to be designed and verified. WBS sibling Sequence_No uniqueness is confirmed by DEC-031; implementation remains pending. Dependency duplicate/cycle semantics are confirmed by DEC-032; implementation and synthetic verification remain pending. Retention periods remain open. This criterion does not close WP-01 or permit WP-02/live testing.


**Physical register structure correction (2026-12-21):** A final structural pass found that several project-controls tables had skipped physical column number 3 even though their field order was complete. The register was corrected so every table's physical columns are numbered consecutively from 1. Field names and their order were unchanged. Table-by-table comparison still confirms all 44 logical tables and 444 physical columns match the canonical dictionaries.


**AC-11 clarification:** DEC-029 resolves the business rule that a baseline submitter may approve the same Submitted version when that verified user has explicit project-scoped Approve Baseline permission; a second approver is not mandatory. AC-11 remains Pending because the full feature/action permission matrix, workflow implementation and server-side authorization evidence are not complete.


## Initial implementation preparation — database initializer (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D17 | First principal source file for safe development database initialization, generated from the reconciled physical column register | `SetupDatabase.gs`; 44 expected worksheets and 444 ordered headers | Source prepared; static and runtime verification pending |
| AC-44 | The initializer offers a no-write preview; creates/resumes only the setup-created development workbook identified by its exact name and Drive description marker; checks that marker before schema inspection; automatically sets and verifies Anyone with the link — Editor; is safe to rerun; preserves existing rows/unexpected tabs; and stops when headers or sharing policy do not match. It does not deploy the Web App or change Drive document sharing. | SetupDatabase.gs: preview, setup, verification, marker guard and Drive sharing helpers | Partial — source review and isolated sharing-helper tests passed; Apps Script execution remains pending |

**AC-44 limitation:** No Google spreadsheet was created by this repository change. The code has not been run in Apps Script. The workbook is created only if the user later runs `setupDatabase()`; it uses existing Google account storage and does not activate a paid service. The initializer is designed to set Anyone with the link — Editor on that development workbook; actual success remains subject to Google Drive/Workspace sharing policy and must be verified at runtime. This is a development schema initializer, not an application backend or production-ready migration engine. It does not implement authentication, authorization, data CRUD, migrations, sample data or Web App deployment.


## DEC-031 — WBS sibling sequence uniqueness (2026-12-21)

| ID | Decision / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D18 | Record user-approved unique non-negative `Sequence_No` among siblings at all four WBS levels | DEC-031; `DATABASE_SCHEMA.md`; `DATA_DICTIONARY.md`; `PHYSICAL_DATABASE_SPECIFICATION.md`; `PHYSICAL_COLUMN_REGISTER.md` | Business rule confirmed; implementation and synthetic validation pending |
| AC-45 | Server-side create/update/reorder operations enforce parent-scoped uniqueness: Project_ID + Sequence_No for Modules; Module_ID + Sequence_No for Activities; Activity_ID + Sequence_No for Tasks; Task_ID + Sequence_No for Sub_Tasks. Values may be reused under other parents; record IDs and approved baseline snapshots remain unchanged by reorder. | DEC-031 and reconciled database specifications | Partial — design documented; no application enforcement or synthetic duplicate/reorder test has been executed |

**AC-45 limitation:** This approval closes the business-rule question only. Google Sheets does not provide native relational unique constraints; the eventual application must validate the correct parent-scoped key server-side and handle concurrent reorder attempts safely. No live test is permitted before WP-09.


## DEC-032 — Dependency duplicate and cycle rules (2026-12-21)

| ID | Decision / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D19 | Record the user-approved dependency uniqueness key and directed-edge/cycle policy | DEC-032; PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md; DATA_DICTIONARY.md; PHYSICAL_DATABASE_SPECIFICATION.md; reconciliation register | Business rule confirmed; implementation source prepared |
| AC-46 | Server-side dependency create/update operations reject duplicate directed endpoint pairs with the same Relationship_Type regardless of Lag_Days; lag changes update the existing dependency; reverse direction is treated as distinct but any cycle-producing edge is rejected; concurrent requests cannot bypass duplicate/cycle validation | DEC-032; DependencyRules.gs; offline synthetic cases DEP-07 to DEP-11 and 4 additional guard cases | Partial — pure validation helper prepared and 21/21 synthetic cases passed in an isolated JavaScript runtime; Apps Script integration and concurrency-safe write enforcement remain pending |

**AC-46 limitation:** Google Sheets has no native relational unique constraint or dependency-cycle constraint. The helper validates a server-supplied snapshot but cannot prevent concurrent requests by itself. The application must re-read and validate inside a suitable server-side critical section, write the change, and append audit history. The helper has not been executed in the Apps Script runtime and is not integrated with Sheets, authentication or authorization. This does not close WP-01, authorize WP-02, or move live testing out of WP-09.


## WP-01 dependency validation source and offline synthetic checks (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D20 | Prepare a pure server-side dependency validation helper and a repeatable offline synthetic test harness without connecting to Google resources | `DependencyRules.gs`; `poc/dependency-rules/README.md`; `poc/dependency-rules/DependencyRules.test.js` | Source prepared; offline synthetic checks executed |
| AC-47 | The helper rejects duplicate directed dependencies regardless of lag, validates same-project eligible endpoints, rejects self and WBS parent/descendant links, supports updating the existing dependency, treats reverse direction as distinct, and rejects cycles | 21 synthetic cases covering valid links, duplicates, lag update, reverse direction, cycle paths, endpoint/scope errors, hierarchy, invalid lag, update identity and a 1,500-edge chain | Partial — 21/21 cases passed in an isolated JavaScript runtime; Apps Script runtime, Sheets integration, authorization, audit logging and concurrent-write protection remain unverified |

**AC-47 evidence boundary:** The checks executed against the helper source in an isolated JavaScript runtime using synthetic in-memory records. This is not an Apps Script runtime test, Google Sheets test, integration test, security proof or live test. The helper does not perform authentication, authorization, data reads/writes, schedule date calculations, calendar lag application, locking or audit events. Server integration must use authoritative server-derived endpoint metadata and concurrency-safe read/validate/write logic. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

## WP-01 scheduling conventions — DEC-033 (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D21 | Record the user's approved initial scheduling conventions and reconcile the scheduling design and programme decision register | DEC-033 in docs/governance/DECISION_LOG.md; approved requirements in Sections 12 and 16 of PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md; updated WP register, reconciliation and session handoff | Complete — design decision recorded |
| AC-48 | Initial scheduling requirements are unambiguous and consistently documented: inclusive whole working-day duration; reject non-working planned dates; one active project calendar version for new planning; FS/SS/FF/SF with non-negative whole-working-day lag; no automatic successor date movement; parent schedule summaries derived from immediate children; critical path deferred | DEC-033 and scheduling design Sections 12 and 16 | Complete — user approval recorded; application implementation and verification remain pending |

**AC-48 boundary:** This is design approval only. No scheduling engine, calendar calculation, impact preview, rescheduling workflow or application validation was implemented or tested by this decision. WP-01 remains in progress. Do not close WP-01 or advance to WP-02 until every exit criterion, evidence item, defect/risk/dependency disposition and required approval is completed and the formal exit audit is accepted. WP-09 remains the only stage for final integrated/live testing and acceptance.


## WP-01 schedule-rules helper preparation — DEC-033 implementation evidence (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D22 | Prepare pure schedule/calendar validation helpers and offline synthetic checks for DEC-033 | `ScheduleRules.gs`; `poc/schedule-rules/ScheduleRules.test.js`; README; scheduling design Section 17 | Complete — source and harness prepared |
| AC-49 | Inclusive working-day calculation, non-working date rejection, calendar effective-period checks, FS/SS/FF/SF impact, no automatic movement, parent roll-up and Project scope are synthetically verified | 31 synthetic cases; `node poc/schedule-rules/ScheduleRules.test.js` | Partial — isolated synthetic checks passed; Apps Script, Sheets, authorization, persistence, concurrency and audit integration unverified |

**AC-49 evidence boundary:** Tests use synthetic in-memory records. They do not prove Apps Script compatibility, Google integration, authorization, concurrency protection, audit persistence, Web App operation or live acceptance. `Working_Weekdays` and `Project_ID` are trusted server-adapter inputs, not browser authority. The helper also checks dependency Project scope and positive calendar version. The current schema has no persisted `Planned_Duration` on Tasks/Sub_Tasks and no planned-date fields on Modules/Activities; no columns were added. Resolve this before integration. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


**AC-49 schema disposition:** The schedule-field difference is not a reason to add columns. The recommended no-schema-change approach is to derive live Task/Sub_Task duration from existing planned dates, calculate Module/Activity summaries from immediate children, and retain calculated duration in the existing Baseline_Items snapshot field. This remains a technical recommendation, not a new business decision. No schema columns were added.


## WP-01 WBS sibling sequence helper preparation — DEC-031 implementation evidence (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D23 | Prepare pure DEC-031 create/update sequence validation and complete sibling reorder planning for all four WBS levels | `WbsSequenceRules.gs`; `poc/wbs-sequence/WbsSequenceRules.test.js`; README | Complete — helper and repeatable test source prepared |
| AC-50 | Reject negative/fractional/string sequence values, same-parent duplicates and malformed existing rows; permit reuse under another parent; plan a complete reorder while preserving IDs and approved baseline snapshots | 31 synthetic cases passed in an isolated JavaScript runtime | Partial — helper behavior synthetically checked; Apps Script/Sheets integration, authorization, lock, safe write/recovery and audit persistence remain unverified |

**AC-50 evidence boundary:** The 31 checks executed against the fetched helper and test source in an isolated JavaScript runtime, not a Node.js process or Apps Script runtime. No Sheets reads/writes or concurrent requests occurred. The helper returns a reorder plan only. Integration must authorize first, load all authoritative siblings, lock and re-read, validate the complete order, apply a safe bounded write/recovery strategy and append audit history. Do not rewrite approved baseline snapshots. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 Project-to-Portfolio integrity helper preparation — DEC-027 / DEC-030 (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D24 | Prepare pure Project-to-Portfolio and portfolio-scoped Project_Code validation | `ProjectRules.gs`; `poc/project-portfolio/ProjectRules.test.js`; README | Complete — helper and repeatable test source prepared |
| AC-51 | Require exactly one existing Portfolio per Project; reject duplicate Project_Code in the same Portfolio; permit reuse across different Portfolios; validate destination code uniqueness on reassignment | 20 synthetic cases passed in an isolated JavaScript runtime | Partial — helper behavior synthetically checked; organization-scope adapter, Apps Script/Sheets integration, authorization, locking, write/recovery and audit persistence remain unverified |

**AC-51 evidence boundary:** 20 checks ran against the fetched helper and test source in an isolated JavaScript runtime, not Node.js or Apps Script. No Sheets reads/writes, organization isolation or concurrent requests were tested. The helper validates the single Portfolio_ID candidate and supplied Portfolio list; the trusted adapter must provide only the authoritative same-organization Portfolio set, authorize, re-read under a lock, persist and audit. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 Apps Script V8 cryptographic verification feasibility finding (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D25 | Update the identity feasibility assessment for the documented Apps Script V8 cryptographic API limitations and define safe next verification gates | Updated platform/identity assessment, identity/document-delivery feasibility assessment and SECURITY_POC_PLAN Section 14; official Google runtime and ID-token verification references | Complete — research finding and stop conditions recorded |
| AC-52 | The identity design must identify a supported method to verify Google ID-token signatures and required claims in the chosen runtime, including key rotation, without tokeninfo-as-production-verifier, browser-trusted identity or unapproved paid services | Official documentation confirms Apps Script V8 lacks standard `crypto` / `SubtleCrypto`; no compatible verifier or zero-cost external verifier has been demonstrated | **Not passed — blocking WP-01 security feasibility item** |

**AC-52 boundary:** This is a documented platform limitation and design-gate update, not a successful authentication proof. A maintained pure-JavaScript verifier or a separate zero-cost verification architecture may be researched, but must pass source review and synthetic positive/negative tests before isolated Apps Script runtime testing. No verifier, OAuth client, deployment or Google resource was created. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 external verifier candidate research — Cloudflare Workers Free (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D26 | Research a possible external token-verification boundary that retains Apps Script data access and meets zero-cost constraints | Official Cloudflare Workers pricing, limits and Web Crypto documentation; updated identity feasibility assessments | Complete — candidate researched only |
| AC-53 | A candidate verifier must support Google ID-token signature verification and claim validation while remaining within a strictly free, fail-closed operating limit; Apps Script retains all PPCS authorization/data duties | Cloudflare Workers Free lists $0/month, 100,000 requests/day, 10 ms CPU/request and native Web Crypto. Paid plan starts at $5/month. No deployment or synthetic runtime proof exists. | **Partial / not approved** — technically plausible candidate only; cost-control setup, account authorization, token verification, key rotation, assertion binding, replay/CSRF, CPU benchmark and end-to-end isolation remain untested |

**AC-53 boundary:** No external account or Worker has been created. Free-tier published pricing is not proof of a user's account eligibility or a production capacity guarantee. Any setup requiring billing activation, payment, paid tier, paid add-on or unclear charges must stop. No auto-upgrade. If free limits are reached, authentication must fail closed. This candidate does not close AC-52 or the identity gate. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 user decision — reject Cloudflare verifier and simplify security (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D27 | Record the user's rejection of Cloudflare Workers Free and re-scope identity feasibility toward the simplest supported Google-native access model | DEC-034; updated platform/identity assessment and SECURITY_POC_PLAN | Complete — decision recorded |
| AC-54 | Keep the security design proportionate while retaining minimum identity, server-side project/permission checks and private database/document access without unapproved external infrastructure | User explicitly rejected Cloudflare and requested basic security; native Google identity feasibility remains unresolved | Partial — scope decision accepted; technical feasibility and safe access model not yet demonstrated |

**AC-54 boundary:** User approval to simplify security is not approval to omit identity verification, server-side authorization or project isolation. No Cloudflare account/Worker or other external verifier is approved. No deployment, sharing-setting change or live test occurred. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 native identity and central-data access boundary (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D28 | Assess the simplest native Apps Script Web App execution modes against external-user identity and private central database access | Official Google Web Apps, Session and Authorization documentation; updated platform and identity feasibility assessments | Complete — documentation assessment |
| AC-55 | Demonstrate a zero-cost native configuration that reliably identifies external Google users and keeps central Sheets/Drive private while all protected access remains server-authorized | Original criterion based on private central data; the user later accepted direct database Editor access under DEC-036. This criterion is superseded for the Sheets database by AC-56; Drive document isolation remains separate. | Superseded — do not use as current database-access gate |

AC-55 boundary: This is a documented feasibility finding, not a live test. The synthetic Apps Script probe remains unexecuted. No Apps Script project, spreadsheet, OAuth client, deployment, sharing change, external service or paid resource was created. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## WP-01 user decision — accept direct database Editor access (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D29 | Record the user's acceptance of direct Editor access to the shared Sheets database and revise the native identity/access feasibility design | DEC-036; revised platform/identity assessment, identity/document-delivery assessment, SECURITY_POC_PLAN and cost register | Complete — decision recorded |
| AC-56 | Demonstrate that a zero-cost Apps Script Web App executing as the accessing user can identify an external Google user after authorization and read/write a shared dummy spreadsheet using that user's own Editor permission, with unpermitted accounts denied and no paid/external identity service | Official Apps Script Web Apps, Session, authorization and SpreadsheetApp documentation; isolated synthetic test evidence still required | Pending — candidate identified, not yet proven |

**AC-56 evidence boundary:** the user has accepted the direct-edit risk for intended PPCS users. That means spreadsheet Editors can bypass Web App permissions and directly view/change the underlying workbook; this limitation must be disclosed and mitigated with backups, integrity checks and recovery. No actual sharing setting, test resource or deployment has been changed/created. AC-56 must be proven with synthetic accounts and a dummy workbook before the architecture is accepted. Drive document access remains separate. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## WP-01 native Apps Script OpenID identity-token feasibility finding (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D30 | Assess the built-in Apps Script OpenID identity-token method as a native route to the stable Google subject identifier without an external verifier | DEC-037; official ScriptApp.getIdentityToken and Google OpenID Connect documentation; revised identity feasibility and POC plan | Complete — documentation finding only |
| AC-57 | Demonstrate in a USER_ACCESSING Web App that ScriptApp.getIdentityToken() represents the actual external accessing user, returns the stable sub claim, and works alongside that user's authorized access to the shared dummy spreadsheet without paid/external identity infrastructure | Isolated synthetic account and dummy-workbook evidence required; no runtime test has been performed | Pending — promising native candidate, not proven |

**AC-57 evidence boundary:** only a token returned directly by ScriptApp.getIdentityToken() inside server-side code may be decoded for this candidate. Do not accept arbitrary browser-supplied tokens, expose/log/persist raw tokens, or claim a verified result until the effective-user mapping is demonstrated. No test resource or deployment has been created. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## WP-01 native identity and shared-database POC source scaffold (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D31 | Prepare a guarded, source-only Apps Script POC for native OpenID identity and per-user access to a shared dummy spreadsheet | poc/native-identity-shared-database/Code.gs, Index.html, appsscript.json, README.md and EVIDENCE_LOG_TEMPLATE.md | Complete — source prepared and statically reviewed |
| AC-58 | POC source must obtain identity only from ScriptApp.getIdentityToken() server-side, avoid exposing/storing raw tokens or personal identifiers, restrict writes to a clearly marked synthetic workbook, and contain no production resources or external verifier | JavaScript syntax parse passed; manifest JSON parse passed; source review confirms token handling and synthetic workbook guards | Partial — source-level checks passed; Apps Script runtime behavior not tested |

**AC-58 evidence boundary:** the source is not deployed or executed. Static parsing does not prove Apps Script runtime compatibility, effective-user identity, workbook permission behavior, or successful writes. No test project, spreadsheet, account or deployment was created. AC-56 and AC-57 remain Pending; WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 database link-sharing clarification (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D32 | Record the user's intended Anyone-with-the-link Editor setting for the Sheets database, with only the Web App URL intentionally distributed | DEC-038; updated identity/security feasibility documents and POC test plan | Complete — decision clarified and risk recorded |
| AC-59 | Synthetic POC reproduces Anyone-with-the-link Editor on a dummy workbook; external test users A/B receive only the Web App URL; USER_ACCESSING identity and bounded workbook read/write behavior are recorded; control account C is denied by the server-side POC allowlist (not by file sharing); direct-link behavior and any resource-key requirement are documented | POC source and evidence log; no runtime evidence yet | Pending |
| WP01-D33 | Add a test-only server-side allowlist to distinguish PPCS application authorization from Google link-sharing permission | POC Code.gs, README and evidence log; source review only | Complete — source prepared |
| AC-60 | POC permits allowlisted synthetic accounts A and B and denies control account C before protected workbook read/write operations; identity is derived server-side; no browser-supplied identity/permission is trusted | Static source review and later synthetic runtime evidence | Pending — source prepared, runtime not tested |

**Acceptance boundary:** DEC-038 and DEC-039 record the user's chosen operating model, not proof of Apps Script runtime behavior and not authorization to change real database sharing settings. Anyone with the spreadsheet URL may be able to edit the workbook directly; this bypasses application permissions and is an accepted residual risk. The control-account denial in AC-60 must be performed by the server-side application allowlist, not by the general anyone-with-link file permission. The POC allowlist is not the production permission engine. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 database setup sharing guard and repeatable offline tests (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D34 | Add an accidental-misconfiguration guard to identify the development workbook created by SetupDatabase.gs and provide repeatable offline tests for its sharing helper | Root SetupDatabase.gs; poc/database-setup/SetupDatabaseSharing.test.js; poc/database-setup/README.md | Complete — source and repeatable harness prepared |
| AC-61 | Verify that the helper sets Anyone with the link — Editor, is idempotent, inspects without writing, rejects a different title or missing setup marker, reports Drive policy failures, and rejects a result that does not match the requested permission | Seven isolated synthetic cases using a mocked DriveApp file; all 7/7 passed | Partial — helper behavior passed in an isolated JavaScript runtime; Node CLI and Apps Script runtime not yet executed |

**AC-61 evidence boundary:** The test uses a mocked Drive file and does not contact Google or change a real permission. The description marker plus exact workbook title is an accidental-wrong-file guard, not a security boundary or cryptographic proof of ownership. A file owner may alter file metadata. The authoritative workbook ID remains in the setup script's private Script Properties. Actual Drive policy, OAuth authorization, Apps Script runtime and Web App access remain unverified. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 database initializer schema/register consistency check (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D35 | Add a repeatable offline check that SetupDatabase.gs contains exactly the canonical physical table names and ordered headers | poc/database-setup/SetupDatabaseSchema.test.js; poc/database-setup/README.md | Complete — test source prepared |
| AC-62 | Verify all table names, ordered headers, duplicate-header absence, sequential column order and the expected 44-table / 444-column totals against PHYSICAL_COLUMN_REGISTER.md | Direct comparison of the current SetupDatabase.gs object and physical register; 44 tables, 444 columns, zero mismatches | Partial — comparison passed in an isolated JavaScript runtime; Node CLI and Apps Script runtime not yet executed |

**AC-62 evidence boundary:** This check compares source and Markdown content only. It does not create a spreadsheet, verify live headers, test Google Sheets behavior, enforce relational constraints or validate migrations. Any future physical-column change must update the canonical register and initializer together, then rerun this test. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 initial progress calculation source component (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D36 | Prepare pure, reusable source functions for the confirmed progress calculation methods without embedding unresolved workflow policy | `ProgressRules.gs`; `poc/progress/ProgressRules.test.js`; `poc/progress/README.md` | Complete — initial source component prepared |
| AC-63 | Verify duration, quantity, manual percentage, manual weighted and automatic weighted arithmetic; reject invalid/missing/incomparable inputs; preserve overruns; require explicit weighting basis; reject duplicate children; and return Not calculable rather than inventing a value | 28 synthetic cases executed against the helper in an isolated JavaScript runtime; all 28 passed | Partial — arithmetic/source behavior passed; Node CLI harness and Apps Script integration remain pending |

**AC-63 evidence boundary:** The helper is pure JavaScript and has no Google Sheets, Drive, identity, authorization, configuration-resolution, workflow, lock, persistence or audit integration. Inputs must be loaded and validated by a trusted server service. The helper does not resolve calendar dates; it accepts whole working-day counts. The proposed initial progress policy in section 9 of PROGRESS_CALCULATION_FRAMEWORK.md remains unapproved. AC-63 does not close progress policy, canonical schema, identity, capacity, document isolation or recovery criteria. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 progress configuration resolution and version pinning review (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D37 | Define deterministic progress-method configuration resolution, including independent leaf and roll-up defaults, item overrides, effective dates and formula-version pinning | PROGRESS_CALCULATION_FRAMEWORK.md section 12; DATABASE_SCHEMA.md section 11A | Complete — design gap and minimal logical correction documented as a proposal |
| AC-64 | Verify the data model can represent separate Project leaf/roll-up defaults, item-specific override precedence, non-overlapping effective periods, per-scope configuration versions and immutable formula-version selection; ensure no physical schema or initializer is changed before acceptance | Existing logical/physical schema comparison identified that the current assignment table lacks Assignment_Scope and Formula_Version; proposed correction documented | Partial — proposal prepared; user acceptance, physical-register update, resolver implementation and synthetic tests remain pending |

**AC-64 evidence boundary:** No physical column, worksheet, initializer or production data was changed. The proposed Assignment_Scope and Formula_Version fields are not yet approved. No configuration resolver or integration code has been added. WP-01 remains open; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance.


## WP-01 approved progress configuration schema correction (DEC-041)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D38 | Apply the approved progress configuration schema correction consistently to the physical register, logical schema and database initializer | DEC-041; PHYSICAL_COLUMN_REGISTER.md; DATABASE_SCHEMA.md section 11/11A; SetupDatabase.gs | Complete — source files updated together |
| AC-65 | Verify the initializer and physical register contain identical ordered headers for all tables, including Assignment_Scope and Formula_Version; verify 44 tables / 446 columns and no duplicate or misordered headers | Direct source comparison executed against current GitHub files: 44 tables, 446 columns, zero mismatches; SetupDatabase.gs and schema test syntax parse passed | Complete — source-level consistency verified |

**AC-65 evidence boundary:** This is a development source/schema change only. No existing Google workbook was migrated or modified. The initializer's existing schema mismatch protection may stop on an older workbook; do not run it against an existing development workbook until a backup-first, non-destructive migration has been designed and authorized. Resolver logic, effective-period conflict checks, method/version lookup and synthetic tests remain pending. WP-01 remains open; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance.


## WP-01 progress configuration resolver source and synthetic verification (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D39 | Implement a pure resolver for effective progress configuration using the approved scope and formula-version schema | `ProgressConfigurationRules.gs`; `poc/progress-configuration/ProgressConfigurationRules.test.js`; README | Complete — isolated resolver source prepared |
| AC-66 | Verify exact item override precedence, non-cascading overrides, Project leaf/roll-up defaults, Task leaf/parent shape, inclusive effective dates, overlap rejection, missing configuration/version, formula-version pinning, method-category compatibility and fail-closed behavior | 24 synthetic tests executed against the actual helper and test body in an isolated JavaScript runtime; 24/24 passed after correcting date-regex escaping, method-category/target-shape validation and test count | Partial — pure resolver behavior passed; Node CLI, Apps Script, Sheets, authorization, lock/concurrency and migration tests remain pending |

**AC-66 evidence boundary:** The resolver accepts only trusted, normalized rows supplied by a future server adapter. The adapter must derive WBS child shape from authoritative records and normalize dates to project-time-zone YYYY-MM-DD strings. The helper does not read/write Sheets, authorize users, enforce sequential version creation, acquire locks, persist configuration, migrate a workbook or append audit history. Existing catalogue versions remain usable by already-active pinned assignments when the catalogue row remains present; `Is_Active` controls availability for new assignment choices. No Google resource or live workbook was used. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## WP01-D40 / AC-67 — Controlled progress configuration assignment writes (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D40 | Prepare a pure write planner for new assignment versions, exact-scope sequencing, overlap prevention and explicit prior-period closure | `ProgressConfigurationWriteRules.gs`; `poc/progress-configuration/ProgressConfigurationWriteRules.test.js`; `poc/progress-configuration/WRITE_PLANNER_README.md` | Complete — source prepared |
| AC-67 | Verify exact target/scope validation, method/formula catalogue availability, sequential version generation, immutable IDs, inclusive periods, overlap and closure handling, retroactive replacement rejection, change reasons and non-mutation | 34 synthetic cases executed against the actual helper and test body in an isolated JavaScript runtime; 34/34 passed; helper and harness syntax parsed | Partial — pure planner verified; Node CLI, Apps Script, Sheets, authorization, lock/concurrency and persistence remain pending |

**AC-67 evidence boundary:** The planner returns an insert row and explicit prior-period close instructions only. It does not persist changes, authorize the actor, verify project/target ownership, lock concurrent writes or append audit history. The future server service must reload rows under a lock and verify the expected previous `Effective_To` before applying the plan.

## WP01-D41 / AC-68 — Backup-first development database migration design (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D41 | Document a safe migration approach for the earlier development database assignment schema | `docs/database/DEVELOPMENT_DATABASE_MIGRATION_PLAN.md` | Complete — design only |
| AC-68 | Define read-only preflight, deterministic mapping for the two new fields, preservation, candidate-first migration, verification, rollback and stop conditions | Old assignment layout reviewed at prior repository revision; scope derives only from target type plus unique catalogue category; formula version derives only from one unique catalogue row; ambiguous mappings and active overlaps block | Partial — no workbook inspected or migrated |

**AC-68 evidence boundary:** The migration document does not authorize Google workbook access or modification. The original remains untouched; any future candidate creation/migration requires explicit approval and confirmation that free storage/quota is sufficient. No migration script has been written or run.

## WP-01 exit gate status after this work

- WP-01 remains **in progress** and is not approved for closure.
- The progress assignment planner is source-level and isolated synthetic evidence only.
- The earlier-schema migration is documented but not executed.
- Native Google identity/shared-database POC, Apps Script/Sheets integration, permission enforcement, server-side locking and other outstanding WP-01 criteria remain open.
- No Work Package transition is authorized. WP-02 remains gated; WP-09 remains the final live testing, verification and acceptance package.



## WP01-D42 / AC-69 — Server-side progress configuration persistence contract (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D42 | Document server-side identity/permission gates, project and target validation, locking, staged writes, recovery, idempotency and audit | `docs/architecture/PROGRESS_CONFIGURATION_PERSISTENCE_CONTRACT.md` | Complete — design only |
| AC-69 | Verify trusted-input boundary, fresh reads under lock, staged Draft/close/activate sequence, recovery at failure points, request deduplication, append-only Security_Audit events and direct-editor limitations | Contract reviewed against current `Security_Audit` and assignment physical schemas | Partial — design only; implementation and runtime evidence pending |

**AC-69 evidence boundary:** The contract does not prove native Google identity, insert the defined `PROGRESS + CONFIGURE` permission pair into the catalogue, implement a server service or protect against direct spreadsheet Editors. The existing external-account identity blocker remains. The shared workbook Editor risk remains explicitly accepted as a design limitation, not application security.

## WP-01 exit gate status after this work

- WP-01 remains **in progress** and is not approved for closure.
- The persistence contract is a design deliverable only; no service or Google Sheets integration has been implemented.
- Native identity feasibility, server-side permission catalogue finalization, data-access architecture, runtime integration, locking/recovery verification and other WP-01 criteria remain open.
- No Work Package transition is authorized. WP-02 remains gated; WP-09 remains the final live testing, verification and acceptance package.



## WP01-D43 / AC-70 — Staged write recovery decision helper (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D43 | Prepare a pure recovery planner for interrupted progress configuration writes | `ProgressConfigurationRecoveryRules.gs`; `poc/progress-configuration/ProgressConfigurationRecoveryRules.test.js` | Complete — source prepared |
| AC-70 | Verify Draft/prior unchanged, Draft/prior closed, Active/prior closed, missing/duplicate rows, unexpected values, audit terminal states, correlation mismatch, overlap and fail-closed handling | 23 synthetic cases executed in isolated JavaScript runtime; 23/23 passed; syntax parsed | Partial — no Node CLI, Apps Script, Sheets or actual recovery execution |

**AC-70 evidence boundary:** The helper only classifies a fresh trusted snapshot. It never writes, changes statuses, closes a prior period, appends audit rows or acquires a lock. The server service must execute a returned action only after fresh reads while holding the script lock.

## WP01-D44 / AC-71 — Progress configuration permission definition (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D44 | Define a dedicated permission pair for changing progress method assignments | `Feature_Code=PROGRESS` paired with `Action_Code=CONFIGURE`; one active Permission_Catalog pair | Complete — design definition |
| AC-71 | Keep configuration authority separate from ordinary progress view/edit/submit and enforce Project scope/membership | Administrator permission model and persistence contract updated; Permission_ID must be resolved from the actual catalogue row | Partial — no catalogue records or runtime authorization implemented |

**AC-71 evidence boundary:** This is a proposed catalogue definition for WP-02. No database permission records were inserted or modified.

## WP-01 exit gate status after this work

- WP-01 remains **in progress** and is not approved for closure.
- The recovery helper is isolated synthetic evidence only; it is not a persistence or recovery service.
- The permission pair is defined but not inserted or evaluated by a running application.
- Identity feasibility, data access, permission catalogue implementation, server integration, locking, staged writes and runtime verification remain open.
- WP-02 remains gated; WP-09 remains reserved for final integrated/live testing, verification and acceptance.


## WP01-D45 / AC-72 — Progress configuration orchestration service (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D45 | Prepare a fail-closed service around the progress write and recovery planners using injected identity, authorization, lock, repository, audit, clock and ID ports | `ProgressConfigurationService.gs`; service test harness | Complete — source only |
| AC-72 | Test staged creation/replacement, version increments, idempotency, actor/request mismatch, identity/account/permission/lock denial, same-key unresolved transaction blocking, recovery classification and partial failure | 17/17 synthetic cases passed in an isolated JavaScript runtime | Partial — no Node CLI, Apps Script, Sheets, real identity, real authorization, concurrency or resource integration |

**AC-72 audit observations:**
- The browser supplies business intent and a correlation ID only. The service does not accept browser-supplied actor, permission, configuration version, status, catalogue rows, current assignments or target child shape.
- Identity must be verified and active. The authorization adapter must resolve the exact `PROGRESS + CONFIGURE` permission and confirm project/target scope. Missing or malformed adapters fail closed.
- The service acquires the injected lock before permission evaluation, idempotency checks, authoritative reads and staged writes.
- A new row is staged as Draft, verified, the explicitly identified prior period is closed when applicable, then the new row is activated and verified. Prepared/committed/recovery-required audit events use the same correlation ID.
- Repeated matching requests return the prior committed result. A reused request ID with a different actor or request descriptor is rejected. Unresolved prepared transactions for the exact configuration key block new writes and are classified by the recovery helper.
- Recovery classification is read-only in this version. The service does not automatically execute repair actions; manual reconciliation remains required.
- The 17 tests use only an in-memory repository and fake lock. They are isolated JavaScript execution evidence, not Node CLI or Apps Script evidence.

**WP-01 exit gate status:** WP-01 remains **open** and is not approved for closure. Native external Google identity and shared-database feasibility, actual authorization catalogue integration, Apps Script/Sheets adapters, migration, concurrency, quota/capacity and other outstanding criteria remain unresolved. WP-02 remains gated. WP-09 remains final integrated/live testing and acceptance. No Work Package transition is authorized.


## WP-01 audit/schema correction — Security_Audit Result enum (2026-12-21)

- Branch-wide source review identified a mismatch in `ProgressConfigurationService.gs`: recovery-required audit events used `Result=ManualReview`, but the physical `Security_Audit.Result` field allows only `Success`, `Denied` and `Failed`.
- Corrected `PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED` to use `Result=Failed`; its `Event_Type` continues to distinguish the recovery-required state, so it remains non-terminal for transaction recovery classification.
- Hardened the common audit-event builder to reject any Result value outside the physical enum before returning an event for persistence.
- Added a regression case for the recovery-required event and a test that invalid `ManualReview` values are rejected. The synthetic test suite now contains 18 cases.
- This is source-level correction only. No Node CLI, Apps Script, Sheets or live tests are claimed. WP-01 remains open; WP-02 gated; WP-09 reserved for final live testing and acceptance. No Google resources, production data, sharing changes, deployments or paid services were used.


## WP-01 service audit append failure cases (2026-12-21)

- Extended the in-memory service harness with controlled audit-event append failures.
- Added a commit-audit failure case: the service must not report COMMITTED if the final commit event cannot be persisted; it attempts a recovery-required event and leaves the prepared event for reconciliation.
- Added a recovery-audit failure case: if the recovery-required event also fails, the service returns INCOMPLETE with an explicit manual-inspection warning and retains the prepared event as the available evidence.
- These cases are added to the harness but have not yet been executed in Node.js or Apps Script. No Google resources or live data are involved. WP-01 remains open; WP-02 gated; WP-09 reserved for final integrated/live testing.

## WP-01 Exit Audit — D46 / AC-73 progress configuration ambiguous-write review (2026-12-21)

**Deliverable:** Source-level retry-classification correction and failure-injection cases for ambiguous repository outcomes.

**Evidence reviewed:**
- ProgressConfigurationService.gs now classifies a matching terminal FAILED event before entering PREPARED recovery. This prevents an ambiguous PREPARED append (which occurs before assignment mutations) from being incorrectly reported as an unresolved write.
- ProgressConfigurationService.test.js now contains 31 synthetic test cases.
- Added persist-then-throw cases for assignment append, prior-period closure, activation, PREPARED audit append, COMMITTED audit append and RECOVERY_REQUIRED audit append.
- Added post-write assignment read-back failure cases and pre-write correlated-audit, key-audit and catalogue read failure cases.
- Tests assert that ambiguous assignment mutations do not claim success, are not blindly replayed, and remain blocked for manual review; a persisted commit is recognized idempotently.

**Acceptance status:** **Partial — isolated synthetic tests passed.** The 31 service cases passed 31/31 in an isolated JavaScript runtime. The companion resolver, write-planner and recovery-planner suites passed 24/24, 34/34 and 23/23 respectively (112/112 total). Node CLI, Apps Script, Sheets, real repository adapter, LockService, concurrency and live integration remain untested.

**Defects / risks / dependencies remaining:**
- No production or development Google Sheets adapter exists.
- Native external-user identity and workbook data-access feasibility remain unresolved.
- Recovery-required cases still require manual inspection; no automated repair is implemented.
- Read-after-write consistency and exact append/update behavior must be proven for any future adapter.
- Broad spreadsheet Editor access remains an accepted direct-edit limitation.

**Approvals:** No new business rule or production authorization is requested or implied by this source-only work.

**Exit decision:** WP-01 remains **OPEN**. This audit entry does not approve WP-01 closure or advancement to WP-02. WP-09 remains the final live testing, verification and acceptance package. No Google resources, sharing changes, deployment, production data access or paid service was used.

## WP-01 Exit Audit — D47 / AC-74 audit-history integrity review (2026-12-21)

**Deliverable:** Source-only service safeguards and synthetic cases for contradictory, duplicate, malformed and mismatched transaction audit records.

**Evidence reviewed:**
- ProgressConfigurationService.gs now classifies duplicate COMMITTED/FAILED terminal events and COMMITTED + FAILED conflicts as MANUAL_REVIEW.
- A COMMITTED retry requires exactly one matching PREPARED event and the same assignment ID. A recovery-required event can coexist with a persisted COMMITTED event after an ambiguous commit append; the committed result is still recognized without another write.
- FAILED + recovery-required conflicts, invalid event results, mismatched resource types/IDs and multiple PREPARED events stop for manual review.
- Malformed or incomplete request descriptors are MANUAL_REVIEW; a valid different request descriptor remains REJECTED.
- Key-scoped audit validation now refuses malformed PREPARED records and conflicting terminal events. The adapter contract explicitly forbids silently filtering out an unclassifiable PREPARED record.
- Added five service tests covering contradictory terminal events, duplicate commits, malformed key-scoped PREPARED details, conflicting key history and malformed correlated details.
- Service harness: 36/36 passed. Resolver 24/24, write planner 34/34 and recovery planner 23/23 also passed; 117/117 total in an isolated JavaScript runtime.

**Acceptance status:** **Partial — isolated synthetic tests passed.** Node CLI, Apps Script, Sheets, actual repository adapter, LockService, concurrency and live integration remain untested.

**Defects / risks / dependencies remaining:**
- No Google Sheets repository adapter exists.
- Native external-user identity and workbook data-access feasibility remain unresolved.
- Key-scoped repository reader must surface malformed PREPARED rows or return an explicit error; adapter behavior is not implemented or verified.
- Recovery-required transactions still require controlled manual inspection; automatic recovery writes are not implemented.
- Direct spreadsheet Editors can bypass application checks and audit controls.

**Approvals:** No new business rule, Google resource creation, sharing change, deployment or production authorization is requested or implied.

**Exit decision:** WP-01 remains **OPEN**. This audit entry does not authorize advancement to WP-02. WP-09 remains the final integrated/live testing, verification and acceptance package. No Google resources, production data, paid service or billing activation was used.


## WP-01 Exit Audit — D48 / AC-75 repository read completeness contract (2026-12-21)

**Deliverable:** Source-level repository read-envelope validation and an explicit adapter contract for complete audit history and fresh read-backs.

**Evidence reviewed:**
- ProgressConfigurationService.gs adds a common read-envelope validator requiring an array of rows, `complete=true`, `source='AUTHORITATIVE'`, a nonblank read ID and a valid ISO timestamp.
- The validator is applied to correlated audit history, key-scoped audit history, assignment rows, method catalogue rows, recovery reads and all post-write assignment read-backs.
- Bare arrays and explicitly incomplete/unattested results stop the operation before any assignment mutation.
- Repository adapters are required to scan complete audit histories, include all terminal/recovery events, surface malformed PREPARED rows, bypass caches, identify pagination/errors, and perform a new source read after each write.
- The contract explicitly states that a timestamp and adapter-supplied completeness flag are not independent proof of freshness or honesty; actual Sheets consistency remains unverified.
- Service harness: 39/39 passed in isolated JavaScript runtime, including three new read-envelope rejection cases.

**Acceptance status:** **Partial — isolated service-boundary tests passed.** No actual repository adapter, Google Sheets read, pagination, Apps Script, Node CLI, LockService or concurrency test has been performed.

**Defects / risks / dependencies remaining:**
- Native external-user identity and workbook data-access feasibility remain unresolved.
- No Google Sheets repository adapter exists; it must meet the complete-read and read-after-write contract before connection.
- The service cannot independently prove that an adapter's completeness/freshness attestation is truthful or that a Sheets read is a transactionally consistent snapshot.
- Direct spreadsheet Editors can bypass application locks and audit controls.
- Recovery-required transactions still require controlled manual inspection.

**Approvals:** No new business rule, Google resource creation, sharing change, deployment or production authorization is requested or implied.

**Exit decision:** WP-01 remains **OPEN**. This audit entry does not authorize advancement to WP-02. WP-09 remains the final integrated/live testing, verification and acceptance package. No Google resources, production data, paid service or billing activation was used.


## WP-01 Exit Audit — D49 / AC-76 Google Sheets persistence feasibility (2026-12-21)

**Deliverable:** Official platform-documentation review of Google Sheets batch atomicity, Apps Script locks, quotas/cost and collaborator concurrency limits.

**Evidence reviewed:**
- Google Sheets spreadsheets.batchUpdate applies the subrequests in one batch atomically; invalid subrequests cause the batch to fail without applying its updates.
- Google warns that collaborator changes can affect the resulting spreadsheet state.
- The standard Sheets REST batch request body does not expose a requiredRevisionId compare-and-swap field. The Google Docs WriteControl feature must not be assumed to exist for Sheets.
- Apps Script getScriptLock() serializes code sections in the same script, not direct spreadsheet UI edits.
- Google states Sheets API usage has no additional cost, subject to per-minute quotas and processing limits.
- Drive revision history may be incomplete for frequently edited Google Sheets and may merge editor revisions, so it cannot provide row-level concurrency control.
- A candidate final batch could close the prior assignment, append the new Active assignment and append the COMMITTED audit event atomically. PREPARED would remain a separate pre-write event, and read-back/retry classification would still be required.

**Acceptance status:** **Partial — official documentation review completed.** No real adapter, Apps Script, Google Sheets request, test workbook or concurrency test was executed. The candidate batch strategy has not been implemented.

**Defects / risks / dependencies remaining:**
- External-user identity and private/shared workbook data access remain unresolved.
- Direct spreadsheet Editors can change data outside the Apps Script lock; the chosen link-Editor sharing model accepts this bypass.
- Standard Sheets API does not provide a documented compare-and-swap precondition in spreadsheets.batchUpdate.
- The exact request builder, safe row mapping, batch write, ambiguous response recovery and actual Sheets read-after-write behaviour remain untested.
- No Google Sheets repository adapter exists.

**Approvals:** No change to DEC-038/040, no new business rule, Google resource creation, sharing change, deployment or production authorization is requested or implied. The single-batch design is a candidate technical direction only.

**Exit decision:** WP-01 remains **OPEN**. This audit entry does not authorize advancement to WP-02. WP-09 remains the final integrated/live testing, verification and acceptance package. No Google resource, production data, paid service or billing activation was used.


## WP-01 Exit Audit — D50 / AC-77 candidate atomic batch planner (2026-12-21)

**Deliverable:** Pure request planner for a candidate atomic Sheets final-state batch.

**Evidence reviewed:**
- Added ProgressConfigurationBatchRules.gs.
- Added poc/progress-configuration/ProgressConfigurationBatchRules.test.js.
- Replacement requests contain a prior Effective_To cell update followed by an assignment append and COMMITTED audit append; first-time requests contain only the two append operations.
- Planner maps the 15 physical assignment columns and 9 audit columns, preserves blank cells, encodes Configuration_Version as numeric, and validates assignment/audit identity, actor, correlation, event state, transaction snapshot, dates, timestamps and prior-row preconditions.
- Planner rejects invalid sheet IDs, same-sheet targets, row zero/header targeting, mismatched configuration keys, stale expected Effective_To, invalid prior status and malformed record data.
- Synthetic suite: 31/31 passed in an isolated JavaScript runtime.

**Acceptance status:** **Partial — pure planner synthetic tests passed.** No live API request, Apps Script execution, Google Sheets workbook, actual row mapping, LockService or concurrency test was performed.

**Defects / risks / dependencies remaining:**
- Planner does not verify actual workbook contents or guarantee the row index remains current.
- Standard Sheets REST batch API has no documented compare-and-swap revision precondition; direct Editors remain outside Apps Script LockService.
- Planner is not integrated into the existing staged service and no repository adapter exists.
- External-user identity and workbook data-access feasibility remain unresolved.
- Ambiguous API response classification and actual read-after-write behaviour remain untested.

**Approvals:** This is source-only candidate design. No new business rule, Google resource creation, API activation, sharing change, deployment or production authorization is requested or implied.

**Exit decision:** WP-01 remains **OPEN**. This audit entry does not authorize advancement to WP-02. WP-09 remains the final integrated/live testing, verification and acceptance package. No Google resource, production data, paid service or billing activation was used.


## WP-01 Exit Audit — D51 / AC-78 ambiguous atomic-batch outcome classification (2026-12-21)

**Deliverable:** Pure outcome classifier for the candidate one-request Sheets final-state batch.

**Evidence reviewed:**
- Added ProgressConfigurationBatchRecoveryRules.gs and its offline synthetic harness.
- Requires complete authoritative assignment and correlated-audit read envelopes.
- ALREADY_COMMITTED requires exactly one valid PREPARED event, exactly one matching COMMITTED event, the exact new Active assignment, the prior assignment closed exactly as expected (if present), and no other overlapping Active assignment for the same configuration key.
- NOT_APPLIED requires no new assignment or COMMITTED event and the prior row unchanged. It explicitly sets retryAllowed=false; it is not permission for automatic replay.
- Duplicate/malformed/conflicting events, partial/mismatched assignment state, changed prior row fields, missing/duplicate prior rows, overlapping Active assignments and incomplete reads return MANUAL_REVIEW.
- The classifier does not write, repair, retry or call Google APIs.
- Synthetic suite: 21/21 passed in isolated JavaScript runtime. Candidate batch planner: 31/31; existing service suite: 39/39 (91/91 total).

**Acceptance status:** **Partial — isolated synthetic tests passed.** No Node CLI, Apps Script, Google Sheets API request, real workbook, repository adapter, LockService, concurrency or live integration test was performed.

**Defects / risks / dependencies remaining:**
- Read completeness/freshness declarations remain adapter assertions, not independent proof.
- A timeout or ambiguous API result still requires complete read-back; the classifier cannot prove a timed-out request will not complete later.
- Direct spreadsheet Editors remain outside the script lock and can change or insert rows.
- The candidate planner/classifier are not integrated into the existing service.
- External-user identity and workbook data-access feasibility remain unresolved.

**Approvals:** Source-only candidate design. No Google resource, API call, deployment, sharing change, production authorization or paid service was used or requested.

**Exit decision:** WP-01 remains **OPEN**. No advancement to WP-02 is authorized. WP-09 remains the final integrated/live testing, verification and acceptance package.


**D50/D51 audit note:** The candidate batch planner/classifier were checked against the current service audit-detail builder. The service records the lifecycle marker as `Stage`, not `State`; both candidate helpers were corrected to match. The 31/21/39 synthetic suites passed after correction (91/91 total).


## WP-01 Exit Audit — D52 / AC-79 batch recovery-marker compatibility (2026-12-21)

**Deliverable:** Align the candidate atomic-batch outcome classifier with the existing service's post-PREPARED recovery-event behavior.

**Evidence reviewed:**
- Existing ProgressConfigurationService.gs appends PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED with Result=Failed and Safe_Details.Stage=RECOVERY_REQUIRED after a failure once PREPARED has been recorded.
- The candidate classifier previously rejected every recovery-required event, including a valid marker written after an atomic batch had in fact committed but its response/read-back was ambiguous.
- Updated ProgressConfigurationBatchRecoveryRules.gs to allow at most one recovery marker only when its actor, resource type/ID, correlation ID and transaction snapshot match the prepared transaction.
- Updated the synthetic harness with cases for a valid marker plus no visible batch writes, a valid marker plus fully committed batch, a mismatched marker and duplicate markers.
- A recovery marker never substitutes for the exact new Active assignment, expected prior closure and matching COMMITTED audit event. Partial states remain MANUAL_REVIEW; NOT_APPLIED never authorizes replay.
- Documented the minimum future service migration and row-index/direct-editor limitation in the persistence contract.

**Acceptance status:** **Partial — source correction and test cases added; revised harness not yet executed.** No test pass is claimed for the changed 24-case suite. No Node CLI, Apps Script, Sheets API, actual adapter, LockService or concurrency test was performed.

**Defects / risks / dependencies remaining:**
- The existing service still uses the staged Draft/close/activate/commit sequence; the candidate atomic planner/classifier are not integrated.
- A future adapter must expose exact sheet IDs, column mapping and prior row index; the current logical-row repository contract does not.
- A row index is not protected by compare-and-swap. Direct spreadsheet Editors remain outside LockService and can change row positions or values between preflight and batch.
- External-user identity and private workbook data-access feasibility remain unresolved.

**Exit decision:** WP-01 remains **OPEN**. No advancement to WP-02 is authorized. WP-09 remains the final integrated/live testing, verification and acceptance package. No Google resource, production data, deployment, sharing change or paid service was used.



## WP-01 Exit Audit — D53/D54 / AC-80 candidate atomic-commit finalizer (2026-12-21)

**Deliverable:** Add an adapter-driven candidate finalizer for a previously prepared progress-configuration transaction and test it with a fake repository.

**Evidence reviewed:**
- Added ProgressConfigurationBatchCommitService.gs. It requires matching PREPARED evidence, trusted transaction identity, sheet IDs and prior-row mapping where applicable.
- The finalizer calls the candidate pure batch planner, submits one repository batch request, then requires complete authoritative assignment/audit read-back and candidate outcome classification.
- It returns COMMITTED only when exact assignment, prior-period closure and COMMITTED audit evidence are visible. It does not replay automatically. Lost response with fully visible batch is recognized; no-op after batch failure remains INCOMPLETE with recovery marker; incomplete reads remain INCOMPLETE; conflicting state remains MANUAL_REVIEW.
- Added an in-memory fake repository harness with eight scenarios. The fake models atomic all-or-none publication using cloned in-memory state; it is not a Google Sheets implementation.
- Test results: existing service 39/39; batch outcome classifier 24/24; candidate finalizer fake-repository suite 8/8. All were executed in isolated JavaScript runtime, not Node CLI, Apps Script or live Sheets.

**Acceptance status:** **Partial.** Candidate finalizer and fake-repository evidence exist, but finalizer is not integrated into the existing service. No actual repository adapter, API request, spreadsheet mapping, Apps Script runtime, LockService or concurrency test has been performed.

**Defects / risks / dependencies remaining:**
- Existing ProgressConfigurationService.gs still uses staged Draft/close/activate/commit writes.
- Native identity and private central database access for external Google accounts remain unresolved.
- Candidate row-index update is not protected against direct Editors changing rows outside LockService.
- No approved free test workbook or Apps Script runtime test has been created.

**Exit decision:** WP-01 remains **OPEN**. No advancement to WP-02. WP-09 remains final integrated/live testing, verification and acceptance. No Google resources, production data, sharing settings, deployment or paid services were used.



## WP-01 Exit Audit — D55 / AC-81 atomic finalizer hardening (2026-12-21)

**Evidence:** Candidate finalizer now compares the complete assignment snapshot and prior-period fields in the supplied transaction against the persisted PREPARED event. It rejects changed transaction values before any batch call. If the batch call throws but authoritative read-back shows partial or conflicting state, the result remains MANUAL_REVIEW rather than being downgraded to INCOMPLETE.

**Tests:** Added two fake-repository regressions for changed prepared transaction values and conflicting prior-row state after a thrown batch call. Latest isolated JavaScript results: service 39/39, batch outcome classifier 24/24, candidate finalizer 10/10.

**Acceptance status:** Partial. Fake repository only; no actual Google adapter, API, Apps Script, LockService or concurrency test. Candidate finalizer is not integrated into the existing staged service.

**Exit decision:** WP-01 remains OPEN. No advancement to WP-02. WP-09 remains final integrated/live testing and acceptance.

## Additional WP-01 acceptance criterion — atomic finalizer preflight and service boundary

| AC-82 | Candidate atomic finalization verifies the persisted PREPARED transaction, complete Project-scoped assignment state, exact-correlation audit state, prior assignment snapshot, new-ID uniqueness and absence of overlapping Active assignments before submitting a batch; the service integration preserves identity, authorization, idempotency, lock release and recovery safeguards | ProgressConfigurationBatchCommitService.gs, candidate fake-repository harness, docs/architecture/PROGRESS_CONFIGURATION_PERSISTENCE_CONTRACT.md section 22 | Partial — 15/15 candidate fake-repository cases and 109/109 combined isolated synthetic cases; no actual adapter or Google runtime |

AC-82 remains Partial. The candidate is not integrated with ProgressConfigurationService.gs. The existing service's identity, permission, lock, idempotency and PREPARED controls must be retained. The current service's logical-row interface does not yet prove the physical row index required by the batch planner. The adapter must derive and verify the row mapping from the same authoritative scan. Preflight does not protect against a direct Editor changing the spreadsheet after the read. No real Sheets API, Apps Script, adapter, concurrency or live test has been performed.

**Additional unresolved WP-01 item:** Define and verify the adapter's physical row-mapping envelope (spreadsheet ID, sheet ID, canonical header map, source read ID, record ID and zero-based row index) so a row index cannot be detached from the authoritative record that was scanned. Also retain the direct-editor concurrency limitation as an explicit risk under DEC-038.

## Additional WP-01 acceptance criterion — authoritative physical row mapping

| AC-83 | Candidate atomic finalization binds the prior assignment's physical row index to the same complete authoritative read that returned its logical record, and verifies spreadsheet/sheet identity, canonical headers, read ID, one-to-one record mapping and unique row indices | ProgressConfigurationBatchCommitService.gs, fake-repository tests, persistence contract section 23 | Partial — 17/17 candidate finalizer cases and 111/111 combined isolated synthetic cases; actual Sheets adapter not implemented |

AC-83 remains Partial. The source boundary rejects incomplete or inconsistent mapping envelopes and derives the row index rather than accepting a caller-supplied index. The fake repository does not prove that a future Google Sheets adapter obtains the logical record and physical row from the same actual sheet scan. Direct Editors can still change or insert rows after preflight. No real Sheets API, Apps Script, adapter, concurrency or live test has been performed.

 
**AC-83 evidence correction:** Duplicate logical Assignment_ID values and mismatched logical/physical mapping ID sets are also rejected. Candidate finalizer tests now pass 18/18 and combined isolated synthetic cases pass 112/112. AC-83 remains Partial; no actual Google Sheets adapter or runtime has been tested.

## Additional WP-01 acceptance criterion — atomic service orchestration

| AC-84 | The application service's explicit ATOMIC_BATCH mode preserves identity, authorization/scope, lock lifecycle, request idempotency, unresolved-key recovery and PREPARED audit controls; invokes atomic finalization; returns COMMITTED only after exact authoritative read-back; and never falls back to staged writes | ProgressConfigurationService.gs, ProgressConfigurationBatchCommitService.gs, integrated fake-repository service tests, persistence contract section 24 | Partial — 49/49 integrated service cases and 122/122 combined isolated synthetic cases; no real Sheets adapter/runtime |

AC-84 remains Partial. The integration is exercised against a fake repository only. The server-side strategy, spreadsheet ID and sheet IDs are synthetic test inputs. No real Google Sheets adapter, Apps Script execution, Sheets API request, LockService or concurrency test has been performed. The identity/private-data-access blocker remains unresolved, and direct spreadsheet Editors can still interfere after preflight.

## Additional WP-01 acceptance criterion — atomic retry verification

| AC-85 | An atomic-mode retry may report ALREADY_COMMITTED only after a fresh complete authoritative read verifies the exact Active assignment, prior closure when applicable, and absence of overlapping Active assignments; incomplete reads remain INCOMPLETE and conflicting records require MANUAL_REVIEW | ProgressConfigurationService.gs, integrated atomic error/recovery tests, persistence contract section 25 | Partial — 55/55 service/error-recovery cases and 128/128 combined isolated synthetic cases; no real adapter/runtime |

AC-85 remains Partial. Fake-repository tests cover a batch that applied but had an incomplete first read-back, a later successful verification, changed assignment rejection, PREPARED append failures and recovery-marker append failure. No real Sheets adapter, Apps Script, Sheets API, LockService or concurrent-editor test has been performed.


## Additional WP-01 acceptance criterion — atomic read-back physical identity

| AC-86 | Atomic outcome classification requires both post-batch reads to match the trusted spreadsheet ID, expected sheet IDs, canonical ordered headers and complete authoritative envelope; assignment rows must have a one-to-one physical mapping tied to the same read ID; invalid envelopes return INCOMPLETE without replay | ProgressConfigurationBatchCommitService.gs, atomic finalizer fake-repository tests, persistence contract section 26 | Partial — 22/22 atomic finalizer cases in isolated synthetic execution; no real adapter/runtime |

AC-86 remains Partial. Regression cases for a wrong post-batch assignment sheet ID, non-canonical audit headers and reused preflight read IDs all stop outcome classification. This does not prove actual adapter correctness, read freshness or transactionally consistent snapshots. No real Sheets adapter, Apps Script, Sheets API, LockService or concurrent-editor test has been performed.

## WP-01 Exit Audit — capacity/concurrency and backup/recovery reconciliation (2026-12-21)

**Review scope:** Existing synthetic workload/capacity plan, backup/recovery design, current Google published limits, LockService behavior, Sheets API limits, account storage and the current repository's atomic progress-configuration write design.

**Documentary findings:**
- Google Sheets currently publishes a file limit of up to 20 million cells or 100 MB. The cell limit is a hard ceiling, not an acceptable design target or performance guarantee.
- Apps Script current quotas include six minutes per execution and simultaneous executions of 30 per user / 1,000 per script. Quotas differ by account type and can change.
- Sheets API quotas are separate from Apps Script quotas: 300 reads and 300 writes per minute per project, and 60 reads/writes per minute per user per project. Each batch request counts as one API request; the documentation recommends about 2 MB maximum payload and documents a 180-second request processing timeout.
- ScriptLock serializes cooperating executions of the same script. It cannot stop direct spreadsheet Editors from changing values or row positions. Existing atomic-batch source checks and fake-repository tests do not eliminate this external race.
- Manual backup is the confirmed operating preference. A full copy consumes the owner's existing storage, which is shared across Drive, Gmail and Photos. No automatic retention deletion or paid storage is allowed.
- A direct spreadsheet Editor can interfere with a backup copy. The backup procedure now requires a no-direct-edit window, timestamps and post-copy verification; this is a mitigation, not proof of an atomic point-in-time snapshot.

**Evidence added:** WP01-D62 in WORK_PACKAGES.md; capacity plan sections 12–13; backup design sections 12–13. Official Google references are linked in those documents.

**Acceptance assessment:**
- AC-29 — Pending: no backup package has been created and no separate synthetic restore rehearsal has been executed.
- AC-32 — Pending: workload assumptions, numeric thresholds, reconciled schema sizing and synthetic load/concurrency/quota evidence are outstanding.
- AC-33 — Partial source design only: operation journal and atomic finalizer source tests exist, but there is no actual Sheets adapter, Apps Script runtime, direct-editor concurrency test or full interrupted-operation recovery evidence.
- AC-31 — Pending/Partial documentary foundation: relationship and concurrency rules exist, but platform enforcement and concurrency evidence remain incomplete.

**Unresolved matters:** Low/expected/peak workload; expected/peak simultaneous users; p50/p95 and error/lock-wait thresholds; backup retention; Recovery Point Objective; Recovery Time Objective; minimum storage headroom; direct-editor interference risk; actual Google runtime/adapter evidence.

**Audit conclusion:** This review does not pass the capacity, concurrency or recovery exit gates. It does not constitute the formal WP-01 exit audit or user acceptance. WP-01 remains OPEN; WP-02 is not authorized to start; WP-09 remains final integrated/live validation and acceptance. No Google resource, backup, restore, deployment, sharing change, production data or paid service was used.

## WP-01 Exit Audit — canonical capacity inventory reconciliation (2026-12-21)

**Evidence reviewed:** PHYSICAL_COLUMN_REGISTER.md, SetupDatabase.gs PPCS_TABLE_HEADERS and the table inventory in WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md.

**Result:** Source comparison confirms 44 canonical table names in both the physical column register and initializer, with no missing or extra keys; the initializer headers total 446 columns; all 44 table names are represented in the capacity-plan inventory. WP01-D63 records this source-level completion.

**Limitation:** This is not a live workbook cell count. The actual allocated grid size, row assumptions, retention growth, storage use and workload remain unmeasured. No spreadsheet was created or accessed. AC-32 remains Pending and this result does not close WP-01.


## WP-01 Exit Audit — physical database specification and initializer reconciliation (2026-12-21)

**Evidence reviewed:** `docs/database/PHYSICAL_DATABASE_SPECIFICATION.md`, `docs/database/PHYSICAL_COLUMN_REGISTER.md`, `SetupDatabase.gs`, and the capacity-plan sizing inventory.

**Schema/header result:** all 44 table names and all ordered headers match exactly between the initializer and physical column register. Both contain 446 physical columns. The older 444-column summaries in the specification/register were stale and have been corrected. No missing/extra header or order mismatch was found.

**Initializer behavior confirmed from source:** creates or resumes a setup-owned development workbook; applies and verifies the approved link-editor setting to that development workbook; creates missing expected tabs; writes headers only to blank tabs; stops on mismatched headers or extra populated columns; freezes row 1 and applies basic header formatting; preserves and reports unexpected tabs.

**Gaps confirmed:** no explicit maximum row/column sizing, field data validation, dropdowns, formulas, filters, protected ranges or relational constraints are implemented in this initializer. The actual workbook grid dimensions and Drive sharing behavior have not been tested at runtime.

**Acceptance status:** source-level schema and initializer reconciliation is complete. Allocated cell sizing, approved workload assumptions, runtime verification and capacity tests remain pending. AC-32 remains Pending. This audit entry does not close WP-01 or authorize WP-02.

## WP-01 Exit Audit — setup preview and partial-initialization behavior (2026-12-21)

**Evidence reviewed:** `previewDatabaseSetup()`, `setupDatabase()`, `_initializePpcsWorksheets_()` and `verifyDatabaseSchema()` in `SetupDatabase.gs`.

**Result:** preview is read-only. Actual setup writes worksheets/headers sequentially and is not atomic. A failure after earlier changes can leave a partially initialized workbook. Existing data rows are not cleared, and a corrected rerun is intended to resume without replacing existing rows. The operator must inspect the result and run schema verification before treating setup as complete.

**Required follow-up:** add preflight validation of all existing worksheets before writes and a resumable migration/recovery report before treating the initializer as a production migration mechanism. No runtime execution was performed; WP-01 remains OPEN.


## WP-01 Exit Audit — field-level dictionary reconciliation (2026-12-21)

**Evidence reviewed:** core and project-controls data dictionaries, physical column register and SetupDatabase.gs. Compared field names after expanding paired logical labels into their separate physical columns.

**Result:** one material mismatch found: Progress_Method_Assignments had 13 fields in the core dictionary but 15 in the physical register and initializer. The two additional fields, Assignment_Scope and Formula_Version, were already established by DEC-041. The core dictionary is now corrected to match. No physical columns or migration were added.

**Limitations:** source-level field-set comparison only. Field type/length/precision, enum governance, validator-to-test mapping and server-side enforcement remain open. No runtime or live database test was performed. WP-01 remains OPEN; this does not authorize WP-02.


**Regression safeguard:** the database setup schema test source was extended to compare the canonical Progress_Method_Assignments field order with the initializer. This prevents the dictionary from silently reverting to the former 13-field definition. The test was not executed as part of this source-only review.
## WP-01 Exit Audit — validator coverage inventory (2026-12-21)

Evidence reviewed: existing ProjectRules.gs, WbsSequenceRules.gs, DependencyRules.gs, ScheduleRules.gs and ProgressConfiguration* components, their synthetic harnesses and the canonical data dictionary.

Result: pure helpers exist for project/portfolio integrity, WBS sibling sequence, dependency graph constraints, schedule calculations and progress configuration. They are not complete Sheets-backed application services. They do not by themselves provide trusted row loading, authorization, lock/re-read, persistence and audit as one integrated operation.

Gaps: no dedicated validator/service found for identity/user lifecycle, roles/membership/permission scope, calendar/holiday administration, milestone lifecycle, baseline snapshots/approval transitions, document/version access, project-controls/finance, backup/restore or general operation-journal recovery. Project date/status/manager membership and complete WBS parent-chain validation also need explicit coverage.

Acceptance status: source inventory only. These gaps remain WP-01 design/implementation work. No live or integrated test was performed; WP-01 remains OPEN and WP-02 remains gated.


## WP-01 Exit Audit — database integrity and validator-to-test matrix (2026-12-21)

**Evidence reviewed:** `docs/database/WP-01_DATABASE_INTEGRITY_VALIDATION_MATRIX.md`, both canonical data dictionaries, `PHYSICAL_COLUMN_REGISTER.md`, `SetupDatabase.gs`, and the existing validator source inventory.

**Result:** an initial source-derived matrix now covers all 44 physical tables. It maps documented identifiers, explicit unique/composite keys, relationships, conditional fields, date/effective-period and workflow rules, current helper coverage, missing server-side service areas and minimum synthetic positive/negative test cases. Cross-table requirements for typed references, same-project ownership, role/membership separation, append-only history, immutable snapshots, lock/re-read concurrency, idempotency and recovery are also recorded.

**Limitations / open items:** this is an initial design inventory, not a fully approved implementation specification. Unspecified natural keys, maximum text lengths, numeric precision, enum/catalogue governance, risk scoring, deliverable/review workflows, milestone rules, adjustment uniqueness and other listed decisions remain open. No new validator was implemented and no synthetic test was executed. The matrix does not establish a working Sheets-backed service.

**Audit conclusion:** WP01-D68 is complete as a documentation inventory only. WP-01 remains OPEN; this entry does not pass the formal WP-01 exit audit or authorize WP-02. WP-09 remains reserved for final integrated/live testing and acceptance. No Google resource, runtime, deployment, production data or paid service was used.


## WP-01 Exit Audit — generic record-shape validator (2026-12-21)

**Evidence reviewed:** `RecordValidationRules.gs`, `poc/record-validation/RecordValidationRules.test.js` and `docs/database/RECORD_VALIDATION_CONTRACT.md`.

**Result:** a reusable pure helper now validates candidate record shape against a non-empty server-owned field specification. It supports required/optional fields, nullability, blank text, exact scalar types, finite numbers and configured bounds, integer constraints, text lengths when explicitly supplied, exact enum membership, Gregorian dates, ISO timestamps with explicit timezone, array/object shape and unknown-field rejection. No coercion or normalization is performed.

**Synthetic result:** 39/39 cases passed in an isolated JavaScript V8 runtime using the exact committed source and harness with minimal Node built-in shims.

**Limitations:** no table-specific schemas were added. The helper does not validate foreign keys, same-project ownership, composite uniqueness, effective periods, workflow transitions, authorization, locking, persistence, audit or Sheets adapters. No Apps Script or Google service execution occurred. This does not pass any table's complete integrity gate or the formal WP-01 exit audit.

**Audit conclusion:** WP01-D69 is complete for the reusable pure validation helper and its synthetic cases only. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance.


## WP-01 Exit Audit — Portfolio and Project field specifications (2026-12-21)

**Evidence reviewed:** `PortfolioProjectFieldRules.gs`, `RecordValidationRules.gs`, `poc/record-validation/PortfolioProjectFieldRules.test.js` and the canonical Portfolio/Project dictionary sections.

**Result:** server-owned field specifications now cover all four Portfolio fields and all ten Project fields, including exact documented status enums and Project Start_Date ≤ Finish_Date when both dates are supplied. No maximum text lengths, numeric precision or additional enums were invented.

**Synthetic result:** 18/18 Portfolio/Project field-rule cases passed. Combined generic and table-specific shape cases: 57/57 passed in isolated JavaScript V8 execution with minimal Node built-in shims.

**Limitations:** active Portfolio owner lookup, Project foreign key and Project_Code uniqueness, Project Manager active membership/permission, create/update ID semantics, authorization, lock/re-read, persistence and audit are not implemented by these field specifications. Date object inputs require consistent normalization by the caller. No Apps Script or Sheets runtime was used.

**Audit conclusion:** WP01-D70 is complete for field specifications and pure synthetic cases only. It does not close Portfolio or Project integrity services and does not pass the formal WP-01 exit audit. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## WP-01 Exit Audit — composed Portfolio and Project integrity candidates (2026-12-21)

**Evidence reviewed:** `PortfolioProjectReferenceRules.gs`, `PortfolioProjectValidationRules.gs`, `ProjectRules.gs` and their synthetic harnesses.

**Result:** Portfolio candidate checks now combine documented field rules, active owner reference and server-resolved create/update ID integrity. Project candidate checks combine all documented field rules/date order, Portfolio existence, portfolio-scoped Project_Code uniqueness, Project_ID create/update semantics and active Project Manager user/membership. Existing Project rows with malformed Portfolio_ID/Project_Code or duplicate same-Portfolio Project_Code among unaffected rows fail closed. An update may repair its own duplicate by changing the target code, while the proposed code is checked against every other row; cross-Portfolio code reuse remains allowed.

**Synthetic results:** 19/19 reference cases, 23/23 composed candidate cases and 28/28 strengthened ProjectRules cases passed. With generic field-shape and Portfolio/Project field-rule harnesses, current pure validation evidence totals 127/127 isolated V8 cases.

**Limitations:** these are pure candidate validators over caller-supplied arrays. The server service must load/re-read authoritative rows under lock. Project Manager membership does not confer action permission; authorization, organization context, persistence, audit and Google Sheets integration remain outstanding. No Apps Script or live database test was performed.

**Audit conclusion:** WP01-D71 is complete for the pure Portfolio/Project candidate validation layer only. It does not close the full table service or pass the formal WP-01 exit audit. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.

---

## Programme-wide exit audit control — DEC-042 (applies to WP-01 and future WPs)

Use this gate for every Work Package. Do not create a separate bespoke closure standard for each WP.

### A. Scope baseline check

- Approved WP scope/version:
- In-scope deliverables:
- Explicit exclusions:
- Approved scope changes (reference and approval):
- Out-of-scope items transferred to later WP/backlog:

**Result:** PASS / FAIL

### B. Mandatory acceptance criteria

For each criterion record: ID, requirement, expected result, evidence reference, result (PASS/FAIL/NOT APPLICABLE), and reviewer note.

- All mandatory criteria must PASS.
- NOT APPLICABLE requires a documented reason and explicit approval.
- A document or code file existing is not, by itself, proof that the required behavior works.

**Result:** PASS / FAIL

### C. Verification evidence

Record source review, design review, isolated synthetic test results, test environment, test inputs, actual results and limitations. State clearly whether evidence is documentary, source-level, synthetic, Apps Script runtime, Google service integration or live production evidence.

- Required WP-level non-live checks: PASS / FAIL
- Final integrated/live tests: reserved for WP-09; do not run early.

**Result:** PASS / FAIL

### D. Defects, risks and carry-forward items

For each unresolved item record severity, impact, acceptance-criterion impact, owner, destination WP/backlog, due stage and explicit disposition.

- Any critical/high defect that prevents the WP fulfilling its purpose blocks closure.
- Lower-severity items may be carried forward only when they do not invalidate a mandatory criterion and their ownership, destination and disposition are recorded.
- No issue may be hidden by relabeling it as a future enhancement.

**Result:** PASS / FAIL

### E. Dependencies and handover

Record required outputs for the next WP, interfaces, decisions, known limitations, unresolved dependencies and any assumptions the next WP must not make.

**Result:** PASS / FAIL

### F. Exit decision

Choose exactly one:

- **PASS / CLOSED:** every mandatory gate above passes; user accepts the audit; progression to the next WP is authorized.
- **CONDITIONAL / OPEN:** bounded corrective work remains. Record only the exact correction and evidence required. The WP remains open and the next WP does not start.
- **FAIL / OPEN:** a mandatory deliverable/criterion fails or a blocking critical/high issue remains. Record the affected criterion and targeted correction.

Record:
- Audit date and scope baseline:
- Evidence reviewed:
- Unresolved/carry-forward register:
- Exit decision:
- User acceptance:
- Authorization to proceed:
- Any approved exception/waiver and its impact:

### Audit-cycle and reopening limit

Each WP receives one planned completion review and one formal exit audit. A failed criterion triggers a targeted correction and targeted recheck; it does not restart the entire audit. Do not repeat accepted checks without new material evidence, a failed criterion or an approved scope change. After PASS/CLOSED, reopen only the affected deliverable/criterion when new material evidence demonstrates a critical defect, security issue or failed accepted requirement, or when the user approves a scope change. Record the reason and impact.

### Current WP-01 application

DEC-042 does not itself close WP-01. Reuse all existing WP01-Dxx source reviews and synthetic evidence. Do not repeat them merely to satisfy the new framework. Reclassify items that belong to WP-02 through WP-08 as handover/carry-forward entries, while retaining genuine foundation dependencies in WP-01. WP-01 remains OPEN until all mandatory WP-01 exit criteria are met and the user accepts a PASS audit. WP-02 remains gated; WP-09 remains the final integrated/live testing and acceptance stage.


## WP-01 Exit Audit — D72 / Users and Project_Members foundational validation (2026-12-21)

**Evidence reviewed:** `UserMembershipFieldRules.gs`, `UserMembershipReferenceRules.gs`, and `poc/record-validation/UserMembershipRules.test.js`; canonical Users and Project_Members definitions in `DATA_DICTIONARY.md` and `PHYSICAL_COLUMN_REGISTER.md`.

**Result:** Users field-shape rules cover all eight documented fields and exact Account_Status values; User_ID create uniqueness and update immutability are checked. Project_Members field-shape rules cover all six documented fields, exact Membership_Status values and Start_Date ≤ End_Date. Candidate integrity checks require an existing Project and Active PPCS User, enforce unique Project_Member_ID and immutable update identity, and prevent duplicate Active membership for the same Project/User pair. Non-active historical rows remain permitted.

**Synthetic evidence:** 39/39 isolated JavaScript V8 cases passed against the exact committed source.

**Limitations:** no email syntax/normalization/uniqueness was inferred; conditional Email trigger remains unspecified. Account/membership status transitions, identity proof/linking, actor-reference authorization, role assignment, permission enforcement, trusted service loading, lock/re-read, persistence, audit and Sheets integration remain outside this tranche. These helpers do not prove a secure identity or access-control system.

**Audit conclusion:** WP01-D72 is complete for foundational Users/Project_Members pure candidate validation only. It does not pass the overall WP-01 exit audit. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## DEC-042 current WP-01 exit-gate baseline — controlling scope normalization (2026-12-21)

This section is authoritative for WP-01 closure and supersedes the interpretation of older cumulative acceptance-criterion lists above. Historical AC entries remain in the record for traceability. A Pending historical criterion that is transferred or narrowed below is not a WP-01 blocker.

### Current WP-01 mandatory gates

| Gate | Mandatory WP-01 result | Evidence boundary |
|---|---|---|
| WP01-G01 Architecture and schema | Target hierarchy, architecture baseline, canonical 46-table / 465-column schema, dictionaries, relationships, physical column register and setup initializer are reconciled. | Documentary/source review; no live workbook required. |
| WP01-G02 Foundational data integrity | The generic record-shape helper and bounded Portfolio/Project plus Users/Project_Members field/reference candidates are present, documented and have isolated synthetic coverage. The remaining table relationships are defined in the canonical schema/dictionary. | Do not build 45 separate validators or complete Sheets-backed services in WP-01. Other table operations and workflow validators transfer to their owning WPs. Reuse completed tests; add only a demonstrably missing foundation case. |
| WP01-G03 Platform/identity feasibility | A viable zero-cost platform path for external identity and central data access is evidenced, or a precise no-go and required user decision is documented. Drive document isolation feasibility and limitations are assessed. | Feasibility only. Authentication, sessions, permission enforcement and runtime security POC execution belong to WP-02. |
| WP01-G04 Capacity and concurrency | Workload assumptions and platform limits are documented; isolated feasibility evidence or a precise unresolved user-input/platform dependency is recorded. | No invented workload or performance threshold; no production data. |
| WP01-G05 Backup and recovery | Manual backup/recovery design, storage/retention assumptions, verification and safe test-restore approach are documented and safely evidenced where feasible. | Synthetic/non-production only; no production restore. |
| WP01-G06 Setup and zero-cost boundary | Setup preview, initialization, sharing boundary, schema verification and cost restrictions are source-reviewed and consistent with approved decisions. | No deployment, production sharing change or billing activation. |
| WP01-G07 Decisions, risks and handover | All foundation decisions, open risks, dependencies and transferred work have explicit dispositions and owners/destination WPs. | Reuse DEC-025 through DEC-045 and existing tracking; do not reopen settled decisions without new evidence. |
| WP01-G08 Formal closure | One formal exit audit records evidence, defects/carry-forwards, dependencies and a PASS recommendation; user explicitly accepts it. | Only PASS closes WP-01 and authorizes WP-02. |

### Work explicitly excluded from WP-01 closure

- Full authentication, session lifecycle, identity linking, role/permission enforcement and security POC execution — WP-02.
- Portfolio/project screens and business operations — WP-03.
- WBS sequence, dependency operations, calendar administration and scheduling behavior — WP-04.
- Gantt, progress calculation, progress configuration services and milestones — WP-05.
- Project-control workflow implementation — WP-06.
- Budget, actual-cost, cost-adjustment and finance approval workflows — WP-07.
- Governance reports, dashboards, exports and notifications — WP-08.
- Final integrated/live testing and acceptance — WP-09.

The schema definitions for these features remain WP-01 foundation artifacts. Their operational implementations and acceptance tests do not.

### Reusable evidence and audit limit

All completed WP01-Dxx reviews and existing synthetic tests remain reusable. Do not repeat a completed test unless the tested source changes, a required criterion fails, or new material evidence invalidates its result. The current-scope gates above replace the accumulated historical list as the closure checklist. One planned completion review and one formal exit audit apply; failed criteria receive targeted correction/recheck only.

**Current status:** WP-01 remains OPEN. This re-baseline narrows its closure obligations but does not waive the unresolved identity/data-access, capacity/concurrency, backup/recovery or foundational schema gates. WP-02 remains gated; WP-09 remains final.


## Current WP-01 gate evidence and blockers — 2026-12-21

| Gate | Current result | Outstanding evidence / dependency |
|---|---|---|
| WP01-G01 Architecture/schema | Pass — source/document reconciliation verified for the current 46-table / 465-column baseline. | SetupDatabase.gs and physical register have identical 46 table names and 465 ordered headers with no mismatch; all 46 tables have dictionary definitions across the two canonical dictionaries; the physical specification lists all 46 tables; the target hierarchy is consistent. Detailed field precision and operational validators remain assigned to their owning work packages; no live workbook/migration test is implied. |
| WP01-G02 Foundational data integrity | Pass — 138/138 isolated synthetic cases passed across generic record shape (39), Portfolio/Project field rules (18), reference rules (19), composed candidate validation (23) and Users/Project_Members (39). | Scope remains bounded to the generic shape and foundational Portfolio/Project and Users/Project_Members candidates. Do not expand to all 46 table validators or build Sheets-backed operational services in WP-01; later-WP validators transfer to their owning WPs. |
| WP01-G03 Identity/data access | Pass recommended for signed-in Google-account users; one user confirmation remains. | Accounts A/B/C were exercised. B passed identity and POC allowlist checks and verified a dummy write under Anyone-with-link Editor; C was denied by the POC allowlist. B's Restricted rerun returned server-call-failed/write-call-failed and is not a pass. Direct-edit residual risk is accepted under DEC-038/039. DEC-045 defines PPCS authorization before external link display. Session lifecycle/full permissions transfer to WP-02. User must confirm all external Clients can use Google sign-in; if not, no-go/revisit within the Google-only zero-cost boundary. |
| WP01-G04 Capacity/concurrency | **PASS — bounded documentary feasibility/design only, under the user's reaffirmed DEC-052 direction.** | Maximum-density WBS plus even one complete baseline per project exceeds the Sheets 20-million-cell ceiling before other tables/history/grid; this is a conditional upper-bound NO-GO, not a normal-use forecast. Approved maxima are not converted into invented typical density. Actual operations must preflight measured and projected capacity and CAPACITY STOP at the applicable hard limit. Opaque Apps Script quotas remain UNAVAILABLE. No runtime performance/concurrency test or supported-volume guarantee is claimed; final integrated/live validation remains WP-09. |
| WP01-G05 Backup/recovery | **PASS — bounded design/contract and transfer only under DEC-054; no implementation or recovery test claimed.** | The approved user-driven/private free-Drive policy and technical safeguards are documented. Executable manual backup service and synthetic restore rehearsal transfer to the first bounded WP-02 application-security/integration scope after trusted server-side identity/session and permissions exist. The synthetic test resource still requires separate explicit authorization. |
| WP01-G06 Setup/zero-cost boundary | Pass — source-level setup review and isolated synthetic checks completed. | Exact test-script contents executed in an isolated JavaScript V8 harness: schema/register/dictionary check passed for 46 tables / 465 ordered columns; sharing helper suite passed 7/7 with mocked Drive. This is not an Apps Script runtime or real Drive sharing test. No Google resource, deployment, production sharing change or billing activation occurred. Final integrated/live testing remains WP-09. |
| WP01-G07 Decisions/handover | Pass — current decisions, accepted risks, platform limitations, open user dependencies and later-WP transfers have named owners/destinations in WORK_PACKAGES.md. | Unresolved user dependencies remain open at G03/G04. G05 is PASS only for the bounded design/contract and WP-02 transfer under DEC-054; the executable service and restore rehearsal remain explicit WP-02 deliverables. |
| WP01-G08 Formal exit | Not performed. | One final audit only after current-scope gates have evidence/disposition and user acceptance. |

No gate is passed solely because a document or POC source file exists. No Google test resource or deployment is authorized by this status table.


## DEC-044 carry-forward note (2026-12-21)

Client is an external-user classification; all other roles are internal. One person may hold both only when explicitly authorized by an Administrator, with an audit record. This is a confirmed design requirement for WP-02 authorization implementation, not a WP-01 operational acceptance test. The WP-01 exit audit should verify that the decision is recorded and correctly assigned to WP-02, but must not require dual-role functionality to be implemented in WP-01.

## DEC-045 carry-forward note (2026-12-21)

PPCS may display an external repository/document link to a Client only after server-side authorization for that specific link/document; once authorized and displayed, the Client may open it directly. This does not make the destination public/anonymous or automatically grant/broaden repository permissions. The destination may require its own authentication or file-level permission, and PPCS link visibility does not itself revoke access already granted there. WP-01 G03 must assess the zero-cost feasibility of PPCS link authorization/display and document destination-side access/revocation limitations. This is a feasibility/architecture gate, not a requirement to implement document delivery in WP-01. Operational implementation belongs WP-02 after WP-01 exit acceptance.


**DEC-045 correction (2026-12-21):** Clients may open external repository/document links directly after PPCS authorizes and displays the specific link. Destination-side authentication and permissions remain independently applicable; this does not authorize public links or automatic ACL changes.

## WP-01 Exit Audit — DEC-052 Google-native capacity-stop design update (2026-12-21)

**Evidence reviewed:** docs/architecture/WP-01_GOOGLE_NATIVE_CAPACITY_STOP_DESIGN.md; revised section 21 of docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md; DEC-052 clarification in docs/governance/DECISION_LOG.md; official Google DriveApp and Apps Script quota documentation.

**Design result:** The new design defines the independent DEC-050 warning bands, allocated Sheets grid measurement and projected-growth preflight, DriveApp storage measurement subject to verified owner execution context, the opaque Apps Script quota boundary, a mandatory server-side capacity gate, STOPPED/RECOVERY_PENDING behavior, no-retry/no-partial-continuation rules, and Administrator-authorized recovery.

**Feasibility limitation:** Apps Script does not expose a general live remaining-quota counter for every service. DriveApp storage methods describe the current executing user's storage and cannot be assumed to measure the PPCS owner's storage under an accessing-user execution model. If Apps Script itself is blocked by a Google-level execution/quota limit, custom stop messaging, persistence and notification may be unavailable. These limitations are now explicit; no predictive warning or custom status page is guaranteed for opaque/platform-level limits.

**Evidence boundary:** Documentation-only. No application source implementation, Google account/storage inspection, workbook access, Apps Script runtime, deployment, test resource or production data operation occurred. No tests were run.

**Acceptance status:** Partial design evidence only. WP01-G04 remains Not Passed pending review/acceptance of the bounded design and the remaining WP-01 feasibility disposition. No user density questionnaire or alternative-platform decision is required. WP-01 remains OPEN; WP-02 remains gated by accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.


## WP-01 Exit Audit evidence update — native identity and shared Sheets POC (2026-12-21)

**Gate:** WP01-G03 Platform/identity feasibility.

**Evidence:** User-reported results from the separate synthetic Apps Script POC and dummy workbook, documented in docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md section 20.

**Result:** Account A (owner/allowlisted) passed identity and guarded write. Account B passed identity checks and, after being added to the POC-only server-side allowlist, opened the workbook and verified the guarded B2:C2 write while General access was Anyone with the link — Editor. Account C was denied by the POC allowlist. The sharing panel showed only A individually listed, so B's successful access depended on link-Editor access.

**Negative/inconclusive check:** When the user changed General access to Restricted and reran B, the browser returned server-call-failed and write-call-failed (writeVerified=false). This is not a pass; the cause was not established and it does not prove Restricted workbook access. The selected architecture intentionally relies on the user's accepted Anyone-with-link Editor arrangement under DEC-038/DEC-039.

**Document-link boundary:** DEC-045 allows PPCS to display a specific external repository/document link only after server-side authorization; the Client opens the destination directly and destination-side authentication/permissions remain independently applicable.

**Gate disposition:** WP01-G03 is recommended PASS for bounded zero-cost feasibility. This does not prove production session lifecycle, full Administrator-configured permission enforcement, private Drive delivery, or protection from a person who obtains the spreadsheet URL. These are explicitly outside this gate or transferred to WP-02/WP-09. No real database sharing setting, production data, paid service or billing activation was changed or used.

**Overall WP-01 status:** OPEN. G03 evidence does not close the remaining capacity, backup/recovery, setup and formal exit gates. WP-02 remains gated by the accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.


## WP-01 Exit Audit evidence update — backup/recovery and storage measurement (2026-12-21)

DEC-047 has settled the business policy: weekly manual initiation, 12-week retention, RPO 7 days, RTO 2 business days and existing free Google Drive storage only. These are targets, not demonstrated recovery results. No scheduled backup is required. Backup packages are not automatically deleted; packages reaching 12 weeks are flagged for owner review, and manual deletion requires a newer verified backup plus explicit confirmation of exact package(s).

Official Google references establish:
- DriveApp.getStorageUsed() reports Drive-only usage for the current user, not total Google Account usage across Drive, Gmail and Photos.
- Drive API v3 about.get exposes storageQuota.usage (total across services), usageInDrive, usageInDriveTrash and limit. Use it only in the designated backup-owner execution context and only if the Apps Script Advanced Drive Service is available/authorized at no cost.
- DriveApp File.getSize() returns 0 for Google Workspace application files and must not be used to estimate native Sheets backup-copy size. Google Account storage guidance confirms collaborative Google files created/edited after 1 June 2021 count toward storage.
- If aggregate usage cannot be measured reliably, require owner confirmation of total free account storage and reject backup creation if headroom is uncertain.

No backup has been created and no restore rehearsal has been run. No live account storage was inspected. The synthetic restore resource requires explicit user authorization. WP01-G05 remains OPEN; no production restore is authorized.


## WP-01 Exit Audit evidence update — database setup and zero-cost boundary (2026-12-21)

**Source reviewed:** SetupDatabase.gs, README.md, docs/architecture/WP-01_ARCHITECTURE_BASELINE.md, physical column register, data dictionary, database setup test scripts and synthetic identity runbook.

**Source corrections:** Updated the stale initializer comment from 44 to 46 worksheets; aligned README with the current 46-table / 465-column schema; reconciled the architecture baseline with DEC-038/DEC-039, the tested ANYONE + USER_ACCESSING POC configuration and DEC-045 external-link boundary; updated the synthetic identity runbook to reflect the user-run results and remaining WP-02 revocation scope.

**Isolated synthetic source checks executed:**
- SetupDatabaseSchema.test.js exact source was executed in an isolated JavaScript V8 harness with repository files supplied in memory: PASS — 46 tables and 465 ordered headers match the physical column register; dictionary field-order assertions passed.
- SetupDatabaseSharing.test.js exact source was executed in the same isolated harness with mocked DriveApp/Drive file methods: 7/7 PASS, covering target link-Editor setting, idempotency, read-only inspection, wrong workbook name, missing setup marker, sharing-policy exception and failed sharing verification.

**Limitations:** These checks do not run inside Google Apps Script, do not create a Google spreadsheet, do not change or verify real sharing, and do not prove Google account quota/storage availability. The sharing tests use mocks. No deployment, production data or billing activation occurred.

**Gate disposition:** WP01-G06 PASS for its defined source-review and isolated synthetic-evidence scope. Apps Script runtime and final integrated/live behavior remain WP-09; no production setup or sharing change is authorized.


## WP-01 Exit Audit evidence update — foundational record integrity tests (2026-12-21)

Executed the exact synthetic test-script contents from the repository in an isolated JavaScript V8 harness. Repository source files were supplied in memory; Node filesystem/VM access was mocked, and assertions were implemented in the harness. This was not Node CLI, Apps Script runtime, Google Sheets integration or production testing.

| Test suite | Result |
|---|---:|
| Generic RecordValidationRules | 39/39 PASS |
| Portfolio/Project field rules | 18/18 PASS |
| Portfolio/Project reference rules | 19/19 PASS |
| Composed Portfolio/Project candidate validation | 23/23 PASS |
| Users/Project_Members field and reference rules | 39/39 PASS |
| **Total** | **138/138 PASS** |

The suites cover record shape, required/optional fields, exact types/enums/date validation, unknown-field rejection, Portfolio/Project owner and parent references, project-scoped Project_Code uniqueness, manager membership validation, user status, membership uniqueness and historical non-active memberships. The helpers remain pure candidates; they do not provide authentication/session lifecycle, Administrator permission enforcement, authoritative Sheets reads, locks, persistence or audit integration.

**Gate disposition:** WP01-G02 PASS for the defined foundational data-integrity scope. Do not expand into table-by-table validators or later-WP operational services. No Google resources, deployment, production data, billing or paid service were used.


## Repository-wide reconciliation note — 2026-12-21

- Current canonical physical inventory is 46 tables / 465 ordered physical columns, including the DEC-051 Baseline_Dependencies extension. The stale 44-table / 446-column summary in the physical specification/register has been corrected; the logical-field-row subtotal is omitted pending a fresh dictionary-wide recount. Historical audit entries showing earlier counts remain historical evidence only.
- WP01-G02: PASS for the bounded foundational validator scope (138/138 isolated synthetic cases), as recorded in the latest handoff. This does not implement Sheets persistence, authorization, locking or audit adapters.
- WP01-G03: PASS recommended for bounded user-run native identity/shared-Sheets feasibility only. The Restricted-workbook RPC failure is not a pass. Production session lifecycle, full permission enforcement and private Drive delivery are not proven here.
- WP01-G04: OPEN — Google-native capacity-stop design exists, but it is not implemented or runtime-tested; opaque quotas and owner storage headroom remain constrained as documented.
- WP01-G05: OPEN — no backup/restore rehearsal and no verified total owner storage headroom.
- WP01-G06: PASS for source review and isolated synthetic schema/sharing harnesses only; no Apps Script runtime or actual Drive sharing test.
- WP01-G01 remains PARTIAL; WP01-G07 remains PARTIAL; WP01-G08 has not been performed. This document remains an audit template and does not constitute a completed exit audit or user acceptance.
- Repository source inventory confirms that current root-level files are the database initializer and pure helper/service modules. POC-only web entry files are not the PPCS application. A production application entry point/API adapter, security/session layer and frontend are not yet present at the root. This is an implementation planning boundary, not an instruction to bypass WP-01 or start WP-02 early.

**Overall disposition remains: NOT READY FOR EXIT.** WP-01 stays open; WP-02 remains gated by the accepted formal exit audit; WP-09 remains final integrated/live testing and acceptance.


## WP-01 Exit Audit evidence update — canonical architecture/schema reconciliation (2026-12-21)

A repository-wide source/document comparison was executed against the live development branch:
- SetupDatabase.gs: 46 table definitions / 465 ordered header fields.
- PHYSICAL_COLUMN_REGISTER.md: 46 physical table sections / 465 ordered columns.
- Every initializer table has an exact ordered-header match with the physical register; zero table/header mismatches.
- DATA_DICTIONARY.md plus PROJECT_CONTROLS_DATA_DICTIONARY.md: 46 unique table definitions, including Backup_Events.
- PHYSICAL_DATABASE_SPECIFICATION.md: 46 table registry entries, with no missing physical table.
- Target hierarchy in the architecture baseline: Project → Module → Activity → Task → Sub-Task.
- Baseline_Dependencies is included in the current canonical 46/465 baseline. Earlier 44/444, 44/446 and 45/455 figures are historical schema snapshots and are superseded.

**Gate disposition:** WP01-G01 PASS for source/document architecture and schema reconciliation. This does not certify data types/precision against a live workbook, implement relational constraints in Sheets, or prove runtime migration/setup. Operational validators and workflow enforcement remain assigned to their owning WPs; final integrated/live verification remains WP-09.


## WP-01 Exit Audit evidence update — decisions, risks and dependency ownership (2026-12-21)

The open dependency and ownership disposition register in docs/work-packages/WORK_PACKAGES.md now assigns each remaining item to a named owner and destination:
- User: confirm all external Clients can use Google sign-in; accept the capacity-stop design; confirm total backup-owner storage headroom; authorize the exact synthetic backup/restore resource; manually approve any backup deletion after 12 weeks.
- Google platform limitation: opaque Apps Script quotas remain UNAVAILABLE until an actual quota error; a Google-level execution block may prevent custom stop messaging. These are documented in the capacity-stop design.
- User-accepted residual risk: anyone obtaining the Sheets URL can directly edit the link-Editor database (DEC-038/DEC-039).
- Client/repository owner: destination-side external document permissions and revocation remain independent; PPCS authorizes link display (DEC-045).
- WP-02: production identity/session lifecycle and full server-side permissions.
- WP-03 through WP-08: their respective operational feature areas.
- WP-09: final integrated/live testing and acceptance only.

**Gate disposition:** WP01-G07 PASS for ownership and handover completeness. This does not mean unresolved G03/G04/G05 user dependencies are resolved; those gates remain open until their specific evidence/approval is supplied.


## WP-01 Exit Audit evidence update — exact capacity-stop boundary (2026-12-21)

The Google-native capacity design now specifies the precise boundary: the existing 70/80/90/95% notification bands are unchanged; 100% or the applicable hard limit is CAPACITY STOP. A preflight rejects before the first mutation if current usage is at the hard limit or projected post-operation usage would reach/exceed it. For Sheets, projected allocated grid cells are calculated across every worksheet. Proposed measurable-resource recovery clearance (pending user acceptance) is a fresh correct-context measurement below 95% and sufficient headroom for the next operation; opaque quotas require evidence the actual quota condition has cleared.

This is a documentary design clarification only. No code implementation, live measurement, Google resource, runtime test, deployment or production change occurred. WP01-G04 remains OPEN pending user review/acceptance and subsequent evidence. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 Exit Audit evidence update — capacity feasibility disposition and backup-owner storage dependency (2026-12-21)

**WP01-G04 — PASS with explicit scope limitation (documentary feasibility/design).** The user reaffirmed DEC-052: Apps Script + Sheets + existing Drive + GitHub Free only; notify at the approved measurable thresholds and cease normal operations at the applicable hard limit. The reconciled capacity model demonstrates that the conditional maximum-density WBS plus even one complete baseline per project exceeds the 20-million-cell Sheets ceiling before the other tables, retained history and allocated grid. This is a maximum-density NO-GO, not a forecast of ordinary use. No typical-density assumptions were invented or requested. The gate closes the bounded feasibility disposition only; it does not certify a typical workload, supported user/project volume, runtime performance, concurrency, Apps Script quotas or live Google account storage. Every actual operation remains subject to measured/projected preflight and CAPACITY STOP. Opaque quotas remain UNAVAILABLE until an authoritative quota response.

**WP01-G05 — OPEN, owner evidence not yet supplied.** BACKUP_AND_RECOVERY_DESIGN.md section 16 defines the exact evidence required: masked designated-owner identity; current total Google Account storage used and quota/free amount with timestamp; confirmation the same account will execute the backup and own the private backup folder; and owner attestation that one complete database copy plus manifest/verification artefacts fits without purchase or deletion. The repository cannot inspect account storage. No backup or restore has been executed. The synthetic restore rehearsal remains separately subject to explicit authorization for the exact no-cost test resource.

No source code, Google account, workbook, Drive folder, backup, restore, deployment, production data or billing was accessed/changed. No runtime tests were run. WP-01 remains OPEN; WP-02 remains gated by user acceptance of the formal WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.


## WP-01 Exit Audit evidence update — user-driven backup and free Drive ownership (DEC-053, 2026-12-21)

**User decision:** backups use the user's own existing free Google Drive and are always initiated deliberately by the user. No automatic or scheduled backup, time-driven trigger, background backup job, automatic copy or automatic retention deletion is permitted. The user is the designated backup owner; the destination is a private folder in that account. The initiating authenticated identity must match the destination owner and the server must enforce the authorized backup action.

DEC-047's weekly manual initiation remains a target/reminder only, not an automated schedule. The 12-week retention, 7-day RPO and 2-business-day RTO remain policy targets; a missed manual backup can breach the RPO. The user controls actual backup timing. Storage is checked or confirmed at the point of an explicit user-requested backup using an approved no-cost Google-native aggregate measurement where available; otherwise ask for user confirmation at that time. If storage is insufficient or uncertain, reject before copying. DriveApp.getStorageUsed() alone is not total account storage. No pre-design storage screenshot or account figures are required.

**Dependency disposition:** separate backup-owner identity/destination confirmation is resolved at the design level by the user's statement. WP01-G05 remains OPEN because no backup service is implemented and no separately authorized synthetic restore rehearsal has been executed. No account, workbook, Drive folder, backup or restore was accessed/created. Production restore remains separately prohibited without explicit authorization.


## WP-01 Exit Audit evidence update — G05 implementation boundary (2026-12-21)

The current repository contains the `Backup_Events` worksheet schema only; it does not contain a callable backup/restore service, production Web App/API entry point or trusted production session/security layer. The development-only `SetupDatabase.gs` initializer is not a backup implementation.

Under DEC-053, the user is the backup owner and all backups remain explicitly user-initiated to the user's own private free Google Drive. The eventual server operation must verify trusted effective identity and Administrator permission, preflight storage at the time of the request, keep the destination private, independently verify the copied workbook/manifest, and reject uncertain or insufficient capacity before copying. No automatic trigger, background copy, automatic deletion or automatic retry is permitted.

A trusted server-side session/security contract is a prerequisite; browser-supplied identity or client-side role state cannot authorize backup. The detailed implementation contract is in `docs/governance/BACKUP_AND_RECOVERY_DESIGN.md` section 18. No source code, Google resource, Drive access, backup, restore or runtime test was performed. **WP01-G05 remains OPEN.** The WP-01 exit audit must not mark G05 PASS until its implementation and separately authorized synthetic restore evidence are satisfied or the user explicitly approves a revised bounded gate disposition.



## WP-01 Exit Audit evidence update — approved G05 transfer (DEC-054, 2026-12-21)

The user approved Option B. **WP01-G05 is PASS for the bounded design/contract and dependency-transfer scope only.** The approved backup design, owner/destination policy, user-driven initiation, storage-at-request preflight and required security/verification controls are documented. This gate disposition does not mean a backup service exists or that a backup/restore has been tested.

The executable manual backup service and synthetic restore rehearsal transfer to the first bounded WP-02 application-security/integration scope, after the trusted server-side identity/session and permission foundation exists. The implementation must retain all DEC-053 safeguards and may not trust client-supplied identity or client-side role state. The exact synthetic test resource still requires separate explicit user authorization; production restore remains prohibited without separate authorization.

No backup, restore, Google resource, deployment, production change or runtime test occurred as part of this approval. WP-01 remains OPEN pending its remaining gates, formal Exit Audit and user acceptance. WP-02 remains gated by the accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.


## WP-01 Exit Audit evidence update — current gate reconciliation after DEC-052 and DEC-054 (2026-12-21)

This is a current-status reconciliation, not the formal WP-01 Exit Audit and not user acceptance. It supersedes older current-status statements in this template that still list G04 or G05 as open.

| Gate | Current disposition | Evidence boundary / outstanding condition |
|---|---|---|
| WP01-G01 | PASS | Architecture/schema source-document reconciliation; no live workbook or runtime validation. |
| WP01-G02 | PASS | 138/138 isolated synthetic foundational helper cases; no persistence/security integration. |
| WP01-G03 | CONDITIONAL | User-run signed-in Google identity/shared-Sheets POC supports bounded feasibility; Restricted rerun failure is not a pass. Await user confirmation that all intended external Clients can sign in with Google accounts. Production session lifecycle/full permissions transfer to WP-02. |
| WP01-G04 | PASS — documentary design only | Closed under DEC-052 and the user's accepted Google-native capacity-stop direction. Not runtime-tested and not a capacity/performance guarantee. |
| WP01-G05 | PASS — design/contract and transfer only | Closed under DEC-054. Executable manual backup and synthetic restore rehearsal transfer to WP-02 after trusted session/permission foundations; separate authorization for the exact no-cost synthetic test resource remains required. |
| WP01-G06 | PASS | Source review and isolated synthetic setup/sharing checks only; no live Apps Script or Drive test. |
| WP01-G07 | PASS | Decision and dependency ownership/handover recorded. |
| WP01-G08 | NOT PERFORMED | Formal consolidated exit audit and user acceptance still required. |

**Audit preparation rule:** do not reopen completed G01/G02/G04/G05/G06/G07 evidence absent new contradictory material information. Resolve or explicitly disposition G03, compile the one formal audit with all evidence limitations, unresolved defects/risks and WP-02 carry-forwards, then submit it for the user's acceptance. WP-01 remains OPEN and WP-02 remains gated until that acceptance. WP-09 remains final integrated/live testing, verification and acceptance.

No application source code, Google resource, workbook, Drive access, backup, restore, deployment, production data, billing or paid service was used for this reconciliation. No tests were run.


## WP-01 Exit Audit evidence update — DEC-055 Client identity requirement (2026-12-22)

**User-confirmed product requirement:** external Clients may authenticate through either PPCS-managed username/password or a verified Google account identity. The Administrator identifies the registered sign-in identity and assigns the Client role and permissions to the corresponding PPCS User_ID. Authentication alone does not grant Client role or access.

**WP01-G03 disposition: OPEN — technical feasibility reassessment required.** The existing native POC supports only its tested signed-in Google-account path. It does not prove username/password-only Web App entry or the database execution model for users without Google accounts. Before G03 can pass, document whether Apps Script deployment access and server-side Sheets access can safely support both required methods under the fixed zero-cost stack. If either path is infeasible, return the precise no-go and options to the user; do not silently drop a method or introduce another platform.

Username/password credentials require a vetted unique-salt, deliberately expensive password-hashing/KDF design, plus reset, throttling/lockout, session expiry, logout, revocation and audit controls. Plaintext, reversible storage and fast unsalted hashes are prohibited. This is a design prerequisite, not implementation evidence.

This requirement resolves the prior mistaken assumption that every external Client must be able to sign in with Google. It does not close G03, prove either method is production-ready, or pass the overall WP-01 Exit Audit. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance. No code, Google resource, deployment, production data or paid service was used.


## WP-01 Exit Audit evidence update — DEC-055 working-reference confirmation (2026-12-22)

**User-confirmed evidence:** The previously supplied working Google Apps Script program opens without a Google sign-in and permits username/password authentication when credential information is registered in its database. The user confirmed this from direct use. The original `Security.gs` and `index.html` were retrieved from prior conversation files and inspected.

**WP01-G03: PASS — feasibility only.** The existing synthetic POC supports the tested Google-account route; the working reference and user's confirmation support username/password-only entry. Google's Apps Script deployment settings provide an anonymous-access/deployer-execution pattern (`ANYONE_ANONYMOUS` + `USER_DEPLOYING`). Exact settings of the reference deployment were not inspected, and PPCS has not been deployed or live-tested.

**WP-02 carry-forward:** Reuse the reference as the starting point for database-backed credentials, password derivation, hashed bearer sessions, expiry/revocation, audit, central dispatch and dual sign-in UI. Adapt it to PPCS `User_ID`, explicit verified identity links, Administrator-controlled Client permissions, project scope and canonical database setup. Verify KDF implementation/parameters, concurrent throttling/lockout, session lifecycle, browser `sessionStorage` token/XSS risk, Google ID-token verification and every protected API route. The reference's email-only Google identity mapping, custom KDF and browser token storage are not approved as drop-in PPCS controls.

This closes only the G03 feasibility question. It does not close WP-01 or approve the overall WP-01 Exit Audit. All other gates, unresolved dependencies and approvals remain subject to reconciliation. WP-01 remains OPEN; WP-02 remains gated by accepted Exit Audit; WP-09 remains final integrated/live testing and acceptance. No PPCS deployment, Google resource change, production data change or test was performed. No cost incurred.


## 70. Formal WP-01 Exit Audit — submitted for user acceptance (2026-12-22)

**Audit status:** ACCEPTED BY USER — WP-01 CLOSED (2026-12-22).  
**Scope control:** Apply DEC-042 and the current bounded WP-01 gate definition. Historical AC-01 through AC-86 rows remain traceability records; pending items whose implementation is assigned to WP-02 through WP-09 are not WP-01 exit blockers. This audit supersedes the original template's unqualified “NOT READY FOR EXIT” conclusion and all earlier current-status tables that show G03 conditional or G04/G05 open.  
**Auditor/reviewer:** Repository evidence reconciliation assisted by ChatGPT; no independent external auditor represented.  
**User acceptance:** ACCEPTED — the user explicitly accepted this consolidated audit on 2026-12-22; WP-01 is closed and WP-02 is authorized to start within its approved scope.

### 1. Audit scope and decision

The audit covers only WP-01 architecture/database foundation, source/document schema reconciliation, bounded foundational integrity, zero-cost platform feasibility, capacity/concurrency feasibility design, backup/recovery design/contract, decision ownership and handover. It does not require production application implementation, live Google resources, runtime security certification, live concurrency/performance testing, operational backup/restore or final integrated acceptance. Those are assigned to later WPs and WP-09 under the approved sequence.

**Decision: PASS — accepted by the user.** All seven substantive WP-01 gates (G01–G07) have a recorded bounded PASS disposition. G08 is accepted following the user's explicit confirmation on 2026-12-22. WP-01 is CLOSED for the bounded scope described here; WP-02 is authorized to start.

### 2. Gate-by-gate audit result

| Gate | Audit result | Evidence and limitation |
|---|---|---|
| WP01-G01 Architecture/schema | PASS | Canonical inventory reconciled at 46 tables / 465 ordered physical columns. Setup initializer and physical column register matched with zero ordered-header mismatches; dictionary/specification coverage and target hierarchy reconciled. Source/document review only; no live workbook, migration or runtime relational enforcement. |
| WP01-G02 Foundational integrity | PASS | 138/138 isolated synthetic helper cases: generic shape 39/39; Portfolio/Project fields 18/18; references 19/19; composed validation 23/23; Users/Project_Members 39/39. Pure helper scope only; no Sheets persistence, sessions, permissions, locking or audit integration. |
| WP01-G03 Identity/data-access feasibility | PASS — feasibility only | User confirmed the supplied working Apps Script program opens without Google sign-in and authenticates registered username/password credentials from its database. Supplied Security.gs/index.html source was reviewed and contains database-backed credentials/sessions and both password/Google sign-in flows. Separate Account A/B/C POC supports only the tested signed-in Google path. No PPCS deployment, live identity linking or production security test. The reference's email mapping, KDF implementation/parameters and browser token storage are not approved as drop-in PPCS controls. |
| WP01-G04 Capacity/concurrency | PASS — documentary design only | Approved workload inputs, row-driver model, Google-native capacity thresholds, CAPACITY STOP and opaque-quota limitation are documented. The full-density WBS plus one complete baseline exceeds the 20-million-cell Sheets ceiling; this is a conditional upper-bound NO-GO, not a typical-use forecast. No runtime latency, concurrency, quota or performance test; no supported-volume guarantee. |
| WP01-G05 Backup/recovery | PASS — design/contract and transfer only | DEC-053/054 define manual user-initiated backups to the user's existing private free Drive, storage preflight at request time, fail-closed behavior, verification, no automatic copies/deletion and explicit restore authorization. Executable backup service and synthetic restore rehearsal transfer to WP-02 after trusted security foundation. No backup/restore performed; synthetic test resource requires separate explicit no-cost authorization. |
| WP01-G06 Setup/zero-cost boundary | PASS — source review and isolated synthetic checks only | SetupDatabase.gs and schema reconciled; isolated schema/dictionary check and mocked Drive-sharing helper checks (7/7) recorded. No live Apps Script runtime, actual sharing mutation, workbook creation or production setup. |
| WP01-G07 Decisions/handover | PASS | Decisions, accepted residual risks, platform limits, open operational dependencies and destination WPs are documented. User-driven backup storage check and test-resource authorization are WP-02 point-of-action dependencies, not WP-01 design blockers. |
| WP01-G08 Formal exit | PASS — accepted by user (2026-12-22) | The user explicitly accepted this consolidated audit; WP-01 is closed for its bounded scope and WP-02 is authorized to start. |

### 3. Deliverable review

| Deliverable | Audit disposition | Boundary |
|---|---|---|
| Architecture baseline | Complete for WP-01 design baseline | Implementation and runtime integration are later work. |
| Logical schema and dictionaries | Reconciled design baseline | 46/465 source/document inventory; field-specific operational validators and persistence integration remain with owning WPs. |
| Identity/data-access feasibility | Complete for bounded feasibility | Both required entry methods have supporting evidence; PPCS security implementation remains WP-02. |
| Cost/resource and capacity design | Complete for bounded zero-cost design | No paid service; opaque quota and hard-stop limitations explicitly documented. |
| Backup/recovery design | Complete for design/contract | Operational backup/restore transferred to WP-02; no operational readiness claimed. |
| Progress and permission data-model references | Reference deliverables accepted within WP-01 boundary | Progress behavior/verification transfers to WP-05; permission enforcement and authentication/session implementation to WP-02. |
| Exit audit and handover | Prepared | Explicit user acceptance still required. |

### 4. Defects, accepted risks and unresolved matters

| ID | Item | Classification | Disposition / destination |
|---|---|---|---|
| R-01 | Anyone-with-link Editor database can be directly edited by anyone who obtains the Sheet URL, bypassing PPCS controls. | Accepted residual risk | User accepted DEC-038/039 arrangement; do not distribute Sheet URL intentionally; maintain clear disclosure and integrity/recovery safeguards. |
| R-02 | Restricted-workbook rerun for POC Account B failed at RPC layer; cause remains unknown. | Unresolved POC limitation | Not a pass and not generalized as supported. Selected link-Editor model is the bounded feasibility basis; revisit if sharing model changes. |
| R-03 | Google identity POC and working reference are not production PPCS security certification. | Carry-forward | WP-02 must implement trusted identity links, session lifecycle, server-side authorization and per-route checks; WP-09 final integrated/live verification. |
| R-04 | Reference program's Google email mapping, custom PBKDF2-style routine/parameters and browser sessionStorage bearer token require review. | Carry-forward | WP-02 adapt and independently verify; do not copy as approved drop-in controls. |
| R-05 | Apps Script opaque quotas cannot all be pre-measured; Google-level blocks may prevent PPCS's own status page/notification. | Platform limitation | CAPACITY STOP design marks unavailable quotas and stops on actual quota errors; WP-02 implementation checks and WP-09 integrated validation. |
| R-06 | Maximum-density WBS plus complete baseline exceeds Sheets 20-million-cell ceiling. | Conditional upper-bound no-go | Not a typical-use forecast; actual/projected use must preflight and cease at applicable limit. Do not silently reduce scope or retention. |
| R-07 | Private Drive document access is not proven by Sheets identity POC; destination permissions/authentication remain independent. | Carry-forward | WP-02 link authorization/display enforcement and destination-side limitations; no automatic ACL broadening. |
| R-08 | Backup service and restore rehearsal are not implemented or tested. | Carry-forward | WP-02 after trusted session/permission foundation; separate explicit authorization for exact no-cost synthetic test resource; production restore separately prohibited. |
| R-09 | No PPCS Web App deployment, live workbook setup, production migration, runtime concurrency test or production security test has occurred. | Explicit verification boundary | WP-09 final integrated/live testing and acceptance; no production change without separate explicit authorization. |

No unresolved item above is an unassigned WP-01 design gate blocker. The items are accepted risks, documented platform limitations or explicitly transferred work with owners and destinations.

### 5. Dependencies and handover

- **WP-02:** adapt the user's working Security.gs/index.html reference; implement PPCS canonical User_ID and verified Google identity links, username/password authentication, sessions, logout/revocation, rate limiting, per-request authorization, Administrator-configured Client/feature/action/project scope, authorized external-link display, and manual backup/restore after trusted identity/permission foundation. The exact no-cost synthetic restore resource still requires separate user authorization. Backup storage is checked/confirmed only when a backup is requested.
- **WP-03:** portfolio/project user-facing operations and workflows.
- **WP-04:** WBS and scheduling operations.
- **WP-05:** progress entry, methods, roll-ups and calculation verification.
- **WP-06:** project controls.
- **WP-07:** administration and finance workflows.
- **WP-08:** governance and reporting.
- **WP-09:** final integrated/live testing, verification and acceptance after WP-01 through WP-08 exit audits.

### 6. Required approval and exit decision

**Recommended exit decision:** PASS for the bounded WP-01 scope described in this audit.  
**Current control status:** SUBMITTED — AWAITING USER ACCEPTANCE.  
**WP-01:** remains OPEN until explicit user acceptance.  
**WP-02:** remains GATED; do not advance before acceptance.  
**WP-09:** remains reserved for final integrated/live testing and acceptance.

User acceptance record: PENDING. No acceptance is inferred from the user's instruction to proceed with audit preparation. Any exception must be explicitly recorded by the user and added to the decision log before WP-02 starts.

### 7. Audit execution record

This was a repository/document evidence reconciliation only. The current development branch was freshly checked before changes; main was not changed. No application code, Google resource, account, workbook, Drive folder, backup, restore, deployment, production data, billing or paid service was accessed or changed. No tests were run during this audit-preparation session. No cost incurred.


## 71. User acceptance record — WP-01 Exit Audit (2026-12-22)

**Acceptance:** The user explicitly replied **“accept”** to the consolidated WP-01 Exit Audit submitted in section 70.

**Disposition:** WP-01 is **CLOSED** for the bounded architecture/database foundation, source/schema reconciliation, foundational integrity, zero-cost feasibility/design and dependency-transfer scope. WP01-G08 is **PASS — accepted by user**. WP-02 is **AUTHORIZED TO START** within its existing approved security/identity scope.

**Acceptance boundary:** This is not acceptance of application implementation, PPCS production security, live Google deployment, runtime performance/concurrency, operational backup/restore, private Drive document delivery, or final integrated behavior. The unresolved risks and explicit WP-02 carry-forwards listed in section 70 remain binding. The separate synthetic backup/restore test resource still requires explicit user authorization for the exact no-cost setup. Production restore, deployment and production data changes remain separately prohibited absent explicit authorization.

**Sequence:** WP-02 may now begin; WP-03 through WP-08 remain sequential and each requires its own documented and user-accepted Work Package Exit Audit before the next WP. WP-09 remains reserved for final integrated/live testing, verification and acceptance. Do not repeat WP-01 evidence absent contradictory material information.

No application code, Google resource, account, workbook, Drive folder, backup, restore, deployment or production data was changed/accessed by this acceptance record. No tests were run. No cost incurred.
