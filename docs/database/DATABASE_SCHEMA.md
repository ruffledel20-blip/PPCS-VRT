# PPCS — Initial Database Schema Design

**Status:** Logical design updated following approval of DEC-041; physical register and initializer aligned; implementation verification remains in WP-01  
**Storage proposal:** Google Sheets  
**Scope:** Minimum logical foundation; not yet a final sheet-by-sheet implementation specification.

## 1. Design rules

- Every entity has a permanent, unique ID.
- IDs are never reused, even when a record is archived.
- Child records reference valid parent records.
- Project-scoped records must carry or resolve to a Project_ID.
- Updates record who changed a record and when.
- Historical events are append-only wherever practical.
- Archiving is preferred to destructive deletion.
- Server-side validation is required for all writes.
- A user must not gain access merely by knowing a record ID.

## 2. Common record fields

Use these fields where appropriate:

| Field | Purpose |
|---|---|
| Record_ID | Permanent unique identifier |
| Status | Current lifecycle status |
| Created_At | Creation timestamp |
| Created_By | Verified user ID |
| Updated_At | Last update timestamp |
| Updated_By | Verified user ID |
| Is_Archived | Whether the record is archived |
| Archived_At | Archive timestamp, if applicable |
| Archived_By | User who archived it, if applicable |

Not every table needs every common field. Event and history tables should preserve the event rather than being overwritten as current-state records.

## 3. Minimum proposed tables

### A. System and access

| Table | Key fields | Purpose |
|---|---|---|
| Users | User_ID, Email, Display_Name, Account_Status, Created_At, Updated_At | Store the PPCS user profile and account lifecycle |
| User_Identities | User_Identity_ID, User_ID, Identity_Provider, Provider_Subject, Verified_Email, Email_Verified, Identity_Status | Link one or more verified external identities to a PPCS user |
| User_Status_History | Status_Event_ID, User_ID, Previous_Status, New_Status, Changed_By, Changed_At, Reason | Preserve account activation, suspension and disablement history |
| Auth_Sessions | Session_ID, User_ID, Token_Hash, Created_At, Expires_At, Last_Seen_At, Revoked_At, Revocation_Reason, Status | Maintain separate, revocable application sessions for each successful login; multiple concurrent sessions per user are permitted |
| Roles | Role_ID, Role_Name, Description, Is_System_Role, Status | Define reusable role templates, including protected built-in defaults and Administrator-managed custom templates; templates are not the sole permission mechanism |

| Role_Permissions | Role_ID, Permission_ID | Assign default permissions to roles |
| User_Roles | User_Role_ID, User_ID, Role_ID, Scope_Type, Scope_ID, Status, Effective_From, Effective_To | Assign one or more role templates to a user at Global, Portfolio or Project scope |
| Feature_Catalog | Feature_ID, Feature_Code, Feature_Name, Parent_Feature_ID, Is_Active | Define configurable application features/tabs |
| Action_Catalog | Action_ID, Action_Code, Action_Name, Is_Active | Define configurable actions |
| Permission_Catalog | Permission_ID, Feature_ID, Action_ID, Description, Status | Define the canonical feature/action permission combinations |
| User_Permission_Overrides | Override_ID, User_ID, Permission_ID, Effect, Scope_Type, Scope_ID, Effective_From, Effective_To, Reason | Store per-user Allow/Deny exceptions with scope and audit fields |
| Access_Audit | Access_Audit_ID, Actor_User_ID, Target_User_ID, Permission_ID, Scope_Type, Scope_ID, Change_Type, Changed_At | Preserve permission and access-configuration changes |
| Project_Members | Project_Member_ID, Project_ID, User_ID, Membership_Status, Start_Date, End_Date | Grant a user membership in a particular project; roles are assigned separately in User_Roles |
| Security_Audit | Event_ID, Actor_User_ID, Event_Type, Resource_Type, Resource_ID, Result, Event_At | Record important security and access events |

