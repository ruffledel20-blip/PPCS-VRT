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
| DBR-02 | Portfolio ownership | The initial schema/dictionary conflicted on whether Portfolio_ID was mandatory. | **Resolved by DEC-027:** every Project belongs to exactly one Portfolio; `Projects.Portfolio_ID` is mandatory and must reference an existing Portfolio in the same organization. Schema and detailed dictionary now agree. |
| DBR-03 | Progress fields | The WBS schema summary lists Weight on hierarchy entities, while the detailed dictionary makes Weight conditional and the progress framework requires weights only for selected manual-weighted roll-ups or an explicitly chosen weighting basis. | Consistent when interpreted together: Weight is not universally required. Retain the conditional rule; do not add a competing Progress field to WBS records. |
| DBR-04 | Calendar versioning | The original summary omitted explicit end-date treatment. | **Resolved by DEC-028:** inclusive `Effective_From` and `Effective_To`; blank end only for the current open-ended version; no overlapping periods; each schedule/baseline retains the exact calendar version used. |
| DBR-05 | Baseline approvals | Baseline_Approvals stores append-only events and the original rule did not settle self-approval. | **Resolved by DEC-029:** independent second-person approval is not mandatory; the submitter may approve only with explicit project-scoped Approve Baseline permission while the baseline is Submitted. Actor and timestamp remain audited. |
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

1. Complete field-by-field reconciliation and verify the confirmed DEC-030/031/032 business keys in application code; implement and synthetically verify remaining effective-period and operation-idempotency enforcement.
2. Complete field-by-field type/length/precision and serialized snapshot limits review.
3. Complete synthetic identity, CSRF/session, authorization, private document delivery, capacity/concurrency and operation-recovery feasibility evidence.
4. Complete the formal WP-01 Exit Audit and obtain user acceptance.

## 6. Evidence boundary

This review is a source-document consistency review only. It is not a schema migration, application test, capacity test, security proof, deployment or production validation. No application source code or live data was changed by this reconciliation.


## 7. User-confirmed decision closure (2026-12-21)

- **DBR-02 / DEC-027 — Resolved:** Every Project belongs to exactly one Portfolio. `Projects.Portfolio_ID` is mandatory and must reference one existing Portfolio in the same organization. Unassigned and multi-portfolio projects are not supported in the initial design. Reassignment is controlled and audited.
- **DBR-04 / DEC-028 — Resolved:** Calendar versions have explicit inclusive `Effective_From` and `Effective_To`; only the current open-ended version may have a blank end date. Periods must not overlap. Schedule calculations and baselines retain the exact calendar version used, whose effective period must cover the governed schedule dates.
- **DBR-05 / DEC-029 — Resolved:** An independent second-person baseline approver is not mandatory. The submitter may also approve when explicitly granted the project-scoped Approve Baseline permission and the baseline is in Submitted state. Submitter/approver identity and timestamps remain audited.

These resolve the three previously open decisions at design level only. They do not close WP-01. The physical table/column specification, relationship/cascade reconciliation and outstanding identity, document, capacity and recovery feasibility evidence remain open.


## 8. Physical sheet mapping — first draft (2026-12-21)

Added `docs/database/PHYSICAL_DATABASE_SPECIFICATION.md`, a first-pass physical mapping of the logical model to 44 Google Sheets worksheet/table names. It records primary keys, known uniqueness rules, main lookup paths, relationship/archive policy, server-side validation and implementation blockers. It explicitly states that Sheets has no native relational indexes, foreign keys or multi-sheet transactions; listed lookup paths are application query patterns, not physical indexes.

The mapping is deliberately a draft, not an implementation-ready schema. Outstanding items include implementation verification of the idempotency composite/fingerprint, effective-period overlap rules for permission/method assignments, DEC-031 WBS sequence enforcement, integration and concurrency-safe DEC-032 dependency enforcement, retention periods, and complete field-by-field validation/type reconciliation. A pure dependency validation helper and offline synthetic harness have since been added; no database workbook or integrated application backend has been created. The core and project-controls dictionaries remain authoritative for detailed field definitions.


## 9. Consolidated physical column register (2026-12-21)

Created `docs/database/PHYSICAL_COLUMN_REGISTER.md` from the two canonical data dictionaries. It covers 44 tables, 440 logical field rows and 444 separate physical columns after expanding grouped pairs such as Created_By/Created_At into individual columns. Each physical column has an order, field name, source type, required flag and source validation rule. The register is an implementation aid, not approval of any source rule still marked Proposed or open. Safe maximum lengths, numeric precision, JSON/snapshot storage limits, retention and some polymorphic validations still require review.


