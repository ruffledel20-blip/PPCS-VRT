# PPCS Work Package Control Register

**Last updated:** 2026-12-22

| WP | Scope | Current status | Exit condition |
|---|---|---|---|
| WP-01 | Architecture and database foundation | **Closed — Exit Audit accepted by user (2026-12-22)** | Bounded WP-01 Exit Audit accepted; carry-forwards transferred to their owning WPs |
| WP-02 | Security and user permissions | **In progress — repository inventory and design assessment (2026-12-22)** | Identity, roles, project access, server-side authorization and security controls accepted at WP-02 exit |
| WP-03 | Portfolio and project management | Not started | Portfolio/project functions and acceptance evidence complete |
| WP-04 | WBS and scheduling | Not started | Project → Module → Activity → Task → Sub-Task and schedule rules accepted |
| WP-05 | Gantt, progress and milestones | Not started | Visualization, progress calculations and milestone controls accepted |
| WP-06 | Project controls | Not started | Risks, issues, deliverables and change controls accepted |
| WP-07 | Administration and finance | Not started | Documents, reports, budgets and cost controls accepted |
| WP-08 | Governance and reporting | Not started | Audit, dashboards, exports and governance functions accepted |
| WP-09 | Final integrated testing, live validation and acceptance | Reserved — final stage only | End-to-end live testing, validation, verification and user acceptance completed |

## Work package control rules

1. Do not start the next WP until the current WP exit audit is documented and accepted, unless an exception is explicitly recorded.
2. Every WP must have scope, deliverables, acceptance criteria, dependencies, test evidence and known defects/risks.
3. Design reviews, code reviews and isolated non-live checks may be carried out during earlier WPs; these do not constitute live testing or final validation.
4. **Live testing and validation must happen at the end, in WP-09 only**, after WP-01 through WP-08 have been completed and their exit audits accepted. WP-09 is reserved for final integrated/live testing, verification and user acceptance.
5. **Use only one programme branch: `development`.** All programme documents and source-code work must be made on this branch. Do not create, use or maintain parallel branches. The existing `main` branch is inactive and must not be used for programme work.
6. Do not deploy to production or modify production data without explicit user authorization.
7. Do not introduce costs. If cost is unclear, pause and ask.

## WP-01 deliverables — DEC-042 scope baseline

- Architecture baseline and target hierarchy.
- Logical database schema, canonical data dictionary and relationship model. Progress, permissions, project-controls and finance entities are included as data-model definitions only; their business workflows belong to later WPs.
- Physical database specification and ordered column register for all 46 tables / 465 ordered columns.
- Database initializer, safe setup/preview/sharing boundary and schema verification.
- Foundational record-shape, reference and database-integrity rules, including organization/portfolio/project/user/membership foundations.
- Zero-cost platform feasibility, capacity/concurrency and operation-recovery feasibility.
- Backup and recovery design and safe non-production verification.
- Technical decision, risk/dependency and WP-01 Exit Audit records.

Supporting documents may describe later-WP requirements, but their operational feature implementation and acceptance are not WP-01 deliverables.

## WP-01 outstanding work — fixed-scope list

1. **Architecture/schema closure:** reconcile the canonical logical and physical definitions, relationship constraints, version references and initializer behavior. Reuse the completed 46-table/465-column inventory and prior reconciliation evidence; do not repeat it without a discrepancy.
2. **Foundational integrity:** the WP-01 executable validator boundary is the shared generic record-shape helper plus foundational Portfolio/Project and Users/Project_Members field/reference candidates. These are already present in the repository and must be reused. For the other tables, WP-01 requires canonical schema/relationship definitions only; it does not require 44 separate validators or complete Sheets-backed services. Operational validators and workflows belong to their owning later WPs.
3. **Platform feasibility:** close the documented zero-cost feasibility assessment for external identity, central Sheets access and private Drive document delivery. WP-01 must record a viable architecture or a clear no-go/decision dependency; it must not build the full login, session or permission system.
4. **Capacity/concurrency:** complete workload assumptions and non-live feasibility evidence or record the precise user input/platform limitation that prevents closure. Do not invent workload numbers or performance thresholds.
5. **Backup/recovery:** complete the user-directed backup/recovery design, storage/retention decisions needed for a safe design, and safe test-restore evidence where feasible. No production restore is authorized.
6. **Exit audit:** assemble the existing evidence once, apply the DEC-042 WP-01-only acceptance gate, and submit the formal audit for user acceptance.

**Not WP-01 blockers:** permission implementation and authentication/session workflows (WP-02); portfolio/project screens and business operations (WP-03); WBS, dependency and scheduling behavior (WP-04); progress calculations/configuration and milestones (WP-05); project-control workflows (WP-06); financial workflows (WP-07); and reporting/governance features (WP-08). Their existing design/source work is retained for reuse and transferred to the relevant WP below.

**Gate:** WP-01 remains open until its current-scope exit criteria pass and the user accepts the formal Exit Audit. WP-02 must not be marked started before that approval. WP-09 remains final.


## WP-01 calendar and scheduling progress

Added `docs/architecture/PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md` to close the missing detail in the existing calendar/dependency schema. It specifies working-day and elapsed-time distinctions, date counting, calendar versions and time zones, dependency constraints and lag, cycle checks, parent summary dates, baseline preservation and synthetic design cases. The rules remain proposed; user review and non-live implementation evidence are still outstanding. WP-01 remains in progress and WP-02 remains gated by the formal WP-01 Exit Audit.



## WP-01 platform feasibility progress

Added docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md after reviewing official Google documentation on Apps Script execution identity, ID token verification, quotas, Sheets API limits and personal-account storage. The research confirms material constraints but does not prove secure external authentication, Client document isolation or usable capacity. Added AC-24 through AC-26 to the WP-01 exit audit. All three remain Pending. WP-01 remains open; WP-02 must not start before the exit audit is completed and accepted.


## WP-01 document access isolation progress

Added `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md`, defining proposed document metadata, immutable revisions, access audit events, per-operation server authorization, Client visibility rules, private Drive storage, synthetic cross-project and tampering cases, and a proof-of-concept gate for secure file delivery. Added AC-27 to the WP-01 exit audit. AC-27 is Pending because external identity and secure server-mediated file transfer remain unproven. WP-01 remains open; WP-02 must not start before the formal WP-01 Exit Audit is completed and accepted.

## WP-01 user database clarification

The user data model has been clarified in the schema and data dictionary: Users stores PPCS profile/account status; User_Identities stores verified external identity links; User_Status_History records account lifecycle changes; Project_Members records membership only; User_Roles and User_Permission_Overrides separately control scoped access. AC-28 has been added and remains Pending pending identity and authorization evidence. WP-01 remains in progress.


## WP-01 backup and recovery design update

Expanded the manual backup/recovery design with a backup package manifest, copy verification checks, restore-to-test workflow, production restore authorization gate, Backup_Events metadata and storage/retention safeguards. Added AC-29; it remains Pending until a non-live restore is demonstrated. No backup or restore has been performed.


## WP-01 canonical database schema reconciliation

The schema review identified and corrected duplicate/competing document definitions, clarified versioned calendar fields and whole-working-day dependency lag, added the user role/feature/action/override entities to the schema inventory, and aligned Task/Sub-Task progress storage with the selectable progress framework. The legacy compact Project_Documents definition and Progress_History concept are explicitly superseded by the canonical document and progress models. Added AC-30; it remains Pending pending a complete consistency review.


The schema reconciliation also normalized permissions: the legacy generic Permissions table is superseded by Feature_Catalog, Action_Catalog and Permission_Catalog, which is the single canonical source of Permission_ID values.


## Additional schema reconciliation — project controls and governance records

Aligned the main schema inventory with the project-controls field dictionary for risks, issues, deliverables and reviews, change requests, budgets, cost transactions and project reports. Added field-level dictionary definitions for milestones and backup events. These remain logical design records, not implemented tables. AC-30 remains Pending.


## WP-01 cross-table relationship integrity

Added a field-level relationship and integrity section covering the full Project → Module → Activity → Task → Sub-Task chain; project membership and scoped role assignments; polymorphic references; calendar and baseline versions; dependencies; progress history; document revisions; budgets/cost adjustments; and historical audit retention. Added AC-31. The design explicitly records that Sheets lacks native foreign keys and LockService does not make multi-sheet updates transactional. AC-31 remains Pending until design review and isolated feasibility evidence.


## WP-01 platform capacity and concurrency review

Updated official platform limits and design implications in the Cost and Resource Register and Platform and External Identity Feasibility Assessment. Google Sheets' current 20-million-cell ceiling is treated as a hard stop, not a capacity target. Sheets API request quotas, payload guidance, request timeout, Apps Script execution/concurrency limits and LockService behavior are recorded. The candidate design now requires batching, server-side pagination, private data sheets, short locks and journaled/idempotent multi-sheet operations with recovery handling. Added AC-32. AC-32 remains Pending until expected workload is agreed and isolated synthetic load/interrupted-write evidence exists. Identity and document-delivery feasibility also remain open; WP-01 is not ready to exit.


## WP-01 synthetic workload and capacity test plan

Added docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md. It specifies the low/expected/peak workload inputs, row/cell estimation method, canonical table inventory, isolated synthetic test stages, measurement requirements, stop conditions and platform decision rules. No workload values or performance thresholds have been assumed. No synthetic environment has been created and no tests have run. AC-32 remains Pending; WP-01 remains open.


## WP-01 multi-step operation journal

Added Operation_Journal and Operation_Events to the schema and dictionary, including idempotency, event history, controlled status transitions and safe recovery requirements. The design explicitly does not claim transaction atomicity across Sheets requests. Added AC-33, Pending until isolated synthetic interrupted-write/retry/recovery evidence exists. The workload test plan includes journal row growth and recovery scenarios.


## WP-01 tracking update — Web App/database sharing boundary (2026-12-21)

The user's preferred arrangement is a Web App accessible to anyone with its link, with the option of setting the Sheets database to Anyone with the link — Editor while not intentionally distributing the spreadsheet URL. This is a preference for assessment only; no actual sharing settings have been changed.

Track AC-34 as Pending: distinguish public Web App availability from authenticated PPCS access, database sharing and private Drive document delivery; prove that unauthenticated visitors cannot retrieve protected data; document the direct-edit bypass risk of a link-editable database; and obtain explicit risk disposition before production. Any experiment must use an isolated synthetic spreadsheet and explicit user authorization before changing its sharing setting. WP-01 remains in progress; WP-02 remains gated by accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.
## WP-01 deployment access clarification (2026-12-21)

Official Google documentation distinguishes `ANYONE` (any logged-in Google user) from `ANYONE_ANONYMOUS` (any visitor, signed in or not). Execution identity is separately `USER_DEPLOYING` or `USER_ACCESSING`. The user's "anyone with the link" preference does not resolve whether anonymous visitors should be allowed to open the entry point. Added DEC-026 and AC-35; both access choices should be assessed using isolated synthetic resources where feasible. No deployment or setting change has been made. Regardless of entry setting, protected PPCS data requires verified identity and server-side permission checks. WP-01 remains open.


## WP-01 repository-only security probe scaffold (2026-12-21)

Prepared `poc/security-identity/README.md`, `Code.gs` and `Index.html` as a synthetic-only Apps Script request-surface probe. It serves a static shell and reports limited request-shape metadata; it has no Sheets/Drive access, authentication, authorization, session, token-verification or document-delivery implementation. It deliberately cannot verify the GIS double-submit-cookie check because it does not read incoming cookie headers. Added WP01-D11 and AC-36 to the exit-audit register. The files have not been deployed or executed; no Google test resources or OAuth client have been created, no sharing settings changed and no costs incurred. AC-36 and all identity/security acceptance gates remain Pending. WP-01 remains in progress; WP-02 remains gated by formal WP-01 exit acceptance.

## WP-01 security probe source review and evidence log (2026-12-21)

Reviewed the repository-only probe and corrected the diagnostic wording: the event parameter map observation does not prove a named field originated in the POST body. The probe reports only limited request metadata, never reads headers/cookies, and never verifies CSRF. Added `poc/security-identity/EVIDENCE_LOG_TEMPLATE.md` with pending shell, server-call and harmless dummy POST checks. No test/deployment or Google resource creation occurred. No security gate is passed; WP-01 remains open.

## WP-01 database and architecture reconciliation (2026-12-21)

Added `docs/database/WP-01_DATABASE_ARCHITECTURE_RECONCILIATION.md` after comparing the schema, core data dictionary, project-controls dictionary, progress framework and calendar/scheduling design. Corrected the fixed-five-role wording and field restriction so the Roles table supports reusable built-in and Administrator-managed custom role templates; user-level feature/action permissions remain independently configurable. Logged unresolved portfolio assignment cardinality, calendar effective-period representation and baseline approver/separation-of-duties decisions. The reconciliation is document-level only; no application schema migration or tests occurred. WP-01 remains in progress.

## WP-01 user decision closure — portfolio, calendar periods and baseline approval (2026-12-21)

The user confirmed three previously open design decisions:
- DEC-027: every Project belongs to exactly one Portfolio; `Projects.Portfolio_ID` is mandatory.
- DEC-028: calendar versions have explicit inclusive effective periods aligned with the Project Schedule. Only the current open-ended version may omit `Effective_To`; periods must not overlap; schedule calculations/baselines retain exact version identity.
- DEC-029: independent second-person baseline approval is not mandatory. The submitter may approve if explicitly authorized for the project-scoped Approve Baseline action; submitter/approver and timestamps remain audited.

DBR-02, DBR-04 and DBR-05 are resolved at design-decision level. This is not a WP-01 exit: physical table/column specification and security, document delivery, capacity/concurrency and operation-recovery feasibility remain pending. No application code, Google resource, deployment or live test was created or run.


## WP-01 physical database specification — first mapping draft (2026-12-21)

Created `docs/database/PHYSICAL_DATABASE_SPECIFICATION.md` with an initial 44-table/sheet registry derived from the core and project-controls dictionaries. It defines sheet/header conventions, primary-key mapping, known unique constraints, lookup/query paths, relationship and archive rules, and explicit unresolved constraints. Google Sheets is correctly treated as a flat worksheet store: it does not provide native foreign keys, relational indexes or multi-sheet transactions.

The physical mapping is draft v0.1 only. It does not create a workbook or authorize implementation. Field-level type/validation reconciliation, idempotency scope, effective-period overlap rules, WBS sequence/dependency uniqueness, retention, security feasibility and synthetic capacity/recovery evidence remain pending. WP-01 stays in progress.


## WP-01 physical column register — first consolidated draft (2026-12-21)

Created `docs/database/PHYSICAL_COLUMN_REGISTER.md` from the canonical core and project-controls dictionaries. It contains 44 logical tables, 438 logical field rows and 442 separate physical columns after expanding grouped pairs such as Created_By/Created_At. Each column has an ordered header, source data type, required status and validation rule. The physical database specification now points to this register.

This remains a documentary draft. Safe maximum lengths, precision, serialized snapshot limits, retention, polymorphic validation and source rules still marked Proposed require review. No Google Sheets workbook or migration was created; no implementation or live test was performed.


## WP-01 relationship integrity reconciliation — 2026-12-21

Completed a documentary consistency pass across DATABASE_SCHEMA.md, DATA_DICTIONARY.md, PHYSICAL_DATABASE_SPECIFICATION.md and the reconciliation register. Corrected stale reconciliation statements that still described DEC-027 (one mandatory Portfolio per Project), DEC-028 (non-overlapping inclusive calendar effective periods) and DEC-029 (permission-based baseline submitter self-approval) as open. Corrected a malformed escaped line break in the canonical relationship table.

Recorded WP01-D15 / AC-42 in the WP-01 exit audit. The review confirms the documented relationship controls for the WBS parent chain, membership versus role assignment, polymorphic scope, calendar/baseline snapshots, same-project dependencies, progress history, document/review/finance/operation ownership and no-cascade history retention. It deliberately leaves unresolved rules open: Project_Code uniqueness scope, sibling Sequence_No uniqueness, role/override/method effective-period collision handling, dependency duplicate/reverse-edge policy, exact operation idempotency composite and retention periods.

This is a documentary review only. No application code, workbook, migration, deployment, test or production data operation occurred. WP-01 remains in progress; WP-02 remains gated by formal WP-01 exit audit and user acceptance; WP-09 remains final integrated/live testing and acceptance.


## DEC-030 — Project Code uniqueness confirmed (2026-12-21)

The user confirmed that Project_Code is unique within its assigned Portfolio; different Portfolios may reuse the same code. The business key is (`Portfolio_ID`, `Project_Code`). The physical database specification, canonical data dictionary, physical column register and relationship reconciliation were updated. Portfolio reassignment must validate that the destination Portfolio has no duplicate code and must be authorized/audited. The design question is closed; application enforcement and automated tests remain pending.


## WP-01 effective-period and operation retry integrity — 2026-12-21

Reconciled effective-date and idempotency rules across the core data dictionary, schema, physical database specification and physical column register. Active role assignments for the same user/role/exact scope may not overlap; different role templates may overlap. User permission overrides for the same user/permission/exact scope may not overlap regardless of Allow/Deny. Progress-method assignments for the same target may not overlap; more-specific work-item assignment takes precedence over the project default. Effective dates are inclusive and blank end dates mean no scheduled end.

Specified Operation_Journal idempotency uniqueness as Actor_User_ID + Operation_Type + Idempotency_Key and added a server-computed 64-character SHA-256 Intent_Fingerprint so same-key/different-intent retries can be rejected without storing raw requests. Updated physical inventory to 44 tables, 440 logical field rows and 444 physical columns.

Recorded WP01-D16 / AC-43 in the exit audit. Sibling Sequence_No uniqueness is confirmed by DEC-031; server-side enforcement and synthetic verification remain pending. At the time of this entry, dependency duplicate policy remained subject to user acceptance; this was superseded by DEC-032 in Section 34. Retention/permanent deletion rules remain open. All changes are documentation-only; no application code, workbook, migration, POC, test, deployment or production operation occurred. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


**Physical inventory count correction (2026-12-21):** A table-by-table reconciliation of the canonical core dictionary, project-controls dictionary and separate Backup_Events definition confirms 44 logical tables, 440 logical field rows and 444 physical columns. Earlier 438/442 and 439/443 totals were counting errors and are superseded. The register now matches all 44 table field sequences.


**Physical register numbering correction (2026-12-21):** Normalized the physical column-order numbers in every table so they run consecutively from 1. This corrected numbering gaps in several project-controls tables without changing any field names or field order. Full dictionary-to-register comparison confirms 44 tables and 444 physical columns with no field-order mismatches.


**WP-01 defect disposition update:** WP01-OPEN-05 is closed at design-decision level by DEC-027 (exactly one Portfolio per Project). WP01-OPEN-06 is partially resolved by DEC-029 for baseline submitter self-approval; the broader permission matrix and workflow-specific controls remain open. These dispositions are reflected in the WP-01 Exit Audit template. Neither item represents implementation or test evidence.


## First principal source file — safe database initializer (2026-12-21)

