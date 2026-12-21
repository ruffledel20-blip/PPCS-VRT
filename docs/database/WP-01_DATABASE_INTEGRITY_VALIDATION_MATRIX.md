# WP-01 Database Integrity and Validator-to-Test Matrix

**Status:** WP-01 design work in progress — source-derived inventory; not approved as a complete implementation specification.  
**Date:** 2026-12-21  
**Scope:** All 46 physical tables in `PHYSICAL_COLUMN_REGISTER.md` and `SetupDatabase.gs` (465 ordered columns).  
**Evidence boundary:** Repository source and design-document review only. No Google Sheets workbook, Apps Script runtime, deployment, production data, or paid service was used.

## 1. Purpose and interpretation

This matrix connects the documented table rules to the server-side validation and synthetic test work still required. It is not a claim that the checks already exist. A field marked Required in a dictionary must be rejected when absent/blank (unless the dictionary explicitly says Conditional); a conditional field is required only when its stated condition applies.

The first column in a worksheet is not automatically a primary key. The listed record identifier is described as a unique identifier where the dictionary says so. Composite unique keys are only treated as confirmed when an explicit rule exists. Where the dictionary does not define a key, range, enum, or relationship, this matrix marks it **OPEN — do not guess**.

All create/update services must use trusted server-loaded records, derive project/portfolio/parent context on the server, authenticate and authorize the actor, acquire the shared lock, re-read and revalidate, write, append audit/operation events, and verify the final outcome. Client-side checks and spreadsheet formatting are not integrity controls. Append-only history/snapshot rows must not be edited or deleted through ordinary operations.

## 2. Current validator source inventory

| Existing source | Current verified scope | What it does not establish |
|---|---|---|
| `RecordValidationRules.gs` | Server-specified required/optional presence, nullability, blank text, exact scalar types, numeric/text bounds when specified, enum membership, Gregorian dates, ISO timestamps with timezone, array/object shape and unknown-field rejection | Table-specific approved schemas, references, uniqueness, workflow, authorization, locking, persistence, audit or Sheets adapter |
| `UserMembershipFieldRules.gs`, `UserMembershipReferenceRules.gs` | Users and Project_Members field shapes, supported status values, Project_Members date order, User/Project references, immutable IDs and unique active Project/User membership | Identity verification/linking, account/membership transition policy, actor authorization, roles/permissions, locking, persistence, audit or Sheets adapter |
| `PortfolioProjectFieldRules.gs` | Four Portfolio fields and ten Project fields; documented status enums and Start_Date ≤ Finish_Date | Foreign keys, owner/manager membership, Project_Code uniqueness, create/update ID context, authorization or writes |
| `PortfolioProjectReferenceRules.gs` | Active Portfolio owner user; active Project Manager user and exactly one active membership in the same Project | Manager action permission, actor authorization, organization context, data loading, locking, persistence and audit |
| `PortfolioProjectValidationRules.gs` | Composes Portfolio field/owner/ID checks and Project field/date, Project-to-Portfolio, portfolio-scoped Project_Code, Project ID create/update and manager membership checks | Actor authorization, manager permission, organization context, lock/re-read, persistence, audit and Google Sheets adapter |
| `ProjectRules.gs` | Required Project identifiers, Portfolio existence, unique Portfolio/Project IDs in loaded sets, required existing Project Portfolio_ID/Project_Code, duplicate existing codes within a Portfolio, candidate Project_Code uniqueness within Portfolio | Portfolio owner/manager references, project date/status checks, trusted loading, authorization, locking, persistence and audit |
| `WbsSequenceRules.gs` | Supported WBS sibling parent key, non-negative integer Sequence_No, sibling duplicates and reorder planning | Parent existence and complete same-project ancestor chain; protected write and audit |
| `DependencyRules.gs` | Typed endpoint/project checks, relationship type, non-negative whole-day lag, self/ancestor constraints, duplicate directed edge and cycle checks | Trusted endpoint loading, concurrent race prevention, authorization, persistence and audit |
| `ScheduleRules.gs` | Calendar input/date validity, working-day arithmetic, holidays, dependency schedule impact and immediate-child parent schedule derivation | Calendar/holiday administration, version overlap, uniqueness, activation, persistence and authorization |
| `ProgressRules.gs` | Pure duration, quantity, manual percentage and weighted calculation rules | Trusted inputs, observation workflow, configuration selection, persistence and audit |
| `ProgressConfigurationRules.gs`, `ProgressConfigurationWriteRules.gs`, `ProgressConfigurationService.gs` | Scope/formula resolution, effective-date selection, assignment planning/versioning and adapter-driven service contracts | Production Sheets adapter and live Apps Script/runtime/concurrency proof |

No complete 46-table Sheets-backed integrity service currently exists in the repository. A pure helper is not a substitute for a complete server operation.

## 3. Table-by-table integrity inventory

### 3.1 Identity, access and audit

