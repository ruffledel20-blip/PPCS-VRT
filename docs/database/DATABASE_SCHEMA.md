# PPCS — Initial Database Schema Design

**Status:** Draft for WP-01 design validation  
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
| Users | User_ID, Google_Subject, Email, Display_Name, Account_Status | Link a verified Google identity to a PPCS user |
| Roles | Role_ID, Role_Name, Description | Define the five application roles |
| Permissions | Permission_ID, Resource, Action, Description | Define individual permitted actions |
| Role_Permissions | Role_ID, Permission_ID | Assign default permissions to roles |
| Project_Members | Project_Member_ID, Project_ID, User_ID, Role_ID, Membership_Status | Grant a user access to a particular project |
| Security_Audit | Event_ID, Actor_User_ID, Event_Type, Resource_Type, Resource_ID, Result, Event_At | Record important security and access events |

The Google identity subject should be treated as the stable external identity key where supported by the verified sign-in method. Email addresses can change and should not be the sole permanent identity key.

### B. Portfolio and project

| Table | Key fields | Purpose |
|---|---|---|
| Portfolios | Portfolio_ID, Portfolio_Name, Owner_User_ID, Status | Group and oversee projects |
| Projects | Project_ID, Portfolio_ID, Project_Name, Client_Reference, Start_Date, Finish_Date, Status | Main project register |
| Project_Baselines | Baseline_ID, Project_ID, Baseline_Version, Baseline_Status, Created_At, Created_By | Preserve baseline version headers and their lifecycle |
| Baseline_Items | Baseline_Item_ID, Baseline_ID, Entity_Type, Entity_ID, Parent_Entity_ID, Planned_Start, Planned_Finish, Planned_Duration, Planned_Weight, Budgeted_Cost | Preserve the approved planned values for individual project work items |
| Baseline_Approvals | Baseline_Approval_ID, Baseline_ID, Action, Actor_User_ID, Action_At, Comments | Preserve submission, approval, rejection and withdrawal events |
| Project_Calendars | Calendar_ID, Project_ID, Calendar_Name, Working_Days, Hours_Per_Day | Define project working time |
| Project_Holidays | Holiday_ID, Calendar_ID, Holiday_Date, Description | Record non-working dates |

A baseline header identifies a version; its Baseline_Items hold the version's frozen planning values. Baseline_Approvals records the approval history as events. Once approved, a baseline and its items must not be silently overwritten. A change to an approved plan creates a new baseline version, leaving the earlier approved version intact.

### C. Work breakdown and schedule

| Table | Key fields | Purpose |
|---|---|---|
| Modules | Module_ID, Project_ID, Module_Name, Sequence_No | First level below Project |
| Activities | Activity_ID, Module_ID, Activity_Name, Sequence_No | Second level below Project |
| Tasks | Task_ID, Activity_ID, Task_Name, Owner_User_ID, Planned_Start, Planned_Finish, Actual_Start, Actual_Finish, Weight, Progress | Task records |
| Sub_Tasks | Sub_Task_ID, Task_ID, Sub_Task_Name, Owner_User_ID, Planned_Start, Planned_Finish, Progress | Lowest required hierarchy level |
| Dependencies | Dependency_ID, Predecessor_Type, Predecessor_ID, Successor_Type, Successor_ID, Relationship_Type, Lag | Schedule logic between work items |
| Progress_History | Progress_Event_ID, Entity_Type, Entity_ID, Previous_Progress, New_Progress, Changed_By, Changed_At, Note | Preserve progress changes |
| Milestones | Milestone_ID, Project_ID, Milestone_Name, Baseline_Date, Forecast_Date, Actual_Date, Status | Track significant project events |

The exact task and sub-task date and progress rules must be defined before implementation. Parent progress should be derived from immediate children using documented weights, rather than adding the same work repeatedly at multiple hierarchy levels.

### D. Project controls