Added `SetupDatabase.gs` at the repository root, generated from the reconciled `PHYSICAL_COLUMN_REGISTER.md`. It defines the exact 44 worksheet names and 444 ordered headers, with `previewDatabaseSetup()`, `setupDatabase()` and `verifyDatabaseSchema()` functions. The first manual setup creates a separate development spreadsheet and automatically configures Anyone with the link — Editor; subsequent runs verify/restore that setting and resume schema setup without clearing rows or deleting unexpected tabs. The sharing helper requires the exact development title and a PPCS setup marker in the Drive file description before schema inspection or sharing changes; header/sharing mismatches stop processing rather than being silently corrected. It does not deploy the Web App, change Drive document sharing, add sample records or access production data.

Recorded WP01-D17 / AC-44 in the exit audit. This is source preparation only: the file has not been executed in Apps Script, and no spreadsheet, OAuth client, Drive folder or deployment has been created. Identity/security and document isolation remain unproven; this file does not implement those controls. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## DEC-031 — WBS sibling ordering uniqueness (2026-12-21)

User approved a unique non-negative `Sequence_No` among siblings at every WBS level. Enforce composite keys (`Project_ID`, `Sequence_No`) for Modules, (`Module_ID`, `Sequence_No`) for Activities, (`Activity_ID`, `Sequence_No`) for Tasks, and (`Task_ID`, `Sequence_No`) for Sub_Tasks. Values can be reused under different parents. Reordering is a controlled server-side action and must preserve IDs and approved baseline snapshots. Updated the schema, data dictionary, physical specification, physical column register and WP-01 Exit Audit (WP01-D18 / AC-45). Business decision closed; implementation and synthetic concurrency/reorder verification remain pending. Dependency duplicate semantics and retention remain open. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 34. DEC-032 — Dependency duplicate and cycle rules (2026-12-21)

- User approved a project-scoped dependency uniqueness key: directed predecessor type/ID + directed successor type/ID + Relationship_Type. Lag_Days is excluded; a second matching dependency is rejected even if its lag differs.
- A lag change updates the existing dependency through a controlled, authorized and audited operation.
- Reverse direction is a distinct directed edge, but it is rejected if it creates a scheduling cycle. Existing same-project, endpoint eligibility, self-link and ancestor/descendant checks remain.
- Updated the Decision Log, scheduling design, architecture baseline, DATABASE_SCHEMA.md, Data Dictionary, Physical Database Specification, architecture reconciliation register and WP-01 Exit Audit (WP01-D19 / AC-46).
- Business decision closed. Server-side enforcement, concurrency-safe duplicate/cycle checks and synthetic verification (DEP-07 to DEP-11) remain pending.
- No application test, live test, Google resource, deployment, production data access, sharing-setting change or paid service was used. WP-01 remains in progress; WP-02 remains gated by the formal WP-01 Exit Audit and acceptance; WP-09 remains final integrated/live testing and acceptance.


## 35. Dependency validation source preparation and offline synthetic checks (2026-12-21)

- Added `DependencyRules.gs`, a pure validation helper for dependency create/update candidates. It checks eligible endpoint types, endpoint existence, same-project scope, self-links, WBS parent/descendant restrictions, FS/SS/FF/SF relationship type, non-negative whole-day lag, DEC-032 duplicate uniqueness, update-by-existing-ID and cycle prevention.
- Added `poc/dependency-rules/DependencyRules.test.js` and README. The harness uses synthetic in-memory records and Node built-ins only; no Google service, network, credential, database or paid dependency is required.
- Executed 21 synthetic cases against the helper source in an isolated JavaScript runtime: **21/21 passed**. This was not an Apps Script runtime test, Google Sheets integration test, security proof or live test.
- The helper does not authenticate/authorize users, read/write Sheets, calculate schedule dates, apply calendar lag, lock concurrent writes or append audit events. It must receive endpoint metadata derived from trusted server-side records, not browser input.
- Before integration, the server service must authorize the actor, re-read current dependencies/endpoints under a suitable lock, validate and write inside the protected section, then append an audit event. Concurrent-write safety remains pending.
- Updated DEC-032 dictionary wording and scheduling design; added WP01-D20 / AC-47 to the WP-01 Exit Audit.
- WP-01 remains in progress. WP-02 remains gated by the formal exit audit and user acceptance; WP-09 remains the final integrated/live testing and acceptance stage. No Google resource, deployment, production data or paid service was used.

## 36. DEC-033 — Initial scheduling conventions approved (2026-12-21)

- User confirmed all seven initial scheduling rules: whole working-day duration with inclusive start/finish; reject non-working planned dates without auto-shifting; one active project calendar version for new planning; FS/SS/FF/SF dependencies with zero or positive whole-working-day lag only; no automatic successor movement when dependencies change; parent dates derived from immediate children with duration as the overall calendar span; and defer critical-path calculations until the basic scheduling engine is implemented and verified.
- Recorded DEC-033 in the Decision Log and replaced the former open scheduling questions in PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md. Added implementation safeguards for calendar-version use, conflicting date inputs, impact preview, explicit authorized rescheduling, parent roll-up and deferred features.
- Business design questions are closed. Schedule-engine implementation, server-side date/dependency validation, impact preview, explicit rescheduling, calendar integration and synthetic verification remain pending.
- This approval does not authorize live testing, production changes, deployment or paid services. WP-01 remains in progress; WP-02 remains gated by formal WP-01 exit audit and acceptance; WP-09 remains final integrated/live testing and acceptance.


## 37. DEC-033 schedule-rules helper preparation (2026-12-21)

- Added root-level `ScheduleRules.gs` for inclusive working-day calculations, holiday/effective-period validation, FS/SS/FF/SF impact assessment without automatic movement, parent immediate-child roll-up and Project-scope checks.
- Added `poc/schedule-rules/ScheduleRules.test.js` and README. 31 synthetic cases passed in the isolated Node.js v22.16.0 test run.
- This is isolated pure-helper evidence only, not Apps Script, Sheets, security, concurrency, audit, integration or live testing.
- Schema gap: Tasks/Sub_Tasks have planned start/finish but no persisted Planned_Duration; Modules/Activities have no planned-date fields. Calculations remain in memory; no columns added or approved. Milestone Forecast_Date requires a trusted adapter mapping.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance. No Google resources, deployments, production data, sharing changes or paid services used.


**Schedule schema disposition:** Do not treat the absence of live Planned_Duration or stored Module/Activity dates as an automatic need for new columns. Recommended approach is derived live duration and on-demand parent summaries, with the existing Baseline_Items.Planned_Duration preserving the approved snapshot value. This remains a technical recommendation pending implementation review.


## 38. DEC-031 WBS sequence helper preparation (2026-12-21)

- Added `WbsSequenceRules.gs` for sibling-scoped create/update validation across Modules, Activities, Tasks and Sub_Tasks, and a complete reorder planner that preserves IDs and approved baseline snapshots.
- Added `poc/wbs-sequence/WbsSequenceRules.test.js` and README. **31/31** synthetic cases passed in an isolated JavaScript runtime using the fetched repository source; this was not Node.js or Apps Script.
- The helper is pure and does not read/write Sheets, authorize actors, lock concurrent updates, persist reorder operations or append audit history. A trusted service must re-read authoritative siblings under a lock and use a safe write/recovery strategy.
- DEC-031 remains confirmed as a business rule; implementation integration and concurrency/recovery evidence remain pending.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance. No Google resources, deployment, production data, sharing changes or paid services used.


## 39. DEC-027 / DEC-030 Project-to-Portfolio integrity helper preparation (2026-12-21)

- Added `ProjectRules.gs` for required Portfolio_ID, existing Portfolio reference, same-Portfolio Project_Code uniqueness and destination validation on Portfolio reassignment.
- Added `poc/project-portfolio/ProjectRules.test.js` and README. **20/20** synthetic cases passed in an isolated JavaScript runtime using fetched repository source; this was not Node.js or Apps Script.
- The helper does not read/write Sheets, establish organization scope, authorize, lock concurrent operations or append audit history. The trusted server adapter must provide the authoritative single-organization Portfolio set, re-read under lock, persist and audit.
- DEC-027 and DEC-030 remain confirmed business rules; server integration and concurrency/recovery evidence remain pending.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance. No Google resources, deployment, production data, sharing changes or paid services used.


## 40. Apps Script V8 cryptographic verification feasibility finding (2026-12-21)

- Fresh official documentation review found that Apps Script V8 does not provide standard JavaScript `crypto` or `SubtleCrypto`. It also lacks several APIs commonly expected by Node.js/browser JWT libraries.
- Google ID-token verification still requires signature verification against Google's published keys plus issuer, audience and expiry checks. The standard Apps Script runtime APIs have not yet yielded a demonstrated public-key JWT verifier.
- Do not use tokeninfo as the production verifier or write an unreviewed home-grown RSA implementation. Next work is source-review of maintained pure-JavaScript verifier options and assessment of any separate verifier only if its ongoing cost is demonstrably zero.
- Added WP01-D25 / AC-52 to the WP-01 Exit Audit. Research finding recorded; **AC-52 not passed**. This is not an authentication proof or a user-approved business decision.
- No OAuth client, Apps Script project, Google resource, deployment, production data access, sharing change or paid service used. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 41. External identity verifier candidate research (2026-12-21)

- Screened pure-JavaScript and hosted verifier options after identifying the Apps Script V8 crypto limitation.
- Rejected `jsrsasign` for new production authentication use because the project announced end of support on 14 August 2026 and deprecated its npm packages.
- Identified Cloudflare Workers Free as a possible narrowly scoped verifier host: published $0/month, 100,000 requests/day, 10 ms CPU/request, native Web Crypto including RSA signature verification. Paid Workers starts at $5/month; PPCS must never upgrade or activate billing.
- Proposed boundary only: Worker verifies Google token and returns a cryptographically bound minimal assertion; Apps Script retains identity linking, authorization, sessions, Sheets and Drive access. No project/database/document data goes to Worker.
- Added WP01-D26 / AC-53. Research complete; candidate not approved or deployed. No account, API key, Worker or external resource created. Explicit user authorization is required before setup.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 42. DEC-034 — User rejects external verifier; simplify security (2026-12-21)

- User explicitly declined Cloudflare Workers Free and instructed that PPCS security should not be overcomplicated; basic security will suffice.
- Cloudflare Workers and other external identity-verification infrastructure are not selected. Previous Cloudflare research is historical only.
- Next work should focus on the simplest supported Google-native sign-in/access pattern, with straightforward server-side account, membership and feature/action permission checks.
- Minimum protections remain mandatory: verified platform identity, active PPCS account, server-side project isolation and permissions, private central Sheets/Drive resources, input validation and audit history for important changes. Fail closed if identity or permission cannot be established.
- Do not trust browser-supplied identity/role/project values or expose the central database to simplify access.
- Added WP01-D27 / AC-54 to the WP-01 Exit Audit. Decision recording is complete; technical feasibility remains partial.
- No external account/resource, deployment, production access, sharing change or paid service used. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 43. Native Apps Script identity and central database access hold (2026-12-21)

- Rechecked the live development branch at session start: 165d7eee337703fb1c4cc266c30ec614c51e929c; branch list remains development and inactive main; no additional branch was created or used.
- Reused the existing poc/security-identity/ probe and reviewed its README, Code.gs, Index.html and evidence template. The probe is a static shell/request-shape diagnostic only; it has not been deployed or executed and does not authenticate, authorize or access PPCS data.
- Reviewed current official Google Apps Script Web Apps, Session and authorization documentation. Execute-as-owner preserves access to owner-private data but may not expose an external visitor's email. Execute-as-accessing-user provides the user's execution identity after authorization but does not grant access to the owner's private central database.
- Rejected shortcuts: trust browser email/role/project values; make the central workbook Editor-accessible to all users; hide the workbook URL; or use an opaque temporary user key as a verified permanent identity.
- Recorded technical hold DEC-035 and WP01-D28 / AC-55. Native identity plus private central database access is not demonstrated; protected endpoint implementation must pause until the account/access model is resolved.
- No code, Apps Script project, spreadsheet, OAuth client, deployment, sharing change, external service, production access or paid resource was created or used. No live testing occurred.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance. The next decision needed is whether the system may be restricted to a single Google Workspace domain only if a genuinely zero-cost account arrangement is available, or whether the architecture must be reconsidered without weakening data isolation.



## 44. DEC-036 — shared database Editor access and native Google execution candidate (2026-12-21)

- Rechecked the live repository branch before editing: development head eb63c41c7d3ac029d872ce3438991e564b20f9cd; branch list remains development and inactive main. No other branch is used.
- User explicitly accepted that all intended PPCS users may have direct Editor access to the shared Sheets database. Recorded DEC-036 and revised the prior private-database assumption in DEC-035.
- The revised candidate is an Apps Script Web App executing as the accessing user. Each intended user authorizes required Google scopes and accesses the shared workbook using their own Google account. Official Google documentation supports this execution model, Session identity context, and SpreadsheetApp.openById access subject to the user's file permission.
- Documented the accepted direct-edit consequences: Editors can view/change the workbook directly and bypass Web App permissions, validation, workflow rules, locks and application audit events. The database is not private from its Editors.
- Added WP01-D29 / AC-56. The identity/database-access pattern is a candidate only; synthetic proof with a dummy workbook and synthetic accounts remains required.
- This decision does not authorize anonymous/unknown link-holders, real sharing-setting changes, public link editing, Drive document sharing, deployment or production access. The sharing method remains to be finalized.
- Firebase Authentication remains unapproved; Cloudflare and other external identity verifiers remain excluded. No paid service, billing activation, Apps Script project, spreadsheet, OAuth client, deployment or live test was created.
- Updated DECISION_LOG, platform/identity feasibility, identity/document-delivery feasibility, SECURITY_POC_PLAN, cost register, WP-01 Exit Audit and this Work Package Register. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## 45. DEC-037 — native Apps Script OpenID identity-token candidate (2026-12-21)

- Reviewed current official Apps Script ScriptApp documentation. ScriptApp.getIdentityToken() returns an OpenID Connect identity token for the effective user when the openid scope is granted; Google's documentation demonstrates decoding the payload to obtain the Google profile ID.
- Google's OpenID Connect reference confirms that sub is the stable, never-reused account identifier and email must not be the primary identity key.
- This native capability may avoid Firebase, Cloudflare, external identity verification and custom JWT signature-verification code, provided the token is obtained directly server-side from Apps Script for the effective user.
- Revised the candidate to use USER_ACCESSING, obtain the token with ScriptApp.getIdentityToken(), decode only that runtime-issued token on the server, and use sub as the identity key. Never accept browser-supplied tokens or expose/log/persist the raw token.
- Added WP01-D30 / AC-57. The effective-user mapping and shared dummy-workbook access remain untested; the identity gate is not passed.
- No OAuth client, Apps Script project, test workbook, deployment, sharing change, paid service or external resource was created. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## 46. Native Google identity and shared database POC source preparation (2026-12-21)

- Added source-only feasibility folder poc/native-identity-shared-database/ with Code.gs, Index.html, appsscript.json, README.md and EVIDENCE_LOG_TEMPLATE.md.
- The server-side probe obtains the OpenID identity token directly from ScriptApp.getIdentityToken(), decodes it only within Apps Script, checks issuer/expiry/sub and compares token email with the effective-user email. It returns only a short subject fingerprint and non-secret flags; raw tokens, full sub and email are not returned, logged or persisted.
- The workbook test uses a Script Property for the dummy workbook ID and enforces a workbook-name prefix, test-tab name and A1 marker. The only write target is B2:C2, after explicit UI confirmation and checks against unexpected cell contents/formulas.
- Candidate manifest requests openid, userinfo.email and spreadsheets scopes and specifies USER_ACCESSING with ANYONE (signed-in Google accounts). This is a source candidate, not deployment approval; anonymous access is not selected.
- Static JavaScript parsing passed for Code.gs and JSON parsing passed for appsscript.json. Manual source review found no external verifier, UrlFetch, Drive access, production resource ID, token logging/persistence/return or deployment action.
- Added WP01-D31 / AC-58. Source-level checks are complete/partial only; Apps Script runtime, identity mapping, dummy workbook read/write, revocation and cost behavior remain untested.
- No Apps Script project, dummy spreadsheet, synthetic account, deployment, sharing change, paid service or production access was created. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 47. DEC-038 — Anyone-with-link Editor database sharing clarification (2026-12-21)

- User clarified the intended arrangement: set the PPCS Sheets database to Anyone with the link — Editor, but distribute only the Web App URL and not intentionally share the spreadsheet URL.
- The reason is to let external users access the database through a Web App executing as the accessing user, without individually sharing the workbook URL.
- Recorded DEC-038 and corrected earlier wording that said anyone-with-link access was not approved. The user accepts that anyone who obtains the spreadsheet URL can edit the database directly. Withholding the URL is not an access-control boundary.
- Added WP01-D32 / AC-59. The synthetic POC must reproduce the link-editor setting on a dummy workbook, give test users only the Web App URL, verify identity and read/write, and test denial for a control account without workbook permission.
- This applies to Sheets only. Drive document files/folders remain separately protected. No real sharing setting, deployment, production access, billing activation or paid service was changed or used. Firebase and Cloudflare remain unapproved.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 48. DEC-039 — Web App controlled-interface clarification and POC correction (2026-12-21)

- User confirmed that the selected database-sharing arrangement works because ordinary PPCS users will make changes through the Web App, where permitted features and actions are limited by the application. The user does not intend users to edit the database manually.
- Recorded DEC-039. The Web App must enforce permissions on the server for every protected read/write operation: identity, active account status, Administrator-assigned feature/action permissions, project membership, record scope and workflow state. Hiding buttons in the browser is not sufficient; direct server-function calls and tampered browser parameters must be rejected.
- Reconciled the POC test model: Anyone-with-the-link Editor is a general Google file permission, not a per-user workbook allowlist. The test must not expect Google file sharing to deny an account simply because the workbook URL was not sent to it.
- Updated the source-only POC with a test-only server-side subject-fingerprint allowlist. Accounts A/B are allowlisted; control account C is not. The POC denies C at the application layer before workbook reads/writes. This is not the full production permission engine and has not been run in Apps Script.
- Corrected the evidence log and README to record the direct-link behavior, including any resource-key requirement, separately from application authorization.
- Added WP01-D33 / AC-60. Source preparation is complete; runtime evidence remains Pending.
- No Apps Script project, dummy spreadsheet, deployment, sharing-setting change, production access, billing activation or paid service was created or used. Firebase and Cloudflare remain unapproved.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 49. DEC-040 — automatic database sharing in SetupDatabase.gs (2026-12-21)

- User clarified that the approved Anyone with the link — Editor setting must be configured by `SetupDatabase.gs`; the user should not need to change it manually in Google Drive.
- Updated `SetupDatabase.gs` to inspect and set the development spreadsheet's general access using `DriveApp.Access.ANYONE_WITH_LINK` and `DriveApp.Permission.EDIT`, then verify the resulting permission.
- The helper only operates on the spreadsheet titled exactly `PPCS Database - Development`; a different title is rejected. It applies to the workbook ID stored in the setup script's `PPCS_DATABASE_ID` property.
- Updated `previewDatabaseSetup()` to report intended/current sharing without changing it. Updated `setupDatabase()` to configure sharing before initializing worksheets and to stop if Google Drive refuses the setting.
- Explicit-manifest deployments must include `https://www.googleapis.com/auth/drive`. Google Workspace administrators may prohibit anyone-with-link sharing; in that case setup must fail clearly rather than claim success.
- No Google spreadsheet was created, no sharing permission was changed, and no deployment or paid service was used. Runtime verification remains pending.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 50. WP-01 database setup marker and offline sharing tests (2026-12-21)