## 10. Relationship and integrity review — current pass (2026-12-21)

The canonical relationship rules in Section 11 of `DATA_DICTIONARY.md` and Section 4 of `DATABASE_SCHEMA.md` were compared with the physical sheet registry. The relationship model is directionally consistent for the following areas:

- Portfolio → Project: mandatory one-to-many ownership, exactly one Portfolio per Project (DEC-027).
- Project → Module → Activity → Task → Sub-Task: each child has one immediate parent; the full chain must resolve to the same Project. Reparenting is controlled and cannot rewrite approved baseline snapshots.
- Project membership and role assignment: membership and role records remain separate; project-scoped role assignment requires active membership in that exact project.
- Scoped and polymorphic references: resolve the declared type to an allowlisted table, verify the record exists, and verify the same project/portfolio scope; browser-provided type or ID is not trusted.
- Calendar and baseline versions: calendar periods do not overlap; baseline items and approval events belong to one baseline/project; snapshots remain historical after source archival.
- Dependencies: typed endpoints must exist, be eligible schedule entities, be in the same project and not be identical; cycle and ancestor/descendant checks apply. Duplicate and reverse-edge semantics are confirmed by DEC-032; application integration and concurrency-safe enforcement remain pending.
- Progress: observations and calculations resolve to the exact entity/project; source observation links are same-entity/project/date where applicable; calculation snapshots are immutable.
- Documents, deliverables, finance and operations: versions/reviews/events belong to their owning parent; adjustments reference an Actual in the same project/currency; operation events reference the matching operation; Drive IDs remain private locators.
- Audit/history: retain historical actor/target IDs; no cascade deletion of audit, approval, observation, calculation, document-version or access-event history.

### Unresolved relationship/key rules — do not infer

2. WBS sibling `Sequence_No` uniqueness is confirmed by DEC-031 and reflected in the canonical dictionaries/physical specification; implementation and synthetic validation remain pending.
4. Dependency duplicate and reverse-direction rules are confirmed by DEC-032. A pure validator and 21 offline synthetic cases are prepared/passed; server-side integration, Apps Script runtime verification, concurrency handling and audit persistence remain pending.
6. Retention periods and permanent-destruction eligibility remain open; no automatic deletion is assumed.

### Defect found and corrected

The original Section 2 and Section 5 of this register still described DEC-027, DEC-028 and DEC-029 as open even though the later decision section recorded them as confirmed. Those stale statements have been replaced with resolved status and the remaining exit blockers. The Project_Code uniqueness item previously listed as unresolved is now resolved by DEC-030: unique within Portfolio_ID, with reuse permitted across portfolios. The cross-table relationship table in `DATA_DICTIONARY.md` also contained a literal escaped line break before the audit/history row; it has been corrected to a real table row separator.

**Evidence boundary:** this is a documentary source review only. No Sheets workbook, migration, application source, automated validation, synthetic test or live test was created or run.


### DEC-030 application to relationship integrity

`Projects` has a mandatory `Portfolio_ID` (DEC-027), and `Project_Code` is unique only within that portfolio (DEC-030). Enforce the composite business key (`Portfolio_ID`, `Project_Code`) on create and update. Duplicate codes within the same portfolio are rejected; the same code in different portfolios is valid. A portfolio reassignment must check for a conflicting code in the destination portfolio before saving and must be authorized and audited. The previous Project_Code uniqueness blocker is closed; all other unresolved key rules remain unchanged.


## 11. Effective-period, ordering and idempotency rule reconciliation (2026-12-21)

### Effective-period collision rules now specified

All intervals use inclusive Effective_From/Effective_To dates; a blank Effective_To means no scheduled end. A present end date cannot precede the start date.

- `User_Roles`: prohibit overlapping active intervals only for the same User_ID + Role_ID + Scope_Type + normalized Scope_ID. Different role templates may overlap intentionally. Applicable role Allows combine; explicit direct Deny, most-specific scope and mandatory security restrictions continue to follow `ADMINISTRATOR_PERMISSION_MODEL.md`.
- `User_Permission_Overrides`: prohibit overlapping active intervals for the same User_ID + Permission_ID + Scope_Type + normalized Scope_ID, regardless of Effect. End the prior row before creating a replacement. Different scopes may overlap; evaluate the most-specific applicable scope. Conflicting direct overrides are rejected, not resolved by row order.
- `Progress_Method_Assignments`: prohibit overlapping active intervals for the same Project_ID + Target_Type + normalized Target_ID. The project default (Project target with blank Target_ID) and work-item-specific targets are distinct; the most-specific applicable assignment overrides the project default. Configuration versions increase per target and historical calculations retain their original configuration.