Each successful login creates a separate Auth_Sessions record. Token_Hash stores only the server-computed hash of a high-entropy opaque application session token; the raw token is never stored in the workbook. Multiple active sessions per user are permitted. Logout revokes the current session; an authorized Administrator may revoke one or all sessions for a user. Suspended or Disabled users must be rejected on every protected request, and all their active sessions must be revoked as part of the controlled status-change operation. Last_Seen_At is operational metadata and must not cause a spreadsheet write on every request; its update interval is an implementation detail for WP-02.

The provider subject (for Google, the verified `sub` claim) is the stable external identity key and must be unique with its Identity_Provider. Email addresses can change and must not be used as the permanent identity key. A user profile may exist before an identity is linked, but no sign-in is permitted until a supported identity is verified and linked by an authorized process.

### B. Portfolio and project

| Table | Key fields | Purpose |
|---|---|---|
| Portfolios | Portfolio_ID, Portfolio_Name, Owner_User_ID, Status | Group and oversee projects |
| Projects | Project_ID, Portfolio_ID, Project_Name, Client_Reference, Start_Date, Finish_Date, Status | Main project register |
| Project_Baselines | Baseline_ID, Project_ID, Baseline_Version, Baseline_Status, Project_Calendar_ID, Project_Calendar_Version, Created_At, Created_By | Preserve baseline version headers, lifecycle and the calendar version used for PV |
| Baseline_Items | Baseline_Item_ID, Baseline_ID, Entity_Type, Entity_ID, Parent_Entity_ID, Planned_Start, Planned_Finish, Planned_Duration, Planned_Weight, Budgeted_Cost | Preserve every in-scope Project/WBS item/milestone, including items with blank optional planning fields |
| Baseline_Dependencies | Baseline_Dependency_ID, Baseline_ID, Source_Dependency_ID, Predecessor_Type, Predecessor_ID, Successor_Type, Successor_ID, Relationship_Type, Lag_Days, Snapshot_At | Preserve every active dependency and lag as an immutable baseline snapshot |
| Baseline_Approvals | Baseline_Approval_ID, Baseline_ID, Action, Actor_User_ID, Action_At, Comments | Preserve submission, approval, rejection and withdrawal events |
| Project_Calendars | Calendar_ID, Project_ID, Calendar_Name, Calendar_Version, Working_Days, Hours_Per_Day, Time_Zone, Effective_From, Effective_To, Calendar_Status | Define versioned project working time |
| Project_Holidays | Holiday_ID, Calendar_ID, Holiday_Date, Description | Record non-working dates |

A baseline header identifies a version; its Baseline_Items hold the version's frozen planning values. The header also records the exact Project_Calendar_ID and Project_Calendar_Version used for time-phased calculations. Baseline_Approvals records the approval history as events. Once approved, a baseline and its items must not be silently overwritten. A change to an approved plan creates a new baseline version, leaving the earlier approved version intact.

### C. Work breakdown and schedule

| Table | Key fields | Purpose |
|---|---|---|
| Modules | Module_ID, Project_ID, Module_Name, Sequence_No, Weight | First level below Project; Weight supports project progress roll-up |
| Activities | Activity_ID, Module_ID, Activity_Name, Sequence_No, Weight | Second level below Project; Weight supports module progress roll-up |
| Tasks | Task_ID, Activity_ID, Task_Name, Sequence_No, Owner_User_ID, Planned_Start, Planned_Finish, Actual_Start, Actual_Finish, Weight, Status | Task records; progress inputs/results are held in progress observation and calculation records |
| Sub_Tasks | Sub_Task_ID, Task_ID, Sub_Task_Name, Sequence_No, Owner_User_ID, Planned_Start, Planned_Finish, Actual_Start, Actual_Finish, Weight, Status | Lowest required hierarchy level; progress inputs/results are held in progress observation and calculation records |
| Dependencies | Dependency_ID, Project_ID, Predecessor_Type, Predecessor_ID, Successor_Type, Successor_ID, Relationship_Type, Lag_Days, Status | Schedule logic between eligible work items and milestones; Lag_Days is a non-negative whole working-day integer |

| Milestones | Milestone_ID, Project_ID, Milestone_Name, Baseline_Date, Forecast_Date, Actual_Date, Status | Track significant project events |