| Table | Record identifier | Documented relationships / uniqueness | Documented conditional and workflow checks | Validator and minimum synthetic cases |
|---|---|---|---|---|
| Users | `User_ID` | Unique immutable ID. `Created_By` / `Updated_By` are optional server-managed actor fields. | Display_Name non-empty; Account_Status in Pending/Active/Suspended/Disabled; timestamps server-generated; Email is conditional contact data, not identity proof. | **Partial —** `UserMembershipFieldRules.gs` validates all eight documented fields/types/status values; `UserMembershipReferenceRules.gs` checks duplicate IDs and immutable create/update ID context. Email syntax/normalization and uniqueness are not inferred. Actor-reference enforcement, account-status transitions/history and sign-in denial remain outside this WP-01 helper. |
| User_Identities | `User_Identity_ID` | User_ID → Users; composite unique Identity_Provider + Provider_Subject. | Provider subject must be verified and stable; Email_Verified reflects server-verified claim; Revoked_At and Revoked_By are required when Identity_Status is Revoked; never link by email match alone. | **Missing.** Test unknown user, duplicate provider subject, same email/different subject, unverified claim, active/revoked lifecycle, missing revocation timestamp/actor and attempted re-link without authorized re-authentication. |
| Auth_Sessions | `Session_ID` | User_ID → Users; Token_Hash unique; multiple active sessions per user explicitly permitted. | Status Active/Revoked/Expired; Created_At and Expires_At server-generated; initial absolute lifetime eight hours; Revoked_At/Reason set on revocation; raw token never stored; last-seen writes throttled. | **Design only — WP-02.** Test concurrent sessions, unique token hashes, expiry, current-session logout, individual/all-session revocation, account suspension/disablement, unknown token, immutable history and secret redaction. |
| User_Status_History | `Status_Event_ID` | User_ID → Users; Changed_By → verified user or controlled system actor. | Append-only; Previous_Status may be blank only for initial provisioning; New_Status must be a supported account status; Reason required; timestamps server-generated. | **Missing.** Test initial event, valid transition, invalid status, missing reason, wrong actor, duplicate event ID, mutation/deletion rejection and status change blocks later requests. |
| Roles | `Role_ID` | Role_ID unique; Role_Name unique. | Role_Name is free text for custom templates; built-in/system roles protected from accidental removal; Status Active/Inactive. | **Missing.** Test duplicate Role_Name, empty name/description, invalid status, custom role accepted, protected system role cannot be removed or weakened through ordinary administration. |
| Role_Permissions | `Role_Permission_ID` | Role_ID → active Roles; Permission_ID → Permission_Catalog. | Scope in Global/Portfolio/Project/Own_Record; Status Active/Inactive. | **Missing.** Test missing/inactive role, unknown permission, invalid scope, duplicate active role-permission-scope grant (composite uniqueness still needs an explicit decision), and inactive grant no longer applies. |
| Project_Members | `Project_Member_ID` | Project_ID → Projects; User_ID → active Users. Unique active membership for Project_ID + User_ID. | Membership_Status Invited/Active/Suspended/Ended; Start_Date must not exceed End_Date; membership is separate from role assignment. | **Partial —** `UserMembershipFieldRules.gs` validates six fields/status/date order; `UserMembershipReferenceRules.gs` checks existing Project/User references, active user, immutable ID and one active membership per Project/User. It does not assign roles or grant permissions. Status-transition coordination with account suspension remains open. |
| Security_Audit | `Event_ID` | Actor_User_ID → Users when present; Resource_Type/Resource_ID is a typed optional reference. | Result Success/Denied/Failed; Event_At server-generated; Safe_Details must exclude credentials/tokens/secrets; unauthenticated attempt may have null actor. | **Missing.** Test append-only write, null actor for unauthenticated attempt, invalid result, timestamp spoof rejection, secret/token redaction and failed/denied events retained. |
| Feature_Catalog | `Feature_ID` | Parent_Feature_ID self-reference when present; Feature_Code and Navigation_Key uniqueness are **not explicitly settled**. | Feature_Name/Feature_Code/Navigation_Key and status; client-selectability flag; Sort_Order. Exact enum/range and hierarchy cycle rules remain open. | **Missing.** Test missing parent, self-parent/cycle, invalid boolean/status/order, duplicate code/navigation key after those keys are approved. |
| Action_Catalog | `Action_ID` | Action_Code uniqueness is **not explicitly settled**. | Is_Sensitive_Action boolean; Status Active/Inactive. | **Missing.** Test required fields, invalid boolean/status and duplicate action code after key policy is approved. |
| Permission_Catalog | `Permission_ID` | Feature_ID → Feature_Catalog; Action_ID → Action_Catalog. Feature_ID + Action_ID is the canonical unique pair. | Permission status Active/Inactive; no duplicate generic Permissions table. | **Missing.** Test missing/inactive feature/action, duplicate feature/action pair, inactive permission cannot authorize. |
| User_Roles | `User_Role_ID` | User_ID → Users; Role_ID → Roles; Portfolio/Project Scope_ID references matching scope entity. | Scope_Type Global/Portfolio/Project; Global requires null Scope_ID; other scopes require matching ID; inclusive Effective_From/To; active periods for same User_ID + Role_ID + Scope_Type + normalized Scope_ID cannot overlap; project scope requires active membership. | **Missing.** Test all scope forms, missing/unexpected Scope_ID, wrong-type scope ID, inactive user/role, overlap boundary (inclusive), adjacent non-overlap, expired/future assignment and project membership prerequisite. |
| User_Permission_Overrides | `Override_ID` | User_ID → Users; Permission_ID → Permission_Catalog; scope ID must match Portfolio/Project type where applicable. | Scope Global/Portfolio/Project/Own_Record; Scope_ID required for Portfolio/Project; Effect Allow/Deny; same user+permission+scope periods cannot overlap regardless of Effect; inclusive effective dates; Reason required; most-specific applicable scope; direct Deny wins; no applicable Allow means Deny. | **Missing.** Test invalid scope, overlap with same/different Effect, adjacent dates, expired/future rows, specific-vs-general scope, direct Deny vs inherited Allow, missing Allow default-deny and mandatory safeguards cannot be overridden. |
| Access_Audit | `Access_Event_ID` | Target_User_ID and Actor_User_ID → Users; permission/role reference must resolve according to Change_Type. | Append-only; Scope_Type and Scope_ID consistency; Reason and New_Value required; Result Success/Denied/Failed. | **Missing.** Test valid grant/revoke event, missing actor/reason/new value, invalid scope, unknown reference, immutable event and failed administrative attempt logged. |