- Added a Drive file-description marker to the newly created development database. On later opens, SetupDatabase.gs checks the exact title and marker before reading schema data or changing sharing. A same-named unrelated workbook is rejected.
- The marker is an accidental-wrong-file guard only, not a cryptographic or authorization boundary. The workbook ID remains in the setup script's private Script Properties; production must never be configured in that property.
- Added poc/database-setup/SetupDatabaseSharing.test.js and README. Seven isolated cases passed: set link-editor access, idempotent rerun, read-only inspection, wrong-title rejection, missing-marker rejection, Drive policy failure and post-change verification failure.
- Test used a mocked DriveApp file in an isolated JavaScript runtime. The repeatable Node.js command is documented but has not yet been run in a Node CLI; Apps Script runtime and actual Google Drive behavior remain untested.
- Updated WP-01 Exit Audit with WP01-D34 / AC-61. AC-44 remains partial until Apps Script runtime and actual Google sharing behavior are verified.
- Official Google Apps Script documentation confirms File.setSharing, getSharingAccess, getSharingPermission, getDescription and setDescription; Google Workspace administrators may prohibit Anyone-with-the-link access.
- No Google spreadsheet, Apps Script project, deployment or production sharing change was created/performed. No paid service or billing activation was used.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 51. WP-01 physical schema register consistency check (2026-12-21)

- Added poc/database-setup/SetupDatabaseSchema.test.js to compare the root SetupDatabase.gs header object against docs/database/PHYSICAL_COLUMN_REGISTER.md.
- Direct comparison passed: 44 tables, 444 ordered physical columns, no missing/extra table, no header mismatch, no duplicate header and no column-order mismatch.
- Reconciled section 1 and added section 10 in PHYSICAL_DATABASE_SPECIFICATION.md: the accepted link-editor model is a deliberate direct-edit risk, not a private-database security boundary; Web App permissions remain server-enforced and Drive documents remain separately protected.
- Added the repeatable Node.js command to poc/database-setup/README.md. The direct comparison was executed in an isolated JavaScript runtime; the documented Node CLI command has not yet been run in a local Node process, and no Apps Script/Sheets runtime test occurred.
- Added WP01-D35 / AC-62 to the WP-01 Exit Audit. This is source consistency evidence only; it does not verify a live workbook or close WP-01.
- No Google resource, sharing change, deployment, production data access, paid service or billing activation occurred.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 52. WP-01 initial progress calculation source component (2026-12-21)

- Added root `ProgressRules.gs` with pure functions for duration progress, quantity progress, manual percentage validation, manual weighted roll-up, automatic weighting and automatic weighted roll-up.
- The helpers validate whole working-day inputs, non-negative quantities, matching units, 0–100 percentages, positive weights, child results, comparable quantity units and consistent budget currency. They preserve quantity/time overruns and require explicit automatic weighting basis; equal weighting is never a fallback. Duplicate child IDs are rejected.
- Added `poc/progress/ProgressRules.test.js` and README. Twenty-eight synthetic cases were executed against the helper in an isolated JavaScript runtime; 28/28 passed. Source and test-harness syntax parsing passed. The Node CLI harness has not yet been run locally; no Apps Script/Sheets integration test occurred.
- Updated PROGRESS_CALCULATION_FRAMEWORK.md with the source boundary. Unapproved workflow policy (parent override, quantity review, cancellation and EV eligibility) remains a proposal and was not implemented.
- Added WP01-D36 / AC-63 to the WP-01 Exit Audit. This is pure calculation evidence only and does not close WP-01.
- No Google resources, sharing changes, deployment, production data access, paid service or billing activation occurred. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 progress configuration design review (2026-12-21)

A branch-wide review confirmed that the four progress tables already exist in the logical and physical schema. No duplicate tables are required. It also found that `Progress_Method_Assignments` cannot currently express independent Project defaults for leaf work items and parent roll-ups, and does not pin the selected `Formula_Version`. The framework and logical schema now document a minimal proposal to add `Assignment_Scope` and `Formula_Version`, make the catalogue version key (`Method_Code`, `Formula_Version`), and define per-scope versioning and inclusive non-overlapping effective periods.

The proposal is not user-approved. The physical column register and SetupDatabase initializer remain unchanged. Do not implement a resolver against the current incomplete assignment shape or change the physical schema until the proposal is accepted. Added WP01-D37 / AC-64 to the exit audit. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 approved progress configuration schema correction (2026-12-21)

The user approved DEC-041. Updated `Progress_Method_Assignments` with `Assignment_Scope` and `Formula_Version`; clarified that `Progress_Method_Catalog` versions are keyed by (`Method_Code`, `Formula_Version`). The physical column register, logical schema, `SetupDatabase.gs`, and offline schema harness were updated together. Expected schema total is now 44 tables / 446 columns. WP01-D38 / AC-65 records this change. AC-65 remains pending direct source consistency verification. No Google workbook has been migrated or changed; a backup-first development-only migration is required before the revised initializer is used against any pre-existing workbook. WP-01 remains open, WP-02 gated, and WP-09 reserved for final live testing and acceptance.


## WP-01 progress configuration resolver (2026-12-21)

Added `ProgressConfigurationRules.gs` and its offline synthetic harness. The resolver applies exact item override precedence, otherwise chooses the Project leaf or roll-up default based on server-resolved WBS shape; Project results use the roll-up default. It pins the selected formula version, uses inclusive effective dates and rejects overlapping active assignments, missing or duplicate method-version keys, invalid configuration and method-category/shape mismatches. Twenty-four synthetic cases passed in an isolated JavaScript runtime. The helper is not connected to Sheets and does not authorize users, lock writes, persist records or migrate existing workbooks. Added WP01-D39 / AC-66; AC-66 is partial pending Node CLI, Apps Script and integration verification. AC-65 source-level schema comparison passed: 44 tables / 446 ordered columns, no mismatches. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## WP-01 controlled progress assignment writes and migration design (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D40 | Add a pure planner for new progress configuration assignment versions, exact-scope version increments, active-period overlap checks and explicit prior-period closure | `ProgressConfigurationWriteRules.gs`; `poc/progress-configuration/ProgressConfigurationWriteRules.test.js`; planner README | Complete — source planner prepared |
| AC-67 | Verify Project-default and exact WBS-override target rules, active method/formula selection, version sequence per exact four-part key, immutable IDs, inclusive date checks, explicit close behavior, retroactive/multiple-overlap rejection, change reason and non-mutation | 34 synthetic cases executed against the actual resolver + planner + test body in an isolated JavaScript runtime; 34/34 passed; source and harness syntax parsed | Partial — pure planner behavior passed; Node CLI, Apps Script, Sheets, authorization, locking/concurrency and persistence remain pending |
| WP01-D41 | Design a backup-first, non-destructive migration path for the earlier development assignment schema | `docs/database/DEVELOPMENT_DATABASE_MIGRATION_PLAN.md` | Complete — design documented only |
| AC-68 | Confirm deterministic mapping of old assignments to new scope/formula fields, fail-closed preflight, preservation of IDs/history, candidate-first migration, rollback and stop conditions | Migration plan identifies old 444-column layout, maps scope only from target type and unique catalogue category, maps formula version only from one exact catalogue row, and blocks ambiguous mappings/overlaps | Partial — design only; no workbook inspection, copy, migration code or runtime evidence |

**AC-67 evidence boundary:** The planner returns a write plan only. It does not write Sheets, authorize users, verify project/target ownership, lock concurrent requests, persist audit events or guarantee atomic persistence. The future service must re-read authoritative data under a lock, verify expected prior values, apply the close and insert with recovery handling, and append audit history.

**AC-68 evidence boundary:** The migration plan is not authorization to inspect or modify a Google workbook. The original development workbook must remain unchanged; any later migration requires explicit approval, a separate candidate, free-quota confirmation, a full dry-run report and candidate verification. The revised initializer must not be run directly against an older workbook. No Google resources, sharing changes, deployments, production access, paid services or billing activation occurred.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.



## WP-01 server-side progress configuration persistence contract (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D42 | Specify the server-side authorization, locking, staged persistence, recovery, idempotency and audit contract for progress configuration writes | `docs/architecture/PROGRESS_CONFIGURATION_PERSISTENCE_CONTRACT.md` | Complete — design specification |
| AC-69 | Verify the contract defines trusted inputs, verified actor and project/target scope, dedicated configuration permission, lock + fresh-read ordering, safe staged writes, failure recovery, duplicate request handling, append-only audit and direct-editor limitations | Contract uses existing `Security_Audit` schema, explicit prepare/commit/fail events and `Correlation_ID`; defines Draft → close prior period → Active sequence and fail-closed recovery | Partial — design reviewed against current schema; no Apps Script service, runtime, lock/concurrency or Sheets integration evidence |

**AC-69 evidence boundary:** The contract is not an implementation. The identity feasibility blocker remains unresolved; the `PROGRESS + CONFIGURE` permission pair is now defined; insertion and runtime evaluation of the actual Permission_Catalog row remain pending. No workbook, Apps Script project or Google resource was accessed or modified. No live test was performed.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.



## WP-01 progress configuration recovery and permission definition (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D43 | Add a pure recovery decision helper for interrupted staged configuration writes | `ProgressConfigurationRecoveryRules.gs`; `poc/progress-configuration/ProgressConfigurationRecoveryRules.test.js` | Complete — source helper prepared |
| AC-70 | Verify safe recovery actions for each staged state, terminal audit events, duplicate/missing rows, unexpected values, prior-period mismatches, overlap detection and non-mutation | 23 synthetic cases executed against the actual helper and test body in an isolated JavaScript runtime; 23/23 passed; syntax parsed | Partial — pure decision logic only; Node CLI, Apps Script, Sheets, locking and recovery execution remain pending |
| WP01-D44 | Define the dedicated progress configuration permission in the Administrator model | Feature `PROGRESS` + Action `CONFIGURE`, one active Permission_Catalog pair, resolved actual Permission_ID; documented in permission model and persistence contract | Complete — catalogue definition only |
| AC-71 | Verify progress configuration permission is separate from ordinary progress access and remains project-scoped with active membership and mandatory guardrails | Administrator permission model and persistence contract updated; no permission IDs hard-coded and no live catalogue records inserted | Partial — design only; WP-02 catalogue setup and permission evaluation remain pending |

**AC-70 evidence boundary:** The recovery helper returns a next action or Manual Review only. It does not execute writes, append audit events, acquire locks or read Sheets. The server must re-read rows under lock before executing any recommendation.

**AC-71 evidence boundary:** The `PROGRESS + CONFIGURE` pair is a proposed catalogue definition. It has not been inserted into any database or tested against live permissions.

WP-01 remains open and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing and acceptance.


## WP-01 progress configuration orchestration service (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D45 | Prepare a fail-closed, adapter-driven service that authenticates the actor, checks the exact project-scoped PROGRESS + CONFIGURE permission, locks, re-reads trusted rows, uses the write planner, stages Draft/close/activate writes, audits each stage and checks idempotency/recovery | `ProgressConfigurationService.gs`; `poc/progress-configuration/ProgressConfigurationService.test.js` | Complete — source-only orchestration prepared |
| AC-72 | Verify successful create/replacement, version progression, same-request idempotency, actor/descriptor mismatch rejection, identity/account/permission/lock denial, planner rejection, unresolved same-key transaction blocking, recovery classification and partial-failure fail-closed behavior | 17 synthetic cases executed against the actual resolver, write planner, recovery planner, service and test body in an isolated JavaScript runtime; 17/17 passed | Partial — source behavior passed in isolated runtime; Node CLI, Apps Script, Sheets, actual identity, authorization adapter, lock/concurrency and resource integration remain pending |

**AC-72 evidence boundary:** The service has no Google Apps Script, Sheets, Drive, OAuth or production adapter. All identity, authorization, lock, repository, audit, clock and ID operations are injected. Missing adapters fail closed. Tests use an in-memory fake repository and fake lock. The service classifies interrupted writes with the recovery planner but does not automatically execute repair actions; unresolved transactions block subsequent writes for the same configuration key. It does not prove real identity, real permissions, Apps Script lock behavior, simultaneous execution or spreadsheet persistence.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance. No Google resource, sharing setting, deployment, production data, paid service or billing activation was used or changed.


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

## WP-01 progress configuration ambiguous-write review (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D46 | Harden the progress configuration service's retry classification for an ambiguous PREPARED audit append and add source-level failure injection for ambiguous repository writes | ProgressConfigurationService.gs; poc/progress-configuration/ProgressConfigurationService.test.js; persistence contract section 14 | Complete — source and synthetic cases added |
| AC-73 | Verify persist-then-throw handling for PREPARED/Draft/close/activate/COMMITTED/RECOVERY_REQUIRED writes, post-write assignment read failures, and pre-write repository read failures; prove no blind replay or false success | Harness contains 31 cases. Executed 31/31 service cases in an isolated JavaScript runtime; companion resolver/write/recovery suites also passed 24/24, 34/34 and 23/23 (112 total) | Partial — isolated synthetic cases passed; Node CLI, Apps Script, Sheets, lock/concurrency and real adapter behavior remain unverified |

**AC-73 evidence boundary:** The service now checks terminal FAILED events before PREPARED recovery. This is necessary because PREPARED is appended before assignment mutations; if that append reports an error after persisting, the service records a pre-write failure and no assignment write has started. Ambiguous assignment or update outcomes remain INCOMPLETE and require manual reconciliation. A persisted COMMITTED event is recognized on retry before a recovery marker, preventing duplicate writes. The 31-case service harness and the 24/34/23 companion suites were executed in an isolated JavaScript runtime (112/112 passed). This does not establish Node CLI, Apps Script, Sheets, lock/concurrency or real adapter behavior. No Google resources or live data were used.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.

## WP-01 progress configuration audit-history integrity (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D47 | Harden request and key-scoped audit classification against conflicting terminal events, duplicate events, mismatched assignment IDs and malformed prepared/request details | ProgressConfigurationService.gs; poc/progress-configuration/ProgressConfigurationService.test.js; persistence contract section 15 | Complete — source changes and tests added |
| AC-74 | Prove malformed or contradictory audit history blocks retries and subsequent writes; valid committed retry remains idempotent | Service harness now has 36 cases; 36/36 passed. Companion resolver/write/recovery suites passed 24/24, 34/34 and 23/23; 117/117 total in isolated JavaScript runtime | Partial — isolated synthetic tests passed; Node CLI, Apps Script, Sheets, repository adapter, lock/concurrency and live integration remain unverified |

**AC-74 evidence boundary:** Duplicate COMMITTED/FAILED states, duplicate terminal events, mismatched resource identities, malformed correlated request details, malformed key-scoped PREPARED details and conflicting key-scoped terminal events now stop for MANUAL_REVIEW. A valid COMMITTED event with a matching PREPARED event remains idempotently recognized; a recovery-required marker may coexist with a persisted COMMITTED event after an ambiguous commit append. The key-scoped reader must surface unclassifiable PREPARED records instead of silently filtering them. The 36 service cases and companion 24/34/23 suites passed in an isolated JavaScript runtime (117/117 total). This is not Node CLI, Apps Script, Sheets, real adapter, locking/concurrency or live test evidence.

WP-01 remains open and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.


## WP-01 progress configuration repository read contract (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D48 | Require explicit complete/authoritative read envelopes for every repository read consumed by the progress-configuration service | ProgressConfigurationService.gs; persistence contract section 16; service test harness | Complete — source guard and synthetic tests added |
| AC-75 | Verify that bare-array, incomplete, malformed or unattested repository read responses stop processing before assignment writes; define adapter obligations for complete audit scans and fresh read-backs | Service harness 39 cases; 39/39 passed in isolated JavaScript runtime | Partial — service-boundary synthetic tests passed; actual adapter, stale Sheets behavior, pagination, Apps Script, Node CLI and concurrency remain unverified |

**AC-75 evidence boundary:** The service now requires `{rows, complete, source, readId, readAt}` envelopes for assignments, catalogue, correlated/key-scoped audit history and post-write read-backs. The service rejects bare arrays, incomplete reads and missing/invalid attestation metadata. A read timestamp is not proof of freshness; the real adapter must perform a new uncached authoritative source read and must fail rather than return partial pages. The 39 service tests passed in isolated JavaScript runtime. No real repository adapter or Google resource was used.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.


## WP-01 Google Sheets adapter feasibility review (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D49 | Assess official Google Sheets API atomicity, Apps Script locking, API cost/quotas and direct-collaborator limitations for progress-configuration persistence | Progress configuration persistence contract section 17; official Google Sheets API and Apps Script documentation | Complete — documented technical review |
| AC-76 | Establish whether a Sheets adapter can provide transactional final-state writes and database-style concurrency protection under the approved link-Editor sharing model | Official documentation confirms atomic batch subrequests and script locks, but warns collaborator changes can alter state; standard REST batch request has no required-revision precondition | Partial — technical constraints established; no adapter or live test |

**AC-76 finding:** A candidate single spreadsheets.batchUpdate can combine prior assignment closure, new assignment activation and COMMITTED audit append in one atomic batch. A PREPARED event remains separate. Apps Script script lock serializes PPCS script executions only. Direct spreadsheet Editors remain outside that lock, and the standard Sheets REST batch request has no documented compare-and-swap revision guard. Drive revision history is not a reliable substitute. The user-approved link-Editor sharing model therefore retains direct-edit interference risk. Google documents Sheets API usage as no additional cost, subject to quotas.

**Evidence boundary:** Official documentation review only. No API request, Apps Script execution, test workbook, repository adapter, deployment or live data was used. The candidate atomic-batch approach is not implemented or approved as a change to the existing service contract.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.


## WP-01 candidate atomic batch planner (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D50 | Add a pure planner for one atomic final Sheets batch: prior Effective_To update (when replacing), new Active assignment append and matching COMMITTED audit append | ProgressConfigurationBatchRules.gs; poc/progress-configuration/ProgressConfigurationBatchRules.test.js; persistence contract section 18 | Complete — source and synthetic harness added |
| AC-77 | Verify exact 15-column assignment and 9-column audit mappings, operation ordering, prior-key/status/date checks, actor/correlation/event integrity, malformed input rejection and no input mutation | 31/31 synthetic cases passed in isolated JavaScript runtime | Partial — pure planner tests passed; live API request, Apps Script, actual row mapping, LockService and concurrency remain unverified |

**AC-77 evidence boundary:** The helper builds the candidate request body only. It does not read/write Google Sheets, acquire a lock, prove preflight freshness, protect against direct Editors, or integrate with the existing staged service. The 31/31 result is isolated JavaScript evidence only.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.