**WBS ordering rule (DEC-031):** `Sequence_No` is a non-negative integer unique among siblings sharing the same immediate parent. The uniqueness keys are (`Project_ID`, `Sequence_No`) for Modules, (`Module_ID`, `Sequence_No`) for Activities, (`Activity_ID`, `Sequence_No`) for Tasks, and (`Task_ID`, `Sequence_No`) for Sub_Tasks. Sequence values may be reused under different parents. Create/update/reorder operations must enforce the relevant parent-scoped key server-side; reordering must not change record IDs or approved baseline snapshots.\n\nThe exact task and sub-task date and progress rules must be defined before implementation. Parent progress should be derived from immediate children using positive sibling-relative weights, rather than adding the same work repeatedly at multiple hierarchy levels. Progress is entered only at leaf work items; parent progress is calculated.

**Dependency integrity rule (DEC-032):** Within one Project, the directed predecessor type/ID + successor type/ID + Relationship_Type is unique regardless of Lag_Days. A lag change updates the existing dependency; a second matching row with a different lag is rejected. Reverse direction is a distinct edge, but any edge creating a cycle is rejected. Enforce duplicate, scope, endpoint and cycle checks server-side with concurrency-safe writes. Application enforcement and synthetic verification remain pending.

### D. Project controls

| Table | Key fields | Purpose |
|---|---|---|
| Risks | Risk_ID, Project_ID, Risk_Title, Cause, Event, Effect, Probability, Impact, Risk_Score, Response_Strategy, Owner_User_ID, Response_Due_Date, Status | Risk register with configurable rating thresholds |
| Issues | Issue_ID, Project_ID, Issue_Title, Description, Priority, Owner_User_ID, Date_Raised, Due_Date, Status, Resolution | Issue register |
| Deliverables | Deliverable_ID, Project_ID, Deliverable_Code, Deliverable_Name, Description, Owner_User_ID, Planned_Submission_Date, Forecast_Submission_Date, Actual_Submission_Date, Review_Status, Client_Visible | Deliverable tracking |
| Deliverable_Reviews | Review_ID, Deliverable_ID, Reviewer_User_ID, Decision, Comments, Reviewed_At, Review_Version | Append-only review history |
| Change_Requests | Change_ID, Project_ID, Change_Title, Change_Description, Requested_By, Date_Requested, Schedule_Impact, Cost_Impact, Scope_Impact, Risk_Impact, Decision, Decision_By, Decision_At, Decision_Comments | Controlled change requests and decisions |

### E. Finance and reporting

| Table | Key fields | Purpose |
|---|---|---|
| Budgets | Budget_ID, Project_ID, Budget_Version, Currency_Code, Approved_Budget, Status, Approved_By, Approved_At | Versioned project budget record |
| Cost_Transactions | Transaction_ID, Project_ID, Transaction_Date, Cost_Type, Amount, Currency_Code, Description, Source_Reference, Adjustment_Of_Transaction_ID, Adjustment_Status, Approved_By, Approved_At, Entered_By, Entered_At | Actual, commitment and linked signed adjustment transactions |
| Project_Reports | Report_ID, Project_ID, Reporting_Period_Start, Reporting_Period_End, Prepared_By, Overall_Status, Executive_Summary, Progress_Percent, Schedule_Summary, Cost_Summary, Key_Risks, Decisions_Required, Report_Status, Created_At | Periodic project reporting snapshots |


Document access must be independently enforced and tested. Storing a Drive file ID in this table does not itself secure the file.

## 4. Relationships

- One Portfolio can contain many Projects.
- Every Project belongs to exactly one Portfolio; `Projects.Portfolio_ID` is mandatory and must reference an existing Portfolio (`DEC-027`).
- One Project contains many Modules.
- One Module contains many Activities.
- One Activity contains many Tasks.
- One Task contains many Sub-Tasks.
- One Project can have many Project Members, Risks, Issues, Deliverables, Milestones, Baselines, Budgets, Cost Transactions, Reports and Documents.
- One Project_Baseline has many Baseline_Items, Baseline_Dependencies and Baseline_Approvals.
- Each Baseline_Item belongs to exactly one Baseline version and identifies one source work item or milestone. Each Baseline_Dependency belongs to exactly one baseline and connects two captured Baseline_Items.
- One User can be a member of multiple Projects.
- One Role can have many Permissions through Role_Permissions.
- One Deliverable can have many review events.
- Dependencies connect eligible schedule entities and must not create circular logic.