### 3.2 Portfolio, project, calendar and WBS

| Table | Record identifier | Documented relationships / uniqueness | Documented conditional and workflow checks | Validator and minimum synthetic cases |
|---|---|---|---|---|
| Portfolios | `Portfolio_ID` | Owner_User_ID → active Users. Portfolio_ID unique. | Portfolio_Name non-empty; Status Draft/Active/On Hold/Closed/Archived. Organization-wide single-organization boundary must be enforced by service context. | **Partial:** `PPCS_validatePortfolioCandidate_` composes the four-field schema, active Owner_User_ID reference and create/update Portfolio_ID uniqueness/immutability. It still needs actor authorization, organization context, lock/re-read, persistence and audit. |
| Projects | `Project_ID` | Portfolio_ID mandatory → exactly one existing Portfolio; Project_Code unique within Portfolio_ID (DEC-030); Project_Manager_User_ID must be an authorized project member. | Project_Name non-empty; Start_Date ≤ Finish_Date when both supplied; Status Proposed/Active/On Hold/Completed/Cancelled/Archived. | **Partial:** `PPCS_validateProjectCandidate_` composes all ten field rules/date order, ProjectRules Portfolio reference and code uniqueness, create/update Project_ID handling, and active Project Manager user/membership checks. ProjectRules rejects malformed existing project references/codes and duplicate codes among unaffected rows within a Portfolio; an update may repair its own pre-existing duplicate while still checking the proposed code against every other row. Explicit manager action permission, actor authorization, organization context, lock/re-read, persistence and audit remain service work. |
| Project_Calendars | `Calendar_ID` | Project_ID → one project; Calendar_Version unique/sequential within project. | Working_Days contains at least one weekday; Hours_Per_Day > 0 within approved safe range; valid IANA Time_Zone; inclusive Effective_From/To with To ≥ From; no overlapping project periods; only one active version governs new planning; activated/baseline-referenced versions immutable. | **Partial calculation helper only:** ScheduleRules.gs validates a supplied calendar. Missing admin service. Test duplicate version, sequence gap policy (still open), overlapping inclusive periods, adjacent periods, invalid timezone/hours/weekdays, multiple active versions and mutation of frozen version. |
| Project_Holidays | `Holiday_ID` | Calendar_ID → Project_Calendars. | Holiday_Date valid and within calendar version; duplicate Calendar_ID + Holiday_Date should be rejected as the natural key implied by one holiday per calendar/date (confirm as explicit decision before implementation). | **Partial calculation helper only.** Test unknown calendar, date outside effective period, duplicate date, invalid date and holiday excluded from working-day calculation. |
| Milestones | `Milestone_ID` | Project_ID → Projects; dependency endpoints may reference milestone. | Zero duration; status proposal Not Started/Forecast/Achieved/Cancelled remains subject to workflow approval; Actual_Date only when achieved; forecast date alone does not imply completion. | **Missing.** Test unknown project, invalid status, actual date with non-achieved status, achieved without actual date (confirm exact rule), zero-duration dependency endpoint and no auto-completion from forecast. |
| Modules | `Module_ID` | Project_ID → Projects; sibling ordering under project. | Sequence_No non-negative integer and unique among siblings; Weight positive only when selected manual-weighted roll-up requires it; Status Planned/Active/Completed/On Hold/Cancelled. | **Partial:** WbsSequenceRules.gs covers sibling key/sequence/reorder. Add trusted parent/project resolution, weight-conditional and status tests; test duplicate/negative/fractional sequence and reorder collision. |
| Activities | `Activity_ID` | Module_ID → Modules; inherit owning Project through Module; sibling ordering under immediate Module. | Same Sequence_No and conditional Weight rules as Modules; Activity_Name non-empty; status set per dictionary. | **Partial:** WbsSequenceRules.gs helper only. Test missing module, module/project chain mismatch, duplicate sibling sequence, weight required only for selected method and invalid status. |
| Tasks | `Task_ID` | Activity_ID → Activities; Owner_User_ID when present must be authorized project member; inherit project through Activity/Module. | Planned_Start ≤ Planned_Finish; Actual_Start ≤ Actual_Finish; Sequence_No sibling-unique/non-negative integer; Weight conditional on selected manual roll-up; status Not Started/In Progress/Blocked/Completed/Cancelled. | **Partial:** WBS ordering helper only. Test full parent chain, owner membership, all date-pair permutations, conditional weight, duplicate sequence and invalid status. |
| Sub_Tasks | `Sub_Task_ID` | Task_ID → Tasks; Owner_User_ID when present must be authorized project member; inherit project through full parent chain. | Same date, sequence, conditional weight and status rules as Tasks. | **Partial:** WBS ordering helper only. Test missing Task, cross-project parent chain, owner membership, date order, conditional weight and sibling sequence collision. |
| Dependencies | `Dependency_ID` | Both typed endpoints must exist and belong to Project_ID; directed uniqueness key Project_ID + predecessor type/ID + successor type/ID + Relationship_Type; Lag_Days excluded; reverse direction is distinct. | Relationship FS/SS/FF/SF; non-negative whole working-day Lag_Days; reject self/ancestor and any cycle; update lag on existing row rather than add duplicate; no automatic successor date movement. | **Partial:** DependencyRules.gs checks endpoint/project, type, lag, self/ancestor, duplicate and cycle. Add trusted data loading, lock/re-read concurrency test, idempotent update, cross-project and reversed-edge tests. |
| Project_Baselines | `Baseline_ID` | Project_ID → Projects; Baseline_Version unique/sequential within project; Project_Calendar_ID + version must resolve to retained calendar version; Supersedes_Baseline_ID → earlier baseline in same project. | Draft/Submitted/Approved/Superseded/Rejected; Created_By verified; Approved_At/Approved_By required when Approved; immutable approved snapshot; submitter may approve same version only with explicit project-scoped permission (DEC-029). | **Missing.** Test duplicate version, wrong-project calendar/supersedes link, non-earlier supersedes, invalid status transition, missing approval actor/time, same-user approval with/without explicit permission and snapshot immutability. |
| Baseline_Items | `Baseline_Item_ID` | Baseline_ID → Project_Baselines; Entity_Type + Entity_ID is polymorphic and must resolve to the correct entity as-of snapshot; optional parent type/ID must be consistent. | Snapshot fields immutable; Planned_Weight non-negative; Budgeted_Cost non-negative; Currency required when cost populated; budget only leaf cost account (Task without Sub-Tasks or Sub_Task); do not double-count parent and child. | **Missing.** Test unknown baseline/entity, type mismatch, parent mismatch, negative values, cost without currency, currency without cost, parent+child duplicate budget and update/delete rejection after approval. |
| Baseline_Dependencies | Baseline_Dependency_ID | Baseline_ID → Project_Baselines; Source_Dependency_ID is traceability; typed predecessor/successor endpoints must both match Baseline_Items in the same baseline/project. | Immutable snapshot of every active dependency at baseline capture; preserve relationship type and non-negative whole working-day lag. | **Missing.** Add source-level schema/initializer consistency checks and tests for unknown baseline, missing endpoint snapshot, type mismatch, cross-baseline endpoint, negative/fractional lag, and attempted snapshot mutation. |
| Baseline_Approvals | `Baseline_Approval_ID` | Baseline_ID → Project_Baselines; Actor_User_ID → verified authorized user. | Append-only; Action Submitted/Approved/Rejected/Withdrawn/Superseded; valid transitions Draft→Submitted; Submitted→Approved/Rejected/Withdrawn; Approved→Superseded only on later approval; Rejected/Withdrawn terminal; DEC-029 approval rule. | **Missing.** Test each allowed transition, every forbidden transition, duplicate/replayed action, unauthorized actor, wrong baseline project scope, same-user authorized approval and immutable history. |

