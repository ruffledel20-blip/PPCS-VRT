# PPCS Physical Database Specification — Initial Sheet Layout

**Status:** WP-01 design draft v0.1 — not implementation-ready
**Storage target:** one Google Sheets workbook, with one worksheet per logical table, subject to the identity, security and capacity feasibility gates.
**Canonical field sources:** `DATA_DICTIONARY.md` and `PROJECT_CONTROLS_DATA_DICTIONARY.md`. The consolidated ordered physical headers, types, required flags and rules are listed in `PHYSICAL_COLUMN_REGISTER.md`. The source dictionaries remain authoritative.

## 1. Physical storage conventions

1. Each logical table maps to one worksheet/tab with the exact table name shown. Row 1 contains the exact column headers in dictionary order; records begin on row 2.
2. Expand paired logical field labels such as `Created_By / Created_At` into separate physical columns. Never create slash-delimited headers.
3. Primary IDs are server-generated immutable text values. Never use row number, sheet position, formula output or mutable business labels as primary keys.
4. Google Sheets does not enforce foreign keys, unique constraints or transactions. All integrity checks are application-enforced and must be tested before production.
5. Do not physically delete identity, approval, audit, progress, baseline, document-version, backup or operation-event history. Parent archive must not cascade-delete children/history.
6. Sorting, hidden tabs, protected ranges and obscurity are not authorization boundaries. The user's confirmed interim design permits the Sheets database to use Anyone with the link — Editor while ordinary users are directed to the Web App and are not intentionally given the spreadsheet URL. This is a deliberate direct-edit risk acceptance, not a secure/private-database boundary: anyone who obtains the spreadsheet URL may edit the workbook outside PPCS and bypass application permissions, validation, workflow rules and audit events. The Web App must still enforce all application permissions server-side. Drive document files/folders remain separately protected.
7. Sheets has no relational indexes. Lookup paths below are query patterns, not native indexes. Avoid repeated unbounded full-sheet scans and measure actual performance.
8. Store timestamps in UTC, dates as `YYYY-MM-DD`, currencies as ISO 4217 codes and percentages as numeric values 0–100.
9. Use controlled schema versions and migrations. Header mismatch must stop writes rather than silently guess.
10. Initial scope is one organization. Do not add organization tables/columns unless multi-organization support is separately approved.

## 2. Canonical table-to-sheet registry

The ordered physical column names and dictionary types/required rules for all 46 tables are consolidated in `PHYSICAL_COLUMN_REGISTER.md` (465 separate physical columns after expanding paired labels). Use both documents together: this registry defines table keys/query behaviour; the column register defines the ordered sheet headers.