## 5. Baseline rules

1. A baseline version is created from a defined project planning state.
2. The system snapshots every in-scope Project, Module, Activity, Task, Sub_Task and Milestone into Baseline_Items, including rows whose optional planning/cost fields are blank or not applicable. It snapshots every active project dependency into Baseline_Dependencies. It must not rely on live records remaining unchanged.
3. Baseline_Items must identify the source item using Entity_Type and Entity_ID and retain the parent reference needed to reconstruct the hierarchy as it stood at baseline time. Baseline_Dependencies must preserve source dependency ID, typed endpoints, relationship type and lag; both endpoints must exist in the same baseline's Baseline_Items.
4. The minimum captured planning values are planned start, planned finish, planned duration, planned weight and budgeted cost where applicable. A field that does not apply to an entity may be blank, but its meaning must be documented.
5. Proposed status transitions are Draft → Submitted → Approved or Rejected; Submitted → Withdrawn is also allowed. Rejected and Withdrawn versions are terminal and cannot be edited back into an active submission. A revised proposal is created as a new version. An Approved version remains current until a later version is approved; at that point the earlier version is marked Superseded by a controlled event. The implementation must reject all other transitions.
6. Approval and rejection are recorded as append-only Baseline_Approvals events, including actor, timestamp and comments. Each event must be checked against the permitted transition and the actor's server-verified permission.
7. Confirmed approval rule (`DEC-029`): the baseline submitter may also approve the same baseline version when that verified user has explicit project-scoped Approve Baseline permission and the baseline is in Submitted state. An independent second approver is not mandatory. A role title or Administrator status alone does not grant approval authority; the action must be explicitly authorized and audited.
8. Approved baseline headers and items are read-only to ordinary application operations. A correction must be traceable; a changed plan is issued as a new version. No silent edits to approved values are allowed.
9. Actual progress, actual dates and actual costs are not rewritten into the baseline snapshot.
10. Schedule and cost variance calculations must identify the approved baseline version and reporting date used.
11. Proposed time-phased Planned Value (PV) method: allocate each cost-account budget evenly across the working days from its baseline planned start through baseline planned finish, using the applicable project calendar. Before the start date, cumulative PV is zero; after the finish date, cumulative PV equals the full budget. On a reporting date within the planned period, PV is the budget multiplied by the proportion of planned working days elapsed, including the reporting date. Non-working days receive no planned allocation.
12. To prevent double counting, budget is assigned only to the lowest-level cost account: a Task with no Sub-Tasks, or its Sub-Tasks when present. A Task that has Sub-Tasks must not also carry a separately counted budget. Module, Activity and Project budget totals are roll-ups, not additional cost. Milestones have zero budget unless explicitly designated as a cost account under a later approved rule.
13. Earned Value (EV) is calculated for each cost account as its approved baseline budget multiplied by its validated leaf physical progress percentage. Actual Cost (AC) is the sum of eligible Actual transactions plus approved signed adjustments linked to those Actual transactions through the reporting date; commitments and unapproved adjustments are excluded. Project PV, EV and AC are the sums of their cost-account/transaction values. EVM measures are SV = EV − PV, CV = EV − AC, SPI = EV ÷ PV and CPI = EV ÷ AC; SPI or CPI is reported as not applicable when its denominator is zero. Currency must be consistent within a calculation.
14. This straight-line time-phasing method is a simple initial proposal, not a universal rule. A project requiring non-linear planned expenditure must use an explicitly approved time-phased cost profile rather than silently changing the calculation.

## 5A. Progress and project calendar rules (proposed)