### Idempotency key and intent fingerprint now specified

`Operation_Journal` composite uniqueness is (`Actor_User_ID`, `Operation_Type`, `Idempotency_Key`). The client-generated high-entropy key is reused only for retrying the same logical action. Add required `Intent_Fingerprint`, a server-computed 64-character SHA-256 digest of the canonical, allowlisted operation intent. Include project/record scope and normalized business inputs as applicable; exclude credentials, tokens, secrets and sensitive document content. Same key + same fingerprint returns the known result/recovery state; same key + different fingerprint is rejected. This makes the existing same-intent retry rule enforceable without storing the raw request body. The digest is not an authorization credential.

### Remaining proposed ordering/dependency rules

- WBS sibling ordering (DEC-031): `Sequence_No` is a non-negative integer unique among children sharing the same immediate parent. Enforce parent-scoped composite keys for Modules, Activities, Tasks and Sub_Tasks. Reordering is controlled, server-side and audited; IDs and approved baseline snapshots do not change. Business rule confirmed; implementation and tests remain pending.
- Dependency duplicate rule (DEC-032): within a project, same directed predecessor type/ID + successor type/ID + Relationship_Type is unique regardless of Lag_Days. Update the existing record to change lag. Reverse direction is distinct, but reject any edge that creates a cycle. Business rule confirmed; application enforcement and synthetic verification remain pending.

### Physical column update

Added `Intent_Fingerprint` to `Operation_Journal` and the physical column register. The inventory is now 44 logical tables, 440 logical field rows and 444 physical columns. The canonical dictionaries remain authoritative. Retention periods and permanent-destruction eligibility remain open; no automatic purge is permitted.

**Evidence boundary:** source-document design reconciliation only. No application code, workbook, migration, synthetic operation test, security POC, deployment or live test was executed.


### DEC-031 application to WBS integrity

The user approved unique `Sequence_No` among siblings at all four WBS levels. Enforce (`Project_ID`, `Sequence_No`) for Modules, (`Module_ID`, `Sequence_No`) for Activities, (`Activity_ID`, `Sequence_No`) for Tasks and (`Task_ID`, `Sequence_No`) for Sub_Tasks. The same number may appear under another parent. Reject duplicate values within the same parent on create/update. Reordering must be authorized, server-side, audited, preserve IDs and leave approved baseline snapshots unchanged. This closes the business-decision blocker only; implementation verification remains pending.


### DEC-032 dependency rule application

The user approved the directed dependency uniqueness and cycle policy. Enforce one dependency per Project + directed predecessor type/ID + directed successor type/ID + Relationship_Type, irrespective of Lag_Days. Lag changes are updates to the existing dependency. Reverse direction is a distinct edge but must be rejected if it closes a cycle. The same-project, endpoint eligibility, self-link and ancestor/descendant validations remain applicable. Concurrent create/update operations must not bypass uniqueness or cycle checks.

The business decision is closed. `DependencyRules.gs` provides a pure validation helper; 21 synthetic cases passed in an isolated JavaScript runtime. This is not an Apps Script runtime or Sheets integration test. Concurrency-safe read/validate/write, authorization, audit persistence and full application enforcement remain pending.

## 12. DEC-033 — Scheduling convention reconciliation (2026-12-21)

The user approved the initial scheduling rules. The canonical scheduling design now requires:

- whole working-day planned duration with inclusive start/finish dates;
- rejection of planned start/finish dates on non-working days, with no silent shifting;
- one active Project calendar version for new planning at a time, while preserving historical versions and references;
- FS, SS, FF and SF dependency relationships with zero or positive whole-working-day lag only;
- no automatic successor-date movement when a dependency is added or changed; show impact and require explicit authorized rescheduling confirmation;
- parent start/finish dates derived from immediate children, with parent duration equal to the overall working-day span rather than the sum of child durations; and
- critical-path calculations deferred until the basic scheduling engine is implemented and verified.

This closes the initial scheduling business-decision questions only. The database and application must retain calendar-version identity for schedule calculations and baselines, support auditable rescheduling decisions, and avoid rewriting historical snapshots. Any fields needed for proposed-date impact previews and rescheduling audit events must be reconciled against the existing schema before implementation; do not add duplicate fields without a schema review.