### 3.3 Progress configuration and history

| Table | Record identifier | Documented relationships / uniqueness | Documented conditional and workflow checks | Validator and minimum synthetic cases |
|---|---|---|---|---|
| Progress_Method_Catalog | `Method_Code` | Method_Code + Formula_Version is the immutable formula identity. | Method_Name/category/required inputs; Is_Active boolean; formula version must not be silently redefined. | **Partial:** ProgressConfigurationRules.gs consumes catalogue definitions. Test duplicate formula pair, inactive method, changed formula under same version, missing required inputs and unsupported category. |
| Progress_Method_Assignments | `Assignment_ID` | Project_ID → Projects; Method_Code + Formula_Version → catalog pair. Scope-aware assignment key uses Project_ID + Target_Type + normalized Target_ID + Assignment_Scope and effective period/version rules. | Scope LEAF_DEFAULT/ROLLUP_DEFAULT/ENTITY_OVERRIDE; project default uses Target_Type=Project and blank Target_ID; entity override applies only to exact entity; effective periods inclusive/non-overlapping; versioned updates; no silent cascade. | **Partial:** ProgressConfigurationRules/WriteRules/Service cover resolution and planning. Test each scope, incompatible target, missing formula version, overlap boundaries, exact-entity-only override, stale version and retry/idempotency. |
| Progress_Observations | `Observation_ID` | Project_ID → Projects; Entity_Type + Entity_ID polymorphic reference must resolve to entity in same project; Entered_By/Reviewed_By → verified users; Supersedes_Observation_ID → prior observation. | Reporting_Date valid; manual percent 0–100; quantity values non-negative with unit; actual date pair consistent; observation status and review transition rules need final definition; preserve prior observation. | **Missing.** Test typed entity/project mismatch, percent bounds, quantity/unit completeness, date order, reviewer authorization, invalid transition, duplicate supersession and history immutability. |
| Progress_Calculation_History | `Calculation_ID` | Project_ID/entity pair; Method_Code + Formula_Version; Source_Observation_ID → observation where used; configuration version must resolve. | Result_Percentage 0–100 when calculated; Calculation_Status distinguishes Not calculable; immutable input/child snapshots; Calculated_At server-generated. | **Partial pure calculations/configuration only.** Test missing/inactive config, source observation mismatch, formula/config version mismatch, result bounds, child snapshot integrity and immutable history. |