| Table | Key fields | Purpose |
|---|---|---|
| Risks | Risk_ID, Project_ID, Description, Probability, Impact, Rating, Owner_User_ID, Status | Risk register |
| Issues | Issue_ID, Project_ID, Description, Priority, Owner_User_ID, Due_Date, Status | Issue register |
| Deliverables | Deliverable_ID, Project_ID, Name, Due_Date, Owner_User_ID, Review_Status | Deliverable tracking |
| Deliverable_Reviews | Review_ID, Deliverable_ID, Reviewer_User_ID, Decision, Comments, Reviewed_At | Review and approval history |
| Change_Requests | Change_ID, Project_ID, Description, Requested_By, Impact_Summary, Decision, Decision_By, Decision_At | Controlled change requests |

### E. Finance and reporting

| Table | Key fields | Purpose |
|---|---|---|
| Budgets | Budget_ID, Project_ID, Currency, Approved_Budget, Budget_Status | Project budget record |
| Cost_Transactions | Transaction_ID, Project_ID, Transaction_Date, Cost_Type, Amount, Description, Source_Reference | Actual cost transactions |
| Project_Reports | Report_ID, Project_ID, Reporting_Period, Prepared_By, Summary, Status | Periodic project reporting |
| Project_Documents | Document_ID, Project_ID, Drive_File_ID, Document_Name, Document_Type, Access_Class, Status | Controlled document references |

Document access must be independently enforced and tested. Storing a Drive file ID in this table does not itself secure the file.

## 4. Relationships

- One Portfolio can contain many Projects.
- One Project belongs to one Portfolio, unless a later approved design explicitly supports a different model.
- One Project contains many Modules.
- One Module contains many Activities.
- One Activity contains many Tasks.
- One Task contains many Sub-Tasks.
- One Project can have many Project Members, Risks, Issues, Deliverables, Milestones, Baselines, Budgets, Cost Transactions, Reports and Documents.
- One Project_Baseline has many Baseline_Items and many Baseline_Approvals.
- Each Baseline_Item belongs to exactly one Baseline version and identifies one source work item or milestone.
- One User can be a member of multiple Projects.
- One Role can have many Permissions through Role_Permissions.
- One Deliverable can have many review events.
- Dependencies connect eligible schedule entities and must not create circular logic.

## 5. Baseline rules

1. A baseline version is created from a defined project planning state.
2. The system copies the approved planning fields into Baseline_Items. It must not rely on the live task records remaining unchanged.
3. Baseline_Items must identify the source item using Entity_Type and Entity_ID and retain the parent reference needed to reconstruct the hierarchy as it stood at baseline time.
4. The minimum captured planning values are planned start, planned finish, planned duration, planned weight and budgeted cost where applicable. A field that does not apply to an entity may be blank, but its meaning must be documented.
5. A baseline follows a controlled status path such as Draft → Submitted → Approved or Rejected. Withdrawal may be recorded as a separate event. The final allowed transitions must be defined before implementation.
6. Approval and rejection are recorded as append-only Baseline_Approvals events, including actor, timestamp and comments.
7. Approved baseline headers and items are read-only to ordinary application operations. Corrections require a traceable controlled process; a new approved plan creates a new version.
8. Actual progress, actual dates and actual costs are not rewritten into the baseline snapshot.
9. Schedule and cost variance calculations must identify which approved baseline version and reporting date they use.
10. Time-phased Planned Value for Earned Value calculations requires a defined method for spreading budget over time. The current schema does not yet specify that allocation method; it remains an open design item and must not be guessed.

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

1. Should each Project be required to belong to exactly one Portfolio? Current draft relationship: yes.
2. Should users be allowed to hold different roles on different Projects? Current proposal: yes, through Project_Members.
3. What exact client-visible records and actions should be supported?
4. What baseline approval workflow and authorized approvers are required?
5. What currencies and financial reporting rules are required?
6. What are the expected number of projects, users and records?
7. What time-phasing method should allocate budget across periods for Planned Value calculations?

## 10. Approval state

This is a logical draft. It is not yet a final Google Sheets column specification or a migration plan. Finalization depends on resolving access-control, workflow, capacity and baseline calculation requirements.