1. Progress is manually entered only for leaf work items: Tasks without Sub-Tasks, or Sub-Tasks where they exist.
2. Task progress is derived from its immediate Sub-Tasks when present. Activity progress is derived from immediate Tasks; Module progress from immediate Activities; Project progress from immediate Modules.
3. Parent progress is a weighted average of its immediate children only. Every included child must have a positive Weight. Normalize weights within that parent; do not assume equal weights or add weights from different parent groups.
4. If any required child weight is missing, zero or invalid, the parent result is Not calculable. Do not substitute an unweighted average.
5. Completed work contributes 100%. Blocked work retains its validated physical progress. Cancelled work is removed from the active roll-up only after an approved scope change; its history and baseline snapshot remain.
6. Weight is a progress-allocation value, not a budget. EVM is calculated at leaf cost-account level only; derived parent progress must not create additional EV.
7. A non-zero baseline cost account must have valid baseline start and finish dates, both working days in the applicable project calendar. Finish must be on or after start.
8. PV is allocated evenly over working days from start through finish, inclusive. A same-day start/finish allocates the full budget on that working day. Non-working days receive no allocation. Before start PV is zero; on/after finish cumulative PV equals the full budget.
9. A non-zero budget with missing or invalid dates blocks baseline submission; the system must not guess dates or silently move dates to working days.
10. The project calendar version used for a baseline calculation must be identifiable and retained so later calendar changes do not alter historical PV calculations.

## 5B. Actual-cost adjustment treatment (proposed)

1. Actual and Commitment transactions have non-negative amounts. Adjustment transactions carry a signed amount and must reference the original Actual transaction.
2. An adjustment must match the original transaction's project and currency. It must not overwrite or delete the original transaction.
3. Only approved adjustments affect AC. AC through the reporting date equals eligible Actual transactions plus approved signed adjustments dated on or before that date.
4. Commitments and unapproved/rejected adjustments are excluded from AC and displayed separately.
5. Approval must be performed by a verified user with an explicit finance-adjustment approval permission. The final role assignment is deferred to the permission design.

## 6. Identifier conventions

Proposed readable identifiers:

- Portfolio: POR-000001
- Project: PRJ-000001
- Module: MOD-000001
- Activity: ACT-000001
- Task: TSK-000001
- Sub-Task: SUB-000001
- User: USR-000001
- Risk: RSK-000001
- Issue: ISS-000001
- Deliverable: DEL-000001
- Milestone: MLS-000001
- Baseline: BL-000001
- Baseline item: BLI-000001
- Baseline approval event: BLA-000001

These are proposed display IDs. The implementation must use a concurrency-safe generation method and must not assume that the last visible row contains the highest ID.

## 7. Integrity and concurrency controls

- Validate referenced IDs before every write.
- Reject duplicate IDs.
- Reject invalid parent-child relationships.
- Reject dependency cycles.
- Use Apps Script LockService for critical concurrent write operations where appropriate.
- Batch spreadsheet reads and writes rather than making repeated cell calls.
- Record audit events for material changes.
- Use schema versioning and controlled upgrade steps.
- Provide backup and restore procedures before production use.
- Prevent ordinary update operations from editing approved baseline snapshots or deleting approval events.

## 8. Deliberately deferred items

The earlier broad table inventory is not adopted wholesale. Additional tables should be introduced only when a defined feature requires them and the relationship cannot be represented safely in the current schema.

Potential later additions include meeting management, quality inspections, permits, team capacity, effort logs, notifications and lessons learned. Each must have a clear use case and acceptance criteria before being added.

## 9. Open design questions

1. What exact initial feature/action catalogue should be offered to Administrators for per-user configuration?
2. What currencies and financial reporting rules are required?
3. What are the expected number of projects, users and records?
4. Is the proposed straight-line working-day time-phasing method acceptable for the initial version, or do project types require an explicitly maintained time-phased cost profile?
5. Finalize the detailed physical table/column specification, query patterns, idempotency scope and retention rules.

Portfolio cardinality and baseline submitter self-approval are resolved by DEC-027 and DEC-029. Calendar effective-period representation is resolved by DEC-028; separate scheduling conventions remain under review.

