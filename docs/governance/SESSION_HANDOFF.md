# PPCS Session Handoff

**Last updated:** 2026-12-21  
**Only programme branch:** development  
**Current work package:** WP-01 — Architecture and Database Foundation  
**Overall status:** Design in progress; no exit approval

## 1. Repository state

Repository: https://github.com/ruffledel20-blip/PPCS-VRT

- `development`: the only branch to be used for all programme documents and source-code work.
- `main`: existing inactive branch; do not use it for programme work or create parallel branches.
- The repository still lists both branches; no branch was deleted or renamed.
- Application deployment: none.
- Production data access or changes: none.
- Paid services activated: none.

## 2. Design documents added or refined

- Architecture baseline.
- Selectable progress calculation framework (`docs/architecture/PROGRESS_CALCULATION_FRAMEWORK.md`).
- Administrator-configurable permission model (`docs/security/ADMINISTRATOR_PERMISSION_MODEL.md`).
- Logical database schema, including Baseline_Items and Baseline_Approvals, proposed approval transitions and proposed EVM rules.
- Core data dictionary, including baseline snapshot fields and initial PV/EV/AC/SV/CV/SPI/CPI definitions.
- Project controls and finance data dictionary.
- External Google sign-in security proof-of-concept plan.
- Zero-cost and resource constraint register.
- Backup and recovery design.
- WP-01 Exit Audit template, updated with baseline, approval and EVM acceptance criteria.
- Work package control register and decision log.

## 3. Confirmed programme requirements

- Support internal and external Clients using their own Google accounts.
- Target hierarchy: Project → Module → Activity → Task → Sub-Task.
- Strict zero-additional-cost policy.
- No production deployment or data changes without explicit user authorization.
- Preserve stable IDs and historical records.
- Document a Work Package Exit Audit before advancing to the next WP.
- Live testing and validation take place only at the end in WP-09, after WP-01 through WP-08 have passed their exit gates. Earlier isolated non-live checks are permitted.
- Use only the `development` branch; do not create or use parallel branches.

## 4. User design decisions recorded on 2026-12-21

- One organization, multiple portfolios and projects.
- Selectable progress methods: duration, quantity, manual percentage, manually assigned weights, automatic weighted calculation and other documented methods. Formula and mixed-method design remains open.
- Recommended financial scope accepted as the programme direction: approved budgets/baselines, actuals, commitments, forecast final expenditure and valid cost performance indicators.
- Client access is view-only and Administrator-configurable by feature/tab and user; server-side enforcement is mandatory.
- Personal Google account is the intended application owner, subject to security and zero-cost feasibility.
- Project Lead manages assigned projects and permitted create/add/edit/delete/archive/review/approve actions; Management has global read-only view by default; Team Members may log/submit and edit records before approval.
- Project calendar supports configurable working days and holidays.
- Missing/invalid required weights must not be replaced with assumed equal weights.
- Project Leads and Administrators may approve actual-cost adjustments, subject to explicit server-side permission and audit controls.
- Backup and recovery are manually initiated by the user; production restoration still requires explicit authorization.
- Full details: `docs/governance/USER_DESIGN_DECISIONS_2026-12-21.md`.

## 5. Current continuation work — selectable progress and permissions

- Added `docs/architecture/PROGRESS_CALCULATION_FRAMEWORK.md` covering duration, quantity, manual percentage, manually weighted and automatically weighted methods; selection scope, formulas, mixed-method roll-ups, input validation, history and Earned Value limitations.
- Added `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md` covering Administrator-configurable per-user feature/action permissions, reusable role templates, scoped overrides, deny precedence, Client view-only safeguards, project boundaries and access audit.
- Extended the data dictionary and logical schema with progress-method assignment, observation and calculation-history entities, plus feature/action/permission catalogues, user roles, per-user overrides and access audit.

## 6. WP-01 progress in this session

1. Rechecked the repository and confirmed the programme branch head and current branch list.
2. Defined proposed baseline status transitions: Draft → Submitted → Approved/Rejected, with Submitted → Withdrawn; rejected and withdrawn versions are terminal.
3. Proposed separation of duties: Project Lead submits; designated Management approver decides; submitter cannot approve their own baseline. This remains subject to WP-02 permission design and user approval.
4. Defined a proposed straight-line working-day PV allocation method using the approved project calendar.
5. Defined initial EVM formulas: EV = baseline cost × validated physical progress; AC = eligible actual-cost transactions; SV = EV − PV; CV = EV − AC; SPI = EV/PV; CPI = EV/AC, with zero-denominator handling.
6. Added a rule to budget only leaf-level cost accounts, avoiding parent/child double counting.
7. Defined proposed progress entry at leaf work items, weighted roll-ups through immediate children, and explicit handling for missing weights, blocked work and approved cancellations.
8. Clarified proposed project-calendar boundaries for PV, including inclusive working days, same-day activities and rejection of invalid non-working-day dates.
9. Defined proposed actual-cost adjustments as signed, linked to an original Actual transaction, and included in AC only after approval; commitments and unapproved adjustments remain excluded.
10. Added project calendar and holiday data definitions, and documented non-live weighted-progress and Actual Cost adjustment examples.
11. Updated the decision log, WP-01 exit audit and work package register. Proposed rules remain unapproved.

## 7. Remaining WP-01 work

1. Obtain user/design confirmation of baseline approval authority and transition rules.
2. Confirm whether straight-line PV is appropriate for the intended project types or whether non-linear time-phased profiles are required.
3. Finalize portfolio/project ownership and cardinality; current user direction is one organization with multiple portfolios and projects.
4. Prove external Google identity verification and server-side project authorization with synthetic accounts.
5. Validate Apps Script quotas, Sheets capacity and concurrent writes through non-live feasibility checks.
6. Resolve Drive document access isolation for external Clients.
7. Define the manual backup/restore process, verification checklist and storage safeguards; the user initiates backup and recovery.
8. Review the proposed initial progress policy (parent manual override, weighting bases, quantity approval, duration-only treatment, cancelled/incomplete children) and settle the method catalogue. Execute the synthetic cases against application code later as non-live checks before WP-01 exit.
9. Finalize the detailed feature/action catalogue, scope rules, multi-role conflicts, user-level override rules and administrative safeguards; prepare WP-02 implementation after WP-01 exit.
10. Resolve the baseline approval authority and self-approval/separation-of-duties rule against the user's Project Lead approval direction.
11. Complete and obtain acceptance of the formal WP-01 Exit Audit.

## 8. Security and implementation caution

The external Google sign-in approach remains unproven. Do not implement a production authentication flow based only on an assumed Apps Script active-user email value. Do not trust browser-supplied email, role or project access. Do not store passwords or identity tokens in Sheets or repository files.

## 9. Next recommended activity

Continue WP-01 by validating the selectable progress formulas with synthetic non-live examples, reconciling the permission model and role/membership schema, and resolving remaining identity, capacity, document-isolation and backup questions. Do not start WP-02 before the WP-01 exit audit is completed and accepted. Do not conduct live testing or final validation before WP-09.

## 10. Source code delivery

No application source files have been generated yet. Begin source-code work when the foundational schema and security design are sufficiently stable. Deliver complete functional files with plain-language setup instructions and synthetic test data.


## 11. WP-01 calendar and scheduling work completed in this session

- Reverified `development` branch head before changes: `7105000814edc127b227b17de92d7481136e1aec`; the branch list remains `development` and inactive `main`.
- Reviewed the existing calendar, holiday, dependency, baseline and work-item schema to avoid duplicate structures.
- Added `docs/architecture/PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md` covering calendar versioning, time zones, working-day and elapsed duration, date calculations, FS/SS/FF/SF dependency constraints, lag, cycle prevention, parent summary dates, baseline preservation and synthetic design cases.
- Added WP-01 acceptance criterion AC-23 and updated the schema, data dictionary, architecture baseline, work package register and decision log references.
- All new scheduling rules are proposed and await user review. Synthetic examples are design checks only, not executed application tests. No source code, live testing, deployment or production data changes occurred.

## 12. Next WP-01 actions

1. Obtain user review of the six open calendar/scheduling decisions in the design document.
2. Reconcile calendar/dependency additions into final column-level schema and baseline snapshot definitions.
3. Continue outstanding identity, Sheets capacity/concurrency, Drive isolation and backup feasibility design.
4. Complete and obtain acceptance of the formal WP-01 Exit Audit before WP-02. Keep live testing and final validation in WP-09 only.



## 13. Platform and identity feasibility research update

- Reverified development at the start of this continuation: head 18df0af8a6078bd76a8a13e01588365cba800b14.
- Reviewed the security proof-of-concept plan, Administrator permission model, cost register and backup design.
- Reviewed current official Google documentation on Apps Script execution identity, Session email availability, Google ID token verification, Apps Script quotas, Sheets API limits and personal-account storage.
- Added docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md and updated the security POC plan, architecture baseline, cost/resource register, WP-01 exit audit and decision log.
- Finding: owner execution may not expose visitor email; accessing-user execution uses visitor authority and does not automatically give safe access to central data. Token verification must be server-side; tokeninfo is a debugging endpoint. Identity and project/document isolation remain unproven.
- Current published quota guidance includes a six-minute ordinary Apps Script execution limit and 30 simultaneous executions per user; Sheets API request quotas apply. Personal-account storage up to 15 GB is shared across Drive, Gmail and Photos. These are constraints, not PPCS capacity proof.
- No deployment, test, production access, paid service or source-code creation occurred.

## 14. Next WP-01 actions

1. Design a supported zero-cost server-side Google identity verification/session approach; do not rely on active-user email in owner mode or tokeninfo as production verification.
2. Define how external Client data and Drive files remain isolated without sharing the central spreadsheet or internal folder.
3. Ask the user for expected scale only when required to establish a realistic synthetic capacity test; no scale limits should be invented.
4. Reconcile manual backup storage with the actual free storage remaining in the owner's account; do not purchase additional storage.
5. Continue other WP-01 closure work and keep AC-24 to AC-26 pending until evidenced.
6. Complete and obtain acceptance of the WP-01 Exit Audit before WP-02. WP-09 remains the only live/integrated testing stage.


## 15. WP-01 document access isolation design update

- Rechecked the existing `development` branch and inspected the existing schema, data dictionary, architecture, security POC, backup design, exit audit and tracking records before adding the document design.
- Added `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md`.
- Proposed Project_Documents, Document_Versions and Document_Access_Events logical structures; defined private Drive storage, immutable revisions, explicit Client visibility and server-side authorization for every document operation.
- Added synthetic design scenarios DOC-SEC-01 through DOC-SEC-15 and a POC evidence checklist. These are not executed tests.
- Added WP-01 acceptance criterion AC-27. It remains Pending.
- Blocking issues remain: secure external identity and server-mediated file delivery have not been proven under the proposed Apps Script deployment model. Do not expose Drive links, share central folders with Clients or use browser-supplied identity as a shortcut.
- No application source code, POC, deployment, live test, production data operation or paid service was used.
- WP-01 remains open; WP-02 must not start before the formal WP-01 Exit Audit is completed and accepted. WP-09 remains the final integrated/live validation stage.


## 16. WP-01 user database and membership/role reconciliation

- Rechecked the development branch and reviewed the existing Users, Project_Members, User_Roles, User_Permission_Overrides and Administrator permission design before changing the model.
- Clarified the user data model: Users stores PPCS profile/account status; User_Identities links a verified external provider subject to the PPCS User_ID; User_Status_History preserves account lifecycle changes.
- Corrected the logical relationship so Project_Members records membership only and does not contain Role_ID. User_Roles remains the separate role-assignment table; permission overrides remain separately scoped per user.
- Email is contact/lookup information only, not a permanent identity key or proof of authentication. Do not link accounts solely by matching email.
- No password, raw ID token, access/refresh token or secret is stored in Sheets.
- Updated the database schema, data dictionary, Administrator permission model and decision log. All identity/linking rules remain proposed pending a secure zero-cost identity proof.
- No source code, POC, deployment, live test or production data operation occurred. WP-01 remains open; AC-24 and other security gates remain Pending.


## 17. WP-01 manual backup/recovery design update

- Expanded the backup design to define a user-initiated backup package, private manifest, verification checklist, test-location restore process and explicit production-restore gate.
- Added proposed Backup_Events metadata to the schema and data dictionary.
- No automatic backup or deletion is proposed; the user initiates backup/recovery. Frequency, retention duration and recovery objectives remain open for user decision.
- Added AC-29 to the WP-01 exit audit. It remains Pending until a non-live restore is demonstrated. No backup/restore has been performed.


## 18. WP-01 canonical schema reconciliation update

- Rechecked the existing development branch and compared the branch head with the previously verified session head before editing; the branch was unchanged.
- Reviewed the logical schema, core data dictionary, project-controls dictionary, progress framework, scheduling design and WP-01 exit audit.
- Found inconsistencies: duplicate Project_Documents definitions; dependency lag expressed as a potentially negative decimal in the dictionary despite the scheduling rule; version/time-zone fields missing from the compact calendar inventory; role/feature/action/override tables absent from the main inventory; and a legacy Progress_History concept overlapping the newer observation/calculation-history model.
- Updated DATABASE_SCHEMA.md, DATA_DICTIONARY.md and PROJECT_CONTROLS_DATA_DICTIONARY.md to establish canonical structures and mark superseded definitions.
- Added AC-30 for full canonical schema consistency. It remains Pending pending final review.
- No application source code, POC, live testing, deployment, production data operation, backup/restore operation or paid service was used.
- WP-01 remains open. WP-02 is gated by the formal accepted WP-01 Exit Audit; WP-09 remains the final integrated/live testing stage.


- Further normalized the permission model: the former generic Permissions table is superseded by Feature_Catalog + Action_Catalog + Permission_Catalog. Role_Permissions and User_Permission_Overrides reference the single canonical Permission_ID. AC-30 remains Pending.


## 19. WP-01 project-controls schema reconciliation

- Rechecked the active development branch before continuing; no commits had appeared since the prior verified handoff, and main remains inactive.
- Aligned the main schema inventory fields for Risks, Issues, Deliverables, Deliverable_Reviews, Change_Requests, Budgets, Cost_Transactions and Project_Reports with the project-controls dictionary.
- Added explicit Milestones and Backup_Events field definitions to the core data dictionary.
- Recorded an unresolved approval-policy conflict: the baseline design reserves approval to designated Management, while the wider permission model allows project-record approvals to be explicitly assigned to Project Leads. Baseline approval authority must be confirmed; no assumption made.
- AC-30 remains Pending. WP-01 remains open. No application source code, POC, live test, deployment, production data operation, backup/restore execution or paid service used.


## 20. WP-01 cross-table relationship and integrity review

- Rechecked development branch before work; it was unchanged from the last verified commit, with main still inactive.
- Removed the obsolete Progress display/source field from Task and Sub_Task dictionary definitions. Progress inputs remain in Progress_Observations and calculated outputs/history remain in Progress_Calculation_History.
- Added Project_ID to Dependencies and documented that both typed endpoints must belong to that same project.
- Added detailed cross-table rules for the Project → Module → Activity → Task → Sub-Task chain, user membership and scoped roles, permission scopes, polymorphic references, calendars/holidays, baselines, progress, documents, budgets/costs, deliverable reviews and historical records.
- Explicitly documented Sheets foreign-key and multi-sheet transaction limitations; LockService alone is not transactional. Added AC-31, pending design and isolated synthetic platform evidence.
- Recorded open decision on mandatory Portfolio_ID and Project_Code uniqueness scope. Recommended one portfolio per project and organization-wide unique project codes, but awaiting user confirmation.
- No source code, POC, tests, live validation, deployment, production data operation, backup/restore execution or paid services used. WP-01 remains open; WP-09 remains final live testing/acceptance.


## 21. WP-01 Google Sheets capacity and concurrency review

- Rechecked branch list and current head before work; development matched the last verified commit and main remained inactive.
- Reviewed current official Google limits: Sheets now has a 20-million-cell-per-spreadsheet hard ceiling; Sheets API per-minute quotas, payload guidance and request timeout apply; Apps Script execution and simultaneous-run limits apply; LockService serializes code sections but does not make multiple sheet writes transactional.
- Updated COST_AND_RESOURCE_REGISTER.md, WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md and WP-01_ARCHITECTURE_BASELINE.md with current limits and candidate safeguards.
- Candidate safeguards: batch operations, bounded ranges, server-side pagination, private owner-only data sheets, short critical-section locks, operation journal, idempotent retries, compensation/recovery for partial updates, bounded retry/backoff and operational thresholds below the hard ceiling.
- Added AC-32 to WP-01 exit audit. Pending until expected workload is established and isolated synthetic capacity/interrupted-write tests provide evidence.
- Corrected DATA_DICTIONARY.md stale Progress field note and consolidated duplicate Backup_Events definitions into one canonical proposed definition.
- Open question remains expected users, concurrent sessions, portfolios/projects, WBS rows, history, transactions and document volumes. No capacity promise inferred from product limits.
- No source code, POC, test deployment, live validation, production access, backup/restore execution, paid service or billing activation used. WP-01 remains open; WP-09 remains final live validation/acceptance.


## 22. WP-01 workload sizing and capacity test plan

- Rechecked development branch before work; branches remain development and inactive main, with no unreviewed branch divergence.
- Created docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md.
- Defined workload inputs for low, expected and peak user, portfolio, project, WBS, progress, baseline, controls, finance, reports, documents, versions, access events, attachment size and retention scenarios.
- Defined row/cell sizing equations and the minimum canonical table inventory to count.
- Defined isolated synthetic test stages: schema sizing, single-user baseline, data growth, concurrent reads, concurrent writes, interrupted multi-step writes, transient/quota failures, retention growth and test restore.
- Defined measurements and pre-approved pass/fail thresholds; no numeric thresholds or user capacity assumptions were invented.
- Reinforced zero-cost safeguards, dummy-only resources, no production access/deployment, and WP-09 reserved for final live testing/acceptance.
- Workload assumptions remain unprovided; no row/cell estimate, test environment or capacity test has been completed. AC-32 remains Pending.


## 23. WP-01 operation journal and interrupted-write design

- Reviewed the workload/capacity plan against the actual schema inventory and found that the previously proposed operation journal was referenced conceptually but had no canonical table definitions.
- Added Operation_Journal and append-only Operation_Events to DATABASE_SCHEMA.md and DATA_DICTIONARY.md.
- Defined idempotency key, actor and project scope, allowlisted operation/step codes, controlled states, timestamps, schema version, safe diagnostic fields, affected internal record references and recovery flags.
- Prohibited secrets, tokens, full request payloads and document contents in journal records.
- Defined the critical limitation: the journal detects partial operations and supports controlled recovery; it does not make multiple Sheets writes atomic. Recovery must not overwrite newer unrelated changes.
- Updated workload sizing and synthetic test coverage to include journal rows/events, retries, conflicting idempotency keys, interruptions after each step and recovery.
- Added AC-33; Pending until isolated synthetic evidence demonstrates safe interruption/retry/recovery.
- No source code, test environment, tests, production data access, deployment or paid service used. WP-01 remains open; WP-09 remains final live testing and acceptance.


**Follow-up verification correction:** The workload test plan's canonical table inventory now explicitly lists Operation_Journal and Operation_Events rather than a generic proposed journal reference.


## 24. WP-01 identity and private document-delivery feasibility review

- Rechecked development branch before work; branches remain development and inactive main. The branch matched the prior verified handoff before this session's documentation changes.
- Created `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md` based on current official Google documentation.
- Confirmed Google's server-side ID-token requirements: signature verification with rotating public keys, audience, issuer and expiry validation; stable identity uses `sub`, not email. Tokeninfo is a debugging endpoint and is not accepted as the production verifier.
- Identified a critical integration question: GIS documents double-submit-cookie CSRF protection, while Apps Script's documented web-app event object exposes request parameters and POST body but no general incoming-header interface. The POC must prove CSRF enforcement; no shortcut is approved.
- Reconfirmed that owner-executed Apps Script may not expose the visitor's active email, while user-executed mode runs under visitor authority and does not automatically grant safe central data access.
- Reviewed file transfer: ContentService is textual; `google.script.run` supports strings/objects but not arbitrary binary Blob return values and is asynchronous. Bounded Base64 server-mediated transfer is only a small-file experiment, not a production decision.
- Updated SECURITY_POC_PLAN.md, WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md, WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md and WP-01_EXIT_AUDIT_TEMPLATE.md.
- AC-24, AC-25, AC-27 and AC-28 remain Pending. No POC, source code, deployment, production data access, live test, billing activation or paid service used. WP-01 remains open; WP-09 remains final live testing and acceptance.


## 21. User-preferred Web App and spreadsheet sharing arrangement (2026-12-21)

- User prefers the PPCS Web App to be accessible to anyone with its link.
- User is willing to configure the Google Sheets database as Anyone with the link — Editor, while not intentionally distributing the spreadsheet URL to application users.
- This is recorded as a design preference only. No Google sharing setting has been changed and no production sharing configuration is approved.
- A public Web App URL does not authenticate a visitor. Protected data remains subject to verified identity and server-side per-operation authorization.
- Anyone who obtains an Editor-enabled spreadsheet URL can bypass PPCS and directly modify the database. Not intentionally distributing the URL is not an access-control mechanism. The user has not explicitly accepted this as a production risk exception.
- The preference applies only to the database, not Drive document storage. Drive files/folders remain private.
- Added DEC-025 and AC-34; AC-34 is Pending. Updated architecture, identity/document-delivery, document-isolation, security POC and cost/resource records.
- No actual sharing settings, synthetic test resources, production data, deployment or paid services were changed or created.
- Continue WP-01; do not start WP-02 until the formal WP-01 Exit Audit is complete and accepted. WP-09 remains the final integrated/live testing and acceptance stage.
## 22. Apps Script Web App access-level distinction (2026-12-21)

- Official Google documentation confirms `ANYONE` means any logged-in Google user, while `ANYONE_ANONYMOUS` includes visitors who are not signed in.
- `USER_DEPLOYING` and `USER_ACCESSING` are separate execution identity choices and have different central-data access implications.
- "Anyone with the link" is not precise enough to select anonymous versus Google-account-gated access. Do not assume; assess both in a free, isolated synthetic feasibility exercise where possible.
- Neither entry setting authenticates a PPCS account or authorizes project records. Server-side verified identity, membership and feature/action permission remain mandatory.
- Added DEC-026 and AC-35 (Pending); updated architecture, identity feasibility, security POC and WP-01 Exit Audit.
- No deployment, Google setting change, production data access or paid resource was used.


## 23. Repository-only WP-01 security probe scaffold (2026-12-21)

- Rechecked the current `development` head and branch list before work; only `development` and inactive `main` exist. The current branch head initially matched the previously recorded commit.
- Inspected the full repository tree and current WP-01 handoff, security POC plan, work package register, exit audit, architecture baseline and cost register. No application source or existing security probe code was present; avoided duplicating existing design documents.
- Added `poc/security-identity/README.md`, `Code.gs` and `Index.html` on `development`.
- The scaffold is deliberately non-production: static page, fixed server communication check and a POST request-shape diagnostic that never logs, stores or echoes request values. It has no Sheets/Drive access, authentication, authorization, token verification, session or document-delivery logic. It cannot inspect cookie headers or prove GIS double-submit-cookie CSRF.
- Added WP01-D11 and AC-36 to `WP-01_EXIT_AUDIT_TEMPLATE.md`; updated `SECURITY_POC_PLAN.md`, `WORK_PACKAGES.md` and `COST_AND_RESOURCE_REGISTER.md`.
- Status: source files prepared but not deployed or executed. No Apps Script project, OAuth client, spreadsheet, Drive folder or deployment created. No Google sharing settings changed. No production data accessed. No paid service or billing activation used.
- AC-36 remains Pending; AC-24, AC-25, AC-27, AC-28, AC-34 and AC-35 remain Pending. WP-01 remains open; WP-02 must not start before the formal exit audit is completed and accepted. WP-09 remains the final integrated/live testing and acceptance stage.
- Next: perform source-level review of the probe and identify the next safe feasibility step. Do not create Google resources or deploy until the exact setup is confirmed free and any required authorization is obtained. Do not transmit real or synthetic identity tokens until a secure CSRF and token-verification path has been established.

## 24. WP-01 security probe source review and evidence template (2026-12-21)

- Reverified `development` against the prior recorded head before work; it was identical. Branch list remains `development` and inactive `main`.
- Reviewed the synthetic Apps Script probe source, its README and the security POC plan. Corrected an ambiguity: Apps Script's event parameter map observation does not establish whether a named parameter originated in the POST body or URL parameters.
- Updated `poc/security-identity/Code.gs` to use the explicit field name `csrfFieldInEventParameters`, report only limited metadata and clearly state that no headers/cookies are inspected and CSRF is not verified.
- Updated `poc/security-identity/README.md` with a harmless dummy request example and stronger interpretation limits. Added `poc/security-identity/EVIDENCE_LOG_TEMPLATE.md` for recording exact configuration and observed outcomes without secrets.
- Updated the security POC plan, WP-01 exit audit and work-package register. No application implementation was started.
- Status: source-level refinement only. No test was run; no Apps Script project, OAuth client, spreadsheet, Drive folder or deployment was created. No sharing settings changed; no production data accessed; no paid service or billing activation used.
- All identity, CSRF, session, authorization, private-document delivery and capacity gates remain Pending. WP-01 remains open; WP-02 remains gated by formal WP-01 exit acceptance; WP-09 remains final integrated/live testing and acceptance.
- Next: continue WP-01 design closure with source/schema reconciliation and safe feasibility preparation. Any actual Google resource creation/deployment requires a fresh free-cost check and explicit authorization where applicable.

## 25. WP-01 database and architecture reconciliation (2026-12-21)