### 3.4 Documents, operations and backup

| Table | Record identifier | Documented relationships / uniqueness | Documented conditional and workflow checks | Validator and minimum synthetic cases |
|---|---|---|---|---|
| Project_Documents | `Document_ID` | Project_ID → Projects; Owner_User_ID → retained PPCS user; Current_Version_ID must reference a Document_Versions row belonging to same document. | Confidentiality Internal/Project/Client; Client_Visible explicit; lifecycle status; archive flag requires Archived_By/Archived_At; server resolves all access context. | **Missing.** Test cross-project current version, wrong-document version, client visibility permission, archive conditional fields, status transitions and unauthorized metadata/list access. |
| Document_Versions | `Document_Version_ID` | Document_ID → Project_Documents; Revision_No unique/sequential within document; Replaces_Version_ID → earlier version of same document; Review_Reference → review event if applicable. | Drive_File_ID is private locator, not bearer credential; filename sanitized; size server-observed; MIME checked against content; uploader verified; version status controlled. | **Missing.** Test duplicate revision, cross-document replacement, invalid size/MIME, browser size/MIME spoof, unauthorized upload, quarantined version not downloadable and immutable version record. |
| Document_Access_Events | `Event_ID` | Actor/User, Project, Document and Version references resolved by server and mutually consistent. | Append-only; Action allowlist; Result Allowed/Denied/Failed; server timestamp; never trust browser-supplied Drive ID/project/role/email. | **Missing.** Test unauthenticated attempt, wrong project/document/version pairing, denied access logged, invalid action, token/secret redaction and append-only behavior. |
| Backup_Events | `Backup_Event_ID` | Backup_ID required when operation creates/refers to package; source/destination are internal references. Initiated_By → active verified user. | Operation Backup/Verify/Restore_To_Test/Production_Restore; Status Pending/Running/Succeeded/Failed/Verification_Failed; timestamps and verification summary. Production restore requires separate explicit authorization. | **Missing.** Test required backup ID/destination conditions, invalid status transition, missing actor, failed verification, duplicate event and production restore denied without explicit approval. |
| Operation_Journal | `Operation_ID` | Unique composite Actor_User_ID + Operation_Type + Idempotency_Key; Actor_User_ID → verified user; Project_ID required for project-scoped operation. | Server-computed 64-char SHA-256 intent fingerprint; same key/different intent rejected; controlled status transitions; Attempt_Count non-negative; Recovery_Required consistent; completion only after verification. | **Partial contracts in progress services, no general service.** Test duplicate idempotency key, same key/same intent replay, same key/different intent rejection, project mismatch, invalid status transition, ambiguous partial write and recovery. |
| Operation_Events | `Operation_Event_ID` | Operation_ID → Operation_Journal; event actor/project/affected references consistent with parent operation. | Append-only; Step_Code/Event_Type allowlists; timestamps server-generated; safe notes/error only. | **Partial adapter-driven progress recovery only.** Test unknown operation, invalid step/event, event order, immutable history, secret redaction and failed recovery path. |

### 3.5 Project controls, finance and reporting