## 10. Approval state

This is a logical draft. It is not yet a final Google Sheets column specification or a migration plan. Finalization depends on resolving access-control, workflow, capacity and baseline calculation requirements.


## 11. Selectable progress method extension

PPCS supports independent Project defaults for leaf items and parent roll-ups, plus item-specific overrides. Supported methods include duration-based, quantity-based, manual percentage, manually weighted roll-up and automatically weighted roll-up. The detailed formula and applicability rules are maintained in `docs/architecture/PROGRESS_CALCULATION_FRAMEWORK.md`.

Logical data entities:
- Progress_Method_Catalog — immutable formula versions, uniquely identified by (`Method_Code`, `Formula_Version`).
- Progress_Method_Assignments — `Assignment_Scope` distinguishes `LEAF_DEFAULT`, `ROLLUP_DEFAULT` and `ENTITY_OVERRIDE`; each assignment pins `Formula_Version`, weighting basis, inclusive effective dates and a configuration version scoped to the exact project/target/scope key.
- Progress_Observations — method-specific dated user inputs and approval state.
- Progress_Calculation_History — append-only result, method/formula/configuration version, input snapshot, immediate-child snapshot and explanation.

Project defaults use a blank Target_ID and either LEAF_DEFAULT or ROLLUP_DEFAULT. An item override uses the exact WBS Target_Type and Target_ID and applies only to that item; it does not cascade. The resolver selects an item override first, otherwise the appropriate Project default based on the server-resolved WBS shape. Active effective-date ranges for the same project/target/scope must not overlap. Configuration versions increment within (`Project_ID`, `Target_Type`, `Target_ID`, `Assignment_Scope`). Formula versions are immutable; an assignment must reference an existing method/version pair. Missing, overlapping or unsupported configuration produces Not calculable rather than a guessed method. Mixed methods are allowed in different branches; each parent uses only its immediate children. Duration-based progress is labelled as a time-consumption proxy and is not automatically used for EV. Equal weighting is allowed only when explicitly selected; it is never an automatic fallback.

## 12. Administrator-configurable permissions extension (proposed)

The Administrator can assign feature visibility and actions per user, in addition to reusable role templates. See `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md`.

Logical entities:
- Feature_Catalog — tabs, features and parent navigation.
- Action_Catalog — View, Create, Edit, Submit, Review, Approve, Archive, Restore, Delete, Configure and Export where applicable.
- Permission_Catalog — feature/action combinations.
- User_Roles — user role assignments at global, portfolio or project scope. Project_Members represents membership only; each project-scoped role assignment must have active membership.
- Role_Permissions — reusable role defaults.
- User_Permission_Overrides — per-user Allow or Deny at defined scope.
- Access_Audit — append-only history of administrative access changes.

Effective access is calculated on the server. Direct Deny overrides inherited Allow; absent Allow means Deny. User overrides cannot bypass mandatory Client view-only restrictions, project membership, record state or identity checks. Any separation-of-duties restriction applies only where the approved workflow explicitly requires it; baseline submitter self-approval is permitted under DEC-029 when the submitter has the explicit Approve Baseline permission. Administrator feature visibility settings do not replace server-side authorization.


## WP-01 calendar and scheduling design addendum (proposed)

The detailed calendar and scheduling rules are maintained in `docs/architecture/PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md`. This addendum supplements the initial schema: calendar versions require an IANA `Time_Zone` and controlled effective/activation history; planned durations use whole working days, inclusive of start and finish; planned dates on non-working days are rejected rather than silently shifted; dependency lag is a non-negative whole number of working days; negative lead is deferred; dependencies must remain within one project and must not connect a parent to its descendant or create a cycle. Approved baselines must snapshot the calendar version, time zone, planned dates/durations and dependency relationship/lag values. Parent dates are derived from immediate children. Other scheduling conventions remain proposed pending review; dependency duplicate/cycle semantics are confirmed separately by DEC-032.


## 13. Document control and access-isolation extension (proposed)

The detailed design is in `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md`. The following logical tables are proposed; they must be reconciled into the final sheet/column specification before implementation.