- Reverified the `development` branch against the last recorded head before work; branch comparison was identical. Branches remain `development` and inactive `main`.
- Reviewed the complete repository tree and compared `DATABASE_SCHEMA.md`, `DATA_DICTIONARY.md`, `PROJECT_CONTROLS_DATA_DICTIONARY.md`, `PROGRESS_CALCULATION_FRAMEWORK.md`, `PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md` and the architecture baseline.
- Found and corrected a fixed-five-role inconsistency: Roles now represents reusable role templates, with protected built-in defaults and Administrator-managed custom templates. The data dictionary Role_Name is now unique text rather than a fixed five-value enum. Feature/action permissions and user overrides remain separate controls.
- Added `docs/database/WP-01_DATABASE_ARCHITECTURE_RECONCILIATION.md` and WP01-D12 in the exit audit/work-package register.
- Open design questions recorded: whether Portfolio_ID is mandatory on every Project; whether calendar effective periods require Effective_To or are represented by immutable versions/status history; and who may approve baselines, including self-approval/separation-of-duties.
- Confirmed conditional Weight fields are consistent with the progress framework; WBS rows must not gain a competing authoritative Progress field. Confirmed the legacy compact Project_Documents definition is superseded by the canonical document/version/access-event model.
- This was a source-document review and correction only. No application source code, migration, tests, Google resources, deployment, production data or sharing settings were changed. No paid services or billing activation used.
- WP-01 remains open. Identity, CSRF, session, authorization, document-delivery, capacity/concurrency and operation-recovery evidence remain pending. WP-02 remains gated by formal WP-01 exit audit and acceptance; WP-09 remains final integrated/live testing and acceptance.
- Next: resolve the three open design questions and produce the final physical table/column specification before beginning application implementation.

## 26. WP-01 user-confirmed design decisions (2026-12-21)

- Reverified the repository before changes: `development` was identical to the previously recorded head `e1254cd7434e8ca823d00f90867e3b5377da799f`; branch list remains `development` and inactive `main` only.
- User confirmed every Project must belong to exactly one Portfolio. Recorded DEC-027; `Projects.Portfolio_ID` is mandatory, non-null and must reference one existing Portfolio in the same organization.
- User answered that calendar versions should align with the Project Schedule. Recorded DEC-028 as explicit inclusive `Effective_From` and `Effective_To` periods, with no overlapping periods; current open-ended version may have blank `Effective_To`; schedule calculations and baselines retain the exact calendar version used. This interpretation is documented so it can be corrected if it does not match the user's intended meaning.
- User confirmed an independent second-person baseline approver is not required. Recorded DEC-029: the submitter may approve their own baseline if they have explicit project-scoped Approve Baseline permission. This does not make approval automatic or grant it to every Project Lead by title; server-side permission checks and audit records remain mandatory.
- Updated decision log, database/architecture reconciliation register, calendar/scheduling design, WP-01 exit audit and work-package register. DBR-02, DBR-04 and DBR-05 are resolved at design-decision level.
- No application code or migration was created; no Google resource, deployment, sharing change, production access or live test occurred. No paid service or cost incurred.
- WP-01 remains open. Physical schema/table specification, relationship/cascade reconciliation, identity/CSRF/session authorization, private document delivery, capacity/concurrency and operation recovery evidence remain pending. WP-02 remains gated by formal WP-01 exit audit and user acceptance; WP-09 remains final live testing and acceptance.
- Next: reconcile mandatory Portfolio_ID and calendar Effective_To in the canonical schema/dictionary and continue the physical schema specification.


## 27. Physical database specification — first mapping draft (2026-12-21)

- Reverified `development` at the beginning of this continuation: head was `9ddeb9f66ca0091bb7d8595c92d4fda0a6c675b7`; branch list was `development` and inactive `main` only.
- Found and corrected stale contradictions in `DATABASE_SCHEMA.md`: portfolio cardinality and baseline self-approval now align with DEC-027 and DEC-029. The open design question list no longer treats those resolved decisions as open. Updated `ADMINISTRATOR_PERMISSION_MODEL.md` to clarify that baseline submitter self-approval is allowed when the user has explicit project-scoped Approve Baseline permission; other workflows may define their own approved separation-of-duties rule.
- Created `docs/database/PHYSICAL_DATABASE_SPECIFICATION.md`, draft v0.1, mapping 44 logical tables to Google Sheets worksheet names. It defines primary keys, known uniqueness rules, application lookup paths, relationship/archive behaviour, header conventions and known implementation blockers. It does not claim Sheets has relational indexes, foreign keys or transactions.
- Added WP01-D13 and AC-40 to the WP-01 exit audit template; updated the reconciliation register and work-package register.
- Physical mapping is preliminary. Remaining gaps include exact idempotency composite key, effective-period overlap rules for permission/method assignments, WBS sequence uniqueness, dependency duplicate semantics, retention periods, full field-by-field type/validation reconciliation, identity/CSRF/session proof, private document delivery, capacity/concurrency and recovery evidence.
- No application code, spreadsheet workbook, Google resource, deployment, sharing change, production access or live test was created or run. No paid service or cost incurred.
- WP-01 remains open; WP-02 has not started. WP-09 remains reserved for final integrated/live testing and acceptance.
- Next: perform field-by-field reconciliation of the 44-table registry against canonical dictionaries, correct any duplicate/omitted/ambiguous columns, and produce the final typed column register plus exact unique/relationship rules before implementation preparation.


## 28. Consolidated physical column register (2026-12-21)

- Created `docs/database/PHYSICAL_COLUMN_REGISTER.md` from `DATA_DICTIONARY.md` and `PROJECT_CONTROLS_DATA_DICTIONARY.md`.
- The register covers 44 logical tables, 438 logical field rows and 442 physical columns after splitting paired dictionary fields (for example Created_By and Created_At) into separate headers. It records ordered column names, source data types, required flags and validation rules.
- Updated `PHYSICAL_DATABASE_SPECIFICATION.md` to use the column register for ordered headers and field types. Added WP01-D14 and AC-41 to the exit audit template and updated the reconciliation/work-package registers.
- These documents are still draft v0.1; no spreadsheet workbook, schema migration or application code exists. No type/size test, capacity test, security POC or live test has been run.
- Remaining WP-01 work: validate safe text lengths and numeric precision, serialized snapshot size, all polymorphic field types, uniqueness/relationship/retention rules, idempotency key scope, permission/method effective periods, dependency duplicates, and Google platform identity/security/document/capacity/recovery feasibility.


## 29. WP-01 relationship integrity reconciliation (2026-12-21)

- Reverified the development branch at 4283dcd024d85e5cddfc57eb8110e8ad747b3048 before work; comparison against that checkpoint was identical. Branch list remains development and inactive main only.
- Branch-wide review found that the relationship reconciliation register still had stale Section 2/Section 5 wording that treated DEC-027, DEC-028 and DEC-029 as unresolved, despite later sections recording the decisions as confirmed. Corrected the status and remaining-exit-blocker list.
- Reviewed the cross-table relationship rules against the schema, detailed data dictionary and physical sheet mapping. Recorded a current relationship-integrity review in Section 10 of docs/database/WP-01_DATABASE_ARCHITECTURE_RECONCILIATION.md.
- Corrected a literal escaped line break in the cross-table integrity table in DATA_DICTIONARY.md so the audit/history row is a valid Markdown table row.
- Identified and documented a genuine unresolved key rule: Project_Code is required, but its uniqueness scope is not explicitly approved. The physical specification no longer assumes organization-wide uniqueness. Also left sibling Sequence_No uniqueness, effective-period collision/precedence, dependency duplicate/reverse-edge policy, exact operation idempotency composite and retention periods unresolved rather than inventing rules.
- Updated PHYSICAL_DATABASE_SPECIFICATION.md, the WP-01 exit audit (WP01-D15 / AC-42), and the WP register.
- Evidence boundary: documentation-only review. No app source, workbook, schema migration, test, Apps Script project, OAuth client, Drive folder, deployment, production data access or sharing-setting change. No paid service or billing activation used.
- WP-01 remains in progress; WP-02 has not started; WP-09 remains final integrated/live testing and acceptance. Identity, CSRF/session, authorization, private Drive delivery, capacity/concurrency and operation-recovery evidence remain pending.
- Next: continue bounded field/constraint reconciliation and close only the business rules that can be grounded in confirmed decisions; ask the user only where a business choice is essential. Keep source-code preparation moving on non-security-dependent pieces without assuming an unproven identity or document-delivery model.


## 30. DEC-030 — Project Code uniqueness confirmed (2026-12-21)

- User decision: Project_Code is unique within its assigned Portfolio only. Different Portfolios may reuse the same code.
- Canonical business key: (`Portfolio_ID`, `Project_Code`), consistent with DEC-027's mandatory one-Portfolio-per-Project rule.
- Updated DECISION_LOG.md with DEC-030; updated DATA_DICTIONARY.md field validation and cross-table uniqueness rules; updated PHYSICAL_DATABASE_SPECIFICATION.md key registry and uniqueness section; updated PHYSICAL_COLUMN_REGISTER.md validation text; updated reconciliation register; and recorded the decision in WP-01 exit audit and work-package register.
- Portfolio reassignment must check destination-Portfolio uniqueness before saving and must be authorized and audited.
- Business-rule decision is closed; implementation and automated checks remain pending. WP-01 remains in progress. Do not begin WP-02 or live testing; WP-09 remains the final integrated/live testing and acceptance stage.
- No application source, workbook, migration, Apps Script project, OAuth client, Drive folder, deployment, production data access or sharing-setting change. No paid service or billing activation used.


## 31. WP-01 effective-period and idempotency reconciliation (2026-12-21)

- Reverified development at 0eae76db36ff77ecd55cb7555708ef065bf3ca1f before work; it was identical to the prior checkpoint. Branch list remains development and inactive main only. General commit search surfaced a README update on another branch; it was not incorporated and no branch was created/used.
- Corrected stale open-decision text in DECISION_LOG.md: DEC-027 portfolio cardinality, DEC-029 baseline self-approval and DEC-030 Project_Code uniqueness are confirmed and must not remain open. The old portfolio/project-code open-policy paragraph is marked superseded.
- Specified inclusive effective-period collision rules: same user + role + exact scope cannot have overlapping active role-assignment intervals; different role templates may overlap. Same user + permission + exact scope cannot have overlapping active overrides regardless of Allow/Deny. Same target cannot have overlapping active progress-method assignments; work-item-specific assignment overrides the project default.
- Specified Operation_Journal uniqueness as Actor_User_ID + Operation_Type + Idempotency_Key. Added required server-computed Intent_Fingerprint (64-character SHA-256 hex) of canonical allowlisted intent, excluding credentials/tokens/secrets/sensitive document contents. Same key + same fingerprint is a retry; same key + different fingerprint is rejected.
- Corrected the User_Permission_Overrides table formatting after placing the effective-period explanation outside the field table. Corrected Operation_Journal physical column numbering and added Intent_Fingerprint. Physical inventory is 44 tables, 440 logical field rows and 444 physical columns.
- Documented proposed WBS sibling Sequence_No uniqueness and dependency duplicate key semantics; both remain subject to user acceptance. Retention/permanent destruction remains open.
- Added WP01-D16 / AC-43. No application source, workbook, schema migration, test, Apps Script project, OAuth client, Drive folder, deployment, production data access or sharing-setting change. No paid service or billing activation used.
- WP-01 remains in progress; WP-02 has not started; WP-09 remains final integrated/live testing and acceptance. Identity, CSRF/session, authorization, private Drive delivery, capacity/concurrency, backup/recovery and operation-recovery evidence remain pending.


**Physical inventory count correction (2026-12-21):** A table-by-table reconciliation of the canonical core dictionary, project-controls dictionary and separate Backup_Events definition confirms 44 logical tables, 440 logical field rows and 444 physical columns. Earlier 438/442 and 439/443 totals were counting errors and are superseded. The register now matches all 44 table field sequences.


**Physical register numbering correction:** Final structural verification found and corrected skipped column number 3 in several project-controls tables. Every table now numbers columns consecutively from 1. No field names or field order changed; all 44 table definitions still match the 444-column physical register.


**WP-01 defect disposition update:** Updated the exit-audit defect register: WP01-OPEN-05 is closed at design-decision level by DEC-027; WP01-OPEN-06 is partially resolved by DEC-029, with detailed permissions/workflow safeguards still pending. AC-11 remains Pending until the complete permission matrix and server-side evidence exist.


## 32. First PPCS principal source file — safe database initializer (2026-12-21)

- Added root-level `SetupDatabase.gs` on `development`, generated from the reconciled physical column register (44 worksheets, 444 ordered headers).
- Functions: `previewDatabaseSetup()` (no-write plan/inspection), `setupDatabase()` (manual creation/resumption of a separate development workbook), and `verifyDatabaseSchema()` (read-only header verification).
- Safety behaviour: stores the created spreadsheet ID in Script Properties immediately; never clears rows or deletes tabs; preserves unexpected worksheets; verifies exact headers; stops on mismatch rather than guessing; no sharing or deployment changes; no sample data or production access.
- Added WP01-D17 / AC-44 to the exit audit and updated README/work-package tracking.
- Source preparation only. The code has not been run in Apps Script; no spreadsheet, OAuth client, Drive folder or deployment was created. The database schema remains draft. This source file does not implement authentication, authorization, CRUD or migrations.
- Zero-cost boundary: no paid services or billing activation. A spreadsheet is created only if the user later manually runs `setupDatabase()` using existing Google account storage.
- WP-01 remains in progress; WP-02 has not started; WP-09 remains final integrated/live testing and acceptance. Continue source-level review and bounded design closure; do not deploy or modify production without explicit authorization.


## 33. DEC-031 — WBS sibling sequence uniqueness (2026-12-21)

- User approved unique non-negative `Sequence_No` among siblings at all four WBS levels.
- Composite uniqueness keys: (`Project_ID`, `Sequence_No`) for Modules; (`Module_ID`, `Sequence_No`) for Activities; (`Activity_ID`, `Sequence_No`) for Tasks; (`Task_ID`, `Sequence_No`) for Sub_Tasks. Sequence values may be reused under different parents.
- Reordering must be authorized, server-side and audited; it must preserve record IDs and must not rewrite approved baseline snapshots.
- Recorded DEC-031 in the Decision Log and updated `DATABASE_SCHEMA.md`, `DATA_DICTIONARY.md`, `PHYSICAL_DATABASE_SPECIFICATION.md`, `PHYSICAL_COLUMN_REGISTER.md`, reconciliation register, Work Package Register and WP-01 Exit Audit (WP01-D18 / AC-45).
- Business rule confirmed; implementation and synthetic duplicate/reorder/concurrency verification remain pending. At the time of this entry, dependency duplicate semantics and retention periods remained open; dependency semantics were subsequently resolved by DEC-032 in Section 34.
- No workbook, Apps Script project, deployment, production data access, sharing-setting change or paid service was used. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 34. DEC-032 — Dependency duplicate and cycle rules (2026-12-21)

- User explicitly approved the dependency duplicate/cycle rule.
- Within one Project, the directed predecessor type/ID + successor type/ID + Relationship_Type is unique regardless of Lag_Days. A second matching dependency is rejected even with a different lag; update the existing record to change lag.
- Reverse direction is distinct, but any dependency that creates a scheduling cycle is rejected. Existing same-project, eligible-endpoint, self-link and ancestor/descendant checks continue.
- Recorded DEC-032 in the Decision Log and updated the scheduling design, architecture baseline, DATABASE_SCHEMA.md, Data Dictionary, Physical Database Specification, architecture reconciliation register, WP-01 Exit Audit (WP01-D19 / AC-46) and Work Package Register.
- Business decision closed; application enforcement, concurrency-safe duplicate/cycle checks and synthetic cases DEP-07 to DEP-11 remain pending. No application test or live test was run.
- Repository branch at start of this update: development head bb388c2a86daa6f8b54c6cc4120f5700a687ae8d; branch list remains development and inactive main. All programme edits were made only on development.
- No Google resources, deployments, production data, sharing settings or paid services were used. WP-01 remains in progress; WP-02 remains gated by the formal WP-01 Exit Audit and acceptance; WP-09 remains the final integrated/live testing and acceptance stage.


## 35. Dependency validator preparation — WP-01 (2026-12-21)

- Repository was checked at session start: `development` head `38eb78d8a7d5ac221b189758b9e4131e2d787b05`; branch list was `development` and inactive `main`; no new commits existed since the previous checkpoint.
- Corrected the stale `DATA_DICTIONARY.md` wording so the DEC-032 duplicate rule is recorded as confirmed, not proposed.
- Added `DependencyRules.gs` as a pure validation helper and `poc/dependency-rules/DependencyRules.test.js` plus README. The helper checks endpoint eligibility/existence/scope, self and parent/descendant links, lag and relationship values, DEC-032 duplicate/update semantics, and dependency cycles.
- Executed 21 synthetic in-memory cases against the helper source in an isolated JavaScript runtime: **21/21 passed**. The test did not run in Apps Script, did not use Sheets/Drive, and is not a live or integration test.
- Added Section 15 to the scheduling design and WP01-D20 / AC-47 to the WP-01 Exit Audit. Updated Work Package tracking.
- Integration blockers remain: verified identity, server-side authorization, authoritative endpoint loading, concurrency-safe read/validate/write, audit-event persistence, schedule date calculations and project-calendar lag application. The helper is not a Web App endpoint and must not trust browser-supplied endpoint metadata.
- No Google resource, deployment, production data, sharing-setting change or paid service was used. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

## 36. DEC-033 — Initial scheduling conventions confirmed (2026-12-21)

- User replied “confirm” to the seven proposed initial scheduling rules. Recorded this as DEC-033: inclusive whole-working-day durations; reject planned dates on non-working days; one active Project calendar version for new planning; support FS/SS/FF/SF with zero or positive whole-working-day lag only; dependency changes do not move successor dates automatically and require impact preview plus explicit authorized rescheduling confirmation; parent dates derive from immediate children and parent duration is the overall working-day span; defer critical-path calculations until the basic scheduling engine is implemented and verified.
- Replaced the former open questions in Section 12 of PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md; added Section 16 implementation safeguards. Updated the Decision Log, Work Package Register, WP-01 Exit Audit and database architecture reconciliation. Added the confirmed conventions to the WP-01 architecture baseline.
- Added WP01-D21 / AC-48. Design decision recording is complete; schedule-engine implementation and verification remain pending. Do not represent this approval as implementation or test evidence.
- Repository checked at session start: development head d0fd68cb5000d735084da89f6626591293c0cbb9; branch list development and inactive main. Only development is being updated; no additional branch created.
- No Google resources, deployment, production data, sharing-setting change or paid service used. WP-01 remains in progress; WP-02 remains gated by formal WP-01 exit audit and acceptance; WP-09 remains final integrated/live testing and acceptance.


## 37. DEC-033 schedule-rules helper preparation (2026-12-21)

- Rechecked `development` before writing: head at session start `064c3367d456806d0e64dd11fc6f8e3a37356607`; branches remain `development` and inactive `main`. Repository default branch is `main`, but programme work remains exclusively on `development`.
- Added `ScheduleRules.gs` for inclusive working-day calculations, calendar/holiday/effective-period checks, FS/SS/FF/SF impact assessment without automatic movement, parent immediate-child roll-up and Project-scope validation.
- Added `poc/schedule-rules/ScheduleRules.test.js` and README. 31 synthetic cases passed in the isolated Node.js v22.16.0 test run.
- Added Section 17 to scheduling design, WP01-D22 / AC-49 to the WP-01 Exit Audit, Section 37 to Work Package Register, and reconciliation/architecture notes.
- Schema gap: Tasks/Sub_Tasks have Planned_Start/Planned_Finish but no persisted Planned_Duration; Modules/Activities have no planned-date fields. No columns added. Milestone Forecast_Date requires a trusted adapter mapping. The helper also checks dependency Project scope and positive calendar version.
- Evidence is isolated Node.js synthetic evidence only, not Apps Script, Sheets, authorization, concurrency, audit, integration, production or WP-09 live testing.
- No Google resources, deployments, production data access, sharing changes or paid services used. WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


**Schedule persistence recommendation:** The apparent schema gap can likely be avoided: calculate live Task/Sub_Task duration from existing start/finish dates; derive Module/Activity summaries from immediate children; use the existing Baseline_Items.Planned_Duration for the approved snapshot. No new columns have been added. Treat this as a technical recommendation, not an additional user-approved decision.


## 38. DEC-031 WBS sequence helper preparation (2026-12-21)

- Rechecked the current `development` branch before work; head at session start was `e5225532147970b8f739e4a3987a64d6bd8e1ffa`. Existing branch list remains `development` and inactive `main`; no branch created.
- Branch-wide search and schema inspection found no existing WBS sequence validator. Added `WbsSequenceRules.gs` for create/update uniqueness validation at all four WBS levels and complete sibling reorder planning.
- Added offline test source and README. **31/31** synthetic cases passed in an isolated JavaScript runtime using fetched repository source; this was not Node.js or Apps Script.
- Updated DATA_DICTIONARY, WP-01 reconciliation, WP-01 Exit Audit and Work Package Register with WP01-D23 / AC-50 and explicit evidence limitations.
- Reorder helper returns a plan only. It does not write; production integration must authorize, load/re-read all sibling rows under lock, use safe batch/recovery handling and append audit history. IDs and approved baseline snapshots must remain unchanged.
- No Apps Script project, Google resource, deployment, production data access, sharing change or paid service used. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 39. DEC-027 / DEC-030 Project-to-Portfolio integrity helper preparation (2026-12-21)

- Added `ProjectRules.gs` to enforce candidate Portfolio_ID presence/existence and portfolio-scoped Project_Code uniqueness, including destination checks on reassignment.
- Added the project/portfolio synthetic harness and README. **20/20** cases passed in an isolated JavaScript runtime using fetched repository source; this was not Node.js or Apps Script.
- Updated DATA_DICTIONARY, WP-01 reconciliation, WP-01 Exit Audit and Work Package Register with WP01-D24 / AC-51 and evidence limitations.
- The helper does not establish organization scope, authorize, read/write Sheets, lock or audit. The trusted adapter must provide the correct single-organization Portfolio set, re-read under lock, persist and append audit history.
- No Google resource, deployment, production data access, sharing change or paid service used. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 40. Apps Script V8 cryptographic verification feasibility finding (2026-12-21)

- Rechecked the live `development` branch at session start: `48a713d79a4915a3dc3bd2ee32adc22b987806d6`; branches remain `development` and inactive `main`.
- Reviewed existing identity feasibility documents and the existing synthetic-only security probe. The probe remains prepared but not deployed or executed; it cannot authenticate users, verify tokens, read cookies/headers or prove CSRF.
- Reviewed current official Google documentation. Apps Script V8 does not expose standard `crypto` / `SubtleCrypto`; Google ID-token verification nevertheless requires signature verification using Google's published keys and strict claim validation.
- Updated platform/identity feasibility assessment, identity/document-delivery feasibility assessment and SECURITY_POC_PLAN. Added WP01-D25 / AC-52 to the WP-01 Exit Audit and Work Package Register.
- No JWT verifier library, OAuth client, Apps Script project, Google resource or deployment created. No production data or sharing settings touched; no paid service or billing activation used.
- AC-52 remains not passed. Next: review maintained pure-JavaScript verifier options for actual Apps Script V8 compatibility and safe JWK rotation, or assess a separate verifier only if it is demonstrably free. Do not use tokeninfo as production verification or implement unreviewed crypto. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 41. External identity verifier candidate research (2026-12-21)

- Continued the identity feasibility investigation after the Apps Script V8 finding. Official Cloudflare documentation confirms Workers has native Web Crypto and RSASSA PKCS1 v1.5 verification; Workers Free is listed at $0/month, 100,000 requests/day and 10 ms CPU/request. Paid tier starts at $5/month.
- Screened `jsrsasign`; its maintainers announced end of support on 14 August 2026 and npm deprecation, so it is not selected for new production authentication.
- Added a research-only Cloudflare verifier option to platform/identity assessment and SECURITY_POC_PLAN. Potential boundary keeps all PPCS authorization, sessions and Sheets/Drive access in Apps Script; Worker sees only Google credential and returns a minimal cryptographically bound assertion. Requires replay/CSRF/key-rotation/secret controls and strict free-tier fail-closed behavior.
- Added WP01-D26 / AC-53 to the WP-01 Exit Audit and Work Package Register. Candidate is not approved; no external account, Worker, API key, DNS or deployment created.
- No payment, billing activation, production data access or sharing change. Explicit user authorization is required before any external resource setup. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 42. DEC-034 — User rejects external verifier; simplify security (2026-12-21)

- Rechecked the live `development` branch before editing: `696aabb5020c863b620e153ca7850ef48625eae4`; branch list remains `development` and inactive `main`.
- User explicitly declined Cloudflare Workers Free and directed that security should not be overcomplicated; basic security will suffice.
- Recorded DEC-034. Cloudflare verifier research is historical only; no Cloudflare account, Worker, API key, DNS or external verifier is to be created.
- Re-scoped the next work toward the simplest supported Google-native sign-in/access pattern, retaining minimum server-side account-status, project membership and feature/action permission checks, private central Sheets/Drive resources, input validation and important-change audit history.
- The decision does not waive identity proof or project isolation. Browser-supplied email/role/project values are not trusted. The owner-executed Apps Script visitor-identity limitation remains to be resolved honestly.
- Added WP01-D27 / AC-54 to WP-01 Exit Audit and Work Package Register. Decision recording complete; technical feasibility remains partial.
- No external account/resource, deployment, production access, sharing change, billing activation or paid service used. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.
undefined

## 43. Native Apps Script identity and central database access hold (2026-12-21)

- Rechecked the live development branch at session start: 165d7eee337703fb1c4cc266c30ec614c51e929c; branch list remains development and inactive main; no additional branch was created or used.
- Reused the existing poc/security-identity/ probe and reviewed its README, Code.gs, Index.html and evidence template. The probe is a static shell/request-shape diagnostic only; it has not been deployed or executed and does not authenticate, authorize or access PPCS data.
- Reviewed current official Google Apps Script Web Apps, Session and authorization documentation. Execute-as-owner preserves access to owner-private data but may not expose an external visitor's email. Execute-as-accessing-user provides the user's execution identity after authorization but does not grant access to the owner's private central database.
- Rejected shortcuts: trust browser email/role/project values; make the central workbook Editor-accessible to all users; hide the workbook URL; or use an opaque temporary user key as a verified permanent identity.
- Recorded technical hold DEC-035 and WP01-D28 / AC-55. Native identity plus private central database access is not demonstrated; protected endpoint implementation must pause until the account/access model is resolved.
- No code, Apps Script project, spreadsheet, OAuth client, deployment, sharing change, external service, production access or paid resource was created or used. No live testing occurred.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance. The next decision needed is whether the system may be restricted to a single Google Workspace domain only if a genuinely zero-cost account arrangement is available, or whether the architecture must be reconsidered without weakening data isolation.