| Sheet / table | Primary key | Additional uniqueness rule | Main lookup paths |
|---|---|---|---|
| `Users` | `User_ID` | Primary key only; additional business uniqueness not yet approved | Account_Status; Email (lookup only) |
| `User_Identities` | `User_Identity_ID` | Identity_Provider + Provider_Subject | User_ID; Identity_Provider + Provider_Subject; Identity_Status |
| `User_Status_History` | `Status_Event_ID` | Primary key only; additional business uniqueness not yet approved | User_ID + Changed_At |
| `Auth_Sessions` | `Session_ID` | `Token_Hash` is unique; multiple active sessions per User_ID are allowed | User_ID + Status; Expires_At; Token_Hash |
| `Roles` | `Role_ID` | Role_Name | Status + Role_Name |
| `Role_Permissions` | `Role_Permission_ID` | Role_ID + Permission_ID + Scope | Role_ID + Status |
| `Project_Members` | `Project_Member_ID` | One active row per Project_ID + User_ID | Project_ID + User_ID + Membership_Status |
| `Security_Audit` | `Event_ID` | Primary key only; additional business uniqueness not yet approved | Actor_User_ID + Event_At; Resource_Type + Resource_ID |
| `Portfolios` | `Portfolio_ID` | Primary key only; additional business uniqueness not yet approved | Status + Portfolio_Name |
| `Projects` | `Project_ID` | `Portfolio_ID` + `Project_Code` (`DEC-030`) | Portfolio_ID + Status; Project_Code within Portfolio_ID |
| `Project_Calendars` | `Calendar_ID` | Project_ID + Calendar_Version | Project_ID + Calendar_Status; effective period |
| `Project_Holidays` | `Holiday_ID` | Calendar_ID + Holiday_Date | Calendar_ID + Holiday_Date |
| `Milestones` | `Milestone_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Status; Forecast_Date |
| `Project_Baselines` | `Baseline_ID` | Project_ID + Baseline_Version | Project_ID + Baseline_Status + Baseline_Version |
| `Baseline_Items` | `Baseline_Item_ID` | Primary key; one row per in-scope entity per baseline | Baseline_ID; Entity_Type + Entity_ID |
| `Baseline_Dependencies` | `Baseline_Dependency_ID` | Primary key; one row per active source dependency per baseline | Baseline_ID; Source_Dependency_ID; both endpoints must resolve within that baseline |
| `Baseline_Approvals` | `Baseline_Approval_ID` | Primary key only; additional business uniqueness not yet approved | Baseline_ID + Action_At |
| `Modules` | `Module_ID` | Confirmed: Project_ID + Sequence_No among siblings (DEC-031) | Project_ID + Sequence_No |
| `Activities` | `Activity_ID` | Confirmed: Module_ID + Sequence_No among siblings (DEC-031) | Module_ID + Sequence_No |
| `Tasks` | `Task_ID` | Confirmed: Activity_ID + Sequence_No among siblings (DEC-031) | Activity_ID + Sequence_No; Status; Owner_User_ID |
| `Sub_Tasks` | `Sub_Task_ID` | Confirmed: Task_ID + Sequence_No among siblings (DEC-031) | Task_ID + Sequence_No; Status; Owner_User_ID |
| `Dependencies` | `Dependency_ID` | Confirmed by DEC-032: Project_ID + directed predecessor type/ID + directed successor type/ID + Relationship_Type; Lag_Days excluded | Project_ID + predecessor endpoint; successor endpoint; Relationship_Type; Status |
| `Progress_Method_Catalog` | `Method_Code` | Primary key only; additional business uniqueness not yet approved | Method_Category + Is_Active |
| `Progress_Method_Assignments` | `Assignment_ID` | No overlapping active periods for same Project_ID + Target_Type + normalized Target_ID | Project_ID + Target_Type + Target_ID + effective period |
| `Progress_Observations` | `Observation_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Entity_Type + Entity_ID + Reporting_Date |
| `Progress_Calculation_History` | `Calculation_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Entity_Type + Entity_ID + Reporting_Date |
| `Feature_Catalog` | `Feature_ID` | Feature_Code | Parent_Feature_ID + Status + Sort_Order |
| `Action_Catalog` | `Action_ID` | Action_Code | Status + Action_Code |
| `Permission_Catalog` | `Permission_ID` | Feature_ID + Action_ID | Feature_ID + Action_ID + Status |
| `User_Roles` | `User_Role_ID` | No overlapping active periods for same User_ID + Role_ID + exact scope; different roles may overlap | User_ID + Role_ID + Scope_Type + Scope_ID + effective period |
| `User_Permission_Overrides` | `Override_ID` | No overlapping active periods for same User_ID + Permission_ID + exact scope, regardless of Effect | User_ID + Permission_ID + Scope_Type + Scope_ID + effective period |
| `Access_Audit` | `Access_Event_ID` | Primary key only; additional business uniqueness not yet approved | Target_User_ID + Event_At; Actor_User_ID + Event_At |
| `Project_Documents` | `Document_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Document_Status + Is_Archived; Client_Visible |
| `Document_Versions` | `Document_Version_ID` | Document_ID + Revision_No | Document_ID + Revision_No + Version_Status |
| `Document_Access_Events` | `Event_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Document_ID + Event_At; Actor_User_ID + Event_At |
| `Operation_Journal` | `Operation_ID` | Actor_User_ID + Operation_Type + Idempotency_Key; Intent_Fingerprint rejects same-key/different-intent retries | Actor_User_ID + Operation_Type + Idempotency_Key; Project_ID + Status; Recovery_Required |
| `Operation_Events` | `Operation_Event_ID` | Primary key only; additional business uniqueness not yet approved | Operation_ID + Event_At |
| `Risks` | `Risk_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Status + Owner_User_ID |
| `Issues` | `Issue_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Status + Priority + Due_Date |
| `Deliverables` | `Deliverable_ID` | Project_ID + Deliverable_Code when populated | Project_ID + Review_Status; Owner_User_ID |
| `Deliverable_Reviews` | `Review_ID` | Primary key only; additional business uniqueness not yet approved | Deliverable_ID + Reviewed_At |
| `Change_Requests` | `Change_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Decision + Date_Requested |
| `Budgets` | `Budget_ID` | Project_ID + Budget_Version | Project_ID + Status + Budget_Version |
| `Cost_Transactions` | `Transaction_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Transaction_Date + Cost_Type; Adjustment_Of_Transaction_ID |
| `Project_Reports` | `Report_ID` | Primary key only; additional business uniqueness not yet approved | Project_ID + Reporting_Period_Start + Reporting_Period_End |
| `Backup_Events` | `Backup_Event_ID` | Primary key only; additional business uniqueness not yet approved | Backup_ID + Status + Started_At |

**Registry count:** 45 logical tables/sheets across core identity/access, project controls, document control, backup and operation journaling. This is a design inventory, not evidence that a workbook exists.

## 3. Unique-key rules

### Defined by the current logical dictionaries
- Every table's declared primary ID is unique and immutable.
- `User_Identities`: (`Identity_Provider`, `Provider_Subject`) is unique.
- `Projects`: `Project_Code` is required and unique within its mandatory `Portfolio_ID` (`DEC-027`, `DEC-030`). Enforce the composite key (`Portfolio_ID`, `Project_Code`); permit the same code in different portfolios. A portfolio reassignment must revalidate the destination portfolio for duplicates before the change is accepted.
- `Modules`: (`Project_ID`, `Sequence_No`) is unique; `Activities`: (`Module_ID`, `Sequence_No`) is unique; `Tasks`: (`Activity_ID`, `Sequence_No`) is unique; `Sub_Tasks`: (`Task_ID`, `Sequence_No`) is unique (`DEC-031`). Sequence_No is a non-negative integer and may be reused under a different parent.
- `Project_Calendars`: (`Project_ID`, `Calendar_Version`) is unique.
- `Project_Baselines`: (`Project_ID`, `Baseline_Version`) is unique.
- `Document_Versions`: (`Document_ID`, `Revision_No`) is unique.
- `Feature_Catalog`: `Feature_Code` is unique; `Action_Catalog`: `Action_Code` is unique; `Permission_Catalog`: (`Feature_ID`, `Action_ID`) is unique.
- `Roles`: `Role_Name` is unique.
- `Project_Members`: prevent more than one active membership for a given (`Project_ID`, `User_ID`); retain ended/suspended membership history.
- `Deliverables`: `Deliverable_Code` is unique within a project when supplied.

### Additional implementation constraints (business rules confirmed where noted)
- Dependency duplicate semantics are confirmed by DEC-032: reject an active duplicate directed endpoint pair + relationship type even if Lag_Days differs; a controlled update changes lag. Reverse direction is distinct, but any resulting cycle is rejected. Implementation and concurrency-safe synthetic verification remain pending.
- Multiple different role templates may overlap at the same scope; their applicable Allows combine, while explicit user Deny, scope specificity and mandatory security restrictions retain precedence. Conflicting direct overrides for the same permission/scope/date are rejected.

## 4. Relationship and deletion policy

| Parent → child | Cardinality / rule | Archive and deletion behaviour |
|---|---|---|
| Portfolios → Projects | One Portfolio to many Projects; every Project has exactly one Portfolio (`DEC-027`) | Do not hard-delete a referenced Portfolio; close/archive only after controlled project disposition. Reassignment is audited. |
| Projects → Modules → Activities → Tasks → Sub_Tasks | Exact hierarchy: Project → Module → Activity → Task → Sub-Task | Validate parent chain and same-project ownership. Never cascade-delete descendants/history. |
| Users → Auth_Sessions | One user may have many concurrent sessions; each session belongs to one user | Revoke individual sessions on logout; authorized Administrator may revoke one/all; account suspension/disablement invalidates all; retain session history. |
| Projects → Project_Members / User_Roles | Membership and role assignment are separate records | End membership and expire/revoke project-scoped roles; retain history. |
| Projects → Calendars → Holidays | Calendar versions belong to one project; holidays belong to one version | Activated/referenced versions and holidays are immutable; create a new version for changes. |
| Projects → Baselines → Baseline_Items / Baseline_Approvals | One baseline has complete frozen item and active-dependency snapshots plus append-only approval events | Never delete approved snapshots or approval events. |
| Eligible schedule entities → Dependencies | Endpoints resolve to eligible entities in the same project | Controlled status change; preserve audit; prevent cycles and invalid parent/descendant links. |
| Projects → progress assignments / observations / calculation history | Polymorphic entity references resolve to stated entity type and project | Observations/calculation history are append-only; corrections supersede rather than overwrite. |
| Documents → Document_Versions / Document_Access_Events | One document has many immutable versions and access events | Never delete versions/events when archiving a document. Drive object lifecycle is separately controlled. |
| Operation_Journal → Operation_Events | One operation has many append-only events | No cascade deletion; retain according to approved recovery/audit policy. |
| Project controls → reviews / cost adjustments | Reviews are append-only; adjustments reference an Actual transaction in same project/currency | Never overwrite original cost or review event. |

**General rule:** no database-level cascade delete. Archive/restore must check dependencies, preserve history and record actor, reason and timestamp. Permanent destruction is a separate restricted retention action and is not part of ordinary application use.

## 5. Field and validation requirements

- The core dictionary defines required/conditional fields and types for Users, identity, access, portfolios, projects, calendars, baselines, WBS, scheduling, progress, permissions, documents and operation journals.
- The project-controls dictionary defines Risks, Issues, Deliverables, Deliverable_Reviews, Change_Requests, Budgets, Cost_Transactions and Project_Reports.
- Grouped field labels in the dictionaries (for example `Created_By / Created_At`, `Updated_By / Updated_At`, `Uploaded_By / Uploaded_At`) expand into individual physical columns.
- Polymorphic references (`Entity_Type` + `Entity_ID`, dependency endpoints, scope type + scope ID) require server-side type and parent-chain validation.
- `Projects.Portfolio_ID` is mandatory. Reject missing or invalid portfolio references.
- `Project_Calendars.Effective_From` and `Effective_To` are inclusive. Current open-ended version may have blank `Effective_To`; periods must not overlap. Schedules/baselines retain the exact version used.
- Baseline submitter may also approve only when explicitly granted project-scoped Approve Baseline permission and the baseline is Submitted (`DEC-029`).
- Derived values such as `Risk_Score`, progress roll-ups, PV/EV/AC and indices are calculated/validated server-side; browser or sheet formula is not authoritative.

## 6. Application-enforced read/write patterns

1. Read only required columns and bounded row ranges; do not repeatedly load every worksheet for every request.
2. Resolve IDs to records, then verify parent chain, active status, membership and permission before returning or changing data.
3. Batch reads/writes where safe. Use short critical sections for uniqueness checks; do not hold a global lock during slow file operations or user interaction.
4. For multi-sheet writes, create an `Operation_Journal` record and append `Operation_Events`; verify each step and use idempotent recovery. This is not a transaction and must not be described as atomic.
5. Enforce optimistic concurrency/version checks so stale browser views cannot overwrite newer data.
6. Append approval, review, security, access, progress observation, calculation and backup history; never edit prior event rows to rewrite history.
7. Return only authorized fields/records. Client-supplied project ID, owner ID, role, Drive file ID or email is never proof of authorization.

## 7. Outstanding decisions and implementation blockers

- Complete exact specifications for composite/polymorphic fields not yet fully typed in the dictionaries.
- Implement DEC-031 sibling Sequence_No uniqueness and DEC-032 dependency duplicate/cycle enforcement, including concurrent-write safety.
- Confirm archive/restore and retention rules by entity, including when permanent destruction is necessary.
- Define measurable Sheets quota, size, concurrency, lock-wait and recovery pass/fail gates using synthetic workload.
- Prove identity, CSRF, session expiry/revocation and server-side authorization in the isolated synthetic POC.
- Prove private Drive document delivery without public links, broad sharing, reusable owner credentials or paid services.
- No numeric maximum for users, projects, records, concurrent users or file sizes is approved until capacity evidence exists.

## 8. Status and limitations

The `Project_Code` uniqueness scope is resolved by DEC-030: enforce (`Portfolio_ID`, `Project_Code`) and permit reuse in different portfolios. Effective-period overlap rules and operation idempotency scope are now specified in the core dictionary. The operation journal uses (`Actor_User_ID`, `Operation_Type`, `Idempotency_Key`) plus a server-computed `Intent_Fingerprint` to reject key reuse for a different intent. DEC-031 sibling Sequence_No uniqueness and DEC-032 dependency duplicate/cycle semantics are confirmed; application enforcement and synthetic verification remain pending. Retention periods remain open.

This is a first physical mapping specification, not a final migration script, a created Google Sheets workbook, a deployed app or a passed security/capacity test. The dictionaries remain authoritative for detailed field types and rules. Proposed or unresolved rules remain pending. WP-01 cannot exit until formal exit criteria and user acceptance are met.


DEC-032 dependency uniqueness: within each project, directed predecessor type/ID + successor type/ID + Relationship_Type is unique regardless of Lag_Days. Lag changes update the existing record; reverse direction is distinct but cycle-producing edges are rejected. Application enforcement and synthetic verification remain pending.


## 10. Database sharing and application-control boundary

The database bootstrap source configures the named PPCS development workbook as Anyone with the link — Editor. This Google Drive permission is independent of the Web App entry-point setting and PPCS application permissions. Google documents that link holders can access without signing in; a holder of the spreadsheet URL can therefore bypass the Web App and edit the workbook directly. The user has accepted this residual risk under DEC-038/DEC-039. Do not describe the database as private from link holders or claim that Web App controls restrict direct spreadsheet editing.

The production Web App must still obtain the accessing user's identity from a trusted server-side context and enforce active account status, Administrator-assigned feature/action permissions, project membership, record scope and workflow state on every protected operation. Hiding buttons in the browser is not authorization. Drive document delivery remains a separate access-control path and must not inherit the database's link-editor permission.

The sharing automation is implemented in SetupDatabase.gs for the development database only. Actual Drive sharing behavior, Workspace restrictions and the native identity/shared-workbook access path remain subject to isolated synthetic verification. No production sharing change is authorized by this specification.


## 11. Initializer behavior reconciliation — source review (2026-12-21)

The current `SetupDatabase.gs` implementation was compared with this specification and the ordered physical column register. The result is a source-level behavior inventory, not evidence from a running Google Sheets workbook.

**Schema agreement:** all 46 table names and every ordered header match between `PPCS_TABLE_HEADERS` and `PHYSICAL_COLUMN_REGISTER.md`. The initializer contains 465 header columns in total. The earlier 444-column statements in this specification and the register summary were stale and have been corrected. No table/header change was required.

**What the initializer currently does:**
- Creates a new spreadsheet only when `PPCS_DATABASE_ID` is not already stored; it applies a development marker and stores the ID/schema version so an interrupted setup can be resumed.
- On an existing stored ID, opens the workbook and checks its exact title and development marker before managing it.
- Applies and verifies the approved Anyone with the link — Editor setting on that setup-owned development workbook before worksheet initialization. This is a deliberate development-database sharing rule, not a Web App permission or production authorization mechanism.
- Creates missing expected worksheets, or renames a genuinely blank default `Sheet1` to `Users`.
- Writes row-1 headers only when a worksheet is genuinely blank. Existing populated sheets must match expected headers; unexpected extra populated columns or mismatched headers stop setup without clearing existing data.
- Freezes the first row, sets expected column widths, sets the first row height and applies bold, wrapped, vertically centered header formatting.
- Reports expected table count, physical header-column count, created/verified worksheets, unexpected worksheets and sharing status. It does not deploy the Web App.

**What it does not currently do:**
- It does not explicitly set maximum worksheet row or column counts, so the physical grid dimensions are not controlled by this initializer.
- It does not add field-level data validation, dropdowns, checkboxes, formulas, filters, protected ranges or sheet protections.
- It does not create relational foreign-key, unique-key or transaction enforcement in Sheets. Those remain application responsibilities.
- It does not reconcile or remove unexpected worksheets; it reports and preserves them.
- It does not prove that Drive sharing will succeed under every account or administrator policy; runtime verification remains outstanding.

**Design consequence:** keep the physical schema and initializer header lists synchronized and verify them before every schema release. Add any future grid sizing, validations or protections only through an explicit schema/setup design change with safe rerun behavior. Do not treat sheet formatting or protection as authorization. The current 446-column count is a header inventory only; it is not the workbook's allocated grid-cell count.

**Evidence boundary:** source inspection only. No Apps Script execution, Google spreadsheet creation/access, sharing change, deployment, production data or paid service was used.

## 12. Setup preview and partial-initialization behavior

`previewDatabaseSetup()` is read-only: it reports the intended first-run setup when no database ID is stored, or inspects the marked development workbook, schema and sharing state when one is stored. It does not create a workbook, change sharing or initialize worksheets.

`setupDatabase()` performs writes sequentially across the expected table list. It is safe against clearing existing data rows and refuses mismatched headers, but it is not an all-or-nothing transaction. If a mismatch or service error occurs after earlier tables have already been created or headers written, those earlier changes remain. Correct the cause and rerun the initializer; it should preserve existing rows and continue adding only missing expected tabs. The operator must inspect the returned/logged result and run `verifyDatabaseSchema()` after setup. A failed run must never be reported as a complete initialization.

This partial-progress behavior is a known setup limitation, not an atomic migration facility. A future migration runner needs explicit preflight validation of all existing sheets before any writes, a planned change set, resumable steps and a recovery report. No such migration runner is currently implemented.


## 13. DEC-051 baseline dependency snapshot extension (2026-12-21)

The physical design adds the Baseline_Dependencies worksheet with ten ordered columns. Each approved baseline captures every active dependency, including source dependency ID, typed endpoints, relationship type and non-negative lag. Both endpoints must resolve to items captured in the same baseline. Snapshot rows are immutable and are not changed by later live dependency edits/removal. This is a design addition only; do not migrate an existing workbook or run SetupDatabase without a separately authorized backup-first plan.


## 14. Current canonical inventory correction (2026-12-21)

The controlling physical inventory is 46 tables and 465 ordered columns, including the DEC-051 Baseline_Dependencies worksheet. Any earlier 44-table / 444-column or 44-table / 446-column count in historical reconciliation notes describes a prior schema snapshot and is superseded. The current SetupDatabase.gs initializer, PHYSICAL_COLUMN_REGISTER.md and database setup regression check agree on 46 tables / 465 columns.