## WP-01 candidate atomic-batch outcome classification (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D51 | Add a pure classifier for ambiguous candidate atomic-batch outcomes | ProgressConfigurationBatchRecoveryRules.gs; poc/progress-configuration/ProgressConfigurationBatchRecoveryRules.test.js; persistence contract section 19 | Complete — source and synthetic harness added |
| AC-78 | Verify strict ALREADY_COMMITTED, NOT_APPLIED and MANUAL_REVIEW classification; reject duplicate/malformed events, partial writes, changed prior rows, overlaps and incomplete reads; prohibit automatic replay | 21/21 synthetic classifier tests passed; candidate batch planner 31/31; service 39/39 (91 total) in isolated JavaScript runtime | Partial — isolated synthetic tests passed; real Sheets adapter and runtime remain unverified |

**AC-78 evidence boundary:** NOT_APPLIED explicitly does not permit retry. The helper never writes or repairs. ALREADY_COMMITTED requires the complete matching assignment/audit state and prior closure where applicable. Mixed or contradictory evidence is MANUAL_REVIEW. No Google API request, Apps Script, actual workbook, LockService or concurrency test was performed.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.


**D50/D51 compatibility correction:** The candidate helpers initially expected a `State` field in audit details. Direct inspection of the existing service showed the actual field is `Stage`. Both helpers and their fixtures now use `Stage`; 31 batch planner, 21 batch recovery and 39 service tests passed (91/91 total).


## WP-01 staged-service and batch-classifier reconciliation (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D52 | Reconcile the candidate atomic batch outcome classifier with the existing service's post-PREPARED recovery-event behavior | ProgressConfigurationBatchRecoveryRules.gs; poc/progress-configuration/ProgressConfigurationBatchRecoveryRules.test.js; persistence contract section 20 | Source correction added; runtime test pending |
| AC-79 | Recognize a single valid RECOVERY_REQUIRED marker alongside a fully applied atomic batch or a fully visible no-op; reject mismatched/duplicate markers and all partial states; never permit automatic replay | Four regression scenarios added/revised; source inspected against the service's actual Stage and Result fields | Partial — test harness has not yet been executed after this change |

**AC-79 evidence boundary:** The classifier now validates the recovery marker's actor, resource type/ID, correlation ID, Result=Failed and Safe_Details.Stage=RECOVERY_REQUIRED transaction snapshot. A valid marker does not bypass the requirement for exact assignment and COMMITTED audit evidence. The service itself is still staged and does not call the candidate planner. No Node CLI, Apps Script, Sheets API, actual adapter, LockService or concurrency test has been performed for this correction.

**Minimum migration finding:** Preserve service identity/authorization/lock/idempotency/preflight/PREPARED steps; replace the staged Draft/close/activate/commit writes with one repository batch operation; then perform complete read-back and classify. The adapter must provide verified sheet IDs, column mapping and prior row index. Do not keep a staged-write fallback. Row-index preflight still cannot prevent direct-editor changes because the standard Sheets batch has no documented compare-and-swap condition.

WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance. No Google resource or paid service was used.



## WP-01 candidate atomic-commit finalizer (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D53 | Add an adapter-driven candidate finalizer for an already-prepared progress configuration transaction | ProgressConfigurationBatchCommitService.gs | Source added; not integrated |
| WP01-D54 | Exercise the candidate finalizer using a fake repository and verify one-batch/no-replay behavior | poc/progress-configuration/ProgressConfigurationBatchCommitService.test.js | 8/8 isolated synthetic tests passed |
| AC-80 | Confirm COMMITTED only after complete authoritative read-back; never replay after ambiguous response; reject invalid prepared identity/mapping and flag inconsistent state | Fake-repository scenarios: replacement, first assignment, lost response, pre-apply failure, invalid PREPARED actor, incomplete read, direct-editor prior-row change, invalid row index | Partial — fake-repository contract only; no actual adapter or Google runtime |

**AC-80 evidence boundary:** Existing service 39/39, batch outcome classifier 24/24 and candidate finalizer fake-repository suite 8/8 passed in isolated JavaScript execution. These are not Node CLI, Apps Script, Sheets API, actual adapter, LockService or concurrency tests. The fake repository simulates all-or-none behavior; it does not establish that the live Sheets API mapping or spreadsheet row indices are safe.

The candidate finalizer is not integrated into ProgressConfigurationService.gs. Existing service remains on staged Draft/close/activate/commit writes. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains the final integrated/live testing and acceptance package.



## WP-01 atomic finalizer hardening (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D55 | Require exact prepared transaction snapshot and preserve manual-review classification on transport errors | ProgressConfigurationBatchCommitService.gs; fake-repository test harness | Source correction added |
| AC-81 | Reject changed transaction values even when identity/key match; never downgrade partial/conflicting state to INCOMPLETE because the batch call threw | Two new regression scenarios; finalizer suite 10/10 | Partial — fake repository only |

**AC-81 evidence boundary:** Existing service 39/39, batch classifier 24/24 and candidate finalizer 10/10 passed in isolated JavaScript execution. No Node CLI, Apps Script, Sheets API, actual adapter, LockService or concurrency test. Candidate finalizer remains separate from the existing staged service. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing.

## WP-01 candidate atomic-finalizer preflight hardening (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D56 | Strengthen the candidate finalizer with persisted PREPARED verification and complete pre-batch assignment/audit checks | ProgressConfigurationBatchCommitService.gs; candidate fake-repository harness; persistence contract section 22 | Complete — candidate source and harness updated |
| AC-82 | Before a candidate batch, verify the exact persisted PREPARED event, request/resource identity, complete Project-scoped assignment read, exact-correlation audit read, absence of terminal/recovery events, new-ID uniqueness, unchanged prior record and absence of overlapping Active assignments | Candidate finalizer suite 15/15; existing service 39/39; batch planner 31/31; batch classifier 24/24 (109/109 total) in isolated JavaScript runtime | Partial — candidate fake-repository evidence only; physical row mapping, actual adapter and Google runtime remain unverified |

**AC-82 evidence boundary:** The candidate finalizer now rejects missing/duplicate PREPARED events, stale prior snapshots, existing active overlaps and unscoped/cross-Project read results before batch submission. The existing service's identity, authorization, lock, idempotency and recovery controls remain separate and have not been integrated with this finalizer. The physical row index is still supplied through a mapping input and is not independently proven by the logical row list. The adapter must bind that row index to the same authoritative source scan and canonical headers. Preflight does not provide compare-and-swap against direct spreadsheet Editors. No Node CLI, Apps Script, Sheets API, real adapter, LockService or concurrency test was performed.

**Service integration disposition:** Do not replace the staged service yet. Preserve its verified identity/authorization, script lock and finally release, request idempotency, unresolved-key checks and PREPARED audit creation. Integration requires a verified physical row-mapping contract, explicit outcome translation and no staged-write fallback. The candidate finalizer remains separate.

WP-01 remains OPEN and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance. No Google resource, production data, sharing change or paid service was used.

## WP-01 candidate physical row-mapping envelope (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D57 | Define and enforce the candidate adapter's physical row-mapping envelope, binding a prior assignment ID to its physical row index from the same authoritative read | ProgressConfigurationBatchCommitService.gs; persistence contract section 23; fake-repository harness | Complete — source boundary defined; actual adapter absent |
| AC-83 | Require exact spreadsheet/sheet identity, canonical ordered headers, matching read ID, one-to-one record/row mappings and unique physical row indices; derive the prior row index from the same preflight envelope rather than caller input | Candidate finalizer 17/17; existing service 39/39; batch planner 31/31; batch classifier 24/24 (111/111 total) in isolated JavaScript runtime | Partial — fake-repository envelope only; actual adapter and Google runtime remain unverified |

**AC-83 evidence boundary:** The finalizer now checks the spreadsheet ID, assignment and audit sheet IDs, header row, exact 15-column assignment and 9-column audit header order, physical mapping count, unique record IDs/row indices and mapping read IDs. The prior row index is derived from the same assignment read envelope. The fake repository constructs these fields; no real adapter has demonstrated that it reads and maps the actual workbook correctly. A direct Editor can still alter rows after preflight. No Node CLI, Apps Script, Sheets API, LockService or concurrent-edit test was performed.

WP-01 remains OPEN and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance. No Google resource, production data, sharing change or paid service was used.

 
**AC-83 correction:** The physical mapping validator now rejects duplicate logical Assignment_ID values and mismatched logical/physical ID sets. The candidate finalizer suite is 18/18 and the combined isolated JavaScript total is 112/112 (service 39, planner 31, classifier 24, finalizer 18). AC-83 remains Partial because the actual Sheets adapter is not implemented or tested.

## WP-01 atomic service orchestration integration (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D58 | Integrate the candidate atomic finalizer into the progress-configuration application service behind an explicit trusted server-side commit strategy, retaining identity, authorization, idempotency, lock and PREPARED controls | ProgressConfigurationService.gs; ProgressConfigurationBatchCommitService.gs; integrated service synthetic harness | Complete — source integration and fake-repository test path |
| AC-84 | In ATOMIC_BATCH mode, the outer service must verify identity and exact permission/scope, acquire/release the script lock, enforce request idempotency and unresolved-key recovery, persist PREPARED, call the atomic finalizer, return success only after exact read-back confirmation, and never fall back to staged writes | Integrated service 49/49; planner 31/31; classifier 24/24; finalizer 18/18 (122/122 combined isolated JavaScript cases) | Partial — synthetic fake-repository integration; no real Google adapter/runtime |

**AC-84 evidence boundary:** New assignment and replacement flows use one candidate batch in the fake repository; lost-response read-back, identity/permission denial, lock contention/release, idempotency, missing adapter, rejected batch and invalid physical mapping are covered. The strategy and spreadsheet/sheet IDs are supplied through trusted server ports, not browser input. The existing staged mode remains for compatibility; ATOMIC_BATCH has no staged fallback. No real Sheets adapter, Node CLI, Apps Script, Sheets API, LockService or concurrent-editor test was performed. The direct spreadsheet Editor limitation remains under DEC-038.

WP-01 remains OPEN and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance. No Google resource, production data, sharing change or paid service was used.

## WP-01 atomic retry and ambiguous recovery verification (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D59 | Require current-state verification before atomic-mode idempotent success when a COMMITTED event exists, including after ambiguous read-back/recovery marker | ProgressConfigurationService.gs; atomic service error/recovery synthetic tests; persistence contract section 25 | Complete — source correction and fake-repository tests |
| AC-85 | In ATOMIC_BATCH mode, ALREADY_COMMITTED must require a fresh complete authoritative read proving the exact Active assignment, prior-period closure when applicable, and absence of overlapping Active assignments; read failures remain INCOMPLETE and conflicting state requires MANUAL_REVIEW, with no replay | Service/error-recovery 55/55; planner 31/31; classifier 24/24; finalizer 18/18 (128/128 combined isolated JavaScript cases) | Partial — synthetic fake-repository evidence; real adapter/runtime unverified |

**AC-85 evidence boundary:** Tests prove that a transient read-back failure does not immediately claim success, that a later fresh exact read may safely confirm the commit, and that an altered assignment is sent to MANUAL_REVIEW. They also cover PREPARED and recovery-marker append failures. This is not evidence from a real Google Sheets adapter or Apps Script runtime. Direct spreadsheet Editors can still interfere after preflight.

WP-01 remains OPEN and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance. No Google resource, production data, sharing change or paid service was used.


## WP-01 atomic read-back physical identity hardening (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D60 | Require atomic post-batch read-back to validate the configured spreadsheet/sheet identities, canonical ordered headers and assignment physical-row mapping before outcome classification | ProgressConfigurationBatchCommitService.gs; four fake-repository regressions; persistence contract section 26 | Complete — source and synthetic harness updated |
| AC-86 | ATOMIC_BATCH may classify an outcome only when both post-batch reads match the trusted spreadsheet and expected sheet IDs, exact canonical headers, and complete authoritative envelopes; assignment mapping must be one-to-one and tied to its read ID; post-batch read IDs must differ from preflight read IDs; invalid or reused snapshots remain INCOMPLETE and are never replayed | Atomic finalizer suite 22/22 in isolated JavaScript execution | Partial — fake-repository evidence only; actual adapter/runtime unverified |

**AC-86 evidence boundary:** Four tests cover wrong post-batch assignment sheet identity, non-canonical audit headers and reuse of preflight assignment/audit read IDs. All return INCOMPLETE and do not replay the batch. The integrated service test fixture now generates a unique read ID per read call. The fake repository does not prove that a real adapter reads the correct workbook, supplies truthful completeness metadata or obtains a transactionally consistent snapshot. Direct spreadsheet Editors remain outside LockService and can still interfere after preflight.

WP-01 remains OPEN and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance. No Google resource, production data, sharing change or paid service was used.

## WP-01 repository-wide identity/security source review — 2026-12-21

A fresh repository-wide review on `development` confirmed that the branch already contains two separate synthetic probes: `poc/security-identity/` (static shell and request-shape diagnostic only) and `poc/native-identity-shared-database/` (candidate Apps Script effective-user identity plus synthetic shared-Sheets access). The native probe includes its own `Index.html`; the user does not need to supply the missing frontend source from the external reference project. Neither probe has been deployed or executed. The current native probe checks issuer, expiry, subject presence and token-email/effective-user-email match, but checks only audience presence rather than an expected audience value; this remains a source-review item before any test. A passing source review is not runtime evidence.

The user-provided `Security.gs` reference was reviewed and recorded in `docs/security/SECURITY_POC_PLAN.md`. Useful patterns are authentication context, hashed expiring/revocable sessions, API allowlisting, server-side scoped authorization and audit logging. Its email-based account matching, fixed role ceilings, custom password flow, browser-supplied token plus `tokeninfo`, and global mutable dispatch context are not adopted as-is.

**Status unchanged:** WP-01 remains OPEN; identity, external-account, spreadsheet-access, document isolation, CSRF/session, and capacity evidence remain pending. No WP-01 exit audit is passed; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance. No Google resource, deployment, sharing change, production data or paid service was used.


### Native identity probe source hardening — 2026-12-21

The native identity probe now requires exact match to a server-side expected OAuth audience property, verified email, effective-user email match, and active-user email match whenever the active-user email is available. Missing audience configuration fails closed. This resolves the earlier source-review gap where the probe checked only audience presence. The expected audience must be established from the exact Apps Script project's OAuth configuration; it must not be guessed. No runtime test or independent JWT signature verification has been completed. The source still relies on the token being issued directly by Apps Script via `ScriptApp.getIdentityToken()`, not supplied by the browser. WP-01 remains OPEN; all external identity and workbook-access runtime evidence remains pending.

## WP-01 Drive document isolation and execution-authority review (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D61 | Reconcile the private-Drive document design with the native Apps Script identity POC and assess Google-native per-file sharing as a separate alternative | `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md` section 13; `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md` section 18; official Google Apps Script/Drive documentation | Complete — source and documentation review only |

**Finding:** The current `USER_ACCESSING` identity candidate runs under the visitor's authority and does not provide access to the owner's private Drive files. Switching to `USER_DEPLOYING` gives owner Drive authority but makes the effective user the deployer, so the existing effective-user identity-token approach does not identify the visitor. Google Drive's individual Viewer ACLs offer a different direct-Drive access model, but that is not in-Web-App-only delivery and requires verified account mapping, owner-authorized permission changes and complete revocation across document versions.

**Evidence boundary:** No Drive service exists in repository source; no Apps Script runtime, Drive API call, file permission, resource, deployment, production data or paid service was used. This review does not pass document-isolation acceptance or prove a delivery method. Keep Drive files private. Direct per-file sharing remains an unapproved product/security alternative requiring an explicit user decision.

WP-01 remains OPEN and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.

## WP-01 capacity, concurrency and backup/recovery design reconciliation (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D62 | Reconcile published Apps Script/Sheets limits, LockService behavior, direct-editor race, free storage and manual backup/recovery constraints into WP-01 plans | docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md sections 12–13; docs/governance/BACKUP_AND_RECOVERY_DESIGN.md sections 12–13; official Google documentation | Complete — documentary/source review only |

**Platform baseline recorded:** Google Sheets currently documents a limit of up to 20 million cells or 100 MB; Apps Script executions are limited to six minutes and simultaneous executions to 30 per user / 1,000 per script. Sheets API limits are separate: 300 read and 300 write requests per minute per project, and 60 per minute per user per project. Batch requests count as one API request; payloads around 2 MB are recommended; an API request taking more than 180 seconds times out. Apps Script LockService coordinates only cooperating executions and cannot prevent direct spreadsheet Editors from changing the workbook.

**Backup/recovery finding:** Manual user initiation is confirmed; schedule-based backups are not required. Full copies consume the owner's existing Drive storage, shared with Gmail and Photos. Backup verification and a separate synthetic restore rehearsal remain mandatory. Direct spreadsheet Editors can interfere during a backup; the procedure now records this as a consistency limitation and requires a no-direct-edit backup window plus post-copy verification.

**Unresolved user policy inputs:** Low/expected/peak workload, concurrent-user assumptions, numeric performance/stop thresholds, backup frequency beyond manual initiation, retention duration, Recovery Point Objective, Recovery Time Objective and minimum storage headroom. No estimates have been silently adopted.

**Evidence boundary:** Documentation and official Google documentation review only. No Apps Script/Sheets/Drive runtime test, synthetic workload, backup, restore, Google resource, deployment, sharing change, production data or paid service was used. WP01-D62 does not pass AC-29, AC-32 or AC-33.

WP-01 remains OPEN and not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.

## WP-01 canonical capacity inventory reconciliation (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D63 | Reconcile the capacity-plan table inventory and initializer headers against the canonical physical column register | Source comparison of PHYSICAL_COLUMN_REGISTER.md, SetupDatabase.gs PPCS_TABLE_HEADERS and capacity-plan table inventory | Complete — source-level reconciliation |

**Verified result:** 44 canonical tables are present in both the physical column register and SetupDatabase.gs, with no missing or extra table keys; their ordered headers total 446 columns. All 44 tables are included in the capacity-plan inventory.

**Boundary:** This does not measure the live workbook's allocated grid cells (maximum rows × maximum columns per sheet), estimate data/history rows, or prove performance. Workload assumptions, row growth, retention and actual grid dimensions remain outstanding. AC-32 remains Pending; WP-01 remains OPEN.


## WP-01 initializer and physical database behavior reconciliation (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D64 | Reconcile the physical database specification and canonical column register against the actual SetupDatabase.gs initializer behavior | Source comparison of PHYSICAL_DATABASE_SPECIFICATION.md, PHYSICAL_COLUMN_REGISTER.md and SetupDatabase.gs | Complete — source-level review only |

**Verified schema result:** 44 table names and every ordered header match exactly between the register and initializer; total physical header columns are 446. The prior 444-column statements in the specification and register summary were stale and have been corrected. No initializer header changes were necessary.

**Initializer behavior recorded:** development workbook creation/marker/Script Properties, exact-title/marker guard, link-editor sharing configuration and verification, missing-tab creation, blank-sheet header writing, mismatch/extra-column rejection, frozen header row, column widths and basic header formatting. Unexpected tabs are preserved and reported.