## 44. DEC-036 — user accepts direct database Editor access (2026-12-21)

- Rechecked the current development branch before changes: head eb63c41c7d3ac029d872ce3438991e564b20f9cd; branch list is development and inactive main. No new branch was created or used.
- User confirmed that all intended PPCS users may have direct Editor access to the shared Sheets database. Firebase Authentication is not approved. No external identity verifier is approved.
- Recorded DEC-036. Updated DEC-035 to clarify that its original technical hold assumed a private owner-only database; the user has now accepted shared Editor access, so that private-data requirement is relaxed for Sheets.
- Revised candidate: Apps Script Web App executes as the accessing user; each user authorizes required Google scopes and accesses the shared spreadsheet using their own Google account. Official Google docs indicate the user's execution identity is available after authorization and SpreadsheetApp.openById requires the user's spreadsheet permission and Sheets scope.
- Direct Editor access means users can read/edit the workbook outside the Web App, bypassing app-level feature/action controls, validation, workflow rules, locking and application audit. The database is not private from its Editors. The decision applies to intended PPCS users only; anonymous/unknown link-holders and anyone-with-link access are not approved by this decision. Actual sharing settings remain unchanged.
- Updated platform/identity feasibility, identity/document-delivery feasibility, SECURITY_POC_PLAN, cost register, WP-01 Exit Audit and Work Package Register. Added WP01-D29 / AC-56.
- AC-56 remains Pending: synthetic proof must confirm external-user identity, authorized access to a dummy workbook, denial without workbook permission, revocation behavior, exact scopes and zero-cost operation. Drive document access remains a separate open item.
- No Apps Script project, spreadsheet, OAuth client, deployment, sharing change, production access, paid service, billing activation or live test was created/performed.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## 45. DEC-037 — native Apps Script OpenID identity-token candidate (2026-12-21)

- Rechecked the live development branch after the DEC-036 documentation updates; current branch head before this entry was fd36e1f8c121655442046eeffda3b403903aa581. Only development is active for programme work; main remains inactive.
- Found an official Apps Script capability: ScriptApp.getIdentityToken() returns an OpenID Connect identity token for the effective user when openid is granted. The official example decodes its payload to read the Google profile ID.
- Google's OpenID Connect reference confirms sub is the stable, never-reused Google account identifier; email is not a suitable permanent identity key.
- Recorded DEC-037 as a technical finding and updated the platform/identity assessment, identity/document-delivery assessment, SECURITY_POC_PLAN, cost register, WP-01 Exit Audit and Work Package Register.
- Candidate: USER_ACCESSING Web App; server obtains ScriptApp.getIdentityToken(); server decodes only the runtime-issued token and uses sub as the identity key. Raw tokens must never be returned, logged or persisted. No browser-supplied token is trusted.
- Added WP01-D30 / AC-57. The effective-user mapping and shared dummy-workbook access remain untested. The identity gate is not passed.
- No Apps Script project, OAuth client, spreadsheet, deployment, sharing change, production access, paid service, billing activation or external verifier was created/used.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## 46. Native Google identity/shared database POC source prepared (2026-12-21)

- Added source-only POC folder poc/native-identity-shared-database/ containing Code.gs, Index.html, appsscript.json, README.md and EVIDENCE_LOG_TEMPLATE.md.
- The POC tests the candidate USER_ACCESSING execution model and Apps Script's built-in ScriptApp.getIdentityToken() method. The token is obtained server-side from the Apps Script runtime, decoded server-side, and never returned, logged or persisted. Only a short subject fingerprint and non-secret flags are returned for synthetic comparison.
- The POC checks the accessing user's permission to a dummy spreadsheet and can write only fixed test values to B2:C2 after workbook title, tab and A1 marker guards pass and the user confirms the write.
- Candidate manifest requests openid, userinfo.email and spreadsheets scopes; access is ANYONE (signed-in Google accounts), execution is USER_ACCESSING. This is not production deployment approval.
- Static JavaScript parsing passed for Code.gs and JSON parsing passed for appsscript.json. Manual source review confirms no external verifier, no UrlFetch/Drive access, no production IDs, and no token storage/logging/return.
- Added WP01-D31 / AC-58. This is source-only evidence, not Apps Script runtime proof. AC-56 and AC-57 remain Pending until an explicitly authorized synthetic run.
- No Apps Script project, test workbook, synthetic account, deployment, sharing change, production access, paid service or billing activation was created or used.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 47. DEC-038 — database link-editor sharing clarified (2026-12-21)

- Rechecked repository branch before this documentation update: development head e36156e4155e5048475b515b1788d01ae50b1304; branch list development and inactive main. Programme work remains on development only.
- User clarified that they intend to set the Sheets database to Anyone with the link — Editor, but will distribute only the Web App URL and not intentionally distribute the spreadsheet URL. This is intended to let external users access the Sheet through a Web App executing as the accessing user.
- Recorded DEC-038. Corrected the earlier DEC-036 scope wording that had excluded anyone-with-link access. A person who obtains the Sheet URL can directly view/edit the workbook and bypass Web App controls; withholding the URL is not a technical access restriction. User accepts this trade-off.
- Added WP01-D32 / AC-59. The dummy-workbook POC must reproduce Anyone-with-the-link Editor, give external test users only the Web App URL, verify identity and bounded read/write, and test denial for a control account without link permission.
- Updated DECISION_LOG, platform/identity feasibility, identity/document-delivery feasibility, SECURITY_POC_PLAN, cost register, WP-01 Exit Audit and Work Package Register.
- No real sharing setting was changed. No Apps Script project, dummy spreadsheet, deployment, production data access, paid service or billing activation was created or used. Firebase and Cloudflare remain unapproved.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 48. DEC-039 — Web App authorization boundary and POC test correction (2026-12-21)

- User confirmed the Web App is the intended controlled interface: ordinary users will make changes through the application, and the application must limit each user to permitted features/actions. The user does not intend ordinary users to edit the database manually.
- Recorded DEC-039 in DECISION_LOG. This does not remove the accepted direct-spreadsheet-edit risk under DEC-038: anyone who obtains the Sheets URL may bypass the Web App and edit the workbook.
- Reaffirmed that all protected server-side operations must independently enforce identity, active user status, feature/action permission, project membership, record scope and workflow state. Hiding buttons in the browser is not authorization; callable server functions must reject unauthorized direct calls and tampered parameters.
- Corrected a flaw in the prior synthetic POC test expectation: Anyone-with-the-link Editor is a general file permission and cannot be treated as a per-user deny list. The POC now distinguishes file access from application authorization.
- Added a source-only POC allowlist based on full SHA-256 fingerprints derived server-side from the runtime-issued identity token. It permits synthetic accounts A/B and denies control account C before workbook read/write. The allowlist is only a POC demonstration, not the production permission engine.
- Updated POC Code.gs, README and evidence log; updated SECURITY_POC_PLAN, both identity/security feasibility documents, cost register and WP-01 Exit Audit.
- Added WP01-D33 / AC-60. Static source preparation is complete; Apps Script runtime and actual dummy workbook behavior remain untested.
- Official references checked: Apps Script identity token is for the effective user when openid is granted; Drive link-shared files may require a resource key in some API access cases; SpreadsheetApp.openById/openByUrl behavior must be confirmed in the synthetic test. No external verifier is introduced.
- No Apps Script project, dummy spreadsheet, deployment, sharing-setting change, production data access, billing activation or paid service was created or used. No live testing occurred.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 49. DEC-040 — SetupDatabase automatically configures link-editor access (2026-12-21)

- User clarified that `SetupDatabase.gs` must configure the database's approved Anyone with the link — Editor permission automatically; the user should not need to change sharing manually.
- Rechecked the active repository branch before editing: work remains on `development`; inactive `main` remains untouched.
- Updated root `SetupDatabase.gs`: the no-write preview reports intended/current sharing; setup applies `DriveApp.Access.ANYONE_WITH_LINK` plus `DriveApp.Permission.EDIT` and verifies the result before worksheet initialization. On rerun it checks the stored development workbook and ensures the setting.
- The sharing helper rejects a spreadsheet whose name is not exactly `PPCS Database - Development`; it does not alter Drive document files/folders or deploy the Web App. If Google Drive/Workspace policy blocks link-editor sharing, setup stops with a clear error.
- Added required Drive OAuth scope note for any explicit Apps Script manifest. Official Google documentation confirms `File.setSharing(accessType, permissionType)`, `getSharingAccess()` and `getSharingPermission()`; organization administrators may prohibit Anyone-with-the-link sharing.
- Updated DECISION_LOG (DEC-040), WP-01 Exit Audit (AC-44), WORK_PACKAGES and COST_AND_RESOURCE_REGISTER.
- Source has not been run in Apps Script. No Google spreadsheet, Apps Script project or deployment was created; no sharing setting or production data was changed; no paid service or billing activation was used.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 50. WP-01 database setup marker and repeatable sharing tests (2026-12-21)

- Rechecked development head and branch list before continuing; no additional branch was created. Inactive main remains untouched.
- Improved root SetupDatabase.gs: new development database gets the Drive description marker PPCS-VRT:DEVELOPMENT-DATABASE:SETUP-OWNED:V1; later opens require both exact workbook title and marker before reading schema data or changing sharing. This guards against accidental selection of an unrelated same-named workbook; it is not a security boundary.
- Added poc/database-setup/SetupDatabaseSharing.test.js and README. Seven isolated mocked-DriveApp cases passed: set link-editor access, idempotency, read-only inspection, wrong-title denial, missing-marker denial, Drive policy failure and post-change verification failure.
- Source and test harness syntax parsing passed. The seven cases were executed in an isolated JavaScript runtime; the documented Node.js CLI command has not yet been run locally and Apps Script runtime remains untested.
- Updated WP-01 Exit Audit with WP01-D34 / AC-61 and clarified AC-44. No Google resource was created, no actual sharing permission changed, no deployment or production data access occurred, and no paid service/billing activation was used.
- Official Google Apps Script Drive documentation confirms the methods and scopes used. Anyone-with-the-link access can be prohibited by Google Workspace administrators and may be available without sign-in to a person who has the link.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 51. WP-01 physical schema register consistency check (2026-12-21)

- Added a repeatable offline test at poc/database-setup/SetupDatabaseSchema.test.js. It compares SetupDatabase.gs table/header definitions to docs/database/PHYSICAL_COLUMN_REGISTER.md and checks ordered headers, duplicate names and sequential column numbering.
- Direct comparison of the current repository sources passed: 44 tables, 444 columns, zero mismatches. The test file and README syntax were reviewed; the documented Node CLI command has not yet been run locally.
- Updated PHYSICAL_DATABASE_SPECIFICATION.md to remove the conflicting rule that users must not receive direct database access and to document the user-approved link-editor trade-off, direct-edit bypass risk, server-side Web App permission requirement and separate Drive document protection.
- Added WP01-D35 / AC-62 to the WP-01 Exit Audit and updated WORK_PACKAGES. This is source-level consistency evidence only, not a live Google Sheets test or WP exit approval.
- No Google resources, sharing settings, deployments, production data, paid services or billing activation were used.
- WP-01 remains in progress; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 52. WP-01 initial progress calculation source component (2026-12-21)

- Rechecked the `development` branch head before continuing; it was `f40ce55cb98b57faeab2acbe0d3b13c94e2fff86`. Branch list remained `development` and inactive `main` only.
- Added root `ProgressRules.gs` as a pure calculation component for duration, quantity, manual percentage, manual weighted roll-up and automatic weighted roll-up. It requires trusted whole working-day counts, comparable quantity units and consistent baseline-budget currency; it rejects duplicate children and missing/invalid results; it never silently selects equal weights.
- Added `poc/progress/ProgressRules.test.js` and README. Twenty-eight synthetic cases were executed against the helper in an isolated JavaScript runtime; 28/28 passed. The test harness syntax and helper syntax parsed. The Node CLI harness has not been executed and there is no Apps Script/Sheets integration evidence.
- Updated PROGRESS_CALCULATION_FRAMEWORK.md and WP-01 Exit Audit (WP01-D36 / AC-63). The proposed initial workflow policy remains unapproved; the helper does not implement authorization, observations/review, calendar date arithmetic, configuration resolution, persistence, locks, snapshots or audit events.
- No Google resource, actual sharing change, deployment, production data access, paid service or billing activation occurred. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 53. Progress configuration resolution design review (2026-12-21)

- Rechecked the live repository before work: `development` head was `dc900aefb5c27ce9555df09dd00957410c891b0e`; branch list remained `development` and inactive `main` only. No other branch was created or used.
- Reviewed `ProgressRules.gs`, the progress framework, logical database schema and physical column register. Confirmed that all four progress tables already exist; no duplicate progress tables are needed.
- Identified a schema gap: the current `Progress_Method_Assignments` cannot hold separate Project defaults for leaf methods and parent roll-up methods, and does not pin the selected formula version. The catalogue's current unique Method_Code definition also cannot retain multiple formula versions for one method family.
- Documented a proposal to add `Assignment_Scope` (LEAF_DEFAULT, ROLLUP_DEFAULT, ENTITY_OVERRIDE) and `Formula_Version` to assignments; use (`Method_Code`, `Formula_Version`) as the catalogue key; version assignments within the exact target/scope; and reject overlapping active effective periods. Item overrides apply only to the exact item.
- Added WP01-D37 / AC-64 to the WP-01 Exit Audit. Updated the progress framework, logical schema and Work Package register. The proposal remains unapproved; no physical register or SetupDatabase change was made.
- No progress configuration resolver was written because the physical assignment shape does not yet support deterministic resolution. No Google resource, Apps Script project, sharing change, deployment, production data access, paid service or billing activation occurred.
- WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next step:** Obtain acceptance or correction of the proposed Assignment_Scope and Formula_Version fields. If accepted, update the physical register and SetupDatabase schema together, run the schema consistency checks, then implement and synthetically test the configuration resolver before integrating it with the server service.


## 54. User-approved progress configuration schema correction (2026-12-21)

- User approved the proposed `Assignment_Scope` and `Formula_Version` additions and composite method-version key (DEC-041).
- Rechecked branch before the change: `development` head was `d16b700081aef1629f73d2eab76c143bac52511f`; branch list was `development` and inactive `main` only.
- Updated `docs/database/PHYSICAL_COLUMN_REGISTER.md`: `Progress_Method_Assignments` now includes `Assignment_Scope` and `Formula_Version`; catalogue uniqueness is (`Method_Code`, `Formula_Version`).
- Updated root `SetupDatabase.gs` ordered headers to match the approved physical register. Updated logical schema and progress framework to define scope, exact-item override behavior, formula-version pinning, per-scope configuration versions and inclusive non-overlapping active effective periods.
- Updated `poc/database-setup/SetupDatabaseSchema.test.js` and README for the expected 44 tables / 446 columns and the new progress header checks.
- Added DEC-041, WP01-D38 / AC-65 and this handoff. AC-65 still requires direct source-level comparison and syntax checks before it can be marked complete.
- No Google workbook was migrated or modified. No Apps Script project, Google resource, deployment, production data access, paid service or billing activation occurred. Existing development workbook migration must be backup-first and separately designed before revised initializer use.
- WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next step:** Run direct source comparison of all 44 tables and 446 ordered columns, syntax-check the changed JavaScript, and then implement a pure progress configuration resolver with tests for override precedence, leaf/roll-up defaults, effective-date gaps/overlaps, formula-version pinning and invalid configurations. Do not yet integrate with Sheets or modify a workbook.


## 55. Progress configuration resolver and schema verification (2026-12-21)

- Completed DEC-041 implementation: the physical register and `SetupDatabase.gs` now match at 44 tables / 446 ordered columns. Added the two approved assignment fields and composite method-version identity. Direct comparison of current GitHub source files returned zero table/header/order/duplicate errors. Syntax parsing passed for `SetupDatabase.gs` and the schema harness. AC-65 marked Complete for source-level consistency only.
- Added `ProgressConfigurationRules.gs`, a pure resolver, plus `poc/progress-configuration/ProgressConfigurationRules.test.js` and README.
- Resolver behavior: Project results use ROLLUP_DEFAULT; WBS items use exact ENTITY_OVERRIDE first and otherwise the Project LEAF_DEFAULT or ROLLUP_DEFAULT based on server-supplied immediate-child shape. Overrides do not cascade. Dates are inclusive; active overlaps, missing/duplicate method-version catalogue entries, invalid configuration versions, unsupported methods and category/shape mismatches fail closed. Formula version is pinned in the returned assignment snapshot.
- Executed 24 synthetic tests against the actual helper and test body in an isolated JavaScript runtime; 24/24 passed. During testing, corrected a date-regex escaping issue, tightened method category versus target-shape validation, and corrected the harness footer from 23 to 24. Source and test harness syntax parsing passed. Node CLI, Apps Script, Sheets and service integration remain untested.
- Added WP01-D39 / AC-66; AC-66 is Partial. The helper does not authorize, read/write Sheets, lock concurrent changes, enforce sequential configuration version creation, persist audit/history or migrate existing workbooks. Future service must derive WBS shape and normalize dates from trusted records.
- Existing Google development workbook has not been migrated or modified. Before using revised initializer against a pre-existing workbook, design a backup-first, non-destructive migration. No Google resource, deployment, production access, paid service or billing activation occurred.
- WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next step:** Review and implement the controlled assignment-write rules (version increment within exact target/scope, effective-period closure and overlap prevention) as a pure helper and synthetic tests, then design a backup-first migration for any existing development workbook before Apps Script integration.



## 56. Controlled progress assignment writes and development migration plan (2026-12-21)

- Rechecked the live repository before continuing: at session start, `development` was at `659fdcc9ba6db399b5d17b694a817b76147ae3c1`; branches remained `development` and inactive `main` only. No other branch was created or used.
- Reviewed the existing progress resolver, its 24-case harness, progress framework, logical/physical schema, WP register and WP-01 Exit Audit. Confirmed DEC-041 already requires versioning within the exact four-part assignment key and non-overlapping inclusive effective periods.
- Added `ProgressConfigurationWriteRules.gs`, a pure assignment write planner. It validates Project default versus exact WBS override targets, catalogue method/formula pair and active status, category/target-shape compatibility, effective dates, immutable assignment IDs, existing version integrity, and exact-scope version increment (maximum existing version + 1).
- The planner rejects overlapping active periods unless one exact prior assignment is explicitly identified. It proposes closing that prior period on the calendar day before the new start; it rejects ambiguous/multiple overlaps and retroactive replacement. It requires `Change_Reason` when method, formula version or weight basis changes. It does not mutate input rows or write Sheets.
- Added `poc/progress-configuration/ProgressConfigurationWriteRules.test.js` and `WRITE_PLANNER_README.md`; linked the test from the existing progress-configuration README. Executed 34 synthetic cases against the actual resolver + planner + test body in an isolated JavaScript runtime: 34/34 passed. Source and harness syntax parsing passed. This was not the Node CLI, Apps Script or Sheets integration.
- Added `docs/database/DEVELOPMENT_DATABASE_MIGRATION_PLAN.md`. Reviewed the earlier assignment layout in historical repository snapshot `d16b700081aef1629f73d2eab76c143bac52511f`: the earlier assignment table has no `Assignment_Scope` or assignment-level `Formula_Version`. The plan maps scope only from target type plus the unique catalogue category, maps formula version only from one unique catalogue row, and blocks ambiguous target/category/date/version cases. It keeps the original workbook untouched and requires a separately authorized candidate-first migration.
- Updated `docs/architecture/PROGRESS_CALCULATION_FRAMEWORK.md`, `docs/work-packages/WORK_PACKAGES.md`, and `docs/work-packages/WP-01_EXIT_AUDIT_TEMPLATE.md` with WP01-D40 / AC-67 and WP01-D41 / AC-68. AC-67 is Partial (pure planner evidence only); AC-68 design is documented, but no workbook has been inspected or migrated.
- No Google workbook, Apps Script project, Drive folder, OAuth client or deployment was created. No sharing setting, script property or production data was changed. No paid service, billing activation or charge occurred.
- WP-01 remains in progress and is not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing, verification and acceptance.

**Next step:** Continue WP-01 by designing the server-side persistence contract for progress configuration writes (identity/permission gate, target/project verification, lock and fresh-read sequence, write recovery and append-only audit), while keeping actual Apps Script/Sheets integration and synthetic Google resource creation on hold until separately authorized and confirmed free of charge. Do not run the revised initializer against an older workbook.



## 57. Progress configuration persistence contract (2026-12-21)

- Rechecked live repository at session start: `development` head was `cc042eafcc19a33f49aded3fed63e014a050f2a6`; branches remained `development` and inactive `main` only. No new branch was created.
- Reviewed existing progress write planner, progress resolver, physical database register, logical schema, Administrator permission model, identity feasibility documents and work-package tracking.
- Added `docs/architecture/PROGRESS_CONFIGURATION_PERSISTENCE_CONTRACT.md` (WP01-D42 / AC-69). It defines browser/server trust boundaries, identity and project-scoped permission checks, authoritative target validation, script-wide locking, fresh reads under lock, staged Draft → prior-period close → new Active sequence, append-only Security_Audit prepare/commit/failure events, Correlation_ID idempotency and fail-closed recovery.
- The contract explicitly recognizes that Sheets has no multi-row transaction and that LockService only serializes executions of this script project; direct workbook Editors can bypass application controls and locks. The current Anyone-with-link Editor choice remains a material limitation and is not represented as tamper-proof security.
- Updated the progress framework, Work Package register and WP-01 Exit Audit. AC-69 is Partial: the contract is documented and schema-aligned, but no Apps Script service, identity proof, permission catalogue entry, lock, recovery, Sheets or runtime test exists.
- No Apps Script project, Google workbook, Drive folder, OAuth client or deployment was created. No sharing setting, script property or production data changed. No paid service or billing activation occurred.
- WP-01 remains open; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance.

**Next step:** Define the exact permission-catalogue action and a pure transaction recovery/state-transition helper for the staged write protocol. Keep all actual Apps Script/Sheets integration and resource creation on hold until the identity/data-access design is proven and the user explicitly authorizes a zero-cost test.



## 58. Progress configuration recovery helper and permission definition (2026-12-21)

- Rechecked live `development` branch before continuing; at session start it was `cc042eafcc19a33f49aded3fed63e014a050f2a6`. Branch list remained `development` plus inactive `main`; no additional branch used.
- Reviewed the progress configuration persistence contract and actual physical schemas for Feature_Catalog, Action_Catalog, Permission_Catalog, Security_Audit and Progress_Method_Assignments.
- Added `ProgressConfigurationRecoveryRules.gs`, a pure recovery planner for prepared transactions. It classifies fresh rows into Record Failed, Close Prior, Activate New, Append Commit, Already Committed/Failed, or Manual Review. It detects duplicate/missing rows, changed prepared values, wrong actors/correlation, unexpected prior end dates, unresolved audit states and unexpected active overlaps.
- Added `poc/progress-configuration/ProgressConfigurationRecoveryRules.test.js`. Twenty-three synthetic cases executed against the actual helper and test body in an isolated JavaScript runtime: 23/23 passed. Source and harness syntax parsed. This was not Node CLI, Apps Script, Sheets, LockService or recovery execution.
- Defined the progress configuration permission pair as Feature_Code `PROGRESS` + Action_Code `CONFIGURE`, represented by exactly one active Permission_Catalog Feature_ID/Action_ID combination. Permission_ID must be resolved from the actual row, not hard-coded. The pair is separate from ordinary progress viewing, editing or submitting and remains subject to project membership and mandatory restrictions.
- Updated `docs/architecture/PROGRESS_CONFIGURATION_PERSISTENCE_CONTRACT.md`, `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md`, progress POC README, Work Package register and WP-01 Exit Audit with WP01-D43 / AC-70 and WP01-D44 / AC-71.
- No catalogue rows were inserted. No Apps Script service, Google resource, workbook, deployment, sharing setting or script property was created or modified. No production data accessed; no paid service or billing activation.
- WP-01 remains open and not ready for exit. WP-02 remains gated; WP-09 remains final live testing/verification/acceptance.

**Next step:** Perform a design consistency review across the progress resolver, write planner, recovery helper, persistence contract and physical schema. Resolve any mismatch before beginning an isolated server adapter. Keep Google resource creation, Apps Script integration and any deployment on hold until the identity/data-access blocker is resolved and the user explicitly approves a zero-cost test.


## 59. Progress configuration recovery cross-check (2026-12-21)

- Hardened `ProgressConfigurationRecoveryRules.gs` so all audit events sharing a Correlation_ID are bound to the exact expected Assignment_ID and `Resource_Type=Progress_Method_Assignment`; a correlation reused for a different assignment is rejected.
- Added a synthetic mismatch case. The recovery harness now passes 23/23 cases in an isolated JavaScript runtime.
- Re-ran all progress configuration helper harnesses together: resolver 24/24, write planner 34/34, recovery planner 23/23. All three source files and harnesses passed syntax parsing. These remain isolated JavaScript runtime checks, not Node CLI, Apps Script, Sheets, LockService or live tests.
- The current design pair remains `PROGRESS + CONFIGURE`; no Permission_Catalog rows were inserted. WP-01 remains open and WP-02 gated.



## 60. Progress configuration contract consistency check (2026-12-21)

- Reconciled the persistence contract against the current physical schemas for Progress_Method_Assignments, Security_Audit, Feature_Catalog, Action_Catalog and Permission_Catalog.
- Confirmed the staged persistence sequence is consistent with assignment statuses (Draft and Active), inclusive Effective_To closure, server-generated actor/timestamp/IDs, Security_Audit Result values and Correlation_ID field.
- Hardened recovery correlation checks so all related events must refer to the same Progress_Method_Assignment resource and Assignment_ID. Added a mismatch test.
- Executed all three current progress-configuration harnesses against their actual helpers in one isolated JavaScript runtime: resolver 24/24, assignment write planner 34/34, recovery planner 23/23. All six helper/test source files parsed successfully. No Node CLI, Apps Script, Sheets, LockService, concurrent execution or live validation is claimed.
- Corrected the progress POC README recovery test count to 23. Verified the Work Package register still records WP-01 open, WP-02 gated and the WP-01 Exit Audit outstanding.
- Current branch verification after documentation updates: `development` = `a98ff23ac686332ee55f8854f64d0f21d8173cf3`; only `development` and inactive `main` exist.
- No Apps Script project, Google workbook, Drive folder, OAuth client, deployment or sharing change was made. No production data was accessed. No paid service or billing activation occurred.