| Table | Key fields | Purpose |
|---|---|---|
| Project_Documents | Document_ID, Project_ID, Document_Name, Document_Category, Confidentiality_Class, Client_Visible, Current_Version_ID, Document_Status, Owner_User_ID | Project document register and explicit visibility/lifecycle metadata |
| Document_Versions | Document_Version_ID, Document_ID, Revision_No, Drive_File_ID, Original_File_Name, MIME_Type, Size_Bytes, Uploaded_By, Uploaded_At, Version_Status, Replaces_Version_ID | Immutable revision references to private Drive files |
| Document_Access_Events | Event_ID, Actor_User_ID, Project_ID, Document_ID, Document_Version_ID, Action, Result, Reason_Code, Event_At, Correlation_ID | Append-only document access and operation audit |

Rules:
1. A Drive file ID is an internal locator only; it is not authorization. Every list, metadata, preview, download, upload, replace, review, approval, archive and restore operation must be authorized server-side.
2. The server resolves Project_ID from the stored document relationship. Browser-supplied IDs never establish project scope.
3. Client viewing requires active account status, active membership in the exact project, explicit Client_Visible=TRUE, an eligible document state and a server-side View permission. Client remains view-only.
4. Proposed confidentiality classes are Internal, Project and Client. Client visibility is a separate explicit control and is never inferred from folder location or role.
5. Each replacement creates a new Document_Versions row and new Drive file. Previous versions and audit events are retained; no silent overwrite.
6. Drive files/folders must remain private to the owner unless an isolated proof demonstrates a safer supported model. Never use public links or share the central folder with Clients.
7. Document contents, passwords, identity tokens and access tokens are not stored in Sheets.
8. Server-mediated file transfer is a feasibility gate, not an approved implementation detail. Do not return reusable Drive links or owner credentials to the browser. If secure transfer cannot be proven within free quotas, stop and present alternatives.
9. Permanent deletion is separate from ordinary Delete; archive/restore preserves document and version history.
10. The design-level cases DOC-SEC-01 through DOC-SEC-15 are in the document-access design. They are not executed tests.


## 14. User account and identity model (proposed)

The Users table is the PPCS profile and account record. User_Identities stores external sign-in identities separately so identity-provider identifiers are not confused with editable profile/contact information. User_Status_History is append-only. A user may have multiple identity records only where a supported provider and secure linking process are explicitly approved; the initial intended provider is Google.

Project_Members represents project membership only. User_Roles represents role assignment. Do not store Role_ID in Project_Members: a user may have multiple roles in a project, and membership must remain independent of permissions. A project-scoped role assignment is valid only while matching active membership exists.

No password, raw identity token, access token, refresh token, client secret or other credential is stored in the Sheets database. Identity linking, email changes, account suspension and recovery require server-verified procedures and audit history. Profile email is contact information, not proof of identity.

## 15. Backup event metadata (proposed)

| Table | Key fields | Purpose |
|---|---|---|
| Backup_Events | Backup_Event_ID, Backup_ID, Operation, Source_Reference, Destination_Reference, Initiated_By, Started_At, Completed_At, Status, Verification_Summary, Error_Code | Audit user-initiated backup and restore operations without storing file contents or credentials |

The backup manifest is stored with the private backup package, not solely in the live database, so the package can still be identified if the live database is unavailable. No automatic retention deletion is proposed. Backup frequency, retention duration and recovery objectives remain open user decisions.


## 16. Cross-table integrity and relationship controls (proposed)

The detailed relationship and field-level validation rules are defined in Section 11 of `docs/database/DATA_DICTIONARY.md`. The implementation must enforce those rules server-side, including parent-chain project consistency, active membership before project-scoped role assignment, scope/type validation for polymorphic IDs, same-project dependency endpoints, immutable baseline/calendar/document/progress history, currency consistency and no cascade deletion of audit/history records. Google Sheets does not provide relational foreign-key constraints; the application must explicitly validate every referenced record and reject missing, ambiguous, cross-project or wrong-type references. LockService alone does not provide multi-sheet transaction atomicity. Capacity, consistency and concurrency remain unproven until isolated synthetic feasibility checks.