**Remaining evidence:** server-side schedule calculations, calendar/date validation, dependency constraint impact preview, explicit rescheduling authorization/audit, parent roll-up and synthetic verification are not yet proven. No live or integrated test was performed. WP-01 remains in progress.


## 13. DEC-033 schedule-helper and schema-boundary reconciliation (2026-12-21)

Prepared `ScheduleRules.gs` and the offline synthetic harness. The helper consumes a trusted server-adapter shape: Project_ID, Calendar_ID/version, ISO weekday numbers normalized from stored `Working_Days`, holiday dates and inclusive effective dates. These normalized inputs are not new persisted fields.

**Schema gap before integration:** Tasks/Sub_Tasks store `Planned_Start` and `Planned_Finish`, but no `Planned_Duration`; Modules/Activities do not store planned dates; Milestones expose `Forecast_Date` and need a trusted adapter mapping to both schedule endpoints. The helper calculates duration and parent summaries in memory only, and verifies dependency Project scope plus positive calendar version. Do not add columns or persist derived parent values without schema reconciliation and approval.

The helper does not read/write Sheets, activate calendars, authorize users, lock concurrent updates, persist impact previews/reschedule confirmations or append audit history. The isolated Node.js synthetic result is not Apps Script, Google integration, security or live-test evidence. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 14. Recommended no-schema-change treatment for schedule duration and parent summaries (2026-12-21)

The apparent schedule-field gap can be handled without adding columns. Recommended approach: live Task/Sub_Task rows continue storing their existing Planned_Start and Planned_Finish; Planned_Duration is a transient/derived value calculated from those dates and the selected calendar. If a user enters start + duration or finish + duration, the server derives the missing date and persists only the existing date fields. Module and Activity schedule summaries are calculated from immediate children and are not stored as new columns. Baseline_Items already contains Planned_Duration, so the approved snapshot can preserve the calculated value with its dates and calendar version.

This is a technical implementation recommendation, not an additional user-approved business decision. Do not change the physical column register unless a later requirement proves a persisted value is necessary and the user has reviewed the schema impact.


## 15. DEC-031 WBS sibling sequence helper preparation (2026-12-21)

Added `WbsSequenceRules.gs` with pure create/update validation for Modules, Activities, Tasks and Sub_Tasks, plus a complete-sibling reorder planner. The helper uses the exact parent keys in DEC-031 and rejects malformed existing rows and pre-existing sibling duplicates rather than silently repairing them. The reorder plan preserves record IDs and explicitly does not alter approved baseline snapshots.

31 synthetic cases passed in an isolated JavaScript runtime using the repository helper and test source. This is not a Node.js process, Apps Script runtime, Sheets integration, authorization, concurrent-write, audit-persistence or live test. The helper performs no reads/writes or locking. A trusted server adapter must load the complete authoritative sibling set, authorize the actor, acquire a lock, re-read while locked, validate, apply a safe bounded reorder write and append an audit event. WP-01 remains open.


## 16. DEC-027 / DEC-030 Project-to-Portfolio helper preparation (2026-12-21)

Added `ProjectRules.gs` for candidate Project validation against authoritative Portfolio and Project rows. It requires a Portfolio_ID, checks the Portfolio exists, rejects duplicate Project_Code within the destination Portfolio and permits the same code in another Portfolio. A reassignment is checked against the destination Portfolio's codes. The helper fails closed on malformed or duplicate Portfolio/Project identifiers and does not mutate its input records.

20 synthetic cases passed in an isolated JavaScript runtime using the repository helper and test source. This is not Node.js, Apps Script, Sheets integration, authorization, organization-isolation, concurrency or live evidence. The helper does not load rows, verify the organization boundary, lock, write or audit. A trusted service must load the single-organization authoritative Portfolio set, authorize, re-read under lock, validate, persist and append audit history. WP-01 remains open.


## 17. Field-level dictionary / physical-register reconciliation (2026-12-21)

Compared the field lists in the core and project-controls dictionaries with the physical column register and SetupDatabase.gs. The only material field-set mismatch found was `Progress_Method_Assignments`: the core dictionary still listed 13 fields, while the already-updated physical register and initializer contained 15. The missing canonical descriptions were `Assignment_Scope` and `Formula_Version`, both previously adopted in DEC-041. The core dictionary has now been aligned to the existing physical schema; no header or database migration is required.