**Next step:** Prepare a source-only progress configuration orchestration service that consumes the write and recovery planners through injected identity, permission, lock, repository and audit interfaces. Its default identity/authorization adapters must fail closed; test the orchestration only with an in-memory fake repository and fake lock. Do not connect to Google Sheets, create Google resources, deploy or enable protected writes until identity/data-access feasibility is resolved and the user explicitly approves a zero-cost test.


## 61. Progress configuration orchestration service (2026-12-21)

- Rechecked the live repository before work. At the start of this continuation, `development` was `8842b352be7900f5052540366509b6e6b08c6acc`; branch list contained only `development` and inactive `main`. All changes remained on `development`.
- Added `ProgressConfigurationService.gs`, a source-only orchestration service around the existing write and recovery planners. Identity, authorization, lock, repository, audit, clock and ID services are injected. Missing adapters/planners fail closed.
- The service accepts business inputs and a correlation ID only. It obtains the actor from the identity adapter, asks the authorization adapter to verify `PROGRESS + CONFIGURE`, active membership and exact project/target scope, and obtains target child shape from that trusted adapter.
- Under the injected lock, the service checks request idempotency and unresolved prepared transactions for the exact configuration key, re-reads assignments/catalogue rows, invokes the pure write planner, stages and verifies a Draft assignment, closes only the explicitly identified prior period, activates and verifies the new row, checks overlap and appends audit events.
- Idempotency binds a request ID to actor and normalized business-request descriptor. A matching committed retry returns the prior result; actor or descriptor mismatch is rejected. Unresolved prepared transactions block further writes for the same configuration key and are classified using the existing recovery planner. Recovery actions are not executed automatically in this version; manual reconciliation remains required.
- Added `poc/progress-configuration/ProgressConfigurationService.test.js`. Seventeen synthetic cases executed against the actual resolver, write planner, recovery planner, service and test body in an isolated JavaScript runtime: 17/17 passed. The Node CLI has not been run. No Apps Script, Sheets, Drive, OAuth, actual identity, actual permission adapter, LockService, concurrency or resource integration was tested.
- Updated the persistence contract, progress POC README, Work Package register and WP-01 Exit Audit with WP01-D45 / AC-72. AC-72 is Partial because only isolated source behavior has been tested.
- No Google resource, workbook, OAuth client, deployment, sharing setting, script property or production data was created, accessed or changed. No paid service or billing activation occurred.
- WP-01 remains open and not ready for exit. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing and acceptance.

**Next step:** Perform a focused service/contract/schema review, especially the exact Security_Audit Safe_Details representation and repository adapter contract, then add isolated tests for each injected adapter failure and additional staged failure points. Keep Google adapters, resource creation and deployment disabled until native identity/data-access feasibility is resolved and the user explicitly approves a zero-cost test.


## WP-01 audit/schema correction — Security_Audit Result enum (2026-12-21)

- Branch-wide source review identified a mismatch in `ProgressConfigurationService.gs`: recovery-required audit events used `Result=ManualReview`, but the physical `Security_Audit.Result` field allows only `Success`, `Denied` and `Failed`.
- Corrected `PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED` to use `Result=Failed`; its `Event_Type` continues to distinguish the recovery-required state, so it remains non-terminal for transaction recovery classification.
- Hardened the common audit-event builder to reject any Result value outside the physical enum before returning an event for persistence.
- Added a regression case for the recovery-required event and a test that invalid `ManualReview` values are rejected. The synthetic test suite now contains 18 cases.
- This is source-level correction only. No Node CLI, Apps Script, Sheets or live tests are claimed. WP-01 remains open; WP-02 gated; WP-09 reserved for final live testing and acceptance. No Google resources, production data, sharing changes, deployments or paid services were used.

**Next step:** Continue a source-only adapter-contract and failure-path review. Add isolated tests for repository read/write/audit failures and verify that a failed audit append cannot be mistaken for a completed or safely recoverable transaction. Keep all Google adapters and protected writes disabled until identity/data-access feasibility is resolved and the user explicitly approves a zero-cost test.


## WP-01 service audit append failure cases (2026-12-21)

- Extended the in-memory service harness with controlled audit-event append failures.
- Added a commit-audit failure case: the service must not report COMMITTED if the final commit event cannot be persisted; it attempts a recovery-required event and leaves the prepared event for reconciliation.
- Added a recovery-audit failure case: if the recovery-required event also fails, the service returns INCOMPLETE with an explicit manual-inspection warning and retains the prepared event as the available evidence.
- These cases are added to the harness but have not yet been executed in Node.js or Apps Script. No Google resources or live data are involved. WP-01 remains open; WP-02 gated; WP-09 reserved for final integrated/live testing.

**Next step:** Add repository read/write failure injection and verify safe behavior at every stage boundary. Keep real adapters disabled until the native identity and data-access blocker is resolved and a zero-cost test is explicitly approved.

## 62. Progress configuration ambiguous repository outcome review (2026-12-21)

- Rechecked the repository's development branch and confirmed the branch list remains development plus inactive main; no branch was created or switched.
- Reviewed ProgressConfigurationService.gs, ProgressConfigurationRecoveryRules.gs, the 20-case service harness, the persistence contract and WP tracking. Focus was on repository calls that may persist a write and then throw before confirmation.
- Identified a retry-classification defect: when a PREPARED audit append persisted but threw, the service could append a pre-write FAILED event; on retry, it inspected PREPARED before FAILED and returned RECOVERY_REQUIRED even though no assignment mutation had started.
- Corrected the service to classify a matching terminal FAILED event before attempting PREPARED recovery. This path is safe because PREPARED is appended before any assignment write.
- Extended the fake repository to inject pre-write read failures, read-back failures after mutations, and persist-then-throw behavior for Draft append, prior-period closure, activation, and PREPARED/COMMITTED/RECOVERY_REQUIRED audit appends.
- Added regression cases for no blind replay, no false success, manual-review blocking, and idempotent recognition of a persisted commit. The harness now contains 31 cases.
- Updated the persistence contract section 14, WORK_PACKAGES.md with WP01-D46 / AC-73, this WP-01 Exit Audit record, and the progress-configuration README.
- **Test status:** executed the 31-case service harness in an isolated JavaScript runtime: 31/31 passed. Also executed resolver 24/24, write planner 34/34 and recovery planner 23/23 (112/112 total). This is not Node CLI, Apps Script, Sheets, real repository adapter, LockService, concurrency or live test evidence.
- **Safety boundary:** ambiguous assignment writes remain INCOMPLETE and require manual review; no automatic recovery writes are performed. A persisted commit is recognized on retry before a recovery marker. No Google resource, workbook, OAuth client, deployment, sharing change or production data was accessed or modified. No paid service or billing activation occurred.
- WP-01 remains open and not ready for exit. WP-02 remains gated. WP-09 remains final integrated/live testing, verification and acceptance.

**Next step:** Review the complete updated harness for syntax and assertion consistency, then reproduce the checks with the documented Node CLI if a free local Node.js environment is available. Continue source-only checks otherwise; keep Google adapters, resource creation and deployment disabled until identity/data-access feasibility is resolved and a zero-cost test is explicitly approved.

## 63. Progress configuration audit-history integrity (2026-12-21)

- Rechecked the live development branch before work; branch list remained development and inactive main. Current branch head before this session was c921ac9b6c8c02a9e951fc249e4c8e1eeb89f652.
- Reviewed the progress-configuration service, recovery helper, 31-case service harness and persistence contract.
- Identified a fail-open classification risk: duplicate or contradictory audit records (for example COMMITTED and FAILED for one request) could be interpreted as a successful commit or terminal state. Key-scoped PREPARED events with malformed details could also be silently skipped by a simplistic reader.
- Hardened ProgressConfigurationService.gs: conflicting/duplicate terminal events, invalid result values, mismatched resource types/assignment IDs, duplicate PREPARED events, malformed request descriptors and malformed key-scoped PREPARED transactions now stop for MANUAL_REVIEW. COMMITTED is idempotently recognized only with exactly one matching PREPARED event. A recovery-required marker may coexist with a persisted COMMITTED event after an ambiguous commit append.
- Updated the fake repository so unclassifiable PREPARED records are surfaced to the service validator instead of silently filtered out.
- Added five synthetic tests. Service harness now contains 36 cases; 36/36 passed in isolated JavaScript runtime. Companion resolver 24/24, write planner 34/34 and recovery planner 23/23 passed (117/117 total).
- Updated persistence contract section 15, WP01-D47 / AC-74 in WORK_PACKAGES.md, WP-01 Exit Audit, and progress-configuration README.
- Test boundary: not Node CLI, Apps Script, Sheets, real repository adapter, LockService, concurrency or live integration.
- No Google resource, workbook, OAuth client, deployment, sharing change, production data or paid service was used. No billing activation.
- WP-01 remains open and not ready for exit. WP-02 remains gated. WP-09 remains final integrated/live testing, verification and acceptance.

**Next step:** Continue checking adapter-contract assumptions that could still hide audit history or return stale/incomplete reads. Keep real adapters, Google resource creation and deployment disabled until identity/data-access feasibility is resolved and a zero-cost test is explicitly approved.


## 64. Progress configuration repository read completeness (2026-12-21)

- Rechecked the live repository before work. The `development` branch head was `f40ea73daddd5ea9209be6cc7400db158c2d67c3`; branches remained `development` and inactive `main` only. No branch was created or switched.
- Reviewed the progress-configuration service, 39-case service harness, persistence contract and WP tracking. The service previously accepted bare arrays from repository read methods. An empty/truncated/filtered response could therefore look like a valid empty history; the service had no explicit completeness or read-identity metadata to validate.
- Added `_ppcsProgressServiceReadRows_()` and applied it to correlated audit, key-scoped audit, assignment, catalogue, recovery and post-write read-back calls. It requires `rows`, `complete=true`, `source='AUTHORITATIVE'`, nonblank `readId` and valid `readAt`; bare arrays and incomplete/unattested envelopes fail closed.
- Updated the synthetic fake repository to return the explicit envelope. Added three tests for bare-array, explicitly incomplete and missing-attestation responses. The updated service suite passed 39/39 in an isolated JavaScript runtime; this is not a Node CLI, Apps Script, Sheets or actual adapter test.
- Added persistence contract section 16, WP01-D48 / AC-75, the corresponding WP-01 Exit Audit entry and README evidence.
- Important limitation: adapter-supplied `complete` and `readAt` values are assertions, not independent proof. The real adapter must bypass caches, scan all pages/rows, include every event type, surface malformed rows and perform new source reads after mutations. The service cannot prove a future adapter's honesty or transactionally consistent Sheets snapshots.
- No Google resource, workbook, OAuth client, deployment, sharing change, production data or paid service was used. No billing activation.
- WP-01 remains open and not ready for exit. WP-02 remains gated. WP-09 remains final integrated/live testing, verification and acceptance.

**Next step:** Review the full adapter contract against Google Sheets API limitations and determine whether a truthful complete-read/read-after-write implementation is possible without weakening identity or data isolation. Keep all real adapters and Google resource creation disabled.


## 65. Google Sheets adapter feasibility review (2026-12-21)

- Rechecked the live repository before research; development remained at 238677638370a9095d42240f9cf41e979c216100; branches remained development and inactive main only.
- Reviewed official Google documentation for Sheets batch updates, API quotas, Apps Script LockService and Drive revision history.
- Confirmed Sheets spreadsheets.batchUpdate applies all valid subrequests in one batch atomically. Google warns that collaborator changes may alter the resulting spreadsheet state.
- Confirmed Apps Script getScriptLock() serializes sections of the same script, but it is not a lock on direct spreadsheet editor activity.
- Confirmed standard Sheets REST spreadsheets.batchUpdate request body has no documented requiredRevisionId compare-and-swap field. Do not confuse this with Google Docs API WriteControl or the Sheets MCP server preview.
- Confirmed Sheets API usage is documented as no additional cost, subject to per-minute quotas and processing time limits. Drive revision history may be incomplete/merged for frequently edited Sheets and cannot serve as row-level concurrency control.
- Documented a candidate safer final write batch: close prior assignment (if any), append new Active assignment, append COMMITTED audit event in one spreadsheets.batchUpdate; PREPARED remains separate. A post-write read and ambiguous-outcome classification remain mandatory. This is not implemented and does not remove direct-editor interference.
- Updated persistence contract section 17, WP01-D49 / AC-76, WP-01 Exit Audit and progress-configuration README.
- No API call to Google, Apps Script execution, test workbook, OAuth client, deployment, sharing change, production data or paid service was used.
- WP-01 remains open; WP-02 gated; WP-09 reserved for final integrated/live testing and acceptance.

**Next step:** Define a pure, synthetic-only final-batch request planner and test the exact row mapping, atomic operation set, duplicate prevention and ambiguous-response recovery. Keep the real Google adapter disabled; identity/data-access feasibility remains a separate blocker.


## 66. Candidate atomic progress-configuration batch planner (2026-12-21)

- Rechecked the development branch before continuing; latest head at the time was 7f7a8bb2981eba92b38ff68c342d4cc4139dd350. Branches remained development and inactive main only.
- Added ProgressConfigurationBatchRules.gs, a pure planner that builds a candidate Sheets spreadsheets.batchUpdate request body. A replacement batch contains the prior assignment Effective_To update, new Active assignment append and matching COMMITTED audit append; first-time configuration contains the two append operations.
- Added poc/progress-configuration/ProgressConfigurationBatchRules.test.js. It checks the 15-column assignment and 9-column audit mappings, operation ordering, numeric configuration version, blank cells, identity/correlation/event integrity, exact configuration key, prior row/status/effective-date preconditions, invalid IDs/dates/timestamps, malformed audit transaction snapshots and no mutation of input records.
- Initial test run found one invalid fixture: the Project-scope test's committed audit details still described an Activity assignment. Corrected the fixture and reran the complete suite.
- **Test result:** 31/31 planner synthetic cases passed in an isolated JavaScript runtime using the actual helper and test source. This is not a live Sheets API, Apps Script, actual row mapping, LockService or concurrency test.
- Updated persistence contract section 18, WP01-D50 / AC-77, WP-01 Exit Audit and progress-configuration README.
- The planner is not integrated with the existing staged service. It cannot independently verify workbook contents, preflight freshness or row-index stability. Direct spreadsheet Editors remain outside the script lock. The standard Sheets API batch has no documented compare-and-swap revision guard.
- No Google API request, workbook, OAuth client, deployment, sharing change, production data or paid service was used.
- WP-01 remains open; WP-02 gated; WP-09 reserved for final integrated/live testing and acceptance.

**Next step:** Review the candidate planner against the actual Apps Script Advanced Sheets Service request shapes and design the ambiguous-batch-response classifier. Keep all Google adapters disabled.


## 67. Candidate atomic-batch outcome classifier (2026-12-21)

- Continued from the candidate batch planner. The branch remained development only; no new branch or Google resource was created.
- Added ProgressConfigurationBatchRecoveryRules.gs and poc/progress-configuration/ProgressConfigurationBatchRecoveryRules.test.js.
- The classifier requires complete authoritative assignment and correlated-audit read envelopes. It returns ALREADY_COMMITTED only when the exact new Active assignment, matching PREPARED/COMMITTED events and prior closure (when applicable) are all present, with no overlapping Active assignment for the same configuration key.
- It returns NOT_APPLIED only when no new row or commit event is visible and the prior row remains unchanged. It explicitly does not authorize replay. A fresh lock and full preflight are required before considering another attempt.
- All mixed, duplicate, malformed, mismatched, overlapping or incomplete states stop for MANUAL_REVIEW. The helper never writes, repairs or retries.
- Added regression tests for no-op state, fully committed state, first assignment, partial evidence, duplicate events, incomplete reads, changed prior rows and overlapping active assignments. Corrected a fixture that initially omitted the unchanged prior row, and fixed a date-regex escaping issue discovered during testing.
- **Test results:** batch planner 31/31, batch outcome classifier 21/21 and existing service 39/39; 91/91 passed in an isolated JavaScript runtime. This is not Node CLI, Apps Script, Google Sheets, actual adapter, LockService, concurrency or live integration.
- Updated persistence contract section 19, WP01-D51 / AC-78, WP-01 Exit Audit and README.
- No Google API call, workbook, OAuth client, deployment, sharing change, production data or paid service was used.
- WP-01 remains open; WP-02 gated; WP-09 reserved for final integrated/live testing and acceptance.

**Next step:** Reconcile the candidate one-batch protocol with the current staged service interface and determine the minimum safe migration path without integrating a real Google adapter. Keep the real adapter disabled until identity/data-access feasibility is resolved.


**Section 67 correction:** A direct comparison with `_ppcsProgressServiceAuditDetails_()` found that the service writes the lifecycle marker under `Stage`, not `State`. Corrected both candidate helpers and their synthetic fixtures to use the actual service field. Reran the service (39/39), batch planner (31/31) and batch outcome classifier (21/21): 91/91 passed. This source compatibility check still does not mean the candidate protocol is integrated.


## 68. Atomic-batch classifier and staged-service reconciliation (2026-12-21)

- Rechecked the live repository before this work. development was at 9c29508f6b645cc42f533049302c4ac6f1430b05; branch list remained development and inactive main only. After the source changes, the branch advanced through the two classifier commits; the latest head must be re-read at the next session start.
- Reviewed the complete service write sequence, write planner, staged recovery helper, candidate batch planner, candidate batch classifier, service test harness, persistence contract and WP tracking.
- Confirmed the current service still writes PREPARED, appends and verifies Draft, closes and verifies the prior period, activates and verifies the new assignment, checks overlap, then appends COMMITTED. The candidate one-batch planner is not integrated.
- Found a compatibility gap: after PREPARED, the existing service catch path appends a RECOVERY_REQUIRED event (Result=Failed, Safe_Details.Stage=RECOVERY_REQUIRED). The candidate batch classifier rejected every such event, so it could not recognize a fully committed atomic batch after an ambiguous API response.
- Updated the candidate classifier to accept at most one matching recovery marker only when actor, resource type/ID, correlation ID and transaction snapshot all match. The exact assignment and COMMITTED event evidence remain mandatory for ALREADY_COMMITTED. A fully visible no-op can be classified NOT_APPLIED but never retried automatically. Mismatched/duplicate markers, failed events and partial states remain MANUAL_REVIEW.
- Added/revised four synthetic scenarios. The revised 24-case harness has **not yet been executed**; do not claim a new pass result until rerun.
- Documented the minimum migration: preserve identity/authorization/lock/idempotency/preflight/PREPARED; replace Draft/close/activate/commit staged mutations with one repository atomic-batch operation; perform complete authoritative read-back and classify; fail closed if batch operation unavailable; do not retain staged-write fallback.
- Identified adapter mapping requirement: current service receives logical rows only, while the candidate planner requires exact assignment/audit sheet IDs, physical column mapping and prior assignment row index.
- Explicit limitation: no documented compare-and-swap guard protects the prior row index/value. LockService excludes script executions only, not direct spreadsheet Editors. User's link-Editor model remains a known direct-edit risk if the sheet URL is obtained.
- No actual Google adapter, Google API request, workbook, OAuth client, deployment, sharing change, production data or paid service was used. No billing activation.
- WP-01 remains OPEN and not ready for exit; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next step:** Execute the updated 24-case batch recovery harness and inspect any failures; then add service-level fake-repository tests for the proposed one-batch port before considering any source integration. Keep all real Google adapters and resource creation disabled until identity/data-access feasibility is resolved and a zero-cost test is explicitly authorized.



## 69. Candidate atomic-commit finalizer and fake-repository verification (2026-12-21)

- Reverified the live development branch at session start: head 35a4e7660aa06453cf3d616d744a0961ea6ea721; branches remain development and inactive main only.
- Executed the revised batch outcome classifier: 24/24 synthetic cases passed in isolated JavaScript execution.
- Added ProgressConfigurationBatchCommitService.gs as a candidate adapter-driven finalization layer for an already-prepared transaction. It creates the COMMITTED event, uses the candidate one-batch planner, submits exactly one repository batch call, and requires complete authoritative assignment/audit read-back and classifier confirmation. It never retries.
- Added an in-memory fake repository test harness with 8 scenarios: replacement, first assignment, response lost after atomic apply, batch rejected before apply, tampered PREPARED actor, incomplete read-back, unexpected prior-row mutation and invalid row mapping. Result: 8/8 passed.
- Reran existing ProgressConfigurationService test suite: 39/39 passed. Combined relevant test evidence: service 39/39, batch outcome classifier 24/24, candidate finalizer 8/8.
- The fake repository simulates all-or-none batch behavior with cloned in-memory state. It is not a Google Sheets API, Apps Script, Node CLI, actual adapter, LockService, concurrency or live integration test.
- Candidate finalizer is not wired into ProgressConfigurationService.gs; existing service still uses staged Draft/close/activate/commit operations. No actual Google adapter has been implemented.
- No Google spreadsheet, OAuth client, deployment, sharing change, production data access or paid service was used.
- WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next step:** Review candidate finalizer against the full existing service contract and close any missing safeguards before integrating it. Keep all Google adapters disabled until external-user identity/private-data-access feasibility is resolved and a free test is explicitly authorized.



## 70. Atomic finalizer snapshot and outcome hardening (2026-12-21)

- Added a full prepared-transaction equality check: candidate finalizer now requires the complete assignment row and prior-period fields to match the persisted PREPARED snapshot. Same assignment ID/key alone is insufficient.
- Corrected outcome precedence: a batch transport error cannot downgrade a MANUAL_REVIEW result when complete authoritative read-back reveals conflicting/partial state.
- Added two fake-repository regressions. Reran the relevant suites: existing service 39/39; batch outcome classifier 24/24; candidate finalizer fake repository 10/10. Isolated JavaScript execution only.
- The candidate finalizer remains separate and is not wired into ProgressConfigurationService.gs. Existing service remains staged. No actual Google adapter, spreadsheet, OAuth, deployment, sharing change, production data or paid service used.
- WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing.

**Next step:** Inspect the finalizer and current staged service side-by-side for any remaining differences in idempotency, audit details, error recording and lock release before deciding whether a source-only service refactor is safe.

## 71. Candidate finalizer preflight hardening and service integration review (2026-12-21)

- Reverified the live repository before edits: development was at 612301b01b275957a9522eef1f5e3c30b38c281c; branch list remained development and inactive main only.
- Compared ProgressConfigurationService.gs with ProgressConfigurationBatchCommitService.gs. Confirmed the existing service owns verified/active identity, exact PROGRESS + CONFIGURE permission and target scope, script-lock acquisition and finally release, request descriptor/Correlation_ID idempotency, unresolved-key recovery detection, PREPARED creation and error/recovery audit handling. Candidate finalizer does not replace those controls and remains separate.
- Found that the candidate finalizer previously relied on a caller-supplied PREPARED event and did not independently read current assignment/audit state before the batch.
- Hardened the candidate finalizer to perform complete pre-batch reads, independently verify exactly one persisted PREPARED event and its transaction snapshot, reject existing terminal/recovery events, reject an existing new Assignment_ID, verify the complete prior assignment record, reject overlapping Active assignments, and reject cross-Project/unscoped read rows.
- Added five fake-repository regression scenarios. Candidate finalizer suite passed 15/15. Reran existing service 39/39, batch planner 31/31 and batch classifier 24/24. Combined result: 109/109 in isolated JavaScript execution.
- One test initially exposed a mismatch in invalid row-mapping status; corrected the candidate to classify malformed mapping input as REJECTED, then reran all four suites successfully.
- Integration remains unsafe to perform until the adapter proves the physical prior-row mapping from the same authoritative scan and canonical header map. A supplied row index alone is not proof. Preflight does not create compare-and-swap; direct spreadsheet Editors can still alter rows after preflight.
- No Node CLI, Apps Script, Sheets API, actual adapter, LockService, concurrent-edit test, Google resource, workbook, OAuth, deployment, sharing change, production data or paid service was used.
- Updated the persistence contract, POC README, WP register and WP-01 exit audit template. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next step:** Define the physical row-mapping/read-envelope adapter contract and add service-level fake-repository tests that exercise the existing identity/authorization/lock/idempotency/PREPARED path through the candidate finalizer. Do not create a real Google adapter or resource until the external identity/private-data-access blocker is resolved and a zero-cost synthetic test is explicitly authorized.

## 72. Candidate physical row-mapping envelope (2026-12-21)

- Continued from session 71 without changing the programme branch strategy or creating external resources.
- Identified that accepting a supplied rowIndex, even after comparing the logical prior record against a fresh read, leaves the physical row association outside the finalizer's own evidence.
- Changed the candidate input contract: caller supplies the prior logical record and date preconditions, not an authoritative row index.
- Added strict assignment read-envelope checks for trusted spreadsheet ID, assignment sheet ID, header/data row positions, exact canonical 15-column header order and a one-to-one physicalRows sidecar. Each physical mapping contains recordId, zero-based rowIndex and the same readId as the parent envelope.
- Added corresponding audit read checks for spreadsheet ID, audit sheet ID, header row and exact canonical 9-column audit header order.
- The finalizer now derives the prior row index from the same preflight assignment envelope and passes that derived mapping to the batch planner and outcome classifier.
- Added two regression tests for wrong assignment sheet identity and non-canonical headers. Candidate finalizer passed 17/17; existing service 39/39; batch planner 31/31; batch classifier 24/24. Total 111/111 isolated JavaScript cases passed.
- The physical row mapping is only simulated by the fake repository. A real adapter has not been built and must obtain logical records and physical mappings from the same actual sheet scan. Direct Editors can still change/insert rows after preflight; no compare-and-swap is provided.
- Updated persistence contract section 23, POC README, WP register and WP-01 exit audit template. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.
- No Node CLI, Apps Script, Sheets API, real adapter, LockService, concurrent-edit test, Google resource, workbook, OAuth, deployment, sharing change, production data or paid service was used.