## 17. Multi-step operation journal (proposed)

| Table | Key fields | Purpose |
|---|---|---|
| Operation_Journal | Operation_ID, Idempotency_Key, Intent_Fingerprint, Operation_Type, Actor_User_ID, Project_ID, Status, Started_At, Updated_At, Completed_At, Attempt_Count, Schema_Version, Error_Code, Recovery_Required | One record for each logical multi-record/multi-sheet business operation; supports duplicate prevention, status inspection and recovery |
| Operation_Events | Operation_Event_ID, Operation_ID, Step_Code, Event_Type, Event_At, Outcome, Affected_Record_References, Error_Code, Notes | Append-only record of each operation step and recovery action |

Operation_Journal is the current status record; Operation_Events is the immutable event trail. Do not store passwords, tokens, credentials, full request bodies or sensitive document content in either table. Enforce unique Actor_User_ID + Operation_Type + Idempotency_Key. Intent_Fingerprint is computed server-side from canonical allowlisted operation intent, excluding secrets, tokens and sensitive document content. A retry with the same key and fingerprint returns the recorded result or recovery state; a different fingerprint using the same key is rejected. A completed operation must not be applied again.

Proposed states: Prepared, Applied, Failed, Recovery_Required, Recovered, and Abandoned. Only controlled server-side transitions are permitted. A failure after any write must leave a detectable state. The operation is not reported as successful until all required steps are verified. Recovery must be idempotent, auditable and limited to the affected operation; it must not silently roll back unrelated or newer user changes. The final transition matrix and compensation behavior require design review before implementation.


## 18. Confirmed portfolio, calendar and baseline approval decisions

- Every Project must reference exactly one Portfolio. `Projects.Portfolio_ID` is mandatory and must resolve to an existing Portfolio in the same organization.
- Project calendar versions have inclusive `Effective_From` and `Effective_To`; only the current open-ended version may have a blank `Effective_To`. Effective periods must not overlap. Schedule calculations and approved baselines retain the exact calendar version used.
- Baseline approval may be performed by the submitting user when that user has explicit project-scoped Approve Baseline permission. An independent second approver is not mandatory. Approval events retain the actor and timestamp.


## 11A. Progress configuration resolution gap (proposal; pending acceptance)

The current logical `Progress_Method_Assignments` entity needs two additional fields before its intended precedence can be implemented safely:

- `Assignment_Scope`: `LEAF_DEFAULT`, `ROLLUP_DEFAULT`, or `ENTITY_OVERRIDE`. This separates the Project's leaf-item default from its parent roll-up default and distinguishes a WBS-item-specific override.
- `Formula_Version`: pins the exact calculation formula version selected by the assignment.

The catalogue should allow multiple immutable versions of one method family, uniquely identified by (`Method_Code`, `Formula_Version`). Assignment configuration versions increment within the exact project/target/scope key. Active effective-date ranges are inclusive and must not overlap for the same key. An item-specific override applies only to that item; it does not cascade to descendants. The server resolves an override first, then the matching Project default based on the item's authoritative WBS shape.

This is a logical proposal only. The physical column register and `SetupDatabase.gs` have not been changed. If accepted, the physical register, initializer, schema-consistency test and any migration plan must be updated together. See `docs/architecture/PROGRESS_CALCULATION_FRAMEWORK.md` section 12 for the full rules and required verification cases.


## 11A. Approved progress configuration schema correction (DEC-041)

The user approved adding `Assignment_Scope` and `Formula_Version` to `Progress_Method_Assignments`. The physical register and `SetupDatabase.gs` now contain these fields in the same order. `Progress_Method_Catalog` identifies a formula by the composite key (`Method_Code`, `Formula_Version`), not by Method_Code alone. This correction adds two physical columns and does not add a table. The schema consistency harness must verify 44 tables and 446 columns. This is a development-source schema change only; no existing Google workbook was migrated or modified. Any previously created development workbook must be backed up and migrated deliberately before the revised initializer is used against it.