Paired logical labels such as `Created_By / Created_At` are intentionally expanded into separate physical columns in the register. This is not a missing-field defect. Minor representation differences such as `Enum/Text` versus `Enum`, or `Set/Enum` versus `Set`, are type-label normalization questions and must be settled in the detailed type/precision review rather than treated as different physical columns.

**Validation boundary:** the dictionaries describe required conditions, field ranges, uniqueness and relationships, but Google Sheets cells do not enforce relational foreign keys, composite uniqueness, conditional requirements or cross-row/date-range rules. The Web App's trusted server layer must validate all of these on every create/update, using authoritative rows and a lock/re-read/write/audit sequence. UI controls and sheet formatting are usability aids only. This source review does not prove those runtime controls exist.

**Remaining review:** confirm every physical table has one canonical field definition; resolve type/length/precision and enum catalogue treatment; map every unique key, foreign-key and conditional rule to a named server-side validator and synthetic case. No live workbook, Apps Script runtime, migration, deployment or paid service was used.


## 18. WP01-D66 — field-level dictionary reconciliation (2026-12-21)

The canonical field comparison found one material field-set mismatch: the core dictionary's Progress_Method_Assignments table had 13 fields, while the physical register and SetupDatabase.gs had 15. The two established DEC-041 fields were Assignment_Scope and Formula_Version. The core dictionary has been corrected to the existing 15-field order and now states the scope-specific targeting, formula-version pinning and effective-period/version rules. No physical schema or migration change was needed.

The database setup regression harness now checks that the canonical assignment dictionary field names and order match the initializer. The harness source was updated but has not been executed in this session. Type/length/precision normalization and full validator-to-test mapping remain open.
## 19. Existing validator coverage and unresolved integrity rules (2026-12-21)

Repository source inventory shows a small set of pure validation/calculation helpers. Their presence must not be confused with an integrated server-side database service.

| Area | Existing source helper | What it currently checks | Important boundary / remaining work |
|---|---|---|---|
| Project → Portfolio | ProjectRules.gs | Required Project_ID/Portfolio_ID/Project_Code; Portfolio existence; duplicate Project_ID/Portfolio_ID source rows; Project_Code uniqueness within one Portfolio | Does not load records, authorize, lock, write or audit. Project date order/status and Project_Manager membership require separate validation. |
| WBS sibling ordering | WbsSequenceRules.gs | Supported hierarchy parent key, non-negative integer Sequence_No, sibling duplicate detection and complete reorder planning | Does not prove the parent exists or the entire chain belongs to the same Project; trusted adapter must resolve the chain and protect the write. |
| Dependencies | DependencyRules.gs | Endpoint type/existence/project, relationship type, non-negative integer lag, self/ancestor constraints, duplicate directed relationship and cycle checks | Pure helper only; no endpoint reads, authorization, lock, persistence or audit. Concurrent create/update races remain unproven. |
| Schedule calculations | ScheduleRules.gs | Calendar input/date validity, working-day duration, holiday exclusion, endpoint consistency, dependency schedule impact and parent schedule derivation | Does not create/version calendars, enforce calendar-version overlap/uniqueness or holiday uniqueness, select/activate a calendar, authorize or persist rescheduling. |
| Progress configuration | ProgressConfigurationRules.gs, ProgressConfigurationWriteRules.gs, ProgressConfigurationService.gs | Scope/method/formula compatibility, effective-date selection, duplicate/overlap/version planning, permission/lock/idempotency/audit adapter contracts | Service is adapter-driven; no production Sheets adapter or Apps Script runtime proof. Synthetic tests do not establish live concurrency or persistence. |

No dedicated validator/service was found in the current repository tree for user identity lifecycle, role assignments, membership, permission overrides and scope precedence, calendar/holiday version maintenance, milestone lifecycle, baseline snapshot/approval transitions, document-version ownership/access, project-controls and finance validation, backup package operations, or general operation-journal recovery. Their dictionary rules remain design requirements, not implemented controls.

Required implementation sequence: (1) define one authoritative server-side validator/service boundary per business operation; (2) load trusted rows and derive all parent/project/scope context on the server; (3) authorize the actor and operation; (4) acquire the shared lock and re-read; (5) run field, foreign-key, uniqueness, effective-period and workflow checks; (6) persist using the documented recoverable operation pattern; (7) append audit evidence and verify the outcome. Client-side validation and Google Sheets cell formatting must never be treated as integrity enforcement.

This inventory is source review only. It does not prove any helper is wired to the Web App or Google Sheets. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 20. WP01-D68 — database integrity and validator-to-test matrix (2026-12-21)