| Table | Record identifier | Documented relationships / uniqueness | Documented conditional and workflow checks | Validator and minimum synthetic cases |
|---|---|---|---|---|
| Risks | `Risk_ID` | Project_ID → Projects; Owner_User_ID when populated → authorized project member. | Probability and Impact are integers 1–5; Risk_Score is derived as Probability × Impact; thresholds for Low/Medium/High/Critical must be configurable; Response_Strategy and Status use the documented enums. | **Missing.** Test 1/5 boundaries, reject fractional/out-of-range values, verify derived score, owner membership, due date and status/strategy enums; threshold matrix remains a configuration requirement. |
| Issues | `Issue_ID` | Project_ID → Projects; Owner_User_ID when populated → authorized project member. | Priority: Low/Medium/High/Critical; Status: Open/In Progress/Blocked/Resolved/Closed; Date_Raised required; Due_Date optional; Resolution required when closed, where applicable. | **Missing.** Test exact priority/status enums, required Date_Raised, valid Due_Date, owner membership, resolution conditionality and immutable audit history. Clarify the phrase “where applicable” before enforcing closure. |
| Deliverables | `Deliverable_ID` | Project_ID → Projects; Owner_User_ID when populated → authorized project member; Created_By/Updated_By → verified users. Deliverable_Code is unique within Project_ID when supplied. | Planned/Forecast/Actual_Submission_Date are individually valid dates; Review_Status uses Not Submitted/Submitted/Under Review/Accepted/Rejected/Revise and Resubmit; Client_Visible is boolean and defaults false. Cross-date ordering is not explicitly specified. | **Missing.** Test project/owner, duplicate code within same project, code reuse across projects, exact review enum, boolean visibility and each date's validity. Do not invent date-order constraints. |
| Deliverable_Reviews | `Review_ID` | Deliverable_ID → Deliverables; Reviewer_User_ID → verified user with review permission. | Decision: Accepted/Rejected/Revise and Resubmit/Comment; Review_Version is an integer; Reviewed_At server-generated; reviews are historical events and a new review creates a new row. Reviewer independence and review-version uniqueness are not specified. | **Missing.** Test missing deliverable, unauthorized reviewer, exact decision enum, integer review version, server timestamp and append-only history. Do not invent reviewer independence or a unique review-version key. |
| Change_Requests | `Change_ID` | Project_ID → Projects; Requested_By/Decision_By → verified users. | Decision: Pending/Approved/Rejected/Withdrawn; Decision_By and Decision_At required for final decision; Schedule_Impact is Text/Decimal with defined format; Cost_Impact is Decimal with currency recorded; approved-baseline changes use the approved change process. | **Missing.** Test decision enum and conditional actor/time, schedule/cost impact parsing, currency presence, valid project scope and immutable approval history. Exact impact format and transition controls remain to be specified. |
| Budgets | `Budget_ID` | Project_ID → Projects; Budget_Version unique/sequential per project. | Currency_Code ISO 4217; Approved_Budget non-negative; Approved_By/Approved_At required when approved; status Draft/Submitted/Approved/Superseded. | **Missing.** Test duplicate version, invalid currency, negative budget, missing approval actor/time, invalid transitions and immutable approved version. |
| Cost_Transactions | `Transaction_ID` | Project_ID → Projects; Adjustment_Of_Transaction_ID → Actual transaction in same project and currency; Entered_By → verified user. | Actual/Commitment amounts non-negative; Adjustment signed; Adjustment requires reference and Adjustment_Status; approved adjustment requires approver/time; currency must match approved project currency or approved conversion record. | **Missing.** Test negative actual/commitment, positive/negative adjustment, missing/wrong adjustment target, cross-project/currency target, unapproved conversion, duplicate adjustment policy (OPEN), and approval requirements. |
| Project_Reports | `Report_ID` | Project_ID → Projects; Prepared_By → verified user; Key_Risks may be narrative or linked risk IDs, which must resolve within the same project. | Reporting_Period_Start ≤ End; Progress_Percent optional but 0–100 and source-identified; Overall_Status: On Track/At Risk/Off Track/On Hold; Report_Status: Draft/Submitted/Approved/Published. Transition rules remain to be specified. | **Missing.** Test period order, progress bounds/source, same-project risk references, exact status enums and client visibility authorization. |

## 4. Cross-table rules that require shared service enforcement

1. **Typed references:** any Entity_Type + Entity_ID or Resource_Type + Resource_ID pair must be resolved through an allowlisted type-to-table map. Never accept a browser-selected table or function name.
2. **Project ownership:** WBS descendants, dependencies, milestones, progress records, baselines, controls, finance, reports and documents must resolve to one authoritative Project_ID. Derive this through the parent chain; never trust a client Project_ID as proof.
3. **Portfolio ownership:** every Project has exactly one Portfolio; Project_Code uniqueness is portfolio-scoped.
4. **Membership and role separation:** Project_Members stores membership only. User_Roles stores role assignment. A project-scoped role requires active membership. Do not add Role_ID to Project_Members.
5. **Inclusive effective periods:** overlap checks use inclusive date boundaries. An end date equal to another assignment's start date is an overlap unless one period is first ended on the preceding day.
6. **Append-only records:** status history, security/access audit, baseline approvals, calculation history, document access events, backup events and operation events are append-only. Corrections create new records/events.
7. **Immutable snapshots and versions:** approved baselines, baseline items, formula versions, activated calendar versions and document versions must not be silently rewritten.
8. **Authorization and integrity are separate:** a valid record can still be unauthorized to create/read/update. Every operation must check both.
9. **Concurrency:** unique/overlap/cycle checks must be repeated after acquiring the shared lock. Synthetic concurrent attempts must demonstrate that only one conflicting write succeeds.
10. **Idempotency and recovery:** retries with the same key and same intent return the known outcome; same key with different intent is rejected; ambiguous partial outcomes require journal-based reconciliation, not blind replay.

## 5. Required test coverage standard

For each implemented table operation, the synthetic harness must include, as applicable:

- positive create/update with all required fields;
- missing required field and invalid conditional-field combinations;
- wrong scalar type, malformed date/timestamp, invalid enum, out-of-range number and overlong text once maximum lengths are approved;
- duplicate single identifier and every confirmed composite unique key;
- missing foreign key, wrong entity type, wrong project/portfolio scope and inactive referenced record;
- inclusive effective-date overlap and adjacent non-overlap;
- valid and invalid workflow transition, actor permission and record-state restriction;
- append-only/immutable snapshot enforcement;
- concurrent duplicate/overlap attempts under the same lock boundary;
- same-intent retry, different-intent idempotency-key reuse and ambiguous partial-write recovery;
- audit event creation and redaction of secrets/tokens.

A test is **not passed** merely because a test file exists. Record the exact command/runtime, case count, result, and whether it is a pure helper, adapter simulation, Apps Script execution or live integration test. WP-09 remains the only phase for final integrated/live testing and user acceptance.

## 6. Open design decisions — do not silently infer

The following must be resolved before the relevant validators can be finalized:

- exact maximum text lengths, numeric precision/scale and supported timezone database validation;
- canonical enum/catalogue ownership and deprecation rules;
- whether additional natural/composite unique keys are required where the dictionaries currently say only “Unique” for the record ID;
- Feature_Code, Navigation_Key and Action_Code uniqueness;
- holiday natural key confirmation;
- calendar version sequencing/gap policy and exact definition of “one active version”;
- milestone completion/date consistency;
- exact observation submission/review state machine and supersession rules;
- risk probability/impact scale and Risk_Score formula;
- issue priority/status catalogues and closure rules;
- deliverable code uniqueness and date consistency;
- deliverable review decision catalogue, reviewer independence and version binding;
- change-impact numeric formats and decision workflow;
- budget currency governance and version approval transitions;
- adjustment uniqueness and approved currency-conversion record design;
- project-report publication/approval workflow and progress-source binding;
- exact archive/restore and permanent-destruction policy for every record family.

## 7. Work package status

This matrix establishes the design inventory across 46 physical tables (465 ordered columns). It does **not** mean all detailed rules are approved or implemented. Current helpers cover only a subset of pure rules; the missing server-side services remain implementation work. Type/length/precision review, unresolved business decisions, synthetic test execution, Apps Script adapter, concurrency evidence, capacity/recovery evidence and identity/document feasibility remain open.

**WP-01 remains OPEN. WP-02 remains gated until WP-01's formal exit audit is completed and accepted. WP-09 remains reserved for final integrated/live testing, verification and acceptance.**


## 8. WP01-D69 — generic record-shape validator added (2026-12-21)

Added `RecordValidationRules.gs` and a synthetic harness at `poc/record-validation/`. The helper accepts only a non-empty server-owned field specification and checks required/optional presence, nullability, blank text, exact scalar types, finite numeric values, configured numeric/text bounds, integer constraints, exact enum membership, valid Gregorian dates, ISO timestamps with explicit timezone, array/object shape and unknown-field rejection.

The helper performs no coercion or normalization and does not infer field lengths, precision, enum values or table rules. Its field specification must never come from the browser. Unknown candidate fields are rejected to reduce mass-assignment risk, but this is not authorization.

**Coverage effect:** the generic helper now supplies a reusable field-shape/type layer for future table validators. It does not close any table's complete validation requirement and does not implement foreign keys, same-project ownership, composite uniqueness, effective periods, workflows, permissions, locks, persistence, audit or a Sheets adapter.

**Synthetic evidence:** 39/39 cases passed in an isolated JavaScript V8 runtime using the exact committed helper and harness with minimal Node built-in shims. No Apps Script runtime, Google service, database adapter or live data was used. See `docs/database/RECORD_VALIDATION_CONTRACT.md` for the contract and limitations.

WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 9. WP01-D70 — Portfolio and Project field specifications (2026-12-21)

Added `PortfolioProjectFieldRules.gs` with server-owned field specifications for the four Portfolio fields and ten Project fields in the canonical dictionary. The helper uses `RecordValidationRules.gs`, checks exact documented status values, and enforces the Project Start_Date ≤ Finish_Date rule when both dates are supplied. No maximum text lengths, precision or new enum values were invented.

The field specification is deliberately separate from relationship checks. Portfolio owner activity, Portfolio/Project record-ID uniqueness, Project foreign-key existence, Project_Code uniqueness, Project Manager active membership/permission, create/update ID semantics, authorization, locking, persistence and audit remain separate service requirements. Mixed string/Date Project date representations fail closed; Date objects are compared by runtime-local calendar components and must be normalized consistently by the calling service.

**Synthetic evidence:** 18/18 Portfolio/Project field-rule cases passed in isolated JavaScript V8 execution with minimal Node built-in shims. Combined generic and table-specific shape tests: 57/57. No Apps Script/Sheets runtime or live data test.

WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 10. WP01-D71 — composed Portfolio and Project integrity candidates (2026-12-21)

Added `PortfolioProjectReferenceRules.gs` and `PortfolioProjectValidationRules.gs`. The composed Portfolio candidate validator combines the four-field schema, active owner reference, authoritative existing Portfolio ID checks and server-resolved create/update ID semantics. The composed Project candidate validator combines the ten-field schema and date order, existing Project-to-Portfolio validation, Project_Code uniqueness within a Portfolio, Project_ID create/update immutability, and active Project Manager user plus active same-project membership checks.