**Next step:** Add service-level fake-repository integration tests that exercise identity, authorization, lock acquisition/release, idempotency, PREPARED persistence and finalizer outcome handling as one flow, while retaining the no-fallback rule. Keep the real adapter and all Google resource creation disabled until the external identity/private-data-access blocker is resolved and a zero-cost synthetic test is explicitly authorized.

 
**Section 72 test-count correction:** Added a regression requiring logical Assignment_ID values and physical mapping record IDs to form the same unique one-to-one set. Candidate finalizer now passes 18/18; existing service 39/39; planner 31/31; classifier 24/24; combined 112/112 isolated JavaScript cases. The fake repository still does not establish actual Sheets row-mapping correctness.

## 73. Atomic service orchestration integration (2026-12-21)

- Reverified development branch before work: head 2c726ca4075e13790c98f3b304303102e18106b8; branch list development and inactive main only.
- Added an explicit trusted server-side commitStrategy to ProgressConfigurationService.gs. ATOMIC_BATCH requires the atomic finalizer, trusted spreadsheet/sheet IDs and batchUpdate port. Missing requirements fail closed. Browser requests cannot choose strategy or provide database/sheet identifiers.
- Integrated the atomic finalizer immediately after the existing service persists PREPARED. The same verified identity, active account, exact PROGRESS + CONFIGURE permission/target scope, script lock, request descriptor/Correlation_ID idempotency, key-scoped unresolved transaction check, authoritative assignment/catalogue planning and PREPARED event remain in the outer service.
- The atomic finalizer executes while the outer lock remains held. Only its COMMITTED result becomes service COMMITTED. INCOMPLETE remains incomplete; all other unexpected outcomes require manual review. Atomic mode does not call staged appendAssignment/updateAssignment and has no staged fallback. The outer finally releases the lock.
- Extended the existing service test fixture to provide a synthetic atomic Sheets-like repository and physical row mapping. Added integrated cases for initial assignment, replacement, lost batch response/read-back confirmation, request idempotency, changed descriptor rejection, identity denial, permission denial, lock contention/release, missing atomic adapter, rejected batch/recovery marker and invalid physical mapping.
- Reran four relevant suites: integrated service 49/49, batch planner 31/31, batch classifier 24/24 and atomic finalizer 18/18. Total 122/122 isolated JavaScript cases.
- One initial mapping test used a first-assignment fixture with no prior row; an empty physical map was correctly valid for that scenario. Corrected the test to use an actual prior assignment so it exercises the physical mapping rejection. The final full suite passed.
- No Node CLI, Apps Script, real Sheets API, real adapter, LockService, concurrent-editor test, Google resource, workbook, OAuth, deployment, sharing change, production data or paid service was used.
- Updated persistence contract section 24, POC README, WP register, WP-01 exit audit template and this handoff. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next step:** Review and test the atomic service error/recovery boundary, especially when PREPARED append, preflight read, batch submission, post-batch read-back or recovery-marker append has an ambiguous outcome. Then assess whether the source-level integration is ready for a real-adapter design review. Do not create a real Google adapter/resource until the external identity/private-data-access blocker is resolved and zero-cost synthetic testing is explicitly authorized.

## 74. Atomic retry and ambiguous recovery verification (2026-12-21)

- Continued from section 73 and reviewed atomic error/recovery boundaries.
- Found that a batch could apply both the Active assignment and COMMITTED audit event, then fail its immediate read-back. The finalizer adds RECOVERY_REQUIRED evidence, but the outer service previously could return ALREADY_COMMITTED on retry based only on the audit event.
- Corrected ATOMIC_BATCH retry handling: before ALREADY_COMMITTED, it re-reads complete authoritative Project assignments, verifies the exact new Active assignment against the PREPARED transaction snapshot, verifies prior-period closure for replacements and rejects any overlapping Active assignment. Incomplete read returns INCOMPLETE; mismatching current state returns MANUAL_REVIEW. No batch replay or repair occurs.
- Added tests for PREPARED append failure, ambiguous PREPARED append, preflight read failure, post-batch read-back failure, recovery-marker append failure, successful later read verification, and changed current assignment rejection.
- Integrated service/error-recovery suite passed 55/55; planner 31/31; classifier 24/24; atomic finalizer 18/18. Combined 128/128 isolated JavaScript cases.
- Confirmed the post-read failure scenario: first call remains INCOMPLETE despite a COMMITTED event in the batch; a later fresh read may return ALREADY_COMMITTED only when the exact assignment state matches. A tampered assignment produces MANUAL_REVIEW.
- No Node CLI, Apps Script, real Sheets API, actual adapter, LockService, concurrency test, Google resource, workbook, OAuth, deployment, sharing change, production data or paid service was used.
- Updated persistence contract section 25, POC README, WP register, WP-01 exit audit template and this handoff. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.

**Next step:** Review the complete atomic-mode trust boundary and error semantics one more time, especially the distinction between a confirmed commit, a recorded recovery marker and an incomplete audit read. Then assess whether WP-01 design is ready for a formal exit audit. Do not create a real Google adapter/resource until external identity/private-data-access is resolved and zero-cost synthetic testing is explicitly authorized.


## 75. Atomic read-back physical identity hardening (2026-12-21)

- Reverified the development branch at session start: head e1fc129281e04c5d6fc7ecdd8860314b346a0d9a; branch list remains development and inactive main only.
- Reviewed the atomic finalizer, outcome classifier, integrated service and existing synthetic tests. Found that post-batch outcome classification checked only the generic complete/authoritative envelope, not the trusted spreadsheet ID, expected sheet ID, canonical headers or assignment physical-row mapping.
- Hardened ProgressConfigurationBatchCommitService.gs: post-batch assignment and audit reads must pass the same exact physical-table envelope checks as preflight. Assignment read-back must also provide a one-to-one mapping between logical assignment IDs and physical rows tied to that read's readId.
- Added four regression tests: post-batch assignment read from the wrong sheet, post-batch audit read with non-canonical headers, and reused preflight read IDs for either table. All return INCOMPLETE and never replay the batch.
- Required post-batch assignment and audit read IDs to differ from their corresponding preflight IDs. Updated the integrated-service fake repository to issue unique IDs per read call; row-count-derived IDs did not meet the read-identity contract.
- Executed the actual repository batch planner, outcome classifier, finalizer and finalizer test harness in an isolated JavaScript runtime: 22/22 finalizer cases passed.
- This remains fake-repository evidence. It does not establish that a future adapter truthfully reads the configured workbook, proves freshness or obtains transactionally consistent snapshots. Direct spreadsheet Editors remain outside LockService and may still interfere after preflight.
- No Node CLI, Apps Script runtime, real Sheets API, actual adapter, LockService, concurrency test, Google resource, workbook, OAuth client, deployment, sharing change, production data or paid service was used.
- Added WP01-D60 / AC-86 and updated the persistence contract, POC README, Work Package register and WP-01 exit audit template. Reran the four related suites: service 55/55, planner 31/31, classifier 24/24 and finalizer 22/22 (**132/132** combined).
- WP-01 remains OPEN and not ready for exit; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next step:** Continue the WP-01 identity/data-access feasibility review and the real-adapter contract only at the design/source level. Do not create a Google resource or connect a real adapter until the external-user identity and central-data access blocker is resolved and the zero-cost synthetic test is explicitly authorized.

## Session handoff — PPCS repository-wide identity review (2026-12-21)

**Verified repository state:** `ruffledel20-blip/PPCS-VRT`, branch `development`, head `c70f7d6127fa8b6567306a6b9422ca912ba6e964`. Branch list is `development` and `main`; `main` remains inactive and must not be used. The recursive development tree was retrieved without truncation. No open pull requests were returned. No code or Google resources were changed during the review itself.

**Important repository findings:** Two existing security probes must be kept distinct. `poc/security-identity/` is only a static shell and request-shape diagnostic; it does not authenticate, authorize, verify CSRF, or access protected data. `poc/native-identity-shared-database/` is the more relevant candidate for the user's external Google-account requirement: it calls `ScriptApp.getIdentityToken()` server-side for the effective user and contains a simple `Index.html` diagnostic UI. Its manifest proposes `ANYONE` (signed-in Google accounts) and `USER_ACCESSING`, with `openid`, email and Sheets scopes. It is source-only, not deployed, and not proof of identity or database access.

**Reference code disposition:** The user's supplied `Security.gs` is an architectural reference only. Reuse concepts, not the implementation. Do not adopt email as the identity key, fixed role ceilings, a password table, browser-supplied ID token plus `tokeninfo`, or global mutable dispatch state without a new design review. PPCS continues to use stable Google `sub` identity and Administrator-configurable feature/action permissions.

**Next bounded work:**
1. Re-read the latest `poc/native-identity-shared-database/Code.gs`, README and manifest before changing it.
2. Strengthen the source-only diagnostic: expected audience check; explicit separation of token issuer/effective user/active user evidence; fail-closed handling; confirm no protected spreadsheet access occurs before the POC allowlist check.
3. Reconcile the shared-Sheets Editor trade-off: this model may let external users access the workbook when executing as the accessing user, but direct Editors can bypass application permissions and audit controls. It does not solve private Drive document delivery.
4. Prepare a test matrix for synthetic accounts A/B/C, repeat-session stable `sub`, unregistered account denial, read/write access to a clearly marked dummy workbook, and revoked authorization. Do not create resources, deploy, change sharing or access production until the user explicitly authorizes the exact free test setup.
5. Continue the WP-01 identity/document/capacity gates. Do not start WP-02 before the formal WP-01 Exit Audit is documented and accepted. Keep WP-09 for final integrated/live validation and acceptance.

**Cost and safety:** Zero additional cost; no billing activation; no paid service; no production data; no deployment; no Google resource or sharing change without explicit authorization. No WP-01 acceptance criterion is passed by this source review.

## 15. Repository-wide continuation and native identity source hardening — 2026-12-21

**Fresh repository check:** The `development` branch was rechecked before work. Initial head was `c70f7d6127fa8b6567306a6b9422ca912ba6e964`; the recursive tree contained 87 entries and was not truncated. Branches remain `development` (active) and `main` (inactive); no open pull requests were found. The three-file documentation update from the preceding session was present. No duplicate implementation was created.

**Repository-wide findings:** The existing `poc/security-identity/` is only a static shell/request-shape diagnostic. The existing `poc/native-identity-shared-database/` is the relevant identity candidate and already includes `Code.gs`, `Index.html`, a manifest and evidence template. It is a source-only POC; no real Apps Script runtime test has been run. The supplied external `Security.gs` was reviewed as a reference only. Its useful concepts were documented; its email-keyed identity, fixed role ceilings, custom password system, browser-provided token/tokeninfo approach and global mutable dispatcher were not copied.

**Source changes made on development:**
- `poc/native-identity-shared-database/Code.gs`: identity confirmation now fails closed unless issuer, future expiry, subject presence, exact configured audience, verified email, effective-user email match and (when available) active-user email match all pass. The expected audience is read from Script Property `PPCS_POC_EXPECTED_ID_TOKEN_AUDIENCE`; missing configuration is a failure. Raw token, subject, email and audience are not returned. The POC still decodes the runtime-issued token payload and does not independently verify its JWT signature; it never accepts a browser-supplied token.
- `poc/native-identity-shared-database/README.md`: documents expected-audience configuration and its safety requirements; corrected test sequence numbering.
- `docs/security/SECURITY_POC_PLAN.md`: records the hardening and remaining limitations.
- `docs/work-packages/WORK_PACKAGES.md`: records the source-level WP-01 status.

**Validation boundary:** Source review only. No Apps Script execution, synthetic A/B/C account test, spreadsheet read/write, independent signature verification, deployment, OAuth client creation, resource creation, sharing change, production access or paid service was performed. Expected audience must be obtained from the exact project's OAuth configuration, never guessed; if that requires billing or a paid resource, stop and ask. The stable subject fingerprint is exposed only in this synthetic POC for account comparison and allowlist setup; it is not a production credential.

**WP-01 status:** OPEN. Identity runtime proof, workbook access, external document isolation, capacity/concurrency and backup/recovery evidence remain pending. WP-02 remains gated. WP-09 remains reserved for final integrated/live validation and acceptance. Continue source-only checks and design until the user explicitly authorizes any separate free synthetic Google setup/deployment.

## 16. WP-01 Drive document isolation and execution-authority review — 2026-12-21

**Repository check:** Rechecked `development` before continuing. Live head at review start was `1c7ef3ebcf820c43a4290fece9477fda5df94969`; the recursive tree was complete at 87 entries; branches remain `development` and inactive `main`; no open pull requests were found. The review reused the existing document-isolation and identity-feasibility documents rather than creating duplicate designs.

**Branch-wide source finding:** No Drive document service or source implementation was found in the current repository tree/search. The Drive document model, authorization rules and transfer approach are design-only.

**Technical finding:** The native identity POC proposes `USER_ACCESSING`. Apps Script then runs under the visitor's authority; the visitor does not automatically gain access to the owner's private Drive files. Switching to `USER_DEPLOYING` gives the script owner Drive authority, but the effective user and runtime-issued identity token identify the deployer, not the external visitor. The current POC does not solve this combined identity/Drive-authority problem.

**Alternative assessed:** Google Drive supports individual Viewer permissions on specific files and later removal. This could provide a direct-Drive model for individually approved Client-visible files without sharing a project folder. It is not an in-Web-App-only experience: the Client can open the file directly in Drive, and access remains until all direct permissions are revoked. Each version and each direct grant must be tracked; inherited folder access and residual direct child permissions must be considered. This is not approved as a change to the current design and requires an explicit user decision.

**Documentation updated on `development`:**
- `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md` section 13.
- `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md` section 18.
- `docs/work-packages/WORK_PACKAGES.md` WP01-D61.

**Current recommendation:** Keep Drive files/folders private. Do not implement document upload/preview/download or direct ACL sharing until the identity and execution-authority design is resolved. Do not infer Drive access from the link-editable Sheets database.

**Validation/cost boundary:** Official documentation and repository source review only. No Drive resource, file permission, ACL, sharing change, Apps Script project, deployment, production data, paid service or billing activation was used. No live testing was performed.

**Next step:** Continue WP-01 with the remaining non-live architecture gates (capacity/concurrency and backup/recovery reconciliation), then consolidate the evidence and blockers into the WP-01 Exit Audit. Do not start WP-02 until the formal exit audit is documented and accepted. Keep WP-09 for final integrated/live validation and acceptance.

## 17. WP-01 capacity/concurrency and backup/recovery reconciliation — 2026-12-21

**Fresh repository check:** At session start, development head was 09a473ac2f2e48eaa53f8b7688ef5eab326ea3e1; branches were development and inactive main; recursive tree contained 87 entries and was not truncated. Work continued only on development.

**Reviewed existing work:** docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md, docs/governance/BACKUP_AND_RECOVERY_DESIGN.md, docs/work-packages/WP-01_EXIT_AUDIT_TEMPLATE.md, and the atomic progress-configuration persistence contract. No duplicate capacity or backup plan was created.

**Official platform baseline documented:**
- Sheets file size: up to 20 million cells or 100 MB.
- Apps Script: six-minute maximum execution; 30 simultaneous executions per user and 1,000 per script.
- Sheets API (separate from Apps Script service quotas): 300 read and 300 write requests/minute/project; 60 read and 60 write requests/minute/user/project; a batch counts as one request; approximately 2 MB recommended payload; 180-second request processing timeout.
- LockService ScriptLock serializes only cooperating script executions. It does not prevent direct spreadsheet Editors from changing the database outside the app lock.
- Personal Google storage is shared across Drive, Gmail and Photos. Full database backup copies therefore consume existing storage; no paid storage is allowed.

**Design implications recorded:** Every PPCS read-modify-write critical section must acquire the shared ScriptLock, re-read and revalidate after acquisition, persist, flush before release and release in a guaranteed cleanup path. Keep the lock critical section short. API rate-limit retries must be bounded and preserve the same idempotency key; a timeout/lost response requires authoritative outcome verification, never blind replay. The direct-editor race remains an accepted integrity limitation.

**Backup policy recorded:** Manual initiation only; no scheduled backup. Backup copies require a no-direct-edit window, timestamps, independent manifest and post-copy verification. This mitigates but does not prove a transactionally consistent snapshot. No automatic deletion/retention period was invented. Backup retention, RPO, RTO and minimum storage headroom remain open.

**Files updated:** capacity plan sections 12–13; backup design sections 12–13; Work Package register WP01-D62; WP-01 Exit Audit template documentary review section.

**Status:** AC-29 Pending (no backup/restore rehearsal); AC-32 Pending (no approved workload, thresholds, sizing or capacity test); AC-33 Partial source design only (no actual adapter/runtime/concurrency proof); AC-31 remains incomplete. WP-01 remains OPEN; WP-02 gated; WP-09 reserved for final integrated/live validation and acceptance.

**Cost/safety:** No Google resource, backup, restore, deployment, sharing change, production data, billing activation or paid service was used. No test resources were created. Continue with schema/column reconciliation and WP-01 exit-evidence consolidation; do not advance to WP-02 until the formal exit audit is completed and accepted.

## 18. WP-01 canonical capacity inventory reconciliation — 2026-12-21

Compared the canonical physical column register, SetupDatabase.gs PPCS_TABLE_HEADERS and the workload-plan table inventory. Verified 44 table keys in the register and initializer, no missing/extra names, 446 total header columns, and all 44 tables represented in the capacity inventory. Recorded as WP01-D63 in WORK_PACKAGES.md and the WP-01 Exit Audit template.

This is source-level reconciliation only. It does not establish the actual allocated spreadsheet grid cell count, expected row volumes, retained-history growth, storage use or runtime capacity. No workbook was created or accessed. AC-32 remains Pending; WP-01 remains OPEN; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance.


## 19. WP-01 physical database specification / initializer reconciliation — 2026-12-21

Compared `PHYSICAL_DATABASE_SPECIFICATION.md`, `PHYSICAL_COLUMN_REGISTER.md` and `SetupDatabase.gs`. All 44 table names and every ordered header match exactly; total physical columns are 446. Corrected stale 444-column summary text in the physical specification and register.

Documented actual initializer behavior: setup-owned development workbook creation/resumption and marker guard; link-editor sharing setup/verification; missing-tab creation; header write only on blank sheets; mismatch/extra populated-column rejection; frozen header row, column widths and basic formatting; unexpected tabs preserved/reported.

Documented omissions: no explicit maximum row/column grid sizing, data validation/dropdowns, formulas, filters, protected ranges or relational constraint enforcement. These must not be claimed as implemented. Low/expected/peak workload volumes remain TBD; no capacity claim is approved.

Recorded as WP01-D64 and in the WP-01 Exit Audit template. Source review only; no Google resources, runtime, sharing changes, deployment, production data or paid services used. WP-01 remains OPEN; WP-02 gated; WP-09 reserved for final integrated/live validation and acceptance.

## 20. WP-01 setup preview / partial-initialization review — 2026-12-21

Reviewed `previewDatabaseSetup()`, `setupDatabase()`, `_initializePpcsWorksheets_()` and `verifyDatabaseSchema()` in SetupDatabase.gs. The preview is read-only. Actual initialization writes sequentially and is not atomic: a later header mismatch or service error can leave earlier missing tabs/headers created. Existing data rows are not cleared; corrected reruns are intended to resume. Setup must be followed by review of its result and `verifyDatabaseSchema()`. Record this as WP01-D65. A future migration runner needs full preflight before writes and explicit resumable recovery. Source review only; no workbook or runtime test. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## 21. WP-01 field-level dictionary reconciliation — 2026-12-21

Compared DATA_DICTIONARY.md and PROJECT_CONTROLS_DATA_DICTIONARY.md against PHYSICAL_COLUMN_REGISTER.md and SetupDatabase.gs. The only material field-set mismatch was Progress_Method_Assignments: the core dictionary had 13 fields while the physical register/initializer already had 15. Aligned the dictionary with DEC-041 by documenting Assignment_Scope and Formula_Version and the exact scope/precedence/versioning rules. Paired logical field labels (for example Created_By / Created_At) intentionally expand to separate physical columns.

Recorded as WP01-D66. Google Sheets does not enforce relational foreign keys, conditional requirements, composite uniqueness or effective-period constraints; these must be validated in the trusted server-side service. Detailed type/length/precision and validator-to-synthetic-case mapping remain open. Source review only; no runtime, workbook, migration, deployment, production data or paid service. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live validation and acceptance.


The source-only database schema regression harness `poc/database-setup/SetupDatabaseSchema.test.js` was extended to assert that the canonical Progress_Method_Assignments dictionary fields and order match SetupDatabase.gs, including Assignment_Scope and Formula_Version. The test source was inspected after update; it was not executed, so no test pass is claimed.
## 22. WP-01 validator coverage inventory — 2026-12-21

Reviewed existing pure helper files and the canonical data dictionary. Confirmed source helper coverage for Project-to-Portfolio checks, WBS sibling sequence/reorder, dependency endpoint/duplicate/cycle checks, schedule/calendar date calculations and progress configuration scope/formula resolution/write planning. These components do not collectively form an integrated Sheets-backed application service; trusted data loading, authorization, lock/re-read, persistence and audit must be connected by server-side services.

No dedicated validator/service found for identity/user lifecycle, roles/membership/permission scope, calendar/holiday version administration, milestone lifecycle, baseline snapshot/approval transitions, document/version access, project-controls/finance, backup/restore or general operation-journal recovery. Project date/status/manager membership and full WBS parent-chain checks also require explicit coverage.

Recorded as WP01-D67. Source review only; no runtime, Google resources, production data, deployment or paid service. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## 23. WP-01 database integrity and validator-to-test matrix — 2026-12-21

Rechecked the live `development` branch before work: head `9e9be89eaabd5faf3f0d6cdd7a4b8a2a7a7aee8a`, recursive tree matched the head with 87 entries and was not truncated; branches remain `development` and inactive `main`; no open PRs.

Added `docs/database/WP-01_DATABASE_INTEGRITY_VALIDATION_MATRIX.md` as WP01-D68. It covers all 44 physical tables and maps documented record identifiers, explicit relationships/composite keys, conditional fields, workflow/effective-period rules, current validator scope and minimum synthetic test cases. It distinguishes confirmed rules from open decisions; no unspecified natural keys, field lengths, numeric scales or workflow states were silently invented.

The matrix records cross-table controls for typed references, server-derived project/portfolio context, membership/role separation, inclusive periods, append-only audit/history, immutable snapshots, concurrency-safe lock/re-read, idempotency and recovery. Existing pure helpers are not described as complete Sheets-backed services.

**Next work:** turn the matrix into bounded implementation-ready validator/service specifications, beginning with the shared record-validation contract and foundational organization/portfolio/project/user/membership relationships. Resolve open design questions only where necessary; do not start WP-02 until WP-01 Exit Audit is passed.

**Status and evidence:** WP01-D68 is documentation inventory only. No validators were implemented and no test was executed. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance. No Google resource, Apps Script runtime, deployment, production data or paid service was used.


## 24. WP-01 generic record-shape validation foundation — 2026-12-21

Repository-wide recheck at session start confirmed `development` head `26d7513ece4e8b774ddbe0328dcbed62f0dbe671`, matching recursive tree of 88 entries, not truncated; branches `development` and inactive `main`; no open pull requests. GitHub reports `main` as default branch, but programme work remains exclusively on `development` as instructed.

Searched repository-wide for an existing generic record validator; none was found. Added `RecordValidationRules.gs`, `poc/record-validation/RecordValidationRules.test.js`, its README and `docs/database/RECORD_VALIDATION_CONTRACT.md`. The helper validates record shape/basic scalar types against an explicit server-owned field specification and rejects unknown fields. It does not normalize or coerce values.

Executed the exact committed helper and test harness in an isolated JavaScript V8 runtime with minimal Node built-in shims: **39/39 synthetic cases passed**. A separate 12-case spot check also passed after correcting date/timestamp edge handling. This is source-level synthetic evidence only, not Node CLI or Apps Script execution, Sheets adapter, concurrency or live integration evidence.

Recorded as WP01-D69 in the matrix, Work Package register and WP-01 Exit Audit template. The contract clearly excludes foreign keys, scope, uniqueness, effective dates, workflow, authorization, locks, persistence, audit and Google service integration. No table is considered fully validated by the generic helper.

**Next work:** define explicit server-owned operation-specific field specifications for Portfolios and Projects, using only approved dictionary rules; add a separate trusted-row foreign-key/scope validator after confirming the repository has no equivalent. Then add synthetic cases and update tracking documents. Do not silently choose unspecified maximum lengths, precision, enums or status transitions.

**Status/cost:** WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance. No Google resource, Apps Script execution, deployment, production data or paid service was used.


## 25. WP-01 Portfolio and Project field validation; dictionary reconciliation — 2026-12-21

Continued the repository-wide check on `development`. The 44 physical table sections were compared against both logical data dictionaries after expanding paired logical fields such as `Created_By / Created_At` into their separate physical columns and recognizing the canonical Backup_Events heading. All 44 physical tables have corresponding dictionary field definitions; no field-set mismatch remains. The Backup_Events heading uses a different heading level/label form, not a missing physical table. The existing Progress_Method_Assignments 15-field correction remains intact.

The integrity matrix was corrected where the source dictionary had more precise rules than the initial summary: User_Identities revocation fields are required when revoked; Risks use integer Probability/Impact 1–5 and derived Risk_Score = Probability × Impact; Issues, Deliverables, Deliverable_Reviews, Change_Requests and Project_Reports now reflect their actual documented enum and conditional rules. Unspecified workflow details remain explicitly open.

Added `PortfolioProjectFieldRules.gs` and its 18-case synthetic harness. The source-defined Portfolio and Project field specs cover 4 and 10 fields respectively, exact status enums, and Project Start_Date ≤ Finish_Date. The exact committed helper and harness passed **18/18** cases in isolated JavaScript V8 execution with minimal Node built-in shims. The generic record-shape harness remains **39/39**. Combined: **57/57**. No Apps Script or Google Sheets runtime, Node CLI, adapter, concurrency or live test was performed.

Recorded as WP01-D70 in the matrix, Work Package register and Exit Audit template. No Google resources, deployment, production data or paid service used. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.