**Limitations recorded:** the initializer does not explicitly set worksheet maximum rows/columns, add data validation/dropdowns, formulas, filters or protections, and does not enforce relational constraints. Actual allocated grid cells and runtime behavior remain unverified. These items must not be represented as implemented.

**Workload status:** low/expected/peak inputs remain TBD; the workload model is formula-driven and no numeric user/project capacity is approved. AC-32 remains Pending. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance.

**Evidence boundary:** source inspection only; no Apps Script execution, Google resource, sharing change, deployment, production data or paid service was used.

## WP-01 setup preview / partial-initialization review (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D65 | Review initializer preview, execution order and interrupted-setup behavior | Source inspection of previewDatabaseSetup(), setupDatabase(), _initializePpcsWorksheets() and verifyDatabaseSchema() in SetupDatabase.gs | Complete — source-level review only |

**Finding:** previewDatabaseSetup() is read-only. setupDatabase() writes sequentially and is not an all-or-nothing transaction. A later mismatch/service failure can leave earlier missing worksheets or headers created. Existing data rows are not cleared; a corrected rerun is intended to resume safely. Operators must inspect the setup result and run verifyDatabaseSchema() before treating setup as complete.

**Follow-up:** a future migration runner should preflight every existing worksheet/header before performing any writes, record a planned change set, and provide explicit resumable recovery. No migration runner or runtime proof exists. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01 field-level dictionary reconciliation (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D66 | Reconcile detailed dictionary field lists against the physical column register and initializer | DATA_DICTIONARY.md, PROJECT_CONTROLS_DATA_DICTIONARY.md, PHYSICAL_COLUMN_REGISTER.md and SetupDatabase.gs source comparison | Complete — source-level field-set review |

**Finding:** the only material field-set mismatch was the stale 13-field Progress_Method_Assignments definition in DATA_DICTIONARY.md. The physical register and initializer already contained 15 fields, including DEC-041's Assignment_Scope and Formula_Version. The dictionary is now aligned; no physical schema change is required. Paired logical field labels are intentionally expanded into separate physical columns.

**Control boundary:** field-level validation, conditional requirements, foreign keys, composite uniqueness and effective-date overlap rules must be enforced by trusted server-side application services; Sheets formatting or client-side validation is not an authorization/integrity control. Detailed type/length/precision review and validator-to-test mapping remain open. WP-01 remains OPEN; WP-02 gated; WP-09 reserved for final integrated/live testing and acceptance.

**Evidence boundary:** repository source review only. No Apps Script execution, workbook, migration, deployment, production data or paid service was used.


**Regression safeguard:** `poc/database-setup/SetupDatabaseSchema.test.js` now also compares the canonical Progress_Method_Assignments field order against the initializer, including Assignment_Scope and Formula_Version. The harness source was updated; execution remains pending and is not claimed as a passed test.
## WP-01 validator coverage inventory (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D67 | Inventory existing pure validators against dictionary integrity requirements and identify missing service coverage | ProjectRules.gs, WbsSequenceRules.gs, DependencyRules.gs, ScheduleRules.gs, ProgressConfiguration* source files and DATA_DICTIONARY.md | Complete — source inventory only |

Existing helper coverage: Project-to-Portfolio checks; WBS sibling sequence/reorder; dependency endpoint/duplicate/cycle checks; schedule/calendar date calculations; progress method/scope/formula resolution and write planning.

Important boundary: these are pure helpers or adapter-driven orchestration, not a complete integrated Sheets-backed server service. They do not independently authenticate, load authoritative records, authorize every operation, lock/re-read, persist and audit as a complete Web App workflow.

Uncovered validator/service groups: identity and user lifecycle; roles/membership/permission scopes; calendar and holiday version administration; milestone lifecycle; baseline snapshot and approval transitions; document/version ownership and access; risks/issues/deliverables/change requests/budget/cost/report validation; backup/restore; and general operation journal recovery. Specific project date/status/manager membership checks and full WBS parent-chain validation also need explicit service rules.

WP-01 remains OPEN. This inventory does not pass acceptance or authorize WP-02.


## WP-01 database integrity and validator-to-test matrix (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D68 | Map documented integrity requirements for all physical tables to existing validator coverage, missing server-side services and minimum synthetic test cases | `docs/database/WP-01_DATABASE_INTEGRITY_VALIDATION_MATRIX.md`; 44-table source-derived matrix based on both data dictionaries, physical column register, initializer and existing validator inventory | Complete — initial design inventory; implementation and test execution pending |

The matrix covers all 44 physical tables and identifies required/conditional fields, documented identifiers and composite keys, relationships, scope/date/workflow rules, current validator boundary and minimum test cases. It marks unresolved natural keys, enum catalogues, numeric scales and business workflows as OPEN rather than inventing rules.

Cross-table requirements include server-derived project/portfolio ownership, typed polymorphic references, active membership for project roles, inclusive effective periods, append-only events, immutable approved snapshots/versions, lock-and-re-read concurrency checks, idempotency and recovery.

**Status boundary:** this is not a complete approved validator specification and does not mean the 44 tables have working validators. The existing helper set remains partial; integrated Sheets-backed services and synthetic execution are still required. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance. No runtime, Google resource, deployment, production data or paid service was used.


## WP-01 generic record-shape validation foundation (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D69 | Implement and synthetically verify a reusable server-side record-shape/type validation helper | `RecordValidationRules.gs`, `poc/record-validation/RecordValidationRules.test.js`, `docs/database/RECORD_VALIDATION_CONTRACT.md` | Complete — 39/39 isolated V8 synthetic cases passed; no Apps Script/Sheets integration |

The helper validates against an explicit server-owned specification: required/optional presence, nullability, blank text, scalar types, finite numeric ranges/integer constraints, text length constraints when specified, enum membership, Gregorian dates, ISO timestamps with timezone, array/object shape and unknown-field rejection. It does not coerce or normalize values and does not invent table-specific limits.

**Boundary:** this is a reusable field-shape layer only. It does not implement table-specific schemas, foreign keys, same-project/portfolio scope, composite uniqueness, date overlap, workflow transitions, authorization, locking, persistence, audit or a Google Sheets adapter. No table is considered fully validated by this helper alone.

**Evidence:** exact committed helper and test harness executed in an isolated JavaScript V8 runtime with minimal Node built-in shims: 39/39 passed. No Apps Script, Google resources, live database, deployment, production data or paid service was used. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## WP-01 Portfolio and Project field specifications (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D70 | Add server-owned field specifications for Portfolio and Project records and test documented field/date rules | `PortfolioProjectFieldRules.gs`, `poc/record-validation/PortfolioProjectFieldRules.test.js`, `docs/database/RECORD_VALIDATION_CONTRACT.md` | Complete — 18/18 isolated V8 synthetic cases passed |

Portfolio specification covers its four canonical fields and exact status values. Project specification covers all ten canonical fields and exact status values, with Start_Date ≤ Finish_Date when both are present. No unapproved field limits or enum values were added.

The generic shape helper is reused. Foreign keys, active owner/manager membership, Project_Code uniqueness, record-ID create/update semantics, authorization, lock/re-read, persistence and audit remain unimplemented service work. Date objects must be normalized consistently by the caller; mixed date representations fail closed.

**Combined pure validation evidence:** 39/39 generic record-shape cases plus 18/18 Portfolio/Project cases = 57/57 passed in isolated JavaScript V8 execution with minimal Node built-in shims. No Apps Script/Sheets runtime test. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## WP-01 composed Portfolio and Project candidate integrity (2026-12-21)

| ID | Deliverable / criterion | Evidence | Status |
|---|---|---|---|
| WP01-D71 | Compose Portfolio and Project field, reference, uniqueness and create/update ID checks into reusable pure candidate validators | `PortfolioProjectReferenceRules.gs`, `PortfolioProjectValidationRules.gs`, strengthened `ProjectRules.gs`, and three synthetic harnesses | Complete — 70/70 cases across reference, composition and ProjectRules tests |

Portfolio candidates now validate field shape, active owner reference and existing Portfolio_ID integrity/create-update semantics. Project candidates validate field shape/date order, existing Portfolio reference, Project_Code uniqueness within Portfolio, Project_ID create/update semantics and active Project Manager membership in the same project. Existing Project rows with missing/unknown Portfolio_ID, blank code or duplicate same-Portfolio codes among unaffected rows fail closed. An update can repair its own duplicate by changing the target code; the new code is checked against every other row. Codes remain reusable across different portfolios.

Project Manager membership is not permission. Actor authorization, manager action permission, organization context, server data loading, lock/re-read, persistence and audit remain unimplemented.

**Combined pure validation evidence:** 39 generic shape + 18 Portfolio/Project field + 19 reference + 23 composed candidate + 28 ProjectRules = **127/127** isolated JavaScript V8 synthetic cases. No Apps Script/Sheets runtime or live test. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.

## Programme-wide Work Package scope and closure baseline — DEC-042 (2026-12-21)

**Status: Approved by the user. This section is binding.**

### Fixed scope boundaries

The purpose of each WP is limited to the deliverables below. A feature not listed as an in-scope deliverable must not be added merely because it is related or technically possible. If a necessary deliverable is discovered to be missing, submit it through change control and assess whether it belongs in the current WP or a later WP.

| WP | In-scope deliverables | Explicit exclusions / boundaries |
|---|---|---|
| **WP-01 — Architecture and Database Foundation** | Target architecture; platform/zero-cost feasibility; logical and physical data model; data dictionary and schema; table relationships; database setup and safe initialization design; foundational record-shape/reference/integrity rules; capacity, concurrency, backup and recovery feasibility; technical decision records. | Full authentication and permission implementation; portfolio/project business screens; complete WBS/scheduling workflows; Gantt and progress features; project-control and finance workflows; full reporting; final integrated/live testing. |
| **WP-02 — Security and User Permissions** | Supported user identity and account lifecycle; authentication/session approach; user onboarding and status; roles and custom role templates; project membership; feature/action permissions and scoped overrides; server-side authorization; protected-operation access tests. | Rebuilding the database architecture; implementing portfolio/project, WBS, scheduling, progress, finance or reporting business features. |
| **WP-03 — Portfolio and Project Management** | Organization-level administration needed for portfolios/projects; portfolio lifecycle; project creation and maintenance; mandatory one-Portfolio-per-Project relationship; portfolio-scoped Project Code uniqueness; project ownership/manager assignment; portfolio and project information views. | WBS execution and scheduling; Gantt; progress calculations; detailed project-control/finance workflows; final integrated testing. |
| **WP-04 — WBS and Scheduling** | Project → Module → Activity → Task → Sub-Task; WBS creation/maintenance and sequence; project calendars and working days; schedule dates/durations; dependencies, lag and cycle prevention; parent summary dates; baseline schedule structure and version references. | Gantt presentation; progress calculation/roll-up implementation; unrelated project-control and finance workflows. |
| **WP-05 — Gantt, Progress and Milestones** | Gantt view; progress method catalogue and configuration; duration, quantity, manual and weighted progress methods; formula versioning; progress roll-up/history; milestone creation, tracking and status. | Rebuilding WBS/scheduling rules; general risk/issue/quality/change management; accounting or payroll; unrelated reporting expansion. |
| **WP-06 — Project Controls** | Agreed project risk, issue, change, quality, deliverable/review and control registers; their approved workflows, ownership, status, history and project-level control views. | Reimplementing portfolio/project, WBS, schedule, Gantt or progress capabilities; introducing unapproved specialist modules. |
| **WP-07 — Administration and Finance** | System administration/configuration not already delivered in WP-02; agreed project budget, cost transaction, adjustment and financial-control workflows; administrative controls and supporting views expressly listed in the approved requirements. | Accounting ledger, payroll, procurement, tax, enterprise resource planning or other financial modules not expressly approved; duplicate document/report features owned by other WPs. |
| **WP-08 — Governance and Reporting** | Audit/event visibility; agreed management and portfolio/project reports; dashboards and exports; governance records, notifications and agreed close-out/lessons-learned functions. | Rebuilding operational features from earlier WPs; adding new business modules solely to enrich reports; final integrated/live acceptance testing. |
| **WP-09 — Final Integrated Testing and Acceptance** | Integrated end-to-end tests; final live validation; cross-WP verification; defect triage and correction necessary for agreed acceptance; user acceptance; release-readiness and final acceptance record. | New feature development, scope expansion or redesign unrelated to a demonstrated acceptance failure. New requirements go through change control and are not silently absorbed into WP-09. |

These boundaries clarify the existing WP sequence; they do not silently approve new product requirements or change confirmed user decisions.

### Mandatory exit gate — applies to every WP

A WP is eligible for **PASS / CLOSED** only when all of the following are evidenced:

1. **Scope:** every mandatory in-scope deliverable is complete; exclusions and deferred items are respected.
2. **Acceptance:** each mandatory acceptance criterion is met and linked to objective evidence.
3. **Verification:** required source review, design review and isolated/non-live tests for that WP pass. Live integrated testing remains exclusively WP-09.
4. **Defects and risks:** no unresolved critical/high-severity defect prevents the WP from fulfilling its purpose. Lower-severity items are documented with impact, owner, destination WP/backlog and disposition.
5. **Dependencies and handover:** required outputs, interfaces, decisions, known limitations and next-WP inputs are documented.
6. **Audit:** the formal WP Exit Audit records the criteria, evidence, defects/risks, carry-forward items and recommendation.
7. **Acceptance:** the user accepts the PASS exit audit and authorizes progression.

**Status meanings**
- **PASS / CLOSED:** all mandatory exit conditions are met and the user accepts the audit. The next WP may start.
- **CONDITIONAL / OPEN:** only bounded corrective actions remain, with exact criteria and evidence needed. The WP remains open; the next WP does not start.
- **FAIL / OPEN:** one or more mandatory criteria fail, a required deliverable is missing, or a blocking critical/high issue remains. Correct only the affected item and recheck it.

### Scope-change, audit and reopening rules

- Scope is frozen after approval. A proposed addition or removal must document the reason, expected benefit, affected deliverables/criteria, dependencies, cost (which must remain zero unless the user separately approves otherwise), schedule impact and explicit user approval.
- Work belonging to a later WP is recorded there rather than used to expand the current WP. Optional enhancements are backlog items and do not block closure.
- Do not repeat an accepted review or test without new material evidence, a failed criterion, or a documented change.
- Each WP has one planned completion review and one formal exit audit. A failed criterion permits a targeted correction and targeted evidence recheck, not an automatic restart of the entire audit.
- Only PASS closes a WP. Conditional status is not closure. Any waiver/exception requires explicit user approval and a recorded impact.
- A closed WP remains closed unless new material evidence demonstrates a critical defect, security issue or failed accepted requirement, or the user approves a scope change. Reopening is limited to the affected criterion/deliverable.
- WP-01 through WP-08 must each pass their exit audits before WP-09 begins. WP-09 remains the final integrated/live testing and acceptance stage.

### Retrospective application to WP-01

The framework applies immediately to WP-01. Existing completed source reviews, reconciliations and synthetic test evidence must be reused rather than repeated. Work belonging to WP-02 through WP-08 must be transferred to the relevant WP where it is not a WP-01 foundation deliverable. WP-01 remains **OPEN** until its remaining mandatory foundation deliverables and feasibility gates are satisfied and its formal exit audit receives user acceptance. This framework does not waive unresolved identity, document-access, capacity, backup/recovery or other mandatory WP-01 acceptance requirements.


## WP-01 Users and Project_Members validation — WP01-D72 (2026-12-21)

Added the foundational Users and Project_Members field/reference candidates and a 39-case synthetic harness. The Users helper validates the dictionary's eight fields and account-status values, with unique immutable User_ID create/update checks. The Project_Members helper validates the six fields, status values and date order, requires an existing Project and Active User, and enforces unique active membership per Project/User while allowing historical non-active rows.

This is deliberately bounded to WP-01's database foundation. It does not implement identity proof, account or membership transition workflows, role assignment, permission enforcement, authorization, locking, persistence, audit or Google service integration. Email format/normalization/uniqueness and actor-reference policy were not guessed.

**Evidence:** 39/39 isolated JavaScript V8 synthetic cases passed. No Apps Script/Sheets runtime, Google resource, deployment, production data or paid service was used.

**Status:** WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## DEC-042 application — WP-01 scope normalization and work transfer (2026-12-21)

This section controls the interpretation of earlier WP-01 tracking entries. Earlier headings and historical audit records are preserved as an evidence trail; their original WP-01 labels do not override the approved fixed scope. A deliverable transferred below is not a WP-01 closure blocker. Its existing code, design and synthetic evidence are retained for reuse and are not to be repeated.

| Existing work / source artifacts | Current owner WP | WP-01 treatment |
|---|---|---|
| Architecture baseline, DATABASE_SCHEMA, DATA_DICTIONARY, PROJECT_CONTROLS_DATA_DICTIONARY, PHYSICAL_DATABASE_SPECIFICATION, PHYSICAL_COLUMN_REGISTER, SetupDatabase.gs, database setup POCs | WP-01 | Retain as foundation deliverables. Project-control/finance dictionaries are schema definitions only. |
| RecordValidationRules.gs, PortfolioProjectFieldRules.gs, PortfolioProjectReferenceRules.gs, PortfolioProjectValidationRules.gs, ProjectRules.gs, UserMembershipFieldRules.gs, UserMembershipReferenceRules.gs and their tests | WP-01 | Retain the pure foundational field/reference/integrity layer. Full business screens, CRUD services and actor authorization remain later-WP work. |
| WbsSequenceRules.gs, DependencyRules.gs, ScheduleRules.gs and their POCs/tests | WP-04 | Transfer operational rule implementation and tests. WP-01 retains only the WBS/calendar/dependency schema and relationship definitions. |
| ProgressRules.gs, ProgressConfiguration*.gs, poc/progress*, poc/progress-configuration*, progress calculation arithmetic, assignment lifecycle and progress persistence services | WP-05 | Transfer operational progress behavior and service implementation. WP-01 retains only schema/data-model consistency and platform-independent relationship definitions. |
| Identity/security POC execution, authentication, session lifecycle, roles, memberships administration, permission catalog enforcement and access-control tests | WP-02 | Transfer implementation and POC execution. WP-01 retains platform feasibility, identity/data model and known-risk assessment only. |
| Portfolio/project user-facing workflows and administration | WP-03 | Transfer business functionality. Foundational database integrity rules remain WP-01 evidence. |
| Risk, issue, change, quality, deliverable and project-control workflows | WP-06 | Transfer workflow implementation; keep dictionary/schema definitions in WP-01. |
| Budget, actual cost, cost adjustment and finance approval workflows | WP-07 | Transfer financial behavior; keep physical data model definitions in WP-01. |
| Management dashboards, reports, exports, notifications and governance presentation | WP-08 | Transfer reporting/governance behavior. |
| Integrated/live validation, end-to-end acceptance and release readiness | WP-09 | Reserved for the final stage only. |

### Historical acceptance-criterion disposition

The original AC-01 through AC-86 entries remain a traceable historical register. For current WP-01 closure, apply the following controlling disposition:

- **Remain WP-01 gates (within the stated foundation/feasibility boundary):** AC-01, AC-02, AC-03 (platform feasibility only), AC-05 through AC-09, AC-10 (schema/snapshot structure only), AC-17 (calendar version data model only), AC-18, AC-24 through AC-26 (feasibility only), AC-27 (document data model/platform feasibility only), AC-28 (data model only), AC-29 through AC-35 (architecture/platform feasibility portions only), AC-37, AC-38 (schema/version reference only), AC-40 through AC-42, AC-44, AC-51 (foundational data-integrity portion), AC-52, AC-54 (decision record), AC-61, AC-62, AC-65 and AC-76 (generic Sheets platform feasibility).
- **Transfer to WP-02:** AC-04, AC-11 (approval permission/authorization portion), AC-16, AC-20, AC-36, AC-39 (permission enforcement portion), AC-43 (role/override enforcement portion), AC-56 through AC-60, and the implementation/testing portions of AC-25, AC-27, AC-28, AC-34 and AC-35.
- **Transfer to WP-03:** portfolio/project user-facing workflows and business operations. The existing Project/Portfolio field and reference integrity helpers remain WP-01 foundation evidence.
- **Transfer to WP-04:** AC-11 (baseline/schedule workflow portion), AC-23, AC-38 (calendar operation portion), AC-39 (baseline workflow portion), and AC-45 through AC-50.
- **Transfer to WP-05:** AC-12, AC-13, AC-15, AC-19, AC-21, AC-22, AC-43 (method-assignment enforcement portion), AC-63, AC-64, AC-66 through AC-75 and AC-77 through AC-86.
- **Transfer to WP-07:** AC-14 and the actual-cost/adjustment approval workflow.
- **Superseded / not a blocker:** AC-53 (Cloudflare Workers candidate rejected by user) and AC-55 (explicitly superseded by later database-sharing decision).

Where one criterion contains both schema design and operational behavior, only its schema/architecture portion remains in WP-01; operational implementation belongs to the listed later WP. A Pending result in a transferred historical AC does not block WP-01 closure. The current WP-01 gate is the bounded list above, not the accumulated historical AC count.


## WP-01 remaining gate status and prerequisites — 2026-12-21

| Gate | Current evidence/status | Exact remaining prerequisite |
|---|---|---|
| WP01-G01 Architecture/schema | Pass — current source/document comparison confirms 46 table definitions and 465 ordered columns; initializer/register headers match with zero mismatches; all 46 tables appear in the canonical dictionaries and physical specification; target hierarchy is consistent. | No broad re-inventory. Keep detailed field precision and operational validators in their owning WPs; no live workbook/migration or runtime test is implied. |
| WP01-G02 Foundational integrity | Pass — exact synthetic test sources executed in an isolated JavaScript V8 harness: generic shape 39/39, Portfolio/Project fields 18/18, references 19/19, composed validation 23/23, Users/Project_Members 39/39 (138/138 total). | Keep scope bounded to foundational helpers. Do not create validators for all 46 tables or implement Sheets-backed services in WP-01; transfer operational validators to their owning WPs. |
| WP01-G03 Identity/data access feasibility | Bounded user-run synthetic POC supports identity and shared Sheets access under the accepted Anyone-with-link Editor model. G03 is recommended PASS for signed-in Google-account users; the user must confirm all external Clients can use Google sign-in. Restricted rerun for B failed at the RPC layer and is not evidence of access. DEC-045 defines server-authorized external link display. | Transfer session lifecycle and full permission enforcement to WP-02. Preserve direct-edit risk disclosure. If any Client cannot use a Google account, record a no-go/revisit decision within the Google-only zero-cost boundary; do not assume anonymous access. |
| WP01-G04 Capacity/concurrency | **PASS — bounded Google-native feasibility/design disposition under DEC-052.** The user reaffirmed Apps Script + Sheets + existing Drive + GitHub Free and the alert/CAPACITY STOP rule. Approved workload maxima and complete baseline rules are recorded; the maximum-density stress case is a conditional NO-GO for simultaneous coexistence in Sheets, not a normal-use forecast. No typical-density assumptions were invented. | Feasibility is conditional on actual measured workbook/Drive capacity. Every operation must preflight actual and projected growth; opaque Apps Script quotas remain UNAVAILABLE and stop on authoritative quota errors. This PASS is documentary only—not runtime performance/concurrency certification or a supported-volume guarantee. Implementation checks and final integrated/live validation remain in the authorized sequence/WP-09. |
| WP01-G05 Backup/recovery | **PASS — bounded WP-01 design/contract and dependency transfer only, approved by DEC-054.** The user owns the existing free Google Drive destination; all backups remain explicitly user-initiated and private. The design contract and safeguards are documented. | Transfer executable backup service and synthetic restore rehearsal to the first bounded WP-02 application-security/integration scope after trusted server-side identity/session and permissions exist. No implementation, backup, restore, or runtime test is claimed. The separate no-cost synthetic test resource still requires explicit authorization. |
| WP01-G06 Setup/zero-cost boundary | Pass for WP-01 source-review scope: SetupDatabase.gs and 46/465 schema were reconciled; isolated schema/dictionary check passed; sharing helper tests passed 7/7 with mocked Drive. No real Apps Script runtime or Google sharing test was run. | Keep runtime/integrated validation for WP-09. Do not create resources, change production sharing or activate billing without separate explicit authorization. |
| WP01-G07 Decisions/handover | Pass — all current user decisions, accepted risks, platform limitations, open user dependencies and later-WP transfers have named owners and destinations in the open dependency register below. | Keep unresolved G03/G04 user dependencies open at their respective gates. G05 is PASS only for the bounded design/contract and transfer recorded by DEC-054; executable backup/restore remains a WP-02 deliverable. |
| WP01-G08 Formal exit | Not performed. | Conduct once after the bounded gates above are satisfied or explicitly dispositioned; submit PASS/CONDITIONAL/FAIL for user acceptance. |

**Current conclusion:** WP-01 remains OPEN. DEC-047 supplies the remaining user-approved workload and backup/recovery inputs; current controlling counts are 1 Portfolio and 5 active Projects under DEC-049. DEC-048 and DEC-049 supersede the earlier portfolio/project counts only. G04 remains OPEN pending physical-table row modelling, realistic expected-density assumptions, platform quota/stop-threshold analysis and any separately authorized synthetic evidence. G05 has policy inputs but remains OPEN because storage headroom is unverified and no backup/restore rehearsal has run. G03 identity/data-access feasibility and G06 runtime setup remain separate blockers. No synthetic Google resources have been created.


## WP-01 design decision carry-forward — DEC-044 (2026-12-21)

The confirmed Client/internal account classification is a design input to WP-02, not a new WP-01 implementation deliverable: Clients are external users; all other roles are internal. A person may hold both classifications under one account only with explicit Administrator authorization and an audit record. This does not bypass scope, membership, feature/action permission or server-side checks. Do not reopen WP-01 identity feasibility solely to implement this role behavior; carry it into WP-02. The WP-01 feasibility gate remains limited to a viable zero-cost identity/data-access path and a documented assessment of the PPCS-authorized external document-link model and destination-side access limitations.

## WP-01 design decision carry-forward — DEC-045 (2026-12-21)

PPCS may display an external repository/document link to a Client only after server-side authorization for that specific link/document. Once authorized and displayed, the Client may open the external link directly; PPCS need not stream the file itself. This does not make the destination public/anonymous or automatically grant/broaden repository permissions. The destination may require separate authentication or file-level access, and PPCS link visibility does not itself revoke access already granted there. This is a binding access/display requirement and a WP-01 G03 feasibility constraint. Assess the zero-cost feasibility of PPCS authorization and display of external repository links, including destination-side authentication, permissions and revocation. The decision does not require PPCS to stream every file, make links public or automatically change repository ACLs. Operational implementation belongs WP-02 after WP-01 exit acceptance. If the selected link model cannot meet the required access boundary at no additional cost, record the limitation and return the architecture for user decision.


**DEC-045 correction (2026-12-21):** Clients may open external repository/document links directly after PPCS authorizes and displays the specific link. Destination-side authentication and permissions remain independently applicable; this does not authorize public links or automatic ACL changes.

## WP-01 workload assumption carry-forward — DEC-046 (2026-12-21)

The user estimates fewer than 10 active projects at a time. For conservative sizing, use up to 9 active projects organization-wide in expected and peak scenarios; low remains TBD. This is a planning input only, not a tested capacity limit. User counts, portfolio counts, WBS density, history/retention, concurrency, documents and storage remain open inputs. G04 remains OPEN until the remaining workload model and numeric test thresholds are defined; do not claim capacity or start a capacity test based only on project count.


## WP-01 workload and recovery decision carry-forward — DEC-047 (2026-12-21)

Use the user's approved planning inputs: 20 internal accounts, 20 external Client accounts, 20 concurrent users, 5 portfolios and 10 active projects; WBS maxima of 20 Modules/project, 20 Activities/Module, 20 Tasks/Activity and 20 Sub-Tasks/Task; plus the other volume and retention values recorded in DEC-047 and the capacity plan. The prior up-to-9 project assumption in DEC-046 is superseded.

Backup policy: weekly manual initiation, 12-week retention, RPO 7 days, RTO 2 business days and existing free Google Drive storage only. A missed manual backup can breach the RPO. No additional storage or paid service is permitted.

G04 and G05 remain OPEN: approved assumptions do not prove capacity or recovery performance. Complete bounded row/storage modelling and quota/stop-threshold analysis; confirm free storage headroom before any separately authorized synthetic exercise. No resource creation, test execution, backup/restore, deployment or production change is authorized by these decisions.


## WP-01 capacity stress finding — 2026-12-21

A source-only calculation against the current physical column register (45 tables / 455 columns) evaluated the simultaneous full-density interpretation of DEC-047's approved WBS maxima. The eight directly modelled live tables (Portfolios, Projects, Modules, Activities, Tasks, Sub_Tasks, Milestones and Dependencies) account for 1,685,515 data rows and 18,516,484 cells including headers, before the other 37 tables and blank grid allocations. If all 10 retained baseline versions per project snapshot every entity in that maximum-density profile, Baseline_Items would contain 16,845,100 rows and 235,831,414 cells including its header. This conditional baseline scenario alone exceeds the 20-million-cell Google Sheets ceiling by a wide margin.

**Disposition:** Google Sheets is not suitable for the simultaneous full-density maxima plus complete 10-version baseline snapshots. This is a conditional no-go for that extreme interpretation, not a reduction/rejection of the user's approved functional maxima and not a verdict on realistic expected density. No requirements, baseline count or history retention are changed by this finding. G04 remains OPEN pending realistic expected-density and history modelling, explicit baseline snapshot population assumptions, complete table mapping and safe quota headroom. Do not invent densities or silently reduce approved requirements. No capacity test or live resource operation was performed. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final.


## WP-01 workload correction — DEC-048 (2026-12-21)

For capacity modelling, use **1 Portfolio containing 10 active Projects**, not the earlier 5 Portfolios recorded in DEC-047. This supersedes only the portfolio-count assumption; all other DEC-047 values remain unchanged. The target rule remains that every Project belongs to exactly one Portfolio. WBS maxima remain 20 Modules per Project, 20 Activities per Module, 20 Tasks per Activity and 20 Sub-Tasks per Task.

The corrected simultaneous full-density subtotal for Portfolios, Projects, Modules, Activities, Tasks, Sub_Tasks, Milestones and Dependencies is 1,685,511 rows and 18,516,468 cells including one header per table. This excludes the other 37 tables, blank grid allocations and retained history. The conditional complete baseline snapshot stress scenario is unchanged. This is source-only arithmetic, not a capacity test or a forecast. G04 and WP-01 remain OPEN; WP-02 remains gated pending the formal accepted WP-01 Exit Audit; WP-09 remains reserved for final integrated/live testing and acceptance. No resource creation, deployment, production change, paid service or billing activation is authorized.


## WP-01 workload correction — DEC-049 (2026-12-21)

For current capacity modelling, use **1 Portfolio containing 5 active Projects organization-wide**. This supersedes DEC-048's 10-project assumption and DEC-047's original 5-Portfolio / 10-project counts. The product rule remains that every Project belongs to exactly one Portfolio. Per-parent WBS maxima remain 20 Modules per Project, 20 Activities per Module, 20 Tasks per Activity and 20 Sub-Tasks per Task. All other DEC-047 workload, history, document, backup and recovery assumptions remain unchanged.

The corrected source-only simultaneous full-density subtotal for Portfolios, Projects, Modules, Activities, Tasks, Sub_Tasks, Milestones and Dependencies is **842,756 rows and 9,258,268 cells including one header per table**. This excludes the other 37 tables, blank grid allocations and retained history. The conditional complete 10-version baseline snapshot stress scenario is **8,422,550 Baseline_Items rows and 117,915,714 cells**, assuming every retained baseline snapshots every entity at maximum density. This remains an extreme conditional scenario, not a forecast or test result, and exceeds the 20-million-cell Sheets ceiling.

G04 remains OPEN pending the complete expected-density/history model, quota/stop-threshold analysis and any separately authorized synthetic evidence. No approved WBS maximum, baseline version count or history requirement is reduced. WP-01 remains OPEN; WP-02 remains gated pending the formal accepted WP-01 Exit Audit; WP-09 remains reserved for final integrated/live testing and acceptance. No capacity test, resource creation, deployment, production change, paid service or billing activation occurred.


## WP-01 capacity-monitoring decision carry-forward — DEC-050 (2026-12-21)

The user approved Administrator notifications at 70% (early warning), 80% (warning), 90% (high usage), 95% (critical) and 100% (limit reached). Capacity resources must be measured independently: spreadsheet cells, actual available Drive storage, Apps Script quotas/execution resources and other applicable platform limits. Notifications must show resource, measured usage, applicable limit, percentage, remaining capacity and recommended action. If either usage or limit is not reliably measurable, show Unavailable / Not measured; never guess. Do not blend unlike resources into one capacity percentage.

Alert on first threshold crossing, suppress duplicate alerts within the same band, retain alert history and alert again at the next higher threshold. Recovery notices may be sent after utilization falls below a crossed threshold. At 100%, block affected operations where necessary to prevent limit-related failure or data loss, preserving safe reads and recovery/admin access where possible. Do not silently delete data or reduce retention. No paid monitoring, paid quota, storage purchase or billing activation.

This is approved design, not implemented/tested behavior. WP-01/G04 must document zero-cost measurement feasibility and capacity safeguards; notification implementation is assigned to a later work package after the accepted WP-01 Exit Audit. WP-09 remains final integrated/live testing and acceptance.


## WP-01-G04 progress update — complete physical-table row-driver map (2026-12-21)

A source-only row-driver map now covers all 45 physical tables and their verified column counts in section 22 of the capacity plan. It separates approved direct counts from unknown multipliers and conditional stress arithmetic. Directly countable quantities include 100 Modules, 2,000 Activities, 40,000 Tasks, 800,000 Sub_Tasks, 150 Milestones, 500 Dependencies, 1,000 project documents, 15,000 document versions and 300,000 document-access events; cost transactions add 500 rows/month and project reports add 260 rows/year, with retention horizons still unapproved under approved assumptions.

Material open drivers are weekly progress-observation/calculation granularity, baseline snapshot selection, audit/identity/session/operation-history retention, calendar/holiday versions, deliverable review cycles, budget versions and archived projects. Conditional calculations show 208.0m weekly observations if all Sub_Tasks are observed for 260 weeks, 218.4m if Tasks and Sub_Tasks are observed, and 8,422,550 Baseline_Items if every retained baseline captures the full-density WBS. These are not forecasts; do not use them as expected usage.

DEC-050 notification thresholds are approved, but synthetic-test performance stop criteria remain a separate pending design item. No capacity test has run. WP01-G04 remains OPEN pending resolution of the material multipliers, complete expected-density/grid model and bounded zero-cost feasibility. Do not proceed to WP-01 exit or WP-02.


## WP-01-G04 follow-up — existing progress/baseline/history rules reconciled (2026-12-21)

The repository review confirms that weekly reporting does not currently require one Progress_Observations row for every WBS item every week. Observations are dated user-supplied/confirmed inputs at Module, Activity, Task or Sub_Task level; corrections are traceable. Progress_Calculation_History is append-only per calculated/approved result, but no one-calculation-per-item-per-week rule exists. The 208.0m Sub_Task-only and 218.4m Task-plus-Sub_Task calculations remain conditional stress cases, not forecasts.

Project_Baselines has 50 planned headers (10 versions × 5 projects). Baseline_Items stores immutable snapshots for Project, Module, Activity, Task, Sub_Task and Milestone. The exact inclusion rule is not closed; 8,422,550 rows remains conditional on every full-density entity being included in every baseline. The schedule design requires baseline dependency relationship/lag preservation, but the current Baseline_Items physical schema does not visibly provide those fields or a separate baseline-dependency table; this is a schema reconciliation item, not an approved schema change.

Auth_Sessions are retained and not physically deleted; other status, approval, progress, security/access and operation histories are event-oriented/append-only, but numeric retention rules are not fully defined. Access_Audit records Administrator role/permission/scope changes, not general protected reads. The five-year document-access history and 12-week backup-copy retention must not be misapplied to other event tables.

The remaining material design closures are capture trigger/granularity, baseline inclusion/dependency snapshot representation, and numeric retention/archival for session/security/access/progress/operation history. No assumptions have been invented. WP01-G04 remains OPEN; no runtime test, Google resource or production change occurred.


## WP-01-G01/G04 decision carry-forward — DEC-051 (2026-12-21)

The user accepted the progress capture, complete baseline snapshot and history-retention recommendations. Progress observations are created from user-submitted updates, not automatically for unchanged items each week; affected items and ancestors are recalculated when relevant inputs change, with append-only calculation history. Every baseline captures every in-scope Project/WBS entity and milestone even when optional planning fields are blank, plus every active dependency in a new immutable 10-column Baseline_Dependencies table. Five-year active retention applies to Security_Audit, Access_Audit, Operation_Journal, Operation_Events, Cost_Transactions and Project_Reports; existing five-year progress/document-access horizons remain; Auth_Sessions are retained indefinitely. Older records may be copied to existing free Drive storage only after headroom and archive integrity are verified. No automatic deletion; any source cleanup requires separate explicit authorization. Other unlisted history categories remain unassigned.

The source schema/register/initializer/test contract is reconciled to 46 tables / 465 columns. The offline schema consistency test expectations are updated but have not been executed. This is source design only; do not run SetupDatabase against an existing workbook. WP-01 remains OPEN; no live test or production migration authorized.


## WP-01-G04 capacity consequence — DEC-051 complete baseline snapshots (2026-12-21)

Applying the approved complete-baseline rule to maximum-density WBS records gives 8,422,550 Baseline_Items rows and up to 5,000 Baseline_Dependencies rows across 50 baselines. Together with the eight directly modelled live tables, this is 127,223,992 cells across only ten tables. Even one complete baseline per project at the same maximum WBS density gives approximately 21,054,862 cells before the other 36 tables, blank grid allocation and retained history. Both exceed the 20-million-cell Sheets file limit.

Disposition: Google Sheets is no-go for simultaneous maximum-density WBS and even one complete baseline per project. This is a maximum-density conditional result, not a normal-use forecast. Do not reduce the approved scope/history or omit baseline items to force a fit. WP01-G04 remains OPEN pending a defensible typical-density model and zero-cost storage feasibility. Capacity alerts alone do not solve structural over-capacity.


## WP-01-G04 follow-up — baseline header arithmetic correction and density sensitivity (2026-12-21)

A source-document arithmetic review found that the earlier Baseline_Items cell totals added only one cell for the header instead of a complete 14-column header row. The corrected totals are:

- Ten complete baseline versions at maximum WBS density: 8,422,550 Baseline_Items data rows × 14 columns, plus the 14-cell header = **117,915,714 cells**.
- Baseline_Dependencies: 5,000 data rows × 10 columns, plus the 10-cell header = **50,010 cells**.
- Eight live tables: **9,258,268 cells**.
- Corrected ten-table subtotal: **127,223,992 cells**.
- One complete baseline per project at maximum WBS density: 842,255 Baseline_Items data rows plus one 14-cell header, 500 Baseline_Dependencies rows plus one 10-cell header, and the eight live tables = **21,054,862 cells**.

This is a correction to the cell arithmetic only; the maximum-density no-go conclusion is unchanged. The capacity plan now also contains an explicitly illustrative 10%/25%/50%/75%/100% uniform WBS-density sensitivity for the eight live tables and one complete baseline. It excludes the other 36 tables, additional retained history and allocated blank grid cells, and is not a whole-workbook forecast. No actual expected density has been inferred.

WP-01/G04 remains OPEN. No capacity test, runtime resource, migration, deployment, production change, paid service or billing activation occurred.


## WP-01-G04 alternative-platform screening withdrawn by DEC-052 (2026-12-21)

The Cloudflare Workers + D1, Supabase and Firebase screening is historical research only and is withdrawn as an active workstream. The user reaffirmed the MASTER PROMPT and fixed PPCS to Google Apps Script, Google Sheets, existing Google Drive storage and GitHub Free. Do not evaluate or propose any alternative platform. If Google-native free capacity is insufficient, apply CAPACITY STOP; do not migrate platforms or incur cost. WP01-G04 remains OPEN for Google-native capacity monitoring, stop behaviour and evidence only.


## WP-01-G04 10-baseline density sensitivity — 2026-12-21

The capacity plan now includes a second WBS-density sensitivity applying the approved 10 baseline versions per project (50 complete baselines total), in addition to the one-baseline break-even view. Across the same ten directly modelled tables, the illustrative subtotals are 99,892 cells at 10% uniform WBS occupancy, 665,542 at 25%, 8,462,692 at 50%, 41,022,592 at 75%, and 127,223,992 at 100%. At 75%, this ten-table component alone exceeds the 20-million-cell Sheets ceiling. At 50%, the omitted 36 tables, retained histories and allocated blank grids still need to be added before any suitability conclusion.

These factors are not user-approved expected densities or forecasts. The complete workbook remains unquantified. WP01-G04 remains OPEN; no test or resource operation was authorized.


## WP-01-G03/G04 Drive document storage stress — 2026-12-21

The current document design stores each immutable revision as a new Drive file. Approved maxima imply 1,000 documents × 15 versions = 15,000 files. At the 15 MB maximum for every version, the conditional upper bound is approximately 225 GB; even one 15 MB current file per document is approximately 15 GB. A standard personal Google Account has up to 15 GB shared across Drive, Gmail and Photos, and actual PPCS headroom is unknown. An average near 1 MB across 15,000 versions would consume the entire nominal allowance before other account usage or backup headroom.

This is a stress bound, not an expected usage forecast. The earlier Cloudflare R2 comparison is historical research only and is withdrawn under DEC-052. No external storage provider may be used or further evaluated. If existing Google Drive capacity is insufficient, stop the affected operation and notify the Administrator; do not migrate files or activate billing.

Open inputs: average/upper-percentile attachment size, normal retained versions, whether each revision must be a full separate file, actual Drive headroom, and interpretation of the 15 MB limit. Preserve approved maxima until the user decides otherwise. No Drive account/storage measurement or resource operation was performed. WP01-G03/G04 remain OPEN.


## WP-01 capacity-input questionnaire withdrawn by DEC-052 (2026-12-21)

The proposed expected-density and alternative-platform questionnaire is withdrawn. Do not request speculative occupancy percentages or platform-selection permission as a condition of following the approved Google-only stack. Approved workload maxima, retention periods and the 20-concurrent-user planning assumption remain unchanged; they are not a guarantee that every theoretical maximum can coexist within the Sheets ceiling. The capacity guard must enforce actual Google capacity and stop normal operations at the applicable hard limit.


## WP-01 direction reaffirmed — Google-native stack and capacity stop (DEC-052, 2026-12-21)

The user reaffirmed the MASTER PROMPT and fixed the stack to Google Apps Script backend, Google Sheets database, existing Google Drive storage and GitHub Free source control. Alternative-platform screening is withdrawn as an active workstream; do not evaluate or propose Cloudflare, Supabase, Firebase or other platform substitutions. If actual free Google capacity is insufficient, PPCS must stop normal operations rather than migrate or incur cost.

DEC-050 warning levels remain 70%, 80%, 90%, 95% and 100%. At an applicable hard limit, CAPACITY STOP rejects all normal business operations and state-changing/background work, returns a clear stop notification and fails closed. Only a minimal static status message and safe read-only Administrator diagnostics/recovery may remain available where technically possible without the exhausted resource. No automatic deletion, retention reduction or scope change is allowed. Where a quota cannot be pre-measured, mark it unavailable and stop on the first actual quota-exceeded response.

WP01-G04 remains OPEN for implementation-ready measurement/stop design and bounded evidence within Google-native free capabilities. This direction does not authorize any live Google resource, deployment, production change or test. WP-01 exit audit and user acceptance remain mandatory before WP-02; WP-09 remains final integrated live testing and acceptance.

## WP-01-G04 Google-native capacity-stop design update (2026-12-21)

Added docs/architecture/WP-01_GOOGLE_NATIVE_CAPACITY_STOP_DESIGN.md and aligned section 21 of the capacity plan. The design defines measurable Sheets grid cells, Drive storage measurement with an owner-context restriction, Apps Script quota telemetry limits, the mandatory server-side gate, STOPPED/RECOVERY_PENDING behavior, no-retry/no-partial-operation rules, and Administrator-only recovery.

**Gate status:** Design drafted; user acceptance and later implementation/evidence remain outstanding. It is not implemented or tested. Apps Script has no general live remaining-quota counter for every service; Google-level execution failures may prevent custom stop messaging. Do not promise advance percentage alerts for opaque quotas. WP-01 remains OPEN; WP-02 remains gated by the accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance. No live Google resources, account storage or production data were accessed; no deployment or test was performed.


## 55. WP-01-G03 native identity/shared Sheets POC evidence (2026-12-21)

- Recorded the user-run three-account synthetic POC in docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md section 20 and updated the platform feasibility assessment.
- Account A (owner/allowlisted) passed identity and guarded dummy write. Account B passed identity checks; after its fingerprint was added to the POC-only allowlist, B opened the dummy workbook and verified B2:C2 while General access was Anyone with the link — Editor. Account C was denied by the POC allowlist.
- The sharing panel showed only A individually listed. B's successful workbook access depended on the accepted link-Editor setting. When General access was changed to Restricted, B's rerun returned server-call-failed/write-call-failed (writeVerified=false); this is not a pass and does not establish Restricted workbook access. The cause of the RPC failure was not established.
- The selected Sheets model is the user's accepted DEC-038/DEC-039 arrangement: execute as accessing user; Anyone-with-link Editor database; only the Web App URL intentionally distributed. Anyone who obtains the Sheet URL can bypass Web App controls and edit directly; this residual risk remains explicit.
- DEC-045 permits a Client to open a specific external repository/document link only after PPCS authorizes and displays it. Destination-side authentication/permissions remain separate. No public Drive link or automatic ACL broadening is authorized.
- **WP01-G03 disposition:** PASS recommended for bounded zero-cost feasibility. The POC is not production security certification. Session lifecycle and full Administrator-configured feature/action/project-scope enforcement transfer to WP-02. No real database sharing setting, production data, paid service or billing activation was changed or used.
- WP-01 remains OPEN. G04 capacity and G05 backup/recovery remain unresolved; G08 formal exit has not been performed. WP-02 remains gated by user acceptance of the formal WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.


## 56. WP-01-G05 backup/recovery storage measurement clarification (2026-12-21)

- Reviewed BACKUP_AND_RECOVERY_DESIGN.md, DEC-047, DEC-051, the current capacity design and official Google Drive storage references.
- DEC-047 policy is approved: weekly manual initiation, 12-week retention, RPO 7 days, RTO 2 business days, existing free Google Drive only. These remain targets; no backup/restore performance has been demonstrated.
- Corrected the measurement model: DriveApp.getStorageUsed() reports Drive-only usage, not total Google Account usage across Drive, Gmail and Photos. Drive API v3 about.get provides storageQuota.usage (total), usageInDrive, usageInDriveTrash and limit. Use it only if available/authorized at no cost and the executing user is the designated backup owner; otherwise require owner confirmation and mark aggregate headroom UNAVAILABLE.
- DriveApp File.getSize() returns 0 for Google Workspace application files, so it cannot estimate the native Sheets backup-copy size. Require owner-confirmed headroom before copy and re-measure aggregate usage after copy where available.
- Clarified retention handling: no automatic deletion. Packages reaching 12 weeks are flagged for owner review; manual deletion requires a newer verified backup and explicit confirmation of exact package(s). If no headroom and no cleanup authorization, stop the backup operation.
- Added backup isolation/consistency requirements: backup folder remains private, only the designated owner may create the central backup, ScriptLock covers cooperating PPCS writes only, direct Editors can still modify manually, and the package must fail verification if checks show inconsistency.
- **G05 remains OPEN:** no backup or restore rehearsal has run; actual owner storage headroom is unknown; a separate synthetic restore spreadsheet requires explicit user authorization. No source service, live Google resource, account measurement, deployment, production change, billing or paid service was used.
- WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 58. WP-01-G06 database setup and zero-cost source gate (2026-12-21)

- Reviewed SetupDatabase.gs, README.md, the architecture baseline, canonical physical register/dictionary, setup test scripts and the synthetic identity runbook.
- Corrected the stale SetupDatabase.gs comment to 46 worksheets and README schema count to 46 tables / 465 columns.
- Reconciled the architecture baseline with the user's confirmed Anyone-with-link Editor database arrangement, the tested signed-in Google user (ANYONE) / accessing-user (USER_ACCESSING) POC configuration, and DEC-045 external document-link authorization.
- Updated the identity runbook to show the user-run POC as partially executed; the Restricted workbook RPC failure is not a pass, and session revocation remains WP-02.
- Executed the exact SetupDatabaseSchema.test.js source in an isolated JavaScript V8 harness with in-memory repository files: PASS, 46 tables / 465 ordered headers matched the physical register and dictionary assertions passed.
- Executed the exact SetupDatabaseSharing.test.js source in the same isolated harness with mocked Drive methods: 7/7 PASS. These are mocked source tests, not real Google Drive sharing or Apps Script runtime evidence.
- **WP01-G06 disposition:** PASS for the defined source-review and isolated synthetic-evidence scope. No Google resource, deployment, real sharing change, production data, billing or paid service was used. WP-09 remains final integrated/live testing.


## 59. WP-01-G02 foundational data-integrity evidence (2026-12-21)

- Executed the exact test-script contents from five repository suites in an isolated JavaScript V8 harness, supplying repository source in memory and mocking filesystem/VM/Node assertion interfaces.
- Results: RecordValidationRules 39/39; Portfolio/Project field rules 18/18; Portfolio/Project references 19/19; composed Portfolio/Project validation 23/23; Users/Project_Members 39/39. Total 138/138 passed.
- Evidence covers generic shape, exact types/enum/date validation, unknown-field rejection, Portfolio owner and Project parent references, project-scoped project-code uniqueness, manager membership, active-user checks, membership uniqueness and historical membership handling.
- This is pure helper evidence only; no Google Sheets adapter, Apps Script runtime, authentication/session, permission catalogue enforcement, lock, persistence or audit integration was exercised.
- **WP01-G02 disposition:** PASS for the bounded foundational helper scope. No table-by-table validator expansion is authorized in WP-01.
- No Google resource, deployment, production data, billing or paid service was used. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## 60. WP-01-G01 architecture/schema reconciliation evidence (2026-12-21)

- Compared SetupDatabase.gs, PHYSICAL_COLUMN_REGISTER.md, DATA_DICTIONARY.md, PROJECT_CONTROLS_DATA_DICTIONARY.md and PHYSICAL_DATABASE_SPECIFICATION.md.
- Confirmed 46 table names and 465 ordered columns in the initializer and physical register; every table's ordered headers match exactly with zero mismatches.
- Confirmed 46 unique table definitions across the two canonical dictionaries, including Backup_Events, and 46 table entries in the physical specification.
- Confirmed target hierarchy Project → Module → Activity → Task → Sub-Task in the architecture baseline. Baseline_Dependencies is included in the current 46/465 baseline; earlier 44/444, 44/446 and 45/455 counts are historical.
- **WP01-G01 disposition:** PASS for source/document architecture and schema reconciliation. This is not a live workbook, migration, relational enforcement or Apps Script runtime test. Detailed field precision and operational validators transfer to their owning WPs.


## WP-01 open dependency and ownership disposition register (2026-12-21)

| Open item / risk | Owner | Destination / handling | Gate impact |
|---|---|---|---|
| Confirm all external Client users can sign in with a Google account; the tested Web App entry is ANYONE (signed-in Google users), not anonymous. | User | Confirm before final G03 acceptance. If Clients cannot use Google accounts, record a no-go/revisit decision within the zero-cost Google-only boundary; do not assume anonymous identity. | G03 conditional user confirmation |
| Review/accept the Google-native capacity-stop design. | User | WP-01 before G04 can pass. No alternative platform or paid service may be proposed. | G04 open |
| Actual free Google Account storage at the time of a requested backup. | User / designated backup owner | WP-02 backup service point-of-action preflight; use a no-cost aggregate Google-native measurement if available, otherwise obtain the owner's confirmation at that time. Reject before copying if storage is insufficient or uncertain; no advance screenshot/figures required. | WP-02 implementation control |
| Authorization to create a separate synthetic backup/restore workbook and perform a non-production restore rehearsal. | User | WP-02 transferred backup/recovery deliverable; do not create the resource or run the rehearsal until the user explicitly authorizes the exact free test setup. Production restore remains separately prohibited without explicit authorization. | WP-02 dependency |
| Manual review/deletion of backup packages at/after 12 weeks. | User / designated backup owner | DEC-047 and BACKUP_AND_RECOVERY_DESIGN.md section 15; no automatic deletion. Manual deletion only after newer verified backup and explicit confirmation of exact package(s). | G05 operating control |
| Opaque Apps Script service quotas cannot all be measured in advance; Google-level execution block may prevent custom status/notification. | Google platform limitation; PPCS design owner | WP-01 G04 design; mark unmeasurable quotas UNAVAILABLE and stop on actual quota errors. Verify operational behavior in WP-09. | G04 limitation documented |
| Direct spreadsheet URL can permit edits outside the Web App. | User accepted residual risk | DEC-038/DEC-039; do not distribute Sheet URL intentionally; disclose that URL secrecy is not a security boundary. | Accepted risk, not open decision |
| External repository/document destination permissions and revocation. | Client / repository or document owner | DEC-045; WP-02 authorizes link display, while destination authentication and permissions remain independently enforced by the destination. | Transfer to WP-02 / destination owner |
| Production identity sessions, logout/revocation, account lifecycle, feature/action and project-scope permission enforcement. | PPCS implementation | WP-02. | Transferred |
| Portfolio/project operations; WBS/scheduling; progress; controls; finance; reporting. | PPCS implementation | WP-03 through WP-08 respectively. | Transferred |
| Final integrated/live testing and acceptance. | User / PPCS implementation | WP-09 only, after WP-01 through WP-08 closure and their exit audits. | Reserved final gate |

This register assigns current open dependencies and risks without pretending they are resolved. A gate with a user decision or evidence dependency remains open until that dependency is satisfied.

## 63. WP-01 capacity feasibility and backup-owner evidence update (2026-12-21)

- Rechecked the live `development` branch and reconciled DEC-047/049/051 approved workload maxima, complete baseline snapshot policy, the 46-table/465-column schema, the capacity test plan and the Google-native CAPACITY STOP design.
- User reaffirmed the fixed stack and simple rule: Google Apps Script + Google Sheets + existing Google Drive + GitHub Free only; notify at approved measurable thresholds and cease normal operations at the applicable hard limit. No alternative platform, paid service, quota/storage purchase, billing activation, retention reduction or scope reduction.
- **WP01-G04 disposition: PASS for bounded documentary feasibility/design only.** The maximum-density WBS plus even one complete baseline per project exceeds the Sheets 20-million-cell ceiling before the remaining tables/history/grid are counted. This is a conditional upper-bound NO-GO, not a normal-use forecast. No expected-density assumptions are invented or requested. Actual operation remains conditional on preflight measurement; opaque quotas remain UNAVAILABLE. No runtime/capacity/concurrency test was run, and this gate is not a supported-volume guarantee.
- The earlier proposed below-95% recovery clearance was withdrawn because it was not approved. Recovery requires fresh evidence that the applicable hard-limit condition has cleared and the next projected operation fits below that limit.
- Added a precise owner evidence protocol to BACKUP_AND_RECOVERY_DESIGN.md section 16. The actual designated owner's total storage and owner/folder identity remain **NOT YET VERIFIED**; repository review cannot inspect the user's Google Account. User must provide the redacted storage figures/attestation before G05 storage verification can pass.
- No Google account, workbook, Drive folder, test resource, backup, restore, deployment, production data or billing was accessed/changed. No runtime tests were run. WP-01 remains OPEN; WP-02 remains gated by accepted formal exit audit; WP-09 remains final integrated/live testing and acceptance.


## 64. User-driven backup policy clarification (DEC-053, 2026-12-21)

- User confirmed PPCS backups will use the user's own existing free Google Drive and will always be user-driven. No automatic backup, scheduled/time-driven trigger, background backup job, automatic copy or automatic deletion is allowed.
- The user is the designated backup owner. A private folder in the user's own Drive is the destination; the initiating authenticated account must match the destination owner, and the server must enforce the authorized backup action.
- DEC-047 weekly manual initiation remains a manual target/reminder only; it is not a scheduled backup. Existing 12-week retention, 7-day RPO and 2-business-day RTO remain targets, not guarantees. User controls actual backup timing and may miss the RPO.
- The former requirement to submit separate owner identity/storage screenshots before design closure is withdrawn. Actual capacity is checked or confirmed when the user explicitly requests a backup; if insufficient or uncertain, reject before copying. DriveApp usage alone is not total Google Account usage.
- No automatic retention cleanup. Any deletion is separately user-initiated, exact-package selection, and requires a newer independently verified backup.
- The backup-owner identity/destination dependency is resolved at design level. WP01-G05 remains OPEN because the manual backup service is not implemented and a separately authorized synthetic restore rehearsal has not occurred. No account, Drive resource, backup or restore was accessed/created. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## WP-01-G05 technical dependency clarification — 2026-12-21

A fresh source inventory confirms that `Backup_Events` exists as a ten-column schema definition in `SetupDatabase.gs`, but no executable backup/restore service exists. The repository also has no production Web App entry point/API adapter or trusted production session/security layer. The current setup script is a development-only database initializer, not an application backup function.

**Implementation boundary:** the manual backup action must consume a trusted server-side identity/session and permission context. It must not trust a browser-supplied email or client-side Administrator flag. It must remain user-initiated, use the user's own private free Drive, preflight storage at request time, independently verify the copied package, and never create scheduled/background backups or automatic retention deletion. The complete implementation contract is in `docs/governance/BACKUP_AND_RECOVERY_DESIGN.md` section 18.

**Gate status:** DEC-053's owner/destination and point-of-action storage rules are resolved. G05 remains OPEN because no executable service or separately authorized synthetic restore rehearsal exists. Do not add a parallel authentication mechanism or place backup logic in the development-only initializer. The dependency between G05 implementation and the trusted session/security foundation must be explicitly dispositioned before implementation; WP-02 remains gated until the WP-01 exit decision is accepted.


## 66. DEC-054 — WP-01-G05 bounded closure and WP-02 transfer (2026-12-21)

- User explicitly approved Option B. WP-01-G05 is closed as **PASS for design/contract and dependency transfer only**; this is not implementation acceptance or operational backup/recovery readiness.
- The user-driven free-Drive backup policy and all safeguards in DEC-053 / BACKUP_AND_RECOVERY_DESIGN.md section 18 remain binding.
- Transferred the executable manual backup service and synthetic restore rehearsal to the first bounded WP-02 application-security/integration scope, after the trusted server-side identity/session and permission foundation exists.
- WP-02 must not rely on client-supplied identity or client-side Administrator state. The backup action remains explicit, Administrator-authorized and user-initiated; no automatic triggers, background backups, retries or automatic deletions.
- The synthetic restore resource/rehearsal remains subject to separate explicit authorization for the exact no-cost test setup. This approval does not create that resource or authorize production restore.
- Actual account storage is checked/confirmed only when a backup is requested; no advance storage screenshots or figures are required.
- WP-01 remains OPEN pending its other gates, formal Exit Audit and user acceptance. WP-02 remains gated until that accepted exit audit. WP-09 remains final integrated/live testing and acceptance.


## 67. Current WP-01 gate reconciliation after DEC-052 and DEC-054 (2026-12-21)

This section is the current controlling status reconciliation for the bounded WP-01 exit gates. It supersedes earlier status statements in this register that still describe G04 or G05 as open; those earlier entries remain historical evidence of the status at the time they were written.

| Gate | Current disposition | Boundary / remaining action |
|---|---|---|
| WP01-G01 Architecture/schema | PASS | Source/document reconciliation only; no live workbook, migration or runtime relational enforcement claimed. |
| WP01-G02 Foundational integrity | PASS | 138/138 isolated synthetic helper cases; no Sheets persistence, session, authorization, locking or audit integration claimed. |
| WP01-G03 Identity/data-access feasibility | CONDITIONAL — user confirmation outstanding | Bounded user-run POC evidence supports signed-in Google-account access under the accepted link-Editor arrangement. The Restricted rerun failure is not a pass. User must confirm that all intended external Clients can sign in with Google accounts. Production session lifecycle and full server-side permissions transfer to WP-02. |
| WP01-G04 Capacity/concurrency | PASS — documentary feasibility/design only | DEC-052 and the user's approved capacity-stop direction close this bounded design gate. Maximum-density stress case remains a conditional Sheets no-go; this is not a normal-use forecast, performance certification, concurrency test or supported-volume guarantee. |
| WP01-G05 Backup/recovery | PASS — design/contract and dependency transfer only | DEC-054 closes the WP-01 design/contract and transfer gate. Executable manual backup and synthetic restore rehearsal are WP-02 deliverables after trusted session/permission foundations; the exact no-cost synthetic resource still requires separate explicit authorization. |
| WP01-G06 Setup/zero-cost boundary | PASS | Source review and isolated synthetic setup/sharing checks only; no live Apps Script or Drive sharing test. |
| WP01-G07 Decisions/handover | PASS | Current decisions, accepted risks, platform limitations and transferred work have owners/destinations. G03's user confirmation remains an explicit dependency, not a silently assumed fact. |
| WP01-G08 Formal exit | NOT PERFORMED | Prepare one formal audit after G03 is resolved or explicitly dispositioned; submit the complete evidence, defects, carry-forwards and recommendation for user acceptance. |

**Current conclusion:** WP-01 remains OPEN. G04 and G05 are not current blockers within their approved bounded scopes. G03's external-Client Google sign-in confirmation remains outstanding. No formal WP-01 Exit Audit has been completed or accepted; WP-02 remains gated; WP-09 remains final integrated/live testing, verification and acceptance. Do not repeat completed evidence absent new contradictory material information.

No source implementation, Google resource, workbook, Drive access, backup, restore, deployment, production data change, billing activation or paid service was performed by this reconciliation.


## 68. DEC-055 — Client identity methods and G03 reassessment (2026-12-22)

The user clarified that external Clients do not all need Google accounts. The Administrator identifies the sign-in identity registered to each Client PPCS account and assigns its Client role and permissions. Required identity/sign-in options are PPCS-managed username/password and a verified Google account identity.

This is an authentication requirement, not automatic role assignment. Successful authentication must resolve to the exact active PPCS User_ID; the server separately enforces Client classification, project membership, role, feature/action permissions, scope and workflow state. No Gmail/email-only auto-linking or role inference is allowed.

**WP01-G03 status: OPEN — feasibility reassessment required.** The existing POC is bounded evidence for signed-in Google-account access only. It does not prove username/password-only Web App entry, anonymous deployment access, or safe Sheets access for a user without a Google identity. Assess both methods under the fixed zero-cost Google-native stack. Do not remove username/password or Google sign-in without user approval. If a path is technically infeasible, record the exact Apps Script deployment/execution constraint and present the decision to the user; do not introduce another platform or cost.

Username/password design must prohibit plaintext/reversible password storage and require a vetted salted, deliberately expensive password-hashing/KDF approach, plus reset, throttling/lockout, session expiry, logout, revocation and audit controls. No implementation or password algorithm is approved by this requirement alone.

WP-01 remains OPEN; G08 formal Exit Audit is not ready to pass. WP-02 remains gated by the accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance. No code, live Google resource, deployment, production data, billing or paid service was changed or used.


## WP-01 G03 update — DEC-055 working-reference evidence (2026-12-22)

**Status: PASS — feasibility only.** The user confirmed that the previously supplied working Google Apps Script program can be opened without signing into Google and that a registered username/password authenticates when the credential information is saved in the program's database. The prior user-run Google-account POC remains separate evidence for the Google sign-in option. The source files `Security.gs` and `index.html` were retrieved from conversation files and inspected.

The working reference demonstrates a viable pattern for username/password-only entry on the fixed Google Apps Script + Google Sheets stack. Google's official deployment configuration supports `ANYONE_ANONYMOUS` access and `USER_DEPLOYING` execution. Exact settings of the reference deployment have not been independently inspected; PPCS has not been deployed or live-tested. Under deployer execution, password authentication and every subsequent protected request must use a server-side database-backed session resolving to the active PPCS `User_ID`; do not depend on the anonymous visitor's Google email.

**Transfer to WP-02 (not WP-01 implementation):** reuse the working program as the reference for database-backed credentials, password derivation, session-token handling, expiry/revocation, audit, central API dispatch and dual sign-in UI. Adapt the model to PPCS canonical identities, explicit Google identity links, Administrator-controlled Client role/permissions, project scope and the canonical database initializer. Independently verify KDF design, concurrent throttling/lockout, session lifecycle, browser token/XSS risk, Google token verification and complete per-route server-side authorization. The reference's email-based Google identity mapping, custom KDF implementation/parameters and browser `sessionStorage` bearer token are not approved as drop-in PPCS controls.

This G03 pass does not certify PPCS security, live deployment, private Drive document delivery or integrated operation. The Restricted-workbook POC RPC failure remains unresolved and is not a pass. WP-01 remains open until all other exit criteria and formal user-accepted Exit Audit are complete; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 70. Controlling WP-01 gate reconciliation and Exit Audit submission (2026-12-22)

This section is the current controlling WP-01 status and supersedes earlier current-status summaries in this file and other WP-01 documents wherever they conflict. Earlier entries remain historical evidence of the state at the time they were written. In particular, the G03 conditional statements in sections 67–69 and the 2026-12-21 gate table are superseded by the user-confirmed working-reference evidence in section 69 and the consolidated audit in `WP-01_EXIT_AUDIT_TEMPLATE.md`.

| Gate | Current disposition | Evidence boundary / carry-forward |
|---|---|---|
| WP01-G01 Architecture/schema | PASS | Source/document reconciliation: 46 canonical tables and 465 ordered columns; initializer and physical register headers matched with zero mismatches; no live workbook, migration or runtime relational enforcement claimed. |
| WP01-G02 Foundational integrity | PASS | 138/138 isolated synthetic helper cases. No Sheets persistence, session, authorization, locking or audit integration claimed. |
| WP01-G03 Identity/data-access feasibility | PASS — bounded feasibility only | User directly confirmed the working reference accepts username/password without Google sign-in when credentials are registered in its database; inspected reference source supports that flow. Separate three-account POC supports only its tested signed-in Google path. No PPCS deployment, live identity integration or production security certification. Implementation/adaptation transfers to WP-02. |
| WP01-G04 Capacity/concurrency | PASS — documentary feasibility/design only | DEC-052, capacity model and CAPACITY STOP design recorded. Maximum-density workload plus a complete baseline exceeds the Sheets 20-million-cell ceiling; conditional upper-bound NO-GO, not a normal-use forecast. No runtime performance/concurrency test or supported-volume guarantee. |
| WP01-G05 Backup/recovery | PASS — design/contract and dependency transfer only | DEC-053/054 approved user-driven private free-Drive backup contract and transfer. Backup service and synthetic restore rehearsal are WP-02 deliverables after trusted session/permission foundation; separate explicit authorization for the exact no-cost test resource remains required. |
| WP01-G06 Setup/zero-cost boundary | PASS — source review and isolated synthetic checks only | Setup/schema reconciliation and mocked sharing-helper checks (7/7); no live Apps Script runtime, Google sharing change, workbook setup or production operation. |
| WP01-G07 Decisions/handover | PASS | Decisions, accepted risks, platform limitations, unresolved dependencies and work-package destinations are recorded. Remaining operational dependencies are explicitly assigned to WP-02 or later WPs; none is an unassigned WP-01 gate blocker. |
| WP01-G08 Formal exit | PREPARED — awaiting user acceptance | One consolidated bounded Exit Audit is recorded in `WP-01_EXIT_AUDIT_TEMPLATE.md`. WP-01 remains OPEN until the user explicitly accepts it. |

**Audit recommendation:** PASS for WP-01's bounded architecture/database foundation, source/schema reconciliation, foundational integrity, zero-cost feasibility/design and dependency-transfer scope, subject to the user's explicit acceptance of the consolidated Exit Audit. This is not acceptance of implementation, live Google testing, production security, runtime performance, backup/restore operation or final system behavior.

**Unresolved risks and carry-forwards:** (1) the accepted Anyone-with-link Editor spreadsheet model allows anyone obtaining the Sheet URL to bypass PPCS and edit directly; the URL must not be distributed as a security boundary; (2) the Restricted-workbook B POC rerun failed at the RPC layer and remains unexplained; the selected link-Editor design is the bounded feasibility basis; (3) Apps Script opaque quotas and platform-level execution blocks cannot always be pre-measured or custom-notified; (4) the maximum-density workload cannot coexist within the Sheets hard ceiling and actual operations must preflight and stop; (5) the reference authentication code is not drop-in or security-certified; (6) private Drive document delivery/destination permissions remain separately constrained; (7) executable backup and synthetic restore remain WP-02 work and require separate authorization for a no-cost test resource.

**Handover:** WP-02 receives authentication/session/permission implementation using the supplied working program as a reference, Google identity linking, client/project/action authorization, document-link enforcement, and manual backup/restore implementation after the trusted security foundation. WP-03 through WP-08 retain their existing bounded functional scopes. WP-09 remains final integrated/live testing, verification and acceptance. No WP-02 work may be treated as formally started until this audit is explicitly accepted by the user.

No application code, Google resource, account, workbook, Drive folder, backup, restore, deployment, production data or billing was changed/accessed. No tests were run in this reconciliation. No cost incurred.


## 71. User acceptance — WP-01 closed; WP-02 authorized (2026-12-22)

The user explicitly accepted the consolidated WP-01 Exit Audit in section 70 of `WP-01_EXIT_AUDIT_TEMPLATE.md`. **WP-01 is CLOSED** for the bounded scope and evidence stated in that audit. **WP-02 is authorized to start** under its existing approved security/identity scope; this authorization does not mean its implementation or tests are complete.

This section is the current controlling work-package status and supersedes earlier statements in this register that WP-01 remains open or WP-02 remains gated. Historical entries remain as evidence of their original status. WP-01 carry-forwards remain assigned, not erased: reference authentication adaptation and security verification, full server-side identity/session/permission enforcement, external-link authorization, and manual backup/restore implementation after the trusted security foundation. Creation of the separate synthetic restore resource/rehearsal still requires the user's explicit authorization for the exact no-cost test setup.

WP-02 must remain within its documented scope and use the supplied working `Security.gs` and `index.html` as reference material rather than rebuilding authentication. Do not use the reference's email-only identity mapping, custom KDF parameters or browser `sessionStorage` bearer token as approved drop-in controls. WP-09 remains the only stage for final integrated/live testing, verification and user acceptance. All zero-cost, single-`development`-branch and no-production-change-without-explicit-authorization rules remain binding.

No application code, Google resource, account, workbook, Drive folder, backup, restore, deployment, production data or billing was changed/accessed by this acceptance record. No tests were run. No cost incurred.


## 72. WP-02 scope baseline and repository inventory (2026-12-22)

WP-02 is now IN PROGRESS. Its bounded scope, deliverables, exit gates and exclusions are defined in `docs/security/WP-02_SECURITY_IMPLEMENTATION_PLAN.md`. This section is the controlling WP-02 scope baseline. Do not expand the package into unrelated application modules or repeat WP-01 evidence.

Repository-wide inventory confirms that the canonical identity, session, role, feature/action, membership and audit tables already exist in `SetupDatabase.gs`; the detailed Administrator permission model exists; and the existing POCs are feasibility probes only. No root-level PPCS application `Security.gs`, `Code.gs` or `Index.html` exists in the repository. The user's supplied working authentication reference is available as reference material but is not a PPCS production module.

**Design gaps before implementation:** the canonical initializer has no `Auth_Credentials` table despite the approved username/password method; the `Auth_Sessions` record does not yet identify the authentication method or linked Google identity; the reference's email-only Google mapping, old role/module matrix, dynamic table creation, 120,000-iteration custom PBKDF2 routine and browser bearer-token storage cannot be copied unchanged. A compatible no-cost password KDF and production-grade Google ID-token signature-verification approach must be selected and reviewed before protected authentication code is implemented.

WP-02 proceeds through offline/code-level design and synthetic verification only. No new Apps Script project, OAuth client, spreadsheet, Drive folder, deployment, sharing change, backup or restore is authorized by this scope entry. The separate synthetic restore resource remains subject to explicit authorization. WP-09 remains the final integrated/live testing and acceptance stage.


## 73. WP-02 security research update (2026-12-22)

The KDF and Google identity verification approaches remain design items, not approved implementation choices. The current OWASP password-storage guidance recommends Argon2id or PBKDF2-HMAC-SHA256 at 600,000 iterations. Apps Script V8 lacks Web Crypto `crypto`/`SubtleCrypto` and the documented Utilities service has no native password KDF. A pinned vendored `@noble/hashes` PBKDF2-HMAC-SHA256 build is a candidate for offline review only; its independent audit was on v1.0.0, not the current 2.5.x line. The reference's 120,000-iteration routine remains rejected for direct adoption.

For Google sign-in, evaluate Google's authorization-code flow: receive a one-time code in the browser, exchange it server-side with Google over HTTPS using a server-held client secret, then validate state/nonce and returned ID-token claims and map by stable `sub`. Google documents the direct server-to-server exchange as a trusted Google response and labels `tokeninfo` as debugging-only. Apps Script callback compatibility and the availability of an already-authorized OAuth client remain unverified. Do not create/alter OAuth credentials or Google Cloud resources without separate explicit authorization and no-cost confirmation. Do not adopt `jsrsasign`, which is end-of-support.

See section 13 of `docs/security/WP-02_SECURITY_IMPLEMENTATION_PLAN.md` for the controlling research detail. No dependency, OAuth client or live resource was created or changed.


## 74. Session close — WP-02 paused at user's request (2026-12-22)

The user requested a pause and continuation tomorrow. **WP-02 remains IN PROGRESS** at the repository inventory, bounded design and initial security-method research stage. This is a session pause only; it is not WP-02 closure, acceptance, suspension of its approved scope, or authorization to advance to WP-03.

### Completed in this session
- Reconfirmed WP-01 Exit Audit acceptance and WP-01 closure recorded in the controlling documents.
- Rechecked the repository-wide `development` tree and identified the canonical identity/session/role/permission/membership/audit schema, Administrator permission model and existing synthetic POCs.
- Recorded the absence of a root-level PPCS application `Security.gs`, `Code.gs` or `Index.html` in the current repository inventory; the user's supplied working reference remains separate reference material.
- Created the bounded WP-02 plan with explicit scope, exclusions, nine exit gates, schema gaps, security requirements and authorization boundaries.
- Recorded initial candidate research for password KDF and Google identity verification. Neither approach is approved for implementation yet.

### Outstanding next actions
1. Recheck live branch heads and target file SHAs at the next session.
2. Finalize the minimal additive credential/session schema contract against the canonical physical register and initializer.
3. Complete offline evaluation of the pinned `@noble/hashes` PBKDF2 candidate, including test vectors and Apps Script execution-time feasibility; do not weaken the KDF.
4. Establish whether Google Identity Services authorization-code flow can be safely integrated with Apps Script without creating/altering a Google credential/resource; if not, report the exact blocker.
5. After the design gates are defensible, implement the bounded security services and verify each protected route. Preserve the user's supplied working reference as the starting reference, not as a drop-in module.

No source code or database schema was changed in this session. No tests were run. No Google resource, account, workbook, Drive folder, OAuth client, deployment, backup, restore, production data or billing was accessed/changed. No cost incurred. WP-09 remains final integrated/live testing and acceptance.

**Resume authority:** continue WP-02 within its already accepted scope; no new user decision is required unless a specific resource, cost, deployment or production authorization becomes necessary. See `docs/governance/SESSION_HANDOFF.md` section 74.