Added `docs/database/WP-01_DATABASE_INTEGRITY_VALIDATION_MATRIX.md`, initially covering the 44-table inventory at that point; the current inventory is 46 physical tables. The matrix records the documented record identifier, explicit relationships and composite uniqueness, conditional fields/workflows, current validator source and minimum synthetic positive/negative test cases. It distinguishes confirmed rules from unresolved design questions and does not infer unspecified keys, scales, enums or workflows.

The matrix also defines cross-table enforcement requirements: typed references, server-derived project/portfolio context, membership/role separation, inclusive effective periods, append-only history, immutable snapshots, lock/re-read concurrency checks, idempotency and recovery. Existing pure helpers are mapped only to the scope they actually implement; no complete Sheets-backed 46-table service exists.

This is a source-derived design inventory, not implementation or test evidence. Maximum field lengths, numeric precision, some natural keys/catalogues and several business workflows remain open. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance. No Google resource, runtime, deployment, production data or paid service was used.


## 21. WP01-D70 — Portfolio and Project field specifications (2026-12-21)

Added `PortfolioProjectFieldRules.gs` using the canonical data dictionary. The Portfolio specification covers Portfolio_ID, Portfolio_Name, Owner_User_ID and Status with the exact documented status enum. The Project specification covers all ten documented fields and exact status values, plus Start_Date ≤ Finish_Date when both are supplied. No maximum text lengths, numeric precision or new enum values were invented.

The helper composes the generic `RecordValidationRules.gs` shape validator. It does not implement active owner lookup, Project foreign keys, Project_Code uniqueness, Project Manager membership/permission, create/update ID semantics, authorization, lock/re-read, persistence or audit. Date object comparisons use runtime-local calendar components; callers must normalize Sheet dates consistently. Mixed string/Date values fail closed.

Synthetic evidence: 18/18 table-specific cases passed; combined generic and Portfolio/Project shape cases are 57/57. This is isolated JavaScript V8 execution only, not Apps Script/Sheets runtime proof.


## 22. WP01-D71 — composed Portfolio and Project integrity candidates (2026-12-21)

Added `PortfolioProjectReferenceRules.gs` and `PortfolioProjectValidationRules.gs`. Portfolio candidate validation now composes field shape, active owner reference, existing Portfolio_ID integrity and create/update ID semantics. Project candidate validation composes all ten field rules, Start_Date/Finish_Date ordering, the existing Portfolio reference and portfolio-scoped Project_Code uniqueness rules, Project_ID create/update semantics, and active Project Manager user plus active same-project membership checks.

Strengthened `ProjectRules.gs`: every authoritative Project row must reference an existing Portfolio and have a non-empty Project_Code; duplicate existing Project_Code values among unaffected rows within the same Portfolio fail closed. An update can repair its own pre-existing duplicate by changing its code; the proposed code is still checked against every other row. The same code remains reusable in different portfolios.

Project Manager membership is not an action permission. The composed helper signals that separate permission authorization is required. Arrays and update IDs must be server-resolved. These remain pure helpers: no actor authorization, organization context, lock/re-read, Sheets persistence or audit.

Synthetic evidence: reference 19/19, composed candidates 23/23, ProjectRules 28/28; generic shape 39/39 and table fields 18/18. Total 127/127 isolated V8 cases. No Apps Script/Sheets or live concurrency test.


## 23. Current schema inventory and bounded validator evidence (2026-12-21)

The current canonical physical inventory is 46 tables and 465 ordered columns, including Baseline_Dependencies. The current SetupDatabase.gs initializer, PHYSICAL_COLUMN_REGISTER.md and setup schema regression test agree on the 46/465 count. Earlier 44/444, 44/446 and 45/455 figures in this register and related historical notes refer to earlier schema snapshots and are superseded.

The current integrity matrix covers the 46-table source inventory. The bounded foundational validation suites have 138/138 isolated synthetic cases passing: generic record shape 39, Portfolio/Project field 18, Portfolio/Project reference 19, composed Portfolio/Project validation 23, Users/Project_Members 39. This closes only the WP01-G02 foundational helper scope; the remaining table/workflow inventory transfers to WP-02 through WP-08 as defined by DEC-042.

The current WP-01 target hierarchy remains Project → Module → Activity → Task → Sub-Task. The user-confirmed project/portfolio, calendar, baseline, progress, document-link, Google-only stack and zero-cost decisions remain controlling. This reconciliation is still a source/design review: no live workbook, production migration, application adapter or Apps Script runtime was used.