**Next work:** define and test authoritative reference validation for Portfolio owner and Project Portfolio/Project Manager relationships, preserving Project_Code uniqueness within Portfolio and ensuring Project Manager membership is active. Keep permission authorization separate from mere membership. Then proceed to user profile and membership lifecycle rules.


## 26. WP-01 composed Portfolio and Project integrity candidates — 2026-12-21

Added `PortfolioProjectReferenceRules.gs` and `PortfolioProjectValidationRules.gs`. Portfolio candidate validation composes field shape, active owner reference, authoritative existing Portfolio ID checks and create/update ID semantics. Project candidate validation composes field shape/date order, Project-to-Portfolio existence, Project_Code uniqueness within Portfolio, Project_ID create/update semantics, and active Project Manager user plus active same-project membership checks. Project Manager membership is not an action permission; separate authorization is mandatory.

Strengthened `ProjectRules.gs` to reject malformed existing Project rows with missing/unknown Portfolio_ID or blank Project_Code and to detect duplicate existing codes among unaffected rows within one Portfolio. An update may repair its own duplicate by changing the target code; the proposed code is checked against every other row. Same Project_Code remains reusable across portfolios. Added regression cases for repair and prototype-like identifiers.

**Test evidence:** 19/19 reference cases, 23/23 composed candidate cases, 28/28 ProjectRules cases. Previously run generic field-shape 39/39 and Portfolio/Project field 18/18. Combined current source-only synthetic evidence: **127/127** isolated V8 cases. The harnesses were run against exact committed source files in a JavaScript V8 runtime with minimal Node built-in shims. This is not Node CLI, Apps Script, Sheets adapter, concurrency or live testing.

Recorded as WP01-D71 in the matrix, Work Package register and Exit Audit template. No Google resource, deployment, production data or paid service used. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.

**Next work:** proceed from this bounded Portfolio/Project validation tranche to the foundational Users and Project_Members field/reference lifecycle rules. Preserve separation between membership and roles/permissions. Do not implement identity/session authentication before the external identity feasibility gate is resolved.

## 27. Approved programme-wide Work Package scope and closure framework — 2026-12-21

The user approved the fixed-scope and measurable-closure framework, recorded as DEC-042 in `docs/governance/DECISION_LOG.md`.

**Repository records updated:**
- `docs/work-packages/WORK_PACKAGES.md`: fixed scope, explicit exclusions, mandatory exit gate, PASS/CONDITIONAL/FAIL meanings, change control, audit limits, reopening rules and retrospective WP-01 application.
- `docs/work-packages/WP-01_EXIT_AUDIT_TEMPLATE.md`: reusable exit-audit gate for all WPs, evidence classification, carry-forward rules, decision/approval record and audit-cycle limit.
- `docs/governance/DECISION_LOG.md`: DEC-042 confirmed user approval.
- This session handoff.

**Binding closure rule:** A WP closes only on PASS after all mandatory deliverables and acceptance criteria are evidenced, required WP-level non-live verification passes, blocking critical/high defects are absent, carry-forward matters have approved ownership/disposition, dependencies/handover are recorded, and the user accepts the formal exit audit. CONDITIONAL and FAIL both leave the WP OPEN. One planned completion review and one formal exit audit are allowed; failed criteria receive targeted correction/recheck, not repeated whole-package audits. Reopen a closed WP only for new material evidence or an approved scope change, and only for the affected criterion/deliverable.

**Fixed WP boundaries:** WP-01 architecture/database foundation; WP-02 identity/security/permissions; WP-03 portfolio/project management; WP-04 WBS/scheduling; WP-05 Gantt/progress/milestones; WP-06 project controls; WP-07 administration/agreed finance; WP-08 governance/reporting; WP-09 final integrated/live testing and acceptance. Detailed in-scope deliverables and exclusions are in the Work Package register.

**Retrospective WP-01 disposition:** The framework does not close WP-01 or waive its genuine foundation feasibility gates. Existing completed Dxx reviews and synthetic evidence must be reused, not repeated. Work belonging to later WPs must be transferred rather than expanding WP-01. WP-02 remains gated until WP-01 receives a user-accepted PASS exit audit; WP-09 remains final.

**Safety/cost:** Documentation-only repository changes on `development`. No branch created, no production deployment/data access, no Google resources, sharing changes, live tests, paid service or billing activation.


## 28. WP-01 Users and Project_Members foundational validation — WP01-D72 (2026-12-21)

Repository-wide startup check confirmed the live `development` head was `46f93d6cf3fb53a9ce4f0182f43a62436b115d22`, the recursive tree matched the head with 102 entries and was not truncated, branches remain `development` and inactive `main`, and there are no open pull requests. The repository default branch remains `main`; all programme writes continue to target `development` explicitly.

Added `UserMembershipFieldRules.gs`, `UserMembershipReferenceRules.gs`, and `poc/record-validation/UserMembershipRules.test.js`. Users field/reference candidates validate the dictionary-defined eight fields, supported account statuses, User_ID uniqueness and immutable create/update ID. Project_Members candidates validate six fields, supported membership statuses, Start_Date ≤ End_Date, existing Project and Active User references, immutable ID, duplicate record IDs and one Active membership per Project/User pair. Membership is not a role or permission.

**Evidence:** 39/39 synthetic cases passed in isolated JavaScript V8 execution against the exact committed source. No Apps Script/Sheets runtime, live database, deployment, production data or paid service was used.

**Boundary/limitations:** email syntax, normalization algorithm and uniqueness are not specified and were not invented; the conditional Email trigger is unresolved. Account/membership transitions, identity proof/linking, actor-reference policy, role assignments, permissions, authorization and full service persistence/audit are outside this tranche. No identity/session work was started. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

**Next bounded step:** continue the WP-01 foundational data-integrity matrix only where a requirement is explicitly within the approved architecture/database scope. Do not start WP-02 or build user authentication/permission workflows before WP-01 exit acceptance. Reuse existing synthetic evidence; rerun a harness only when its source changes.


## 29. DEC-042 application — WP-01 scope and exit-gate normalization (2026-12-21)

Applied the approved fixed-scope baseline to the accumulated WP-01 register and Exit Audit. The original WP-01 outstanding list mixed foundation deliverables with later-WP business behavior. Replaced the current outstanding list with the bounded DEC-042 foundation obligations and retained earlier entries as historical evidence.

**Transfers recorded:** WBS/dependency/scheduling helpers and tests to WP-04; progress calculation/configuration and persistence helpers/tests to WP-05; identity/security POC execution and permission enforcement to WP-02; project-control workflows to WP-06; actual-cost/finance workflows to WP-07; reporting/governance behavior to WP-08. Database schemas/dictionaries and foundational record-shape/reference/integrity helpers remain WP-01. Portfolio/project CRUD remains WP-03 while foundational data integrity checks remain WP-01.

The Exit Audit now states that historical Pending AC entries transferred to later WPs do not block WP-01 closure. Current WP-01 closure uses eight bounded gates: architecture/schema, foundational data integrity, platform/identity feasibility, capacity/concurrency, backup/recovery, setup/zero-cost boundary, decisions/risks/handover, and formal user-accepted PASS audit. WP-01 remains OPEN; the scope change does not waive genuine feasibility gates. WP-02 remains gated; WP-09 remains final.

No product requirements were deleted; work and evidence were reassigned to their owning WP to prevent duplicate audits and scope creep. No new branch, Google resource, deployment, production data access or paid service was used.


**WP-01 validator boundary clarification:** executable validation in WP-01 is limited to the shared generic record-shape helper and foundational Portfolio/Project and Users/Project_Members candidate checks. The remaining 44-table inventory is a schema/relationship reference, not a requirement to build 44 validators or complete database services before WP-01 closes. Operational validation and workflows transfer to WP-02 through WP-08 according to DEC-042.


## 30. WP-01 remaining gate prerequisites — 2026-12-21

The approved DEC-042 scope is now normalized in the Work Package register and Exit Audit. WP-01 executable validation is limited to the shared record-shape helper plus Portfolio/Project and Users/Project_Members candidate integrity. Do not build validators/services for all 44 tables.

**Remaining genuine WP-01 gates:**
1. Identity/data-access feasibility: the native Apps Script identity and private Drive delivery candidates remain unproven. Existing POC source is ready for a bounded synthetic run, but no Apps Script project, OAuth client, dummy spreadsheet, Drive test resource or deployment exists. Explicit user authorization is required before creating these resources. Stop if any step requires billing, paid quota or unclear cost.
2. Capacity/concurrency: official limits and test plan are documented, but low/expected/peak workload values and numeric pass thresholds are TBD. Do not invent these values; request user input when capacity sizing is the next action.
3. Backup/recovery: design exists but no backup/restore has run. Storage headroom, retention and recovery objectives remain open; any test must use synthetic resources only.
4. Setup runtime verification: source-level preview/sharing/schema checks exist, but Apps Script runtime setup remains untested and requires separately authorized synthetic resources.

No further broad validator audit is required. WP-01 remains OPEN; WP-02 is gated; WP-09 remains the final integrated/live testing and acceptance stage.


## 31. Synthetic Google identity test preparation — user approved (2026-12-21)

The user approved proceeding with preparation of the isolated synthetic Google identity/shared-Sheets feasibility test. Added `poc/native-identity-shared-database/WP-01_SYNTHETIC_IDENTITY_TEST_RUNBOOK.md` with exact dummy workbook and Apps Script setup, required Script Properties, deployment settings, A/B/C test sequence, pass/fail rules, evidence hygiene and cleanup guidance. The runbook requires a stop if billing, payment, paid quota, storage purchase, or unclear cost appears. It uses only existing free account capabilities and separate synthetic resources.

The POC source and manifest were reviewed before preparing the runbook. It uses `USER_ACCESSING`, signed-in `ANYONE` access (not anonymous), and only the documented openid/email/spreadsheets scopes. The test requires three distinct controlled Google accounts (A/B allowlisted; C control). If those accounts are not available without paid or unacceptable signup steps, the missing tests must be reported as not run, not assumed to pass. The exact expected token audience must be established from the project's OAuth configuration; it must never be guessed.

**Execution boundary:** no Google account, Apps Script project, OAuth client, spreadsheet, sharing setting or Web App deployment was created or changed from this chat. No Google account-management or Apps Script deployment connector is available in the current tool set. The runbook is ready for the user to execute in their own Google account. If the Google UI presents a billing/paid/unclear-cost step, stop and return with the non-sensitive prompt text before proceeding. Production remains untouched; WP-01 remains OPEN; WP-02 gated; WP-09 final.


## 32. Concurrent sessions confirmed; Auth_Sessions schema alignment — 2026-12-21

The user confirmed and approved concurrent PPCS sessions. A user may remain signed in on multiple devices/browsers; each successful login has an independent session. Logout revokes only the current session. An Administrator with explicit session-management permission may revoke one or all sessions for a user. Suspension/disablement invalidates all active sessions, and every protected request checks current account status and current permissions.

Recorded as DEC-043. The canonical design adds Auth_Sessions with nine fields: Session_ID, User_ID, Token_Hash, Created_At, Expires_At, Last_Seen_At, Revoked_At, Revocation_Reason and Status. Initial absolute lifetime is eight hours. Only a hash of a high-entropy opaque application session token is stored. Raw session tokens and provider credentials are not stored. No sliding expiry or idle timeout was added. Last-seen persistence must be throttled; exact interval is deferred to WP-02 implementation and verification.

**Repository changes:** updated the logical schema, core data dictionary, physical column register, physical table registry/relationship specification, SetupDatabase.gs header map and offline schema consistency assertions. Expected physical schema is now 45 tables / 455 columns. Existing workbook migration is not performed by these source changes; any already-created development workbook requires a separately controlled, backup-first migration. The initializer must not be run against production.

**Scope:** session lifecycle implementation, login UI, authorization and runtime security remain WP-02. This schema design does not start WP-02 or close WP-01. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance. No Google resource, deployment, production data, paid service or billing activation was used.


## 33. Client/internal account classification decision — 2026-12-21

The user confirmed that Clients are external users and all other roles are internal organizational users. The same person may hold both classifications under one PPCS account only when an Administrator explicitly allows it. Default state is mutually exclusive; dual classification is an explicit, auditable exception. Matching email addresses, provider identity claims or project membership must not automatically grant dual status.

Dual classification does not bypass portfolio/project scope, membership, Client-facing restrictions, feature/action permissions or server-side checks. The authorization actor and timestamp must be auditable. Recorded as DEC-044. This is a design decision, not implemented or live-tested behavior. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 34. DEC-044 WP ownership and current WP-01 blockers — 2026-12-21

DEC-044 is confirmed and recorded in the decision log, user design decisions and Administrator permission model. Its implementation is assigned to WP-02. The WP-01 Work Package register and exit-audit template now explicitly carry it forward without adding dual-role implementation to WP-01 acceptance.

Current WP-01 blockers remain unchanged and bounded:
- G03 identity/data-access feasibility: native external-user identity and the PPCS-authorized external document-link model remain unproven. PPCS must authorize each specific link before display; Clients may then open it directly. Destination-side authentication, permissions and revocation remain separate concerns. No public/anonymous link or automatic ACL change is authorized.
- G04 capacity/concurrency: workload volumes, retention assumptions and numeric thresholds remain unapproved; do not invent values or run a capacity test against guessed workloads.
- G05 backup/recovery: manual backup is confirmed, but retention, RPO, RTO and minimum storage headroom remain undecided; no backup/restore has run.
- G06 runtime setup: source review is not Apps Script runtime evidence; synthetic resource creation requires explicit authorization and a confirmed zero-cost path.
- G08 exit audit: not performed. Do not close WP-01 or start WP-02 until mandatory gates are evidenced/dispositioned and the user accepts a PASS exit audit.

No production resources or data were accessed, no Google resource was created, no deployment or live test was performed, and no paid service or billing activation was used. Only the single development branch was modified.

## 35. DEC-045 — PPCS-authorized external document links — corrected 2026-12-21

The user clarified that external repository/document links displayed in the PPCS Web App are accessible to Clients and confirmed that Clients may open those links directly once PPCS has authorized and displayed them. PPCS must perform server-side checks before exposing each link: current account/session status, project scope/membership, feature/action permission, Client visibility and document/version state. The destination may be an external repository; PPCS need not stream the file itself.

This does not imply that every destination is public or anonymous, nor does it automatically grant or broaden external repository permissions. The destination may require its own sign-in or file-level access. Link visibility in PPCS is not proof that downstream access is revoked when PPCS access changes.

This is a binding access/display requirement, not proof of feasibility. WP-01 G03 must assess zero-cost link authorization/display and destination-side access/revocation limitations. PPCS need not stream the document itself; direct opening is allowed after PPCS authorization. No public/anonymous link or automatic ACL change is authorized. Operational implementation belongs WP-02 after WP-01 exit. No Google resource, ACL, deployment, production data or live test was changed. WP-01 remains OPEN; WP-02 gated; WP-09 final.


DEC-045 correction: Clients may open external repository/document links directly after PPCS authorizes and displays the specific link. This supersedes the Web-App-only interpretation recorded above; destination-side authentication and permissions remain independently applicable.

## 36. DEC-045 clarification and WP-01 tracking reconciliation — 2026-12-21

The user confirmed that Clients may open external repository/document links directly once PPCS has authorized and displayed the specific link. The destination may still require its own authentication or file-level permission; PPCS link visibility does not itself grant destination access or revoke permissions already granted. No public/anonymous links or automatic repository ACL changes are authorized.

Reconciled the WP-01 Work Package register, Exit Audit template, identity/document feasibility record and this handoff so the current gate describes PPCS-authorized external links rather than mandatory in-Web-App file streaming. Corrected the WP-01 exit-gate schema baseline to 45 tables / 455 ordered columns, matching the canonical initializer and physical register. Historical entries remain for traceability; the current controlling gate text is authoritative.

No source-code behavior was changed. No test was run, no Google resource or ACL was changed, no deployment or production access occurred, and no cost was incurred. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final. Next work remains bounded to WP-01 G03 zero-cost feasibility disposition, G04 workload inputs, G05 backup/recovery decisions and G06 setup boundary before the single formal exit audit.


## 37. DEC-046 — active-project workload assumption recorded (2026-12-21)

The user estimates fewer than 10 active projects at a time. For conservative planning, the workload model records up to 9 active projects organization-wide in expected and peak scenarios; the low scenario remains TBD. This is a planning assumption only, not a demonstrated capacity limit or performance guarantee.

Updated the WP-01 synthetic workload/capacity plan, WP-01 gate register, decision log and user design decisions. Other workload dimensions (internal/external users, portfolios, WBS density, retained history, concurrency, documents, attachment storage) and numeric pass/stop thresholds remain TBD. G04 is therefore only partially informed and remains OPEN; project count alone does not support row/cell sizing or a capacity claim.