Strengthened `ProjectRules.gs` so malformed authoritative Project rows fail closed when they lack a valid existing Portfolio_ID or non-empty Project_Code, and so pre-existing duplicate Project_Code values within one Portfolio are detected before a candidate is accepted. Reuse of a code in a different Portfolio remains permitted.

**Important boundary:** Project Manager membership does not grant action permission. The composed result explicitly signals that the calling service must perform a separate permission check. All authoritative arrays and update IDs must be resolved server-side. These are pure candidate validators only; they do not authenticate/authorize the actor, establish organization scope, lock/re-read, persist, audit or connect to Sheets.

**Synthetic evidence:** Portfolio/Project reference tests 19/19; composed candidate tests 23/23; strengthened ProjectRules tests 28/28. Together with generic shape 39/39 and Portfolio/Project field rules 18/18, the five current harnesses total **138/138** isolated JavaScript V8 synthetic cases. No Apps Script/Sheets runtime, live data, concurrency or production test was performed.

WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## 11. WP01-D72 — Users and Project_Members foundational validation (2026-12-21)

Added `UserMembershipFieldRules.gs` and `UserMembershipReferenceRules.gs`, with `poc/record-validation/UserMembershipRules.test.js`.

- Users: validates all eight dictionary fields, required/conditional presence, timestamp and ID types, Display_Name and the exact Pending/Active/Suspended/Disabled status catalogue. User_ID create uniqueness and update immutability are checked against authoritative existing rows.
- Project_Members: validates all six dictionary fields, exact Invited/Active/Suspended/Ended status values and Start_Date ≤ End_Date when both are present. Project_ID must resolve to an existing Project; User_ID must resolve to an Active PPCS user for a new/updated membership. Project_Member_ID is unique and immutable. Only one Active row may exist for a Project_ID + User_ID pair; historical non-active rows remain allowed.
- Membership remains separate from User_Roles and permissions. These helpers do not assign roles, authorize actions or prove identity.
- No email syntax, email uniqueness, account/membership transition state machine, actor-reference rule, or cascade behavior was invented. Conditional Email remains optional/nullable until its triggering condition is explicitly specified. Email is never identity proof.
- These are pure candidate validators. The future service must supply authoritative rows and server-resolved update IDs, then authenticate/authorize, lock and re-read, validate, persist and append audit events.

**Synthetic evidence:** 39/39 Users/Project_Members cases passed in an isolated JavaScript V8 run against the exact committed source. This is not an Apps Script runtime, Sheets adapter, concurrency or live test.

**WP-01 boundary:** this tranche closes only the foundational Users/Project_Members field and candidate-integrity helpers. User identity proof, account lifecycle transitions, project membership administration, role assignments and permission enforcement remain outside these helpers and are handled under the relevant later-WP scope. WP-01 remains OPEN; WP-02 gated; WP-09 final integrated/live testing and acceptance.


## 12. DEC-042 scope boundary for the 46-table integrity inventory

This matrix remains a complete inventory across the 46 physical tables, but not every workflow in it is a WP-01 deliverable. WP-01 closes the canonical schema, table relationships, foundational field/reference/ID integrity and platform feasibility. Authentication/permission enforcement belongs to WP-02; portfolio/project business operations to WP-03; WBS/dependency/scheduling operations to WP-04; progress calculations/configuration to WP-05; project-control workflows to WP-06; finance workflows to WP-07; and governance/reporting workflows to WP-08. The table inventory is retained as a forward implementation map. Do not treat every row marked Missing/Partial as a WP-01 blocker.


## 13. DEC-051 baseline dependency snapshot coverage (2026-12-21)

Baseline capture includes every in-scope Project/WBS entity and milestone regardless of whether optional planning fields are populated, plus every active dependency in the new Baseline_Dependencies table. Required verification must prove same-baseline endpoint resolution, relationship/lag fidelity, immutability and traceability to the source dependency. The new table is part of the 46-table/465-column source design. No runtime migration or production test is authorized.


## 14. Current WP-01 foundational integrity evidence and scope (2026-12-21)

The canonical physical inventory is 46 tables and 465 ordered columns, including Baseline_Dependencies. The table-by-table matrix remains a forward implementation map; a row marked Missing or Partial does not automatically become a WP-01 blocker where its operational behavior belongs to WP-02 through WP-08.

The bounded WP-01 foundational helper suites have now been executed in an isolated JavaScript V8 harness: generic record shape 39/39; Portfolio/Project field rules 18/18; Portfolio/Project references 19/19; composed Portfolio/Project candidate validation 23/23; Users/Project_Members 39/39. Total 138/138 PASS. The harness used in-memory repository files and mocked Node filesystem/VM/assertion interfaces; it was not Node CLI, Apps Script runtime, Sheets integration or production testing.

WP01-G02 is PASS for this bounded helper scope. The matrix does not authorize creation of validators for all 46 tables in WP-01. Remaining table/workflow validators transfer to their owning work packages. WP-01 remains OPEN pending the other current-scope gates and formal user acceptance.