No capacity test, Google resource creation, Apps Script execution, deployment, production data access/change, paid service or billing activation occurred. Only the single \`development\` branch was modified. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains reserved for final integrated/live testing and acceptance. Next bounded work: continue G03 zero-cost identity/document-link feasibility disposition, then resolve remaining G04 inputs and G05/G06 prerequisites without repeating completed audits or creating resources without explicit authorization.


## 38. DEC-047 — consolidated workload and backup/recovery assumptions approved (2026-12-21)

The user answered all 29 WP-01 capacity and backup/recovery questions and accepted the proposed values:

- 20 internal accounts, 20 external Client accounts, 20 concurrent users.
- 5 portfolios and 10 active projects organization-wide. This supersedes DEC-046's earlier up-to-9 assumption.
- 20 Modules/project, 20 Activities/Module, 20 Tasks/Activity and 20 Sub-Tasks/Task.
- 30 milestones, 100 dependencies, 10 baseline versions, 100 risks, 100 issues, 100 deliverables and 50 change requests per project.
- Weekly progress reporting; 5-year progress history.
- 100 cost transactions/project/month; 52 reports/project/year.
- 200 documents/project; 15 versions/document; 200 access events/project/month; 15 MB maximum attachment size; 5-year document/access history.
- Weekly manual backup; 12-week retention; RPO 7 days; RTO 2 business days; existing free Google Drive storage only, no additional purchase.

Full-density WBS arithmetic is 160,000 Sub-Tasks/project and 1,600,000 across 10 active projects. This is a severe stress bound, not a forecast or proof that Sheets can support it. The capacity plan must separately model realistic expected density and map inputs to physical tables, retained history, allocated grid cells and Drive bytes. No capacity claim or test result may be inferred from assumptions.

A missed manual weekly backup can breach the 7-day RPO. Show last verified backup age and warn when overdue. Confirm actual free Drive storage headroom before backup. Retention, RPO and RTO are policy targets, not demonstrated performance.

Before this update, the live development head was verified as 40071f10bf420da0fd8f0fff6ffac0024b3b0641 and the current branch tree and relevant tracking files were inspected. All writes are confined to the existing development branch; main remains untouched.

WP-01 remains OPEN. G04 has approved inputs but still needs physical-table row modelling, expected-density assumptions, quota/stop-threshold analysis and separately authorized synthetic evidence. G05 has policy targets but needs storage-headroom confirmation and a separately authorized synthetic backup/restore rehearsal. G03 identity/data-access feasibility and G06 runtime setup remain open. WP-02 remains gated until a user-accepted PASS exit audit; WP-09 remains final integrated/live testing and acceptance.

No Google resource, capacity test, backup/restore, deployment or production data access/change occurred. No paid service, storage purchase or billing activation occurred. No additional branch was created or modified.


## 39. WP-01 maximum-density capacity stress finding — 2026-12-21

Rechecked the live development branch and canonical physical column register. Source-level counts confirm 45 tables / 455 columns. Using DEC-047's approved maxima, a full-density live-record scenario across 10 active projects produces 1,685,515 rows and 18,516,484 cells across only eight directly modelled tables (Portfolios, Projects, Modules, Activities, Tasks, Sub_Tasks, Milestones and Dependencies), including one header per table. This excludes the other 37 tables and allocated blank cells.

A conditional full baseline snapshot scenario assumes each of 10 retained baseline versions per project captures every Project, Module, Activity, Task, Sub_Task and Milestone. That produces 16,845,100 Baseline_Items rows and 235,831,414 cells including the header (14 columns). This is a stress scenario, not a forecast; no approved sparsity or snapshot-selection rule was found that would justify reducing it by assumption.

**Finding:** the full-density maxima plus complete baseline snapshots are not compatible with the 20-million-cell Google Sheets hard ceiling. This is a conditional no-go for that extreme interpretation, not a rejection of the user's functional requirements and not a verdict on a lower expected-density profile. Do not silently lower WBS maxima, baseline versions, history or switch to a paid platform.

**Next bounded step:** complete a table-by-table expected-density/history model and identify only material missing multipliers (particularly actual populated WBS density and whether each baseline captures every entity). Present explicit alternatives for user decision if free Google Sheets cannot meet realistic needs. Do not repeat schema inventory reconciliation. G04 remains OPEN; WP-01 remains OPEN; WP-02 remains gated pending user-accepted PASS exit audit; WP-09 remains final integrated/live testing and acceptance.

No Apps Script or Sheets runtime was executed, no live workbook inspected or modified, no test resource created, no capacity test run, no backup/restore, no deployment, no production data access/change, no paid service or billing activation. Only the existing development branch is used.


## 40. DEC-048 corrected portfolio workload assumption — 2026-12-21

The user clarified that all 10 active Projects are planned within **1 Portfolio**, replacing the earlier 5-Portfolio capacity assumption in DEC-047. The product rule remains exactly one Portfolio per Project. All other DEC-047 values remain unchanged, including 20 Modules per Project, 20 Activities per Module, 20 Tasks per Activity and 20 Sub-Tasks per Task, plus the approved history, documents and backup/recovery inputs.

Recalculated source-only full-density subtotal across Portfolios, Projects, Modules, Activities, Tasks, Sub_Tasks, Milestones and Dependencies: **1,685,511 data rows and 18,516,468 cells including one header row per table**. This is four fewer rows and 16 fewer cells than the previous five-Portfolio calculation. The other 37 tables and retained history remain excluded. The conditional complete 10-version baseline snapshot scenario is unchanged because it does not include Portfolio rows.

This is not a forecast, test result or capacity guarantee. Do not silently reduce approved maxima or history requirements. Continue the bounded expected-density and remaining table row-driver model. G04/WP-01 remain OPEN; WP-02 remains gated pending formal accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance. No Google resource, capacity test, backup/restore, deployment, production data access/change, paid service or billing activation occurred.


## 41. DEC-049 — reduced active-project workload assumption (2026-12-21)

The user narrowed the current WP-01 capacity-planning workload to **1 Portfolio containing 5 active Projects organization-wide**, superseding DEC-048's 10-project count and DEC-047's original 5-Portfolio / 10-project counts. The product rule remains exactly one Portfolio per Project. WBS maxima remain 20 Modules per Project, 20 Activities per Module, 20 Tasks per Activity and 20 Sub-Tasks per Task. All other DEC-047 account, concurrency, volume, history, document, backup and recovery assumptions remain unchanged.

Source-only full-density recalculation across the eight directly modelled tables: **842,756 data rows and 9,258,268 cells including one header row per table**. This excludes the other 37 tables, allocated blank grid cells and retained history. A conditional complete 10-version baseline snapshot of every entity at maximum density produces **8,422,550 Baseline_Items rows and 117,915,714 cells including the header**. This is not a forecast or test result and still exceeds the 20-million-cell Sheets ceiling.

The live-table subtotal is below 20 million in isolation, but the complete workbook cannot be declared suitable until the other tables, baseline snapshots, history and allocated grid cells are modelled using realistic expected density and safe headroom. Do not silently reduce approved WBS maxima or history requirements.

WP-01/G04 remains OPEN; WP-01 remains OPEN; WP-02 remains gated pending formal user-accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance. No capacity test, Apps Script/Sheets runtime, Google resource creation, backup/restore, deployment, production data access/change, paid service or billing activation occurred. Only the existing `development` branch was used; `main` remains untouched.


## 42. DEC-050 — resource-capacity monitoring and notifications approved (2026-12-21)

The user approved separate Administrator notification thresholds for actual measured resource utilization: 70% early warning, 80% warning, 90% high usage, 95% critical and 100% limit reached. Monitor spreadsheet cell usage, actual available Google Drive storage, Apps Script quotas/execution resources and other applicable platform limits independently. Each notification must identify resource, measured usage, applicable limit, percentage consumed, remaining capacity and recommended action. If usage or limit cannot be measured reliably, display Unavailable / Not measured rather than guessing.

Alert on first crossing of each threshold; suppress duplicate notifications within the same band; retain alert history; alert again at the next higher threshold. A recovery notice may be sent when utilization falls below a crossed threshold. At 100%, block affected operations where necessary to prevent failure or data loss, preserving safe reads and recovery/administrative access where possible. Do not automatically delete data or reduce retention.

This is a design decision only; no monitoring feature has been implemented or tested. Measurement feasibility, monitoring frequency, alert channel, alert persistence and safeguards require bounded design. Use free/no-additional-cost mechanisms only and stop if cost is unclear. WP-01/G04 remains OPEN; implementation follows the work-package sequence after WP-01 exit acceptance. WP-09 remains final integrated/live testing and acceptance.

No runtime test, resource creation, deployment, production change, paid service or billing activation occurred. Only the existing development branch is used; main remains untouched.


## 43. WP-01 continuation — 45-table row-driver mapping completed (2026-12-21)

Repository-wide source-only review mapped all 45 physical tables and their verified column counts to approved workload inputs or explicit unknown multipliers in section 22 of docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md. Directly countable examples include 100 Modules, 2,000 Activities, 40,000 Tasks, 800,000 Sub_Tasks, 150 Milestones, 500 Dependencies, 1,000 Project_Documents, 15,000 Document_Versions, 300,000 Document_Access_Events; Cost_Transactions add 500 rows/month and Project_Reports add 260 rows/year, with retention horizons not yet approved under the approved planning assumptions.

The model identifies material unresolved drivers rather than inventing expected counts: weekly progress-observation granularity (conditional 208.0m Sub_Task-only or 218.4m Tasks-plus-Sub_Tasks rows over 260 weekly periods), baseline snapshot selection (conditional 8,422,550 Baseline_Items rows at full density), and retention/volume for audit, identity/session and operation history, plus calendars, reviews, budgets and archived projects. These conditional values are stress arithmetic, not forecasts or demonstrated capacity.

DEC-050 alert thresholds are approved, but performance-test stop criteria remain separate and unapproved. No Apps Script execution, Google resource creation, capacity test, deployment, production change or paid service was used. WP01-G04 remains OPEN; WP-01 is not ready for exit; WP-02 remains gated by accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.

Next action: inspect existing repository design/source for the three material unresolved multipliers (progress observation/calculation granularity, baseline snapshot selection, and audit/operation-history retention) before asking the user for any remaining decisions. Continue on development only; leave main untouched.


## 44. WP-01 continuation — progress/baseline/history design gaps isolated (2026-12-21)

A focused repository-wide review of the progress framework, data dictionary, baseline/scheduling design and operation persistence contract found that weekly reporting does not itself require one progress observation for every WBS item every week. Progress_Observations are dated user inputs at Module/Activity/Task/Sub_Task level; Progress_Calculation_History is append-only per calculated/approved result, with no fixed weekly calculation trigger. Therefore the 208.0m Sub_Task-only and 218.4m Task-plus-Sub_Task figures remain conditional stress cases, not forecasts.

The current baseline design defines immutable Baseline_Items for Project, Module, Activity, Task, Sub_Task and Milestone. It does not close whether every entity is always included; 8,422,550 rows remains conditional on full-density snapshots for all 10 versions across 5 projects. The schedule design expects dependency relationship/lag preservation in baselines, but the current physical Baseline_Items schema does not visibly contain those fields or a separate baseline-dependency table. This requires reconciliation before schema approval.

Auth_Sessions are explicitly retained and not physically deleted. Several other event/history tables have append-only or historical semantics but no approved numeric retention period. Access_Audit is for Administrator role/permission/scope changes; Document_Access_Events is the separate document access log. Twelve-week backup retention is not application-record retention.

Next bounded action: prepare one consolidated decision set only for the remaining material gaps: progress capture trigger/granularity, baseline snapshot inclusion and dependency representation, and history retention/archival. WP01-G04 remains OPEN; no capacity test, runtime resource, deployment, production change or paid service used.


## 45. DEC-051 — progress, baseline snapshot and history retention decisions accepted (2026-12-21)

The user accepted all recommendations. Progress observations are created on user-submitted updates; weekly reporting does not create automatic no-change observations. Relevant changes recalculate the affected item and ancestors, with immutable calculation history. Every baseline captures all in-scope Project/WBS entities and milestones regardless of blank optional fields, plus all active dependencies in a separate immutable Baseline_Dependencies table (10 columns). Five-year active retention applies to security/access audits, operation journal/events, cost transactions and project reports; existing five-year progress and document-access history remain; Auth_Sessions are retained indefinitely. Older records may be copied to existing free Drive storage only after available headroom and archive integrity/retrievability are verified. No automatic deletion; any source cleanup requires separate explicit authorization. Other unlisted history categories remain unassigned.

The source schema/register/initializer and offline test expectations are now aligned at 46 tables / 465 columns. The offline test itself has not been executed. No live migration, test resource, deployment, production change or paid service occurred. WP-01 remains OPEN; WP-02 remains gated by WP-01 Exit Audit; WP-09 remains final live testing and acceptance.


## 46. DEC-051 source schema reconciliation verified (2026-12-21)

The new Baseline_Dependencies table is present in SetupDatabase.gs, PHYSICAL_COLUMN_REGISTER.md and DATA_DICTIONARY.md with the same ten ordered fields. DATABASE_SCHEMA.md, PHYSICAL_DATABASE_SPECIFICATION.md and the integrity matrix carry the new immutable baseline dependency snapshot relationship. Source-only comparison confirms 46 initializer tables / 465 columns and 46 physical-register tables / 465 columns. The offline SetupDatabaseSchema.test.js expectations and Baseline_Dependencies assertions are updated, but the test has not been executed. WP-01 remains OPEN; no workbook migration, runtime test, deployment or production change is authorized.


## 47. WP-01 capacity consequence — complete baseline snapshot model (2026-12-21)

The complete-baseline rule in DEC-051 changes the maximum-density capacity finding. Across the eight directly modelled live tables, Baseline_Items and Baseline_Dependencies, the ten-table subtotal is 127,223,992 cells including headers at maximum WBS density and 10 baseline versions. Even one complete baseline per project at that same WBS density gives approximately 21,054,862 cells before the other 36 tables, allocated blank grid dimensions and retained history. This exceeds the 20-million-cell Google Sheets limit.

Google Sheets is therefore no-go for simultaneous maximum-density WBS and even one complete baseline per project under these assumptions. This is not a forecast of normal use. Expected-density workload remains unquantified; no scope/history reduction, automatic deletion or paid service is authorized. WP01-G04 remains OPEN pending a realistic density model and bounded zero-cost storage feasibility. No live test or migration performed.


## 48. WP-01 capacity arithmetic correction and sensitivity model — 2026-12-21

A consistency review corrected the complete-baseline cell arithmetic: the prior calculation counted a single header cell rather than all cells in the header row. Correct figures are 117,915,714 cells for 8,422,550 Baseline_Items rows (14 columns including the 14-cell header), 50,010 cells for 5,000 Baseline_Dependencies rows (10 columns including the 10-cell header), and 127,223,992 cells across those two tables plus the eight live tables. At one complete baseline per project and maximum WBS density, the ten-table subtotal is 21,054,862 cells. This small correction does not change the maximum-density Google Sheets no-go conclusion.

The capacity plan now includes a uniform 10%/25%/50%/75%/100% WBS-density sensitivity, explicitly marked illustrative and limited to the eight live tables plus one complete baseline per project. It excludes the remaining 36 tables, other retained history and allocated blank grid cells; it is not a whole-workbook forecast and does not establish actual expected use.

The row-driver map's current controlling statement is 46 tables / 465 columns; an older section-22 introductory sentence still said 45/455 and has now been corrected. WP-01/G04 remains OPEN pending a defensible whole-workbook expected-density model and zero-cost storage feasibility. No test, resource creation, deployment, migration, production change, paid service or billing activation occurred. Continue on development only; main remains untouched.


## 49. WP-01 zero-cost backend screening — research only (2026-12-21)

A current official-source desk review screened Cloudflare Workers Free + D1, Supabase Free/PostgreSQL and Firebase Spark/Firestore as alternatives to Google Sheets. Cloudflare Workers Free + D1 is the leading research candidate for a relational backend comparison, not an approved platform switch. Its published free limits include 100,000 Worker requests/day, 10 ms CPU/request, 500 MB per D1 database, 5 GB total D1 account storage, 5 million rows read/day and 100,000 rows written/day. Static asset requests are free/unlimited. D1 supports atomic statement batches and manual SQL export, but daily quota exhaustion stops queries until reset and the 7-day Time Travel window does not replace the approved 12-week backup-copy retention. The Workers Paid plan starts at $5/month and is prohibited.

Supabase Free (500 MB PostgreSQL) can pause after seven days of low activity and has no included automatic backups. Firebase Spark/Firestore provides 1 GiB, 50,000 reads/day and 20,000 writes/deletes/day; over-quota service is shut off for the remainder of the month, and linking Cloud Billing upgrades to Blaze. Full constraints and official references are in docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md section 11 and docs/governance/COST_AND_RESOURCE_REGISTER.md section 17.

**Disposition:** Cloudflare Workers Free + D1 is a candidate for the next bounded architecture comparison only. No platform selected, account created, resource provisioned, billing linked, deployment performed, data transferred or test run. No charge incurred. Do not upgrade or enable billing. A synthetic proof requires separate explicit user authorization and a confirmed $0 route.

WP-01/G04 remains OPEN pending complete expected-density and storage-byte modelling, identity/authorization and document-access feasibility, backup/restore feasibility, and bounded evidence. WP-01 remains OPEN; WP-02 remains gated by the formal user-accepted WP-01 Exit Audit; WP-09 remains the final integrated live testing and acceptance stage. Continue on development only; main remains untouched.


## 50. WP-01 10-baseline density sensitivity — 2026-12-21

The capacity plan now also applies the approved 10 baseline versions/project (50 complete baselines) to the illustrative uniform WBS occupancy factors. The ten-table subtotal is 99,892 cells at 10%, 665,542 at 25%, 8,462,692 at 50%, 41,022,592 at 75%, and 127,223,992 at 100%. The 75% case exceeds the 20-million-cell Sheets limit before the other 36 tables, retained history and allocated grids are included. The 50% case is not a pass; omitted components remain unquantified. These are sensitivity calculations, not an expected-use forecast.

The one-baseline sensitivity remains separately documented as a break-even view. Use the 10-baseline table as the primary sensitivity because 10 versions/project is the approved workload assumption. WP-01/G04 remains OPEN. No capacity test, account/resource creation, deployment, migration, production change, billing or paid service occurred.


## 51. WP-01 document storage stress finding — 2026-12-21

The current immutable document design creates a new Drive file for every revision. At 5 projects × 200 documents/project × 15 versions/document × 15 MB maximum/version, the conditional upper bound is approximately 225 GB. Even one 15 MB current file for each of 1,000 documents is approximately 15 GB. A standard personal Google Account has up to 15 GB shared across Drive, Gmail and Photos; actual PPCS headroom is unknown and is not reserved for PPCS. These are maximum-size stress calculations, not expected-use estimates.

Cloudflare R2's free Standard allowance is 10 GB-month and overage is billed, so it does not resolve the maximum within the no-charge rule. No R2 or Drive resource was created or measured. The platform feasibility assessment section 12, capacity plan section 28 and cost register section 18 now record this issue.

WP-01 still needs the typical/upper-percentile attachment size, normal retained version count, full-file-per-revision requirement, actual Drive free headroom and interpretation of the 15 MB cap. Do not silently reduce approved retention or size limits. WP01-G03/G04 remain OPEN; WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final live testing/acceptance. No paid service, billing, deployment or production change occurred.


## 52. WP-01 consolidated capacity inputs pending — 2026-12-21

A single consolidated input request is now in section 29 of the WP-01 capacity plan. It requests expected/peak WBS density, weekly progress-observation coverage, typical retained document versions and average size, actual shared Google Account storage headroom, daily application operation volume, and permission for design-only Cloudflare Workers Free + D1 comparison. Proposed numbers are recommendations only and are not approved until the user responds. The approved maximums, history rules, 20-concurrent-user planning input and no-charge constraint remain unchanged.

No test, account/resource creation, deployment, migration, production access/change, billing or paid service occurred. WP-01 remains OPEN; WP-02 remains gated by the formal accepted WP-01 Exit Audit; WP-09 remains the final integrated live testing and acceptance stage.


## 53. DEC-052 — Google-native stack and capacity stop reaffirmed (2026-12-21)

The user directed the programme to follow the MASTER PROMPT and use only Google Apps Script (backend), Google Sheets (database), existing Google Drive storage and GitHub Free (source control). No alternative database, hosting, cloud or storage platform is to be evaluated, recommended, integrated or used. The Cloudflare Workers/D1, Supabase and Firebase screening previously recorded is now historical only and withdrawn as an active direction. If existing Google free capacity is insufficient, PPCS stops; it does not migrate platforms, activate billing, incur charges or silently reduce approved scope/history.

DEC-050 warning thresholds remain 70%, 80%, 90%, 95% and 100%. At any applicable hard limit, CAPACITY STOP ceases all normal application operations and rejects business transactions, writes, uploads, baseline/progress submissions, history-generating operations and background jobs. Return a clear fail-closed notification. Only a minimal static status message and safe read-only Administrator diagnostics/recovery may remain if technically possible without the exhausted resource. Do not retry after quota-exceeded errors or automatically delete data/shorten retention. If quota cannot be pre-measured, mark it unavailable and stop on the first actual quota-exceeded response. The 95% warning is intended to precede a hard stop; do not depend on writing a notification to an already-full resource.

The proposed expected-density/alternative-platform questionnaire is withdrawn. Approved workload maxima and retention rules remain unchanged; they are not a guarantee that all maximum-density combinations fit in Sheets. The capacity guard enforces the actual allowable operating envelope. No application implementation, Google resource, deployment, test, production change, billing setup or migration occurred in this session. WP-01 remains OPEN; WP-02 remains gated by accepted WP-01 Exit Audit; WP-09 remains final integrated live testing and acceptance.

## 54. WP-01 Google-native capacity-stop design — 2026-12-21

- Reverified live repository state before continuing: development was at 211ea8116efce254b207ef8bcaf5e4e6ba147fe3; main remained at 1f521f5d96f33549e0cbb269734b4daf71d8539d. Only development was changed.
- Reviewed the current capacity plan, architecture baseline, work-package register, decision log, backup design, SetupDatabase.gs and the existing progress batch commit service. Existing source contains no demonstrated centralized capacity guard or CAPACITY STOP implementation.
- Added docs/architecture/WP-01_GOOGLE_NATIVE_CAPACITY_STOP_DESIGN.md and aligned the capacity plan section 21, WP01-G04 gate row, and DEC-052 clarification.
- Official Google documentation confirms DriveApp.getStorageUsed() and getStorageLimit() return current-user Drive usage/limit. The values must not be represented as PPCS owner headroom unless execution/storage ownership is proven. Apps Script quota guidance does not provide a general live remaining-quota counter for every service; opaque quotas must be marked UNAVAILABLE and stopped on actual quota exceptions.
- The design requires a mandatory server-side gate, preflight of all allocated Sheets grid cells and projected growth, independent measurable-resource warnings, STOPPED/RECOVERY_PENDING states, no automatic retry or partial continuation, and Administrator-authorized recovery.
- Important platform limitation: if Apps Script itself cannot execute due a Google-level quota/runtime block, PPCS may be unable to persist its stop state, notify the Administrator or render a custom status page. Do not promise otherwise.
- **Evidence boundary:** documentation only. No application source code changed, no tests were run, no Apps Script runtime or Google account storage was accessed, and no workbook, resource, deployment, production data, billing or paid service was used.
- WP01-G04 remains OPEN pending design review and later authorized implementation/evidence. WP-01 remains OPEN; WP-02 remains gated by accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.
- Continue by reconciling any remaining WP-01 capacity design inconsistencies and then the other bounded WP-01 gates. Do not begin WP-02 or live testing.


## 55. WP-01-G03 native identity/shared Sheets POC evidence — 2026-12-21

- Reverified the live branch before work: development was 4a53a1098248a2696b2f4858d5acfa611a364d70; main remained 1f521f5d96f33549e0cbb269734b4daf71d8539d. All changes in this session were limited to development.
- Retrieved prior user-reported results for the three-account synthetic POC; did not repeat the test or create resources.
- Account A (owner/allowlisted) passed identity and guarded dummy write. Account B passed runtime identity claim checks, was added to the POC-only allowlist, and opened/wrote the dummy workbook while General access was Anyone with the link — Editor. Account C was denied by the POC allowlist.
- Sharing panel showed only A individually listed; B's successful workbook access therefore relied on link-Editor access. When the user changed the dummy workbook to Restricted and reran B, the browser returned server-call-failed/write-call-failed (writeVerified=false). This is not a pass; the cause was not established and it does not prove B can access a Restricted workbook without direct permission.
- The user's selected operating model remains DEC-038/DEC-039: Apps Script executes as accessing user; Sheets database is Anyone with the link — Editor; only the Web App URL is intentionally distributed. Anyone obtaining the Sheet URL can directly edit and bypass the Web App; this is the accepted residual risk. Do not represent the database as private or Web-App-only.
- DEC-045: Clients may open an external repository/document link only after PPCS authorizes and displays that specific link. Destination-side authentication/permissions remain independent. No public Drive sharing or automatic ACL changes are authorized.
- Updated the identity/document-delivery feasibility assessment, platform/identity feasibility assessment, WP-01 Exit Audit evidence and Work Packages register. WP01-G03 is recommended PASS for bounded feasibility; this does not prove production session lifecycle or full permission enforcement (WP-02), nor final integration/live acceptance (WP-09).
- No new POC, Google resource, sharing change, deployment, production access, billing or paid service was used. The POC evidence is user-reported and synthetic.
- **Next bounded WP-01 work:** reconcile G04 capacity design acceptance and G05 backup/recovery feasibility. DEC-047 backup policy remains weekly manual initiation, 12-week retention, RPO 7 days, RTO 2 business days and existing free Drive only. No backup or restore has been run; actual owner Drive headroom remains unknown. Do not create a synthetic restore resource without explicit authorization. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 57. WP-01-G05 backup/recovery review and Google storage correction (2026-12-21)

- Reverified development before this work at d5a8a21d94755876a30661c5814b341aa19f7980; main remained 1f521f5d96f33549e0cbb269734b4daf71d8539d. All changes were limited to development.
- Reviewed BACKUP_AND_RECOVERY_DESIGN.md, DEC-047/DEC-051/DEC-052, the capacity plan, capacity-stop design, WP-01 exit audit and work-package register.
- Corrected a material measurement limitation: DriveApp.getStorageUsed() is Drive-only usage, not total Google Account usage across Drive, Gmail and Photos. Drive API v3 about.get exposes storageQuota.usage (total), usageInDrive, usageInDriveTrash and limit. Use it only if the Apps Script Advanced Drive Service is available at no cost and the executing identity is the designated backup owner; otherwise total account headroom is UNAVAILABLE and requires owner confirmation.
- DriveApp File.getSize() returns 0 for Google Workspace application files, while collaborative Google files created/edited after 1 June 2021 count toward account storage. It cannot be used to estimate native Sheets backup-copy size.
- Reconciled the backup design with DEC-047: weekly manual initiation, 12-week retention, RPO 7 days, RTO 2 business days and existing free Google Drive only. No automatic backup deletion; expired packages require owner review and explicit deletion confirmation after a newer verified backup.
- Backup folder must remain private to the designated owner; only that owner may initiate the central backup under USER_ACCESSING. ScriptLock does not block direct manual edits by spreadsheet Editors; backup consistency checks must detect and fail on observed drift.
- Updated the capacity-stop design, capacity plan, backup/recovery design, WP-01 Exit Audit, Work Packages register, Decision Log and Cost/Resource Register.
- **WP01-G05 remains OPEN:** no backup or restore rehearsal has run; actual total owner storage headroom is unknown; no synthetic restore spreadsheet has been authorized. No account storage was measured, no API enabled, no backup created, no deployment/production change, no billing or paid service used.
- WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 58. WP-01-G06 database setup and zero-cost source gate (2026-12-21)

- Reviewed the canonical SetupDatabase.gs, README, architecture baseline, physical register, data dictionary, setup test scripts and identity POC runbook.
- Corrected the stale source comment (44 to 46 expected worksheets) and README (46 tables / 465 columns).
- Updated the architecture baseline for DEC-038/039 link-Editor sharing, the tested ANYONE (signed-in Google users) / USER_ACCESSING configuration and DEC-045 external link authorization. Updated the synthetic identity runbook with the actual user-run results; revocation remains unproven and belongs WP-02.
- Executed the exact SetupDatabaseSchema.test.js contents in an isolated JavaScript V8 harness using in-memory repository file contents: PASS — 46 tables / 465 ordered headers match the physical register, and dictionary assertions pass.
- Executed the exact SetupDatabaseSharing.test.js contents in the same harness with mocked DriveApp methods: 7/7 PASS. This is not Node CLI, Apps Script runtime, or real Google Drive sharing evidence.
- **WP01-G06 is PASS** for source-review and isolated synthetic test scope. No real spreadsheet, Drive resource, deployment, production sharing change, billing activation or paid service was used.
- WP01-G03 is recommended PASS for bounded feasibility based on the user-run identity/shared-Sheets POC. WP01-G04 requires design acceptance and implementation/evidence; WP01-G05 remains open because no backup/restore rehearsal or total owner storage measurement exists. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live acceptance.


## 59. WP-01-G02 foundational data-integrity synthetic test evidence (2026-12-21)

- Reused existing repository test sources; did not expand validator scope or add application features.
- Executed five exact test-script contents in an isolated JavaScript V8 harness with source files supplied in memory and filesystem/VM/Node assertion interfaces mocked.
- Results: generic record shape 39/39; Portfolio/Project field rules 18/18; Portfolio/Project references 19/19; composed Portfolio/Project validation 23/23; Users/Project_Members 39/39. Total 138/138 PASS.
- These pure candidate helpers do not implement trusted Sheets reads, server-side authorization/session lifecycle, permission catalogue enforcement, LockService, persistence or audit integration. Those belong to later work packages.
- **WP01-G02 is PASS** for the defined bounded foundational scope. Do not expand to all 46 table validators in WP-01.
- No Apps Script runtime, Google Sheet, deployment, production data, billing or paid service was used. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 60. Repository-wide WP-01 reconciliation — physical inventory and identity handoff (2026-12-21)

- Rechecked the live `development` branch and inspected the complete recursive repository tree, current application source modules, database setup initializer, physical schema documents, WP-01 gate register, Exit Audit, capacity/backup designs, and prior synthetic test handoffs.
- Live source inventory contains 46 expected database worksheets and 465 ordered physical headers in `SetupDatabase.gs`. Corrected stale current-summary counts in `PHYSICAL_DATABASE_SPECIFICATION.md` and `PHYSICAL_COLUMN_REGISTER.md`; the logical-field-row subtotal is intentionally omitted pending a fresh recount. Updated the current WP-01 scope summary in `WORK_PACKAGES.md` to 46/465. Historical entries documenting earlier 44/444/446 counts remain as chronology, not current truth.
- Corrected the stale README statement that the native identity/shared-database POC had not been executed. It now reflects the user's reported Account A/B/C results, the Restricted-workbook RPC failure (not a pass), and the remaining production session/permission/Drive-delivery limitations.
- Repository-wide source finding: current root contains database initializer and pure validation/rule/service modules, but no root application entry point, production `Code.gs`/API adapter, `Security.gs`, or `Index.html`. POC-only `Code.gs`/HTML files are isolated probes, not the PPCS application. Do not represent the repository as a complete deployed/working web app. This is a source inventory finding; implementation remains governed by the accepted WP sequence and no live deployment is authorized.
- WP01-G02 remains PASS for the bounded 138/138 isolated synthetic cases. WP01-G03 remains recommended PASS for bounded user-run POC feasibility only. WP01-G04 remains OPEN; capacity design is documented but not implemented or runtime-tested. WP01-G05 remains OPEN; no backup/restore rehearsal or verified total owner storage headroom exists. WP01-G06 remains PASS for source-review and isolated synthetic setup tests only. WP01-G01 remains partial pending remaining architecture/schema closure; WP01-G07 partial; WP01-G08 not performed.
- WP-01 remains OPEN. WP-02 remains gated by user acceptance of the formal WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance. No application source behavior, Google resource, deployment, production data, billing or paid service was changed or used.


## 60. WP-01-G01 architecture/schema reconciliation (2026-12-21)

- Compared SetupDatabase.gs, PHYSICAL_COLUMN_REGISTER.md, DATA_DICTIONARY.md, PROJECT_CONTROLS_DATA_DICTIONARY.md and PHYSICAL_DATABASE_SPECIFICATION.md on the live development branch.
- Confirmed 46 table names and 465 ordered columns in the initializer and physical register; every ordered header matches exactly with zero mismatches.
- Confirmed 46 unique table definitions across the two canonical dictionaries, including Backup_Events, and 46 physical-specification registry entries.
- Confirmed the target hierarchy Project → Module → Activity → Task → Sub-Task. Baseline_Dependencies is part of the current 46/465 schema; earlier 44/444, 44/446 and 45/455 counts are historical snapshots.
- **WP01-G01 is PASS** for source/document architecture and schema reconciliation. This is not a live workbook, migration, relational enforcement or Apps Script runtime test.
- Current bounded gate positions: G01 PASS; G02 PASS (138/138 isolated synthetic cases); G03 PASS recommended for bounded user-run identity/data-access feasibility; G04 not passed pending capacity-design acceptance/evidence; G05 not passed pending total owner-storage evidence and authorized synthetic backup/restore; G06 PASS for source review and isolated tests; G07 still requires explicit owner/destination disposition of open dependencies; G08 formal exit audit and user acceptance not performed.
- WP-01 remains OPEN. WP-02 remains gated. WP-09 remains final integrated/live testing and acceptance. No production deployment, live database migration, production sharing change, billing or paid service was used.


## 61. WP-01-G07 decision and dependency ownership disposition (2026-12-21)

- Added an open dependency and ownership disposition register to docs/work-packages/WORK_PACKAGES.md and updated the WP-01 Exit Audit.
- Assigned the remaining user decisions/authorizations: Client Google-account eligibility (G03), capacity design acceptance (G04), designated backup-owner total storage confirmation and synthetic restore resource authorization (G05), and manual review of 12-week backup packages.
- Recorded the Google platform limitation for opaque Apps Script quotas and platform-level execution failures; no fabricated predictive percentages or guaranteed custom stop page.
- Reaffirmed accepted DEC-038/DEC-039 direct-edit risk and DEC-045 external link destination-permission boundary.
- Transferred production sessions/full permissions to WP-02; portfolio/project operations to WP-03; WBS/scheduling to WP-04; progress to WP-05; controls to WP-06; finance to WP-07; reporting to WP-08; final integrated/live acceptance to WP-09.
- **WP01-G07 is PASS** for named ownership and destination completeness. The underlying user dependencies remain open at G03/G04/G05. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## 61. WP-01-G04 exact capacity-stop boundary clarification (2026-12-21)

- Tightened the Google-native capacity-stop design and synthetic plan without changing DEC-050/DEC-052: 70/80/90/95% remain warning bands; 100% or the applicable hard limit is the stop.
- Defined preflight: reject before the first mutation when current usage is at the hard limit or projected post-operation usage would reach/exceed it. For Sheets, calculate allocated cells across every tab and projected grid after the proposed expansion; do not consume the final capacity and then attempt a success/audit write.
- Recorded a proposed measurable-resource recovery clearance for user review: fresh correct-context measurement below 95% plus enough headroom for the next intended operation. This is not an approved new rule until accepted. Opaque Apps Script quotas remain UNAVAILABLE; require evidence the quota condition cleared rather than assuming reset.
- No workload, retention, platform, cost, or approved maximum changed. No runtime test or live Google measurement was performed. WP01-G04 remains OPEN pending user review/acceptance of the design and evidence boundary; WP-01 remains OPEN, WP-02 gated, WP-09 final.


## 62. Capacity and backup storage-measurement wording aligned (2026-12-21)

Updated the current WP01-G04 status row, capacity-plan section 21 and WP-01 Exit Audit design-result note to reflect the official Google storage measurement distinction: DriveApp.getStorageUsed() is Drive-only; Drive API v3 about.get provides storageQuota.usage across services, plus usageInDrive/usageInDriveTrash/limit. Use aggregate values only in the designated backup-owner context and only if the Advanced Drive Service is available/authorized without cost; otherwise require owner confirmation. DriveApp File.getSize() returns 0 for Google Workspace application files and is not a native Sheets backup-size estimate.

This wording correction avoids implying that DriveApp alone can measure total Drive+Gmail+Photos headroom. No API was enabled, no account storage was measured and no backup was created. G04/G05 remain open pending their stated user decisions/evidence.


## 63. Current-session handoff — capacity feasibility and backup-owner storage (2026-12-21)

### Live repository state
- Repository: `ruffledel20-blip/PPCS-VRT`.
- Sole programme branch: `development`.
- `development` was freshly checked at session start: `f1313c5782cd6031be8d72dc0fa4171f19688dfb` (subsequent documentation commits from this session advance it; refresh before next work).
- `main` was checked and remains `1f521f5d96f33549e0cbb269734b4daf71d8539d`; do not use it.

### Capacity disposition
- User reaffirmed the MASTER PROMPT and DEC-052: Google Apps Script + Google Sheets + existing Google Drive + GitHub Free only; no alternative platform or cost. Notify at approved measurable thresholds and cease normal operations at the applicable hard limit.
- WP01-G04 is recorded PASS for bounded documentary feasibility/design only. Approved workload maxima are not treated as typical-use assumptions. The full-density WBS plus one complete baseline per project exceeds the 20-million-cell Sheets ceiling before remaining tables/history/grid; this is a conditional maximum-density NO-GO, not a forecast.
- No expected-density questionnaire is required. Actual operations must preflight measured and projected resource use. Opaque Apps Script quotas remain UNAVAILABLE until authoritative quota errors. No runtime performance/concurrency test or supported-volume guarantee is claimed; final integrated/live validation remains WP-09.
- The previously proposed below-95% recovery clearance was withdrawn as unapproved. Recovery requires fresh evidence that the applicable hard-limit condition has cleared and the next projected operation fits below it.

### Backup-owner dependency
- BACKUP_AND_RECOVERY_DESIGN.md section 16 defines the owner evidence protocol. Actual total Google Account storage and designated-owner/folder identity remain NOT YET VERIFIED.
- User must provide redacted total storage used/quota or free amount, observation timestamp, confirmation the same account will execute backup and own the private backup folder, and attestation that one complete copy plus manifest/verification artefacts fits without buying storage or deleting older verified backups.
- No account, workbook, Drive folder, backup or restore was accessed/created. Synthetic restore still requires explicit authorization for the exact free test resource.

### Session boundary
- No application source code changed. No runtime tests were run. No Google resource, deployment, production data, billing or paid service was used.
- WP-01 remains OPEN; WP-02 remains gated by accepted formal WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.
- Next action: receive the designated backup-owner storage evidence; then assess it against the documented gate. Do not infer account capacity or mark G05 PASS from a policy document alone.


## 64. User clarification — user-driven backup to personal free Drive (2026-12-21)

- User confirmed all PPCS backups will be manually initiated by the user and stored in the user's own existing free Google Drive. No automatic/scheduled backup, time-driven trigger, background backup job, automatic copy or automatic deletion is permitted.
- User is the designated backup owner. Backup destination is a private folder in that account; server must verify effective identity/Drive authority and enforce the authorized backup action.
- DEC-047 weekly manual initiation remains a manual target/reminder only, not a scheduled job. Existing 12-week retention, 7-day RPO and 2-business-day RTO remain policy targets; missed manual backup may breach RPO.
- The earlier request for the user to submit owner identity/storage screenshots before design closure is withdrawn. Actual aggregate storage is checked or confirmed only when the user explicitly requests a backup; if insufficient or uncertain, reject before copying. DriveApp.getStorageUsed() alone is not total Google Account usage.
- No automatic deletion. Any cleanup is separately user-initiated, exact-package selection, and requires a newer independently verified backup.
- Owner/destination identity dependency is resolved at design level. WP01-G05 remains OPEN for implementation and separately authorized synthetic restore rehearsal. No account, workbook, Drive folder, backup, restore, deployment, production data or billing was accessed/changed. WP-01 remains OPEN; WP-02 gated; WP-09 final.


## 65. WP-01-G05 manual backup implementation boundary (2026-12-21)

- Rechecked the live `development` branch and the complete recursive source tree. The branch head at review start was `c6dd8f7811047fa9520e9f0fd4e57d5bc0681b05`; `main` remained `1f521f5d96f33549e0cbb269734b4daf71d8539d`.
- Confirmed `SetupDatabase.gs` contains the ten-column `Backup_Events` schema definition, but no executable backup/restore service exists. The source tree has no production Web App entry point/API adapter or trusted production session/security layer; the setup initializer is development-only.
- DEC-053 resolves the owner/destination policy and point-of-action storage evidence. No advance storage screenshot or figures are required.
- A secure manual backup endpoint must consume the trusted server-side identity/session and permission contract; it cannot rely on browser-supplied email or client-side Administrator state. It must check owner/Drive authority and storage before copying, keep the package private, verify workbook/manifest contents, and remain strictly user-initiated.
- The implementation sequence dependency is material: WP01-G05 still requires service implementation and a separately authorized synthetic restore rehearsal, but the trusted session/security foundation belongs to the later application-security work. Do not bypass that boundary by adding an untrusted parallel identity system or by treating `SetupDatabase.gs` as the application.
- Added the bounded implementation contract to `docs/governance/BACKUP_AND_RECOVERY_DESIGN.md` section 18 and recorded the dependency in the WP register and Exit Audit template.
- No source behavior changed; no tests ran; no Google account, workbook, Drive folder, backup, restore, deployment, production data or billing was accessed or changed. No cost incurred.
- **WP01-G05 remains OPEN; WP-01 remains OPEN; WP-02 remains gated pending user acceptance of the formal WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.**
- **Owner decision required:** decide whether to (a) keep WP01-G05 as a strict WP-01 exit blocker and implement only after an explicitly authorized minimal trusted session/security foundation is available within WP-01's approved scope, or (b) revise the WP-01 gate to close on the approved backup design/contract and transfer executable backup implementation plus synthetic restore rehearsal to the first bounded application-security/integration package after WP-01. No gate is changed by this handoff; user approval is required.



## 66. User approval — DEC-054 WP-01-G05 design closure and WP-02 transfer (2026-12-21)

- User approved Option B. WP01-G05 is now **PASS for bounded design/contract and dependency-transfer scope only**; it is not evidence of an implemented or tested backup/recovery service.
- The executable user-initiated backup service and synthetic restore rehearsal are transferred to the first bounded WP-02 application-security/integration scope, after trusted server-side identity/session and permission foundations exist.
- Preserve DEC-053: user's existing free Google Drive, private destination, manual initiation only, owner/effective-identity and server-side Administrator checks, point-of-action storage preflight, fail closed on uncertainty/insufficient capacity, independent package verification, no automatic backup/retry/deletion.
- The synthetic restore resource still requires separate explicit authorization for the exact no-cost test setup. No production restore is authorized.
- No Google account/resource, workbook, Drive folder, backup, restore, deployment, production data or billing was accessed or changed. No tests were run; no cost incurred.
- WP-01 remains OPEN pending remaining gates and the formal Exit Audit/user acceptance. WP-02 remains gated by that accepted Exit Audit. WP-09 remains final integrated/live testing and acceptance.
- Next: reconcile remaining WP-01 gate evidence and prepare the single bounded formal WP-01 Exit Audit; do not reopen completed evidence without new contradictory information.


## 67. Current WP-01 gate reconciliation after DEC-052 and DEC-054 (2026-12-21)

The current live development branch was rechecked. This note supersedes older handoff statements that still show G04 or G05 as open.

- G01: PASS — architecture/schema source-document reconciliation only.
- G02: PASS — 138/138 isolated synthetic foundational helper cases only.
- G03: CONDITIONAL — bounded user-run signed-in Google identity/shared-Sheets POC supports feasibility under the accepted link-Editor arrangement; the Restricted rerun failure is not a pass. The user must confirm all intended external Clients can sign in with Google accounts. Production sessions and full permission enforcement transfer to WP-02.
- G04: PASS — documentary Google-native capacity feasibility/design only under DEC-052. No runtime capacity/concurrency test or supported-volume guarantee.
- G05: PASS — design/contract and dependency transfer only under DEC-054. Executable manual backup and synthetic restore rehearsal transfer to WP-02 after trusted session/permission foundations; the exact no-cost synthetic test resource still needs separate explicit authorization.
- G06: PASS — source review and isolated synthetic setup/sharing checks only, not live Apps Script or Drive testing.
- G07: PASS — decision/dependency ownership and handover recorded.
- G08: NOT PERFORMED — the single formal WP-01 Exit Audit and user acceptance remain outstanding.

**Next bounded action:** resolve the one explicit G03 user confirmation, then compile and present the formal WP-01 Exit Audit using existing evidence. Do not repeat accepted tests or reopen G04/G05 without new contradictory evidence. WP-01 remains OPEN; WP-02 remains gated by the accepted exit audit; WP-09 remains final integrated/live testing and acceptance.

No application source code, Google resource, workbook, Drive folder, backup, restore, deployment, production data or billing was accessed or changed. No tests were run in this reconciliation. No cost incurred.


## 68. User decision — Administrator-controlled Client identity methods (DEC-055, 2026-12-22)

- User clarified that not every external Client must have a Google account. The Administrator identifies which sign-in identity belongs to each Client PPCS account and assigns the Client role and permissions.
- Required sign-in options: (1) PPCS-managed username/password, and (2) verified Google account identity. Both must resolve to the exact active PPCS User_ID before server-side role, membership, feature/action, scope and workflow authorization.
- Authentication does not automatically grant Client role. No Gmail/email-only role assignment or identity auto-linking is permitted.
- Existing POC evidence supports only the tested signed-in Google-account path. It does not prove username/password-only Web App entry or safe Sheets access for users without a Google identity.
- WP01-G03 is OPEN for technical feasibility reassessment of both methods within the fixed zero-cost Apps Script/Sheets stack. Determine deployment access mode and trusted database execution model; if either path is infeasible, present the exact technical limitation and choices. Do not silently drop either path or introduce another platform.
- Username/password requires a vetted salted, deliberately expensive password-hashing/KDF design and reset, throttling/lockout, session expiry, logout, revocation and audit controls. Never store plaintext/reversible passwords or use a fast unsalted digest.
- WP-01 remains OPEN; formal G08 Exit Audit cannot yet pass. WP-02 remains gated by user acceptance of the formal WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.
- No application code, Google resource, account, workbook, deployment, production data, billing or paid service was changed or used. No tests were run; no cost incurred.


## 69. WP01-G03 evidence update — working authentication reference confirmed (2026-12-22)

The user confirmed the previously supplied working Apps Script program opens without Google sign-in and authenticates a username/password when the credential information is stored in its database. The original `Security.gs` and `index.html` were retrieved from prior conversation files and inspected. They contain a database-backed credential/session design and both password and Google sign-in flows.

**G03: PASS — bounded feasibility only.** The existing synthetic POC supports the tested Google-account route; the user-confirmed working reference supports the username/password-only route. Google's official Apps Script deployment configuration supports anonymous access (`ANYONE_ANONYMOUS`) and execution as the deployer (`USER_DEPLOYING`), which is the viable pattern to validate for PPCS. The exact reference deployment settings were not inspected and PPCS has not been deployed or live-tested.

Carry the reference implementation into WP-02 for adaptation and security verification; do not rebuild it. Reuse candidates include database-backed credentials, salted password derivation, hashed bearer-session storage, expiry/revocation, audit, central API dispatch and dual sign-in UI. Adapt to PPCS `User_ID`, explicit verified identity links, Administrator-controlled Client roles, PPCS project/feature/action permissions and the canonical database setup. Verify password KDF design, concurrent lockout/rate limits, session lifecycle, browser token/XSS risk, Google token verification and all API authorization paths. The reference's email-based Google lookup and custom PBKDF2-style implementation are not approved as drop-in PPCS controls.

WP-01 remains OPEN pending the other gates and formal Exit Audit/user acceptance. WP-02 remains gated by that accepted audit. WP-09 remains final integrated/live testing and acceptance. No application code or Google resource was changed; no tests run; no cost incurred.


## 70. Current handoff — WP-01 Exit Audit prepared for user acceptance (2026-12-22)

### Fresh repository state before audit preparation
- Repository: `ruffledel20-blip/PPCS-VRT`.
- `development` at preparation start: `fd1f9008cbd5bcac62427e310276ccd6cedea923`.
- `main` at preparation start: `1f521f5d96f33549e0cbb269734b4daf71d8539d`.
- Only `development` was updated; `main` was not changed.

### Controlling WP-01 gate positions
- G01 PASS — 46 tables / 465 ordered columns, source/document reconciliation only.
- G02 PASS — 138/138 isolated synthetic foundational helper cases only.
- G03 PASS — bounded feasibility only, supported by the user's direct confirmation that the supplied working Apps Script program accepts database-registered username/password without Google sign-in, plus the separate signed-in Google-account POC. PPCS production implementation remains WP-02.
- G04 PASS — documentary capacity/concurrency design only; maximum-density upper-bound exceeds Sheets ceiling; no runtime performance/concurrency certification.
- G05 PASS — design/contract and dependency transfer only; manual backup service and synthetic restore rehearsal move to WP-02 after trusted security foundation, with separate no-cost test-resource authorization.
- G06 PASS — source review and isolated synthetic setup/sharing checks only; no live Google setup.
- G07 PASS — decision, accepted-risk, platform-limitation and dependency ownership/handover complete.
- G08 PREPARED — one consolidated formal Exit Audit has been added to `docs/work-packages/WP-01_EXIT_AUDIT_TEMPLATE.md`; explicit user acceptance is pending.

### Audit recommendation and boundary
- Recommendation: PASS for the bounded WP-01 architecture/database foundation, source/schema reconciliation, foundational integrity, zero-cost feasibility/design and dependency-transfer scope, subject to explicit user acceptance.
- WP-01 remains OPEN until acceptance. WP-02 remains GATED. WP-09 remains final integrated/live testing, verification and acceptance.
- The audit records accepted direct-sheet-edit risk, unresolved Restricted-workbook RPC POC failure, opaque Apps Script quotas, maximum-density Sheets ceiling, reference-code security review, Drive destination permissions and backup/restore transfer. None is silently represented as implemented or tested.
- Do not restart the already completed audits or repeat synthetic cases absent contradictory evidence. Next action is user review/acceptance of the single consolidated audit. No WP-02 start is implied by this preparation.

### Repository and execution record
- Updated: `WORK_PACKAGES.md`, `WP-01_EXIT_AUDIT_TEMPLATE.md`, `WP-01_ARCHITECTURE_BASELINE.md`, and this `SESSION_HANDOFF.md`.
- No application source code changed. No tests were run in this session.
- No Google account/resource, workbook, Drive folder, backup, restore, deployment, production data, billing or paid service was accessed or changed. No cost incurred.


## 71. Session handoff — WP-01 accepted and WP-02 authorized (2026-12-22)

### User decision
- The user explicitly accepted the consolidated WP-01 Exit Audit (section 70 of `docs/work-packages/WP-01_EXIT_AUDIT_TEMPLATE.md`).
- WP-01 is CLOSED for its bounded architecture/database foundation, source/schema reconciliation, foundational integrity, zero-cost feasibility/design and dependency-transfer scope.
- WP-02 is AUTHORIZED TO START within its already approved security/identity scope. This is authorization to begin work, not a claim that implementation or tests are complete.

### WP-02 first bounded work
1. Reconcile the current repository-wide WP-02 scope and identify existing implementation to reuse before editing.
2. Adapt the user's supplied working `Security.gs` and `index.html` reference; do not rebuild authentication from scratch.
3. Design/implement canonical PPCS identity resolution, username/password safeguards, explicit verified Google identity links, sessions and lifecycle, and server-side per-request authorization for role, project membership, feature/action and scope.
4. Review every protected API entry point and external repository/document-link display path.
5. Sequence manual backup implementation after the trusted security foundation. Do not create a synthetic restore workbook or perform a restore until the user explicitly authorizes the exact no-cost test setup.
6. Keep scope bounded; do not repeat WP-01 audits or start live testing. WP-09 remains the final integrated/live testing, verification and acceptance stage.

### Binding controls and carry-forwards
- Fixed zero-cost stack: Google Apps Script, Google Sheets, existing free Google Drive and GitHub Free only. No paid services or cost-unclear actions.
- Use only `development`; leave `main` untouched. Freshly verify branch heads and target blob SHAs before repository changes.
- No production deployment, production data changes, Google account/resource/sharing changes, backup or restore without the applicable separate explicit authorization.
- Retain the accepted direct-Sheet-edit risk, unexplained Restricted-workbook RPC failure, opaque Apps Script quota limitations, Sheets maximum-density limit, and reference-code security review requirements as recorded in the WP-01 audit.
- Do not treat WP-01 acceptance as security certification or live-test approval.

### Last verified repository state before acceptance updates
- `development` was `71a0910940f21fd3eceb5effa422bc60aaec768e`.
- `main` was `1f521f5d96f33549e0cbb269734b4daf71d8539d` and was not changed.
- The acceptance updates below are documentation-only; no application code or Google resource was changed. No tests were run and no cost incurred.


## 72. Session handoff — WP-02 repository inventory and design assessment (2026-12-22)

WP-01 Exit Audit has been accepted and WP-01 is closed. WP-02 is now IN PROGRESS for its bounded security/identity scope. The controlling plan is `docs/security/WP-02_SECURITY_IMPLEMENTATION_PLAN.md`; the WP Register section 72 records its scope and inventory.

### Inventory findings
- Existing PPCS canonical tables in `SetupDatabase.gs` include Users, User_Identities, Auth_Sessions, User_Status_History, Roles, User_Roles, Role_Permissions, User_Permission_Overrides, Feature_Catalog, Action_Catalog, Permission_Catalog, Project_Members, Security_Audit and Access_Audit.
- Existing permission design is in `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md`.
- `poc/native-identity-shared-database/` is a synthetic identity/shared-Sheets feasibility probe; `poc/security-identity/` is a request-shape probe only. Neither is the PPCS application security implementation.
- The repository has no root-level PPCS `Security.gs`, `Code.gs` or `Index.html`. The user-supplied working reference is separate and must be adapted, not copied wholesale.
- The canonical schema lacks `Auth_Credentials`; `Auth_Sessions` does not yet identify auth method or linked identity. The reference's email-only Google lookup, different role/module permission model, dynamic auth-table creation, custom 120,000-iteration PBKDF2 routine and browser `sessionStorage` bearer token are not approved drop-in controls.

### Technical blockers to resolve before authentication implementation
- OWASP recommends Argon2id, or PBKDF2-HMAC-SHA256 at 600,000 iterations where PBKDF2 is selected. Apps Script V8 does not expose Web Crypto `crypto`/`SubtleCrypto`; documented `Utilities` provides digest/HMAC operations but not a native PBKDF2/Argon2id KDF. Select and review a compatible no-cost implementation and establish its execution-time profile; do not weaken the KDF to fit an unverified assumption.
- Google ID-token verification must validate cryptographic signature and claims. Decoding JWT fields or using the reference's tokeninfo debugging flow is not production verification.
- No root application API/UI integration point exists in the repository yet; establish the security module contract against the actual application entry-point plan before wiring it into unrelated helpers.

### Work performed and restrictions
- Created `docs/security/WP-02_SECURITY_IMPLEMENTATION_PLAN.md` and updated the WP Register to show WP-02 in progress.
- No application source code or database schema changed. No tests were run. No Google resource, account, workbook, Drive folder, deployment, backup, restore, production data or billing was accessed/changed. No cost incurred.
- Continue with schema design and security method evaluation. Do not create test resources or perform live Google testing without the applicable explicit authorization. WP-09 remains final integrated/live verification and acceptance.


## 73. WP-02 follow-up research handoff (2026-12-22)

Continue with section 13 of `docs/security/WP-02_SECURITY_IMPLEMENTATION_PLAN.md`:
- Evaluate a pinned vendored `@noble/hashes` PBKDF2-HMAC-SHA256 implementation at 600,000 iterations. Treat it as a candidate only; independent Cure53 audit evidence is for v1.0.0, not the current 2.5.x release. Verify Apps Script V8 compatibility, published vectors and execution time before adoption.
- Evaluate Google Identity Services authorization-code flow with backend code exchange directly to Google over HTTPS, then state/nonce/claim validation and stable `sub` mapping. Apps Script callback/redirect and CSRF handling remain unverified. Google says direct server-to-server ID-token responses using the client secret can be trusted as Google-issued; tokeninfo is debugging-only.
- Do not adopt `jsrsasign` because it is end-of-support. Do not create/alter OAuth credentials or Google Cloud resources without separate explicit authorization and no-cost confirmation.
- No dependency has been installed and no Google resource or live test has been used. No production changes.


## 74. Session close and resume handoff — 2026-12-22

**User instruction:** Pause here and continue tomorrow. This handoff records the exact stopping point. Do not restart WP-01 or repeat its accepted Exit Audit.

### Programme status
- **WP-01: CLOSED.** The user explicitly accepted the consolidated WP-01 Exit Audit. Its bounded deliverables and evidence limits remain as recorded.
- **WP-02: IN PROGRESS — PAUSED AT SESSION CLOSE.** Scope and nine exit gates are documented. Work so far is repository-wide inventory, design assessment and initial security-method research only. WP-02 is not closed, no implementation is claimed complete, and WP-03 has not started.
- **WP-09:** remains reserved for final integrated/live testing, verification and user acceptance after WP-01 through WP-08 have each passed their documented Exit Audit.

### Exact resume point
1. Freshly check the current live `development` and `main` branch heads and current blob SHAs before any repository edit. Use only `development`; never edit `main`.
2. Read `docs/security/WP-02_SECURITY_IMPLEMENTATION_PLAN.md` sections 3–14, this handoff section 74 and `docs/work-packages/WORK_PACKAGES.md` section 74.
3. Reconcile the minimal additive credential/session schema contract against `SetupDatabase.gs`, `docs/database/PHYSICAL_COLUMN_REGISTER.md` and `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md`. Current gaps: no canonical `Auth_Credentials` table; `Auth_Sessions` has no auth-method/identity traceability columns. Do not edit the schema until the field-level contract and migration implications are reviewed.
4. Offline-evaluate a pinned `@noble/hashes` PBKDF2-HMAC-SHA256 candidate at the OWASP-recommended 600,000 iterations: confirm exact version, source/build output, license, dependencies, test vectors, Apps Script V8 compatibility and execution-time behavior. This is a candidate only; no library is approved or installed. The reference's 120,000-iteration custom routine remains rejected for direct adoption.
5. Evaluate Google Identity Services authorization-code flow in the actual Apps Script Web App architecture: callback/redirect feasibility, one-time code exchange, state/nonce/CSRF protection, safe server-side client-secret handling, returned token validation and stable `sub` lookup in `User_Identities`. No OAuth client or Google Cloud resource may be created/altered without separate explicit authorization and confirmed zero cost. Do not use tokeninfo as a production verifier or adopt end-of-support `jsrsasign`.
6. Once those design decisions are defensible, implement the bounded security foundation by adapting the user's supplied working `Security.gs` and `index.html` reference to the canonical PPCS model. Do not invent a missing application entry point or rebuild the authentication concept from scratch.

### Confirmed repository and technical facts
- Canonical tables already present in `SetupDatabase.gs`: Users, User_Identities, Auth_Sessions, User_Status_History, Roles, Role_Permissions, Project_Members, Security_Audit, Feature_Catalog, Action_Catalog, Permission_Catalog, User_Roles, User_Permission_Overrides and Access_Audit.
- Existing `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md` is the permission design baseline. Existing security POCs are feasibility probes, not the PPCS application security implementation.
- Current repository inventory has no root-level PPCS `Security.gs`, `Code.gs` or `Index.html`; the working reference supplied by the user is separate reference material.
- Reference email-only identity mapping, different role/module matrix, dynamic auth-table creation, 120,000-iteration custom PBKDF2 and browser `sessionStorage` bearer token are not approved drop-in controls.

### Binding controls
- Zero additional cost. Use only Google Apps Script, Google Sheets, existing free Google Drive and GitHub Free. No paid services, subscriptions, usage fees, billing activation, storage purchase, external database/hosting or cost-unclear action. Stop and ask if cost is unclear.
- No production deployment/data change, Google account/resource/sharing change, backup or restore without the applicable separate explicit authorization.
- No new Apps Script project, spreadsheet, Drive folder, OAuth client or synthetic restore resource is authorized by the WP-02 scope itself.
- No live integrated testing before WP-09. Offline/synthetic checks must be described accurately and never presented as live Google or production evidence.
- Preserve accepted residual risks and WP-01 carry-forwards; do not silently correct data, relax security or expand scope.

### Session close record
- Documentation updated: `README.md`, `docs/security/WP-02_SECURITY_IMPLEMENTATION_PLAN.md`, `docs/work-packages/WORK_PACKAGES.md`, `docs/governance/SESSION_HANDOFF.md` and `docs/governance/COST_AND_RESOURCE_REGISTER.md`.
- No application source code or database schema changed. No tests run. No Google resource/account/workbook/Drive folder/OAuth credential/deployment/backup/restore/production data/billing accessed or changed. No cost incurred.
- Last verified repository head before these session-close documentation commits: `development` `312a329fceae6a3db0a1114b2b6b310a3cc464c0`; `main` `1f521f5d96f33549e0cbb269734b4daf71d8539d`. Recheck both at next session; these are not assumptions about tomorrow's branch state.
