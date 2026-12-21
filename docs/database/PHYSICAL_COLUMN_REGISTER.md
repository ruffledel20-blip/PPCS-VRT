# PPCS Physical Column Register

**Status:** WP-01 draft v0.1 — generated from the current canonical data dictionaries; not yet approved for implementation.

**Purpose:** List each physical worksheet column in order, with the field type, required status and validation rule from the canonical dictionaries. The core and project-controls dictionaries remain the source documents; this register is a consolidated implementation aid.

**Physical rules:** Every field occupies one separate column. Paired labels in the dictionaries are expanded into separate columns. The first column is not assumed to be the primary key unless the table's primary key is explicitly identified in `PHYSICAL_DATABASE_SPECIFICATION.md`. Headers must match exactly; a mismatch stops writes.

**Tables covered:** 46. **Physical columns after expansion:** 465. The earlier 44-table / 446-column inventory is superseded by the DEC-051 baseline-dependency schema extension and the reconciled initializer. The logical-field-row subtotal is omitted pending a fresh dictionary-wide recount.

## Users

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `User_ID` | Text ID | Yes | Unique, immutable PPCS ID; generated server-side |
| 2 | `Email` | Text | Conditional | Contact email; normalized; not a permanent identity key or proof of sign-in |
| 3 | `Display_Name` | Text | Yes | Non-empty display name |
| 4 | `Account_Status` | Enum | Yes | Pending, Active, Suspended, Disabled; only Active users may sign in/use PPCS |
| 5 | `Created_At` | Timestamp | Yes | Server-generated |
| 6 | `Created_By` | User ID | No | Null/system actor for controlled initial provisioning |
| 7 | `Updated_At` | Timestamp | Yes | Server-generated |
| 8 | `Updated_By` | User ID | No | Verified actor |

## User_Identities

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `User_Identity_ID` | Text ID | Yes | Unique immutable identity-link record |
| 2 | `User_ID` | Text ID | Yes | Must reference one PPCS user |
| 3 | `Identity_Provider` | Enum | Yes | Initially Google only, unless another provider is separately approved |
| 4 | `Provider_Subject` | Text | Yes | Verified stable provider subject; unique with Identity_Provider |
| 5 | `Verified_Email` | Text | Conditional | Email claim from verified credential; contact attribute only |
| 6 | `Email_Verified` | Boolean | Yes | Must reflect a server-verified claim |
| 7 | `Identity_Status` | Enum | Yes | Active, Revoked |
| 8 | `Linked_At` | Timestamp | Yes | Server-generated |
| 9 | `Linked_By` | User ID | No | Verified Administrator or controlled system process |
| 10 | `Revoked_At` | Timestamp | No | Required when revoked |
| 11 | `Revoked_By` | User ID | No | Required when revoked |

## Auth_Sessions

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Session_ID` | Text ID | Yes | Unique immutable server-generated session record ID |
| 2 | `User_ID` | Text ID | Yes | Must reference one PPCS user; owner resolved from the validated session, not browser input |
| 3 | `Token_Hash` | Text (SHA-256 hex) | Yes | Unique hash of a high-entropy opaque application session token; raw token is never stored |
| 4 | `Created_At` | Timestamp | Yes | Server-generated login time |
| 5 | `Expires_At` | Timestamp | Yes | Absolute expiry; initial policy eight hours after creation |
| 6 | `Last_Seen_At` | Timestamp | Yes | Server-maintained; update at a controlled interval, not on every request |
| 7 | `Revoked_At` | Timestamp | No | Set on logout, administrative revocation or account-status invalidation |
| 8 | `Revocation_Reason` | Text | No | Required when revoked; controlled safe reason only |
| 9 | `Status` | Enum | Yes | Active, Revoked, Expired; server-controlled and consistent with timestamps |

## User_Status_History

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Status_Event_ID` | Text ID | Yes | Unique append-only event |
| 2 | `User_ID` | Text ID | Yes | Target PPCS user |
| 3 | `Previous_Status` | Enum | No | Null only for initial provisioning |
| 4 | `New_Status` | Enum | Yes | Pending, Active, Suspended, Disabled |
| 5 | `Changed_By` | Text ID | No | Verified Administrator/system actor |
| 6 | `Changed_At` | Timestamp | Yes | Server-generated |
| 7 | `Reason` | Text | Yes | Required administrative reason; no secrets or sensitive credentials |

## Roles

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Role_ID` | Text ID | Yes | Unique |
| 2 | `Role_Name` | Text | Yes | Unique role-template name; built-in templates may use Administrator, Management, Project Lead, Team Member and Client as starting defaults; Administrator-managed custom templates are permitted subject to protected system safeguards |
| 3 | `Description` | Text | Yes | Plain-language purpose |
| 4 | `Is_System_Role` | Boolean | Yes | Protect built-in roles from accidental removal |
| 5 | `Status` | Enum | Yes | Active, Inactive |

## Role_Permissions

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Role_Permission_ID` | Text ID | Yes | Unique |
| 2 | `Role_ID` | Text ID | Yes | Must reference an active role |
| 3 | `Permission_ID` | Text ID | Yes | Must reference a permission |
| 4 | `Scope` | Enum | Yes | Global, Portfolio, Project, Own_Record |
| 5 | `Status` | Enum | Yes | Active, Inactive |

## Project_Members

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Project_Member_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `User_ID` | Text ID | Yes | Must reference an active user |
| 4 | `Membership_Status` | Enum | Yes | Invited, Active, Suspended, Ended |
| 5 | `Start_Date` | Date | No | Must not be after End_Date |
| 6 | `End_Date` | Date | No | Membership expiry/end date |

## Security_Audit

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Event_ID` | Text ID | Yes | Unique |
| 2 | `Actor_User_ID` | Text ID | No | Null for unauthenticated attempts |
| 3 | `Event_Type` | Text | Yes | Controlled event name |
| 4 | `Resource_Type` | Text | No | Type of affected resource |
| 5 | `Resource_ID` | Text | No | Affected record ID |
| 6 | `Result` | Enum | Yes | Success, Denied, Failed |
| 7 | `Event_At` | Timestamp | Yes | Server-generated |
| 8 | `Correlation_ID` | Text | No | Link related events |
| 9 | `Safe_Details` | Text | No | No credentials, tokens or sensitive payloads |

## Portfolios

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Portfolio_ID` | Text ID | Yes | Unique |
| 2 | `Portfolio_Name` | Text | Yes | Non-empty |
| 3 | `Owner_User_ID` | Text ID | Yes | Must reference an active user |
| 4 | `Status` | Enum | Yes | Draft, Active, On Hold, Closed, Archived |

## Projects

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Project_ID` | Text ID | Yes | Unique |
| 2 | `Portfolio_ID` | Text ID | Yes | Mandatory; must reference exactly one existing Portfolio in the same organization. A project cannot be unassigned or assigned to multiple portfolios. |
| 3 | `Project_Code` | Text | Yes | Unique within Portfolio_ID; reuse permitted across portfolios (DEC-030) |
| 4 | `Project_Name` | Text | Yes | Non-empty |
| 5 | `Client_Reference` | Text | No | Non-sensitive client reference |
| 6 | `Start_Date` | Date | No | Must not be after Finish_Date |
| 7 | `Finish_Date` | Date | No | Must not be before Start_Date |
| 8 | `Status` | Enum | Yes | Proposed, Active, On Hold, Completed, Cancelled, Archived |
| 9 | `Project_Manager_User_ID` | Text ID | No | Must be an authorized project member |
| 10 | `Description` | Text | No | Plain-language project description |

## Project_Calendars

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Calendar_ID` | Text ID | Yes | Unique calendar identity |
| 2 | `Project_ID` | Text ID | Yes | Exactly one owning project |
| 3 | `Calendar_Name` | Text | Yes | Non-empty name |
| 4 | `Calendar_Version` | Integer | Yes | Sequential within project; unique per project |
| 5 | `Working_Days` | Set | Yes | At least one selected weekday |
| 6 | `Hours_Per_Day` | Decimal | Yes | Greater than zero and within the approved safe range |
| 7 | `Time_Zone` | Text | Yes | Valid IANA time-zone identifier |
| 8 | `Effective_From` | Date | Yes | Inclusive date the version becomes effective; effective periods for a project must not overlap |
| 9 | `Effective_To` | Date | Conditional | Inclusive end date; blank only for the current open-ended version; must be on or after Effective_From |
| 10 | `Calendar_Status` | Enum | Yes | Draft, Active, Superseded |

## Project_Holidays

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Holiday_ID` | Text ID | Yes | Unique |
| 2 | `Calendar_ID` | Text ID | Yes | Must reference a project calendar |
| 3 | `Holiday_Date` | Date | Yes | Non-working date within the calendar |
| 4 | `Description` | Text | No | Holiday or closure explanation |

## Milestones

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Milestone_ID` | Text ID | Yes | Unique, immutable |
| 2 | `Project_ID` | Text ID | Yes | Must reference one project |
| 3 | `Milestone_Name` | Text | Yes | Non-empty |
| 4 | `Baseline_Date` | Date | No | Frozen approved baseline milestone date; do not overwrite approved baseline snapshots |
| 5 | `Forecast_Date` | Date | No | Current forecast date |
| 6 | `Actual_Date` | Date | No | Actual achievement date; record only when achieved |
| 7 | `Status` | Enum | Yes | Proposed initial values: Not Started, Forecast, Achieved, Cancelled; final workflow remains subject to approval |

## Project_Baselines

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Baseline_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `Baseline_Version` | Integer | Yes | Sequential within project; unique per project |
| 4 | `Baseline_Status` | Enum | Yes | Draft, Submitted, Approved, Superseded, Rejected |
| 5 | `Created_At` | Timestamp | Yes | Server-generated |
| 6 | `Created_By` | Text ID | Yes | Verified user |
| 7 | `Baseline_Name` | Text | No | Human-readable label |
| 8 | `Project_Calendar_ID` | Text ID | Yes | Calendar used for this baseline's PV calculations |
| 9 | `Project_Calendar_Version` | Text | Yes | Immutable calendar version captured for this baseline |
| 10 | `Approved_At` | Timestamp | Conditional | Required when approved |
| 11 | `Approved_By` | Text ID | Conditional | Required when approved |
| 12 | `Supersedes_Baseline_ID` | Text ID | No | Must reference an earlier baseline in the same project |

## Baseline_Items

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Baseline_Item_ID` | Text ID | Yes | Unique and immutable |
| 2 | `Baseline_ID` | Text ID | Yes | Must reference one baseline |
| 3 | `Entity_Type` | Enum | Yes | Project, Module, Activity, Task, Sub_Task, Milestone |
| 4 | `Entity_ID` | Text ID | Yes | Source entity ID as it existed when the snapshot was taken |
| 5 | `Parent_Entity_Type` | Enum | No | Parent entity type at snapshot time |
| 6 | `Parent_Entity_ID` | Text ID | No | Parent entity ID at snapshot time |
| 7 | `Item_Name_Snapshot` | Text | Yes | Name copied at snapshot time |
| 8 | `Planned_Start` | Date | No | Frozen planned start date |
| 9 | `Planned_Finish` | Date | No | Frozen planned finish date |
| 10 | `Planned_Duration` | Decimal | No | Duration with the project's defined unit/calendar |
| 11 | `Planned_Weight` | Decimal | No | Non-negative; aggregation meaning must be defined |
| 12 | `Budgeted_Cost` | Decimal | No | Non-negative approved budget for this cost account; assign only at the lowest-level cost account to avoid parent/child double counting |
| 13 | `Currency` | Text | Conditional | ISO 4217 currency code required when Budgeted_Cost is populated |
| 14 | `Snapshot_At` | Timestamp | Yes | Server-generated capture time |


## Baseline_Dependencies

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Baseline_Dependency_ID` | Text ID | Yes | Unique immutable snapshot ID |
| 2 | `Baseline_ID` | Text ID | Yes | Must reference one baseline |
| 3 | `Source_Dependency_ID` | Text ID | Yes | Source live dependency ID at capture time; retained for traceability |
| 4 | `Predecessor_Type` | Enum | Yes | Activity, Task, Sub_Task, Milestone |
| 5 | `Predecessor_ID` | Text ID | Yes | Must match a captured Baseline_Items entity in the same baseline |
| 6 | `Successor_Type` | Enum | Yes | Activity, Task, Sub_Task, Milestone |
| 7 | `Successor_ID` | Text ID | Yes | Must match a captured Baseline_Items entity in the same baseline |
| 8 | `Relationship_Type` | Enum | Yes | FS, SS, FF, SF |
| 9 | `Lag_Days` | Integer | Yes | Non-negative whole working days copied from the live dependency |
| 10 | `Snapshot_At` | Timestamp | Yes | Server-generated capture time |

## Baseline_Approvals

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Baseline_Approval_ID` | Text ID | Yes | Unique event ID |
| 2 | `Baseline_ID` | Text ID | Yes | Must reference a baseline |
| 3 | `Action` | Enum | Yes | Submitted, Approved, Rejected, Withdrawn, Superseded |
| 4 | `Actor_User_ID` | Text ID | Yes | Verified user authorized for this action |
| 5 | `Action_At` | Timestamp | Yes | Server-generated |
| 6 | `Comments` | Text | No | Reason or approval comments |

## Modules

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Module_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Parent project |
| 3 | `Module_Name` | Text | Yes | Non-empty |
| 4 | `Sequence_No` | Integer | Yes | Non-negative integer; unique among siblings sharing Project_ID (DEC-031) |
| 5 | `Weight` | Decimal | Conditional | Required and positive only when a selected manual-weighted roll-up uses this child weight; not required for other progress methods |
| 6 | `Status` | Enum | Yes | Planned, Active, Completed, On Hold, Cancelled |

## Activities

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Activity_ID` | Text ID | Yes | Unique |
| 2 | `Module_ID` | Text ID | Yes | Parent module |
| 3 | `Activity_Name` | Text | Yes | Non-empty |
| 4 | `Sequence_No` | Integer | Yes | Non-negative integer; unique among siblings sharing Module_ID (DEC-031) |
| 5 | `Weight` | Decimal | Conditional | Required and positive only when a selected manual-weighted roll-up uses this child weight; not required for other progress methods |
| 6 | `Status` | Enum | Yes | Planned, Active, Completed, On Hold, Cancelled |

## Tasks

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Task_ID` | Text ID | Yes | Unique |
| 2 | `Activity_ID` | Text ID | Yes | Parent activity |
| 3 | `Task_Name` | Text | Yes | Non-empty |
| 4 | `Sequence_No` | Integer | Yes | Non-negative integer; unique among siblings sharing Activity_ID (DEC-031) |
| 5 | `Owner_User_ID` | Text ID | No | Must be an authorized project member |
| 6 | `Planned_Start` | Date | No | Validate against Planned_Finish |
| 7 | `Planned_Finish` | Date | No | Validate against Planned_Start |
| 8 | `Actual_Start` | Date | No | Cannot be after Actual_Finish |
| 9 | `Actual_Finish` | Date | No | Cannot be before Actual_Start |
| 10 | `Weight` | Decimal | Conditional | Required and positive only when a selected manual-weighted roll-up uses this child weight |
| 11 | `Status` | Enum | Yes | Not Started, In Progress, Blocked, Completed, Cancelled |

## Sub_Tasks

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Sub_Task_ID` | Text ID | Yes | Unique |
| 2 | `Task_ID` | Text ID | Yes | Parent task |
| 3 | `Sub_Task_Name` | Text | Yes | Non-empty |
| 4 | `Sequence_No` | Integer | Yes | Non-negative integer; unique among siblings sharing Task_ID (DEC-031) |
| 5 | `Owner_User_ID` | Text ID | No | Must be an authorized project member |
| 6 | `Planned_Start` | Date | No | Validate against Planned_Finish |
| 7 | `Planned_Finish` | Date | No | Validate against Planned_Start |
| 8 | `Actual_Start` | Date | No | Validate against Actual_Finish |
| 9 | `Actual_Finish` | Date | No | Validate against Actual_Start |
| 10 | `Weight` | Decimal | Conditional | Required and positive only when a selected manual-weighted roll-up uses this child weight; not required for other progress methods |
| 11 | `Status` | Enum | Yes | Not Started, In Progress, Blocked, Completed, Cancelled |

## Dependencies

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Dependency_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Owning project; both endpoints must resolve to this same project |
| 3 | `Predecessor_Type` | Enum | Yes | Activity, Task, Sub_Task, Milestone |
| 4 | `Predecessor_ID` | Text ID | Yes | Must exist in matching entity table |
| 5 | `Successor_Type` | Enum | Yes | Activity, Task, Sub_Task, Milestone |
| 6 | `Successor_ID` | Text ID | Yes | Must exist in matching entity table |
| 7 | `Relationship_Type` | Enum | Yes | FS, SS, FF, SF |
| 8 | `Lag_Days` | Integer | Yes | Whole working days; must be zero or greater. Negative lead and fractional-day lag are not supported in the initial release |
| 9 | `Status` | Enum | Yes | Active, Removed |

## Progress_Method_Catalog

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Method_Code` | Text | Yes | Stable controlled method-family identifier; unique only together with Formula_Version |
| 2 | `Method_Name` | Text | Yes | Human-readable method name |
| 3 | `Method_Category` | Enum | Yes | Leaf or Rollup |
| 4 | `Formula_Version` | Text | Yes | Immutable formula definition version; the pair (Method_Code, Formula_Version) is unique |
| 5 | `Required_Inputs` | Text | Yes | Documented input requirements |
| 6 | `Description` | Text | Yes | Plain-language explanation |
| 7 | `Is_Active` | Boolean | Yes | Inactive methods cannot be newly assigned |

## Progress_Method_Assignments

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Assignment_ID` | Text ID | Yes | Unique immutable ID |
| 2 | `Project_ID` | Text ID | Yes | Parent project |
| 3 | `Target_Type` | Enum | Yes | Project, Module, Activity, Task, Sub_Task |
| 4 | `Target_ID` | Text ID | Conditional | Blank only for Project-level defaults; required for ENTITY_OVERRIDE |
| 5 | `Assignment_Scope` | Enum | Yes | LEAF_DEFAULT, ROLLUP_DEFAULT, ENTITY_OVERRIDE; Project defaults use the first two, WBS item assignments use ENTITY_OVERRIDE |
| 6 | `Method_Code` | Text | Yes | Stable method family; must pair with Formula_Version in Progress_Method_Catalog |
| 7 | `Formula_Version` | Text | Yes | Pins the exact catalogue formula version used by this assignment |
| 8 | `Weight_Basis` | Enum | Conditional | Manual, Duration, Quantity, Baseline_Budget, Explicit_Equal |
| 9 | `Effective_From` | Date | Yes | Inclusive configuration start date |
| 10 | `Effective_To` | Date | No | Inclusive end date; must not precede Effective_From; active ranges for the same project/target/scope must not overlap |
| 11 | `Configuration_Version` | Integer | Yes | Positive sequential version within Project_ID + Target_Type + Target_ID + Assignment_Scope |
| 12 | `Status` | Enum | Yes | Draft, Active, Superseded, Inactive |
| 13 | `Configured_By` | Text ID | Yes | Authorized user |
| 14 | `Configured_At` | Timestamp | Yes | Server-generated |
| 15 | `Change_Reason` | Text | No | Required for material method changes |

## Progress_Observations

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Observation_ID` | Text ID | Yes | Unique immutable ID |
| 2 | `Project_ID` | Text ID | Yes | Parent project |
| 3 | `Entity_Type` | Enum | Yes | Module, Activity, Task, Sub_Task |
| 4 | `Entity_ID` | Text ID | Yes | Must resolve to the entity and project |
| 5 | `Reporting_Date` | Date | Yes | Date the observation represents |
| 6 | `Observation_Status` | Enum | Yes | Draft, Submitted, Approved, Rejected, Superseded |
| 7 | `Manual_Percentage` | Decimal | Conditional | 0 to 100 for manual-percentage method |
| 8 | `Planned_Quantity` | Decimal | Conditional | Greater than zero for quantity method |
| 9 | `Completed_Quantity` | Decimal | Conditional | Non-negative and same unit basis |
| 10 | `Quantity_Unit` | Text | Conditional | Required for quantity method |
| 11 | `Actual_Start_Date` | Date | Conditional | Required for duration method when work has started |
| 12 | `Actual_Finish_Date` | Date | No | Must not precede Actual_Start_Date |
| 13 | `Evidence_Reference` | Text | No | Reference to authorized supporting evidence |
| 14 | `Entered_By` | Text ID | Yes | Verified user |
| 15 | `Entered_At` | Timestamp | Yes | Server-generated |
| 16 | `Reviewed_By` | Text ID | No | Verified reviewer |
| 17 | `Reviewed_At` | Timestamp | No | Server-generated |
| 18 | `Supersedes_Observation_ID` | Text ID | No | Prior observation corrected by this record |
| 19 | `Note` | Text | No | Explanation |

## Progress_Calculation_History

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Calculation_ID` | Text ID | Yes | Unique immutable ID |
| 2 | `Project_ID` | Text ID | Yes | Parent project |
| 3 | `Entity_Type` | Enum | Yes | Project, Module, Activity, Task, Sub_Task |
| 4 | `Entity_ID` | Text ID | Yes | Calculated entity |
| 5 | `Reporting_Date` | Date | Yes | As-of date |
| 6 | `Method_Code` | Text | Yes | Method used |
| 7 | `Formula_Version` | Text | Yes | Formula version used |
| 8 | `Configuration_Version` | Integer | Yes | Selected configuration version |
| 9 | `Result_Percentage` | Decimal | Conditional | 0 to 100 when calculable |
| 10 | `Calculation_Status` | Enum | Yes | Calculated, Not_Calculable, Overridden |
| 11 | `Weight_Basis` | Enum | No | Basis used for roll-up |
| 12 | `Input_Snapshot` | Text | No | Reproducible input snapshot; no secrets |
| 13 | `Child_Result_Snapshot` | Text | No | Immediate-child result and weight snapshot |
| 14 | `Calculated_At` | Timestamp | Yes | Server-generated |
| 15 | `Source_Observation_ID` | Text ID | No | Source observation, where applicable |
| 16 | `Explanation` | Text | No | Plain-language result or failure reason |

## Feature_Catalog

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Feature_ID` | Text ID | Yes | Unique |
| 2 | `Parent_Feature_ID` | Text ID | No | Parent navigation feature |
| 3 | `Feature_Code` | Text | Yes | Stable unique code |
| 4 | `Feature_Name` | Text | Yes | Display name |
| 5 | `Navigation_Key` | Text | No | UI navigation identifier, not a security control |
| 6 | `Is_Client_Selectable` | Boolean | Yes | Whether Administrator may expose it to Clients |
| 7 | `Status` | Enum | Yes | Active, Inactive |
| 8 | `Sort_Order` | Integer | Yes | Non-negative order |

## Action_Catalog

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Action_ID` | Text ID | Yes | Unique |
| 2 | `Action_Code` | Text | Yes | Stable action identifier |
| 3 | `Action_Name` | Text | Yes | View, Create, Edit, Submit, Review, Approve, Archive, Restore, Delete, Configure, Export as applicable |
| 4 | `Is_Sensitive_Action` | Boolean | Yes | Flags actions requiring stronger safeguards |
| 5 | `Status` | Enum | Yes | Active, Inactive |

## Permission_Catalog

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Permission_ID` | Text ID | Yes | Unique feature/action combination |
| 2 | `Feature_ID` | Text ID | Yes | Must reference Feature_Catalog |
| 3 | `Action_ID` | Text ID | Yes | Must reference Action_Catalog |
| 4 | `Description` | Text | Yes | Meaning and applicable scope |
| 5 | `Status` | Enum | Yes | Active, Inactive |

## User_Roles

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `User_Role_ID` | Text ID | Yes | Unique |
| 2 | `User_ID` | Text ID | Yes | Assigned user |
| 3 | `Role_ID` | Text ID | Yes | Role template |
| 4 | `Scope_Type` | Enum | Yes | Global, Portfolio, Project |
| 5 | `Scope_ID` | Text ID | Conditional | Required for Portfolio or Project |
| 6 | `Status` | Enum | Yes | Active, Inactive |
| 7 | `Assigned_By` | Text ID | Yes | Authorized Administrator |
| 8 | `Assigned_At` | Timestamp | Yes | Server-generated |
| 9 | `Effective_From` | Date | Yes | Start date |
| 10 | `Effective_To` | Date | No | Optional end date |

## User_Permission_Overrides

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Override_ID` | Text ID | Yes | Unique |
| 2 | `User_ID` | Text ID | Yes | Target user |
| 3 | `Permission_ID` | Text ID | Yes | Feature/action permission |
| 4 | `Scope_Type` | Enum | Yes | Global, Portfolio, Project, Own_Record |
| 5 | `Scope_ID` | Text ID | Conditional | Required for Portfolio or Project |
| 6 | `Effect` | Enum | Yes | Allow, Deny |
| 7 | `Status` | Enum | Yes | Active, Inactive |
| 8 | `Effective_From` | Date | Yes | Start date |
| 9 | `Effective_To` | Date | No | Optional end date |
| 10 | `Reason` | Text | Yes | Administrative justification |
| 11 | `Assigned_By` | Text ID | Yes | Authorized Administrator |
| 12 | `Assigned_At` | Timestamp | Yes | Server-generated |

## Access_Audit

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Access_Event_ID` | Text ID | Yes | Unique append-only event |
| 2 | `Target_User_ID` | Text ID | Yes | User whose access changed |
| 3 | `Actor_User_ID` | Text ID | Yes | Administrator who changed access |
| 4 | `Change_Type` | Text | Yes | Role/permission grant, deny, revocation or scope change |
| 5 | `Permission_or_Role_Reference` | Text ID | Yes | Affected permission or role |
| 6 | `Scope_Type` | Enum | Yes | Global, Portfolio, Project, Own_Record |
| 7 | `Scope_ID` | Text ID | No | Affected scope |
| 8 | `Previous_Value` | Text | No | Prior setting |
| 9 | `New_Value` | Text | Yes | New setting |
| 10 | `Reason` | Text | Yes | Reason for change |
| 11 | `Event_At` | Timestamp | Yes | Server-generated |
| 12 | `Result` | Enum | Yes | Success, Denied, Failed |

## Project_Documents

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Document_ID` | Text ID | Yes | Unique, immutable PPCS ID |
| 2 | `Project_ID` | Text ID | Yes | Must reference the authoritative owning project |
| 3 | `Document_Name` | Text | Yes | Sanitized, non-empty display name |
| 4 | `Document_Category` | Enum | Yes | Controlled category |
| 5 | `Confidentiality_Class` | Enum | Yes | Internal, Project, Client; never infer |
| 6 | `Client_Visible` | Boolean | Yes | Explicitly set by authorized Administrator/delegate |
| 7 | `Current_Version_ID` | Text ID | Conditional | Must reference a version belonging to this document |
| 8 | `Document_Status` | Enum | Yes | Draft, Submitted, Under_Review, Approved, Rejected, Superseded, Archived |
| 9 | `Owner_User_ID` | Text ID | Yes | Verified active or historically retained PPCS user |
| 10 | `Created_By` | User ID | Yes | Server-generated actor and timestamp |
| 11 | `Created_At` | Timestamp | Yes | Server-generated actor and timestamp |
| 12 | `Updated_By` | User ID | Yes | Server-generated actor and timestamp |
| 13 | `Updated_At` | Timestamp | Yes | Server-generated actor and timestamp |
| 14 | `Is_Archived` | Boolean | Yes | Archive state; preserve history |
| 15 | `Archived_By` | User ID | Conditional | Required when archived |
| 16 | `Archived_At` | Timestamp | Conditional | Required when archived |

## Document_Versions

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Document_Version_ID` | Text ID | Yes | Unique, immutable version ID |
| 2 | `Document_ID` | Text ID | Yes | Must reference one document |
| 3 | `Revision_No` | Integer | Yes | Sequential within the document; unique per document |
| 4 | `Drive_File_ID` | Text | Yes | Private internal locator; never a bearer credential |
| 5 | `Original_File_Name` | Text | Yes | Sanitized filename |
| 6 | `MIME_Type` | Text | Yes | Validate actual content where practical; do not trust browser declaration alone |
| 7 | `Size_Bytes` | Integer | Yes | Server-observed size |
| 8 | `Content_Checksum` | Text | No | Integrity fingerprint if safely computable |
| 9 | `Uploaded_By` | User ID | Yes | Verified actor and server timestamp |
| 10 | `Uploaded_At` | Timestamp | Yes | Verified actor and server timestamp |
| 11 | `Version_Status` | Enum | Yes | Quarantined, Pending_Review, Approved, Rejected, Superseded |
| 12 | `Replaces_Version_ID` | Text ID | No | Must reference a prior version of the same document |
| 13 | `Review_Reference` | Text ID | No | Related review/approval event |

## Document_Access_Events

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Event_ID` | Text ID | Yes | Unique append-only event ID |
| 2 | `Actor_User_ID` | Text ID | No | Null for unauthenticated attempts |
| 3 | `Project_ID` | Text ID | No | Server-resolved project |
| 4 | `Document_ID` | Text ID | No | Server-resolved document |
| 5 | `Document_Version_ID` | Text ID | No | Version involved, if applicable |
| 6 | `Action` | Enum | Yes | List, View_Metadata, Preview, Download, Upload, Replace, Submit, Approve, Reject, Archive, Restore |
| 7 | `Result` | Enum | Yes | Allowed, Denied, Failed |
| 8 | `Reason_Code` | Text | No | Safe non-sensitive explanation |
| 9 | `Event_At` | Timestamp | Yes | Server-generated |
| 10 | `Correlation_ID` | Text | No | Link related server events |

## Backup_Events

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Backup_Event_ID` | Text ID | Yes | Unique event record |
| 2 | `Backup_ID` | Text ID | Conditional | Required when an operation creates or refers to a backup package |
| 3 | `Operation` | Enum | Yes | Backup, Verify, Restore_To_Test, Production_Restore |
| 4 | `Source_Reference` | Text | Yes | Internal source reference; never expose owner credentials |
| 5 | `Destination_Reference` | Text | Conditional | Required when a destination is used |
| 6 | `Initiated_By` | Text ID | Yes | Server-verified active user |
| 7 | `Started_At` | Timestamp | Yes | Server-generated |
| 8 | `Completed_At` | Timestamp | No | Server-generated when finished |
| 9 | `Status` | Enum | Yes | Pending, Running, Succeeded, Failed, Verification_Failed |
| 10 | `Verification_Summary` | Text | No | Record the checks performed and their outcome |
| 11 | `Error_Code` | Text | No | Safe non-secret failure classification |

## Operation_Journal

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Operation_ID` | Text ID | Yes | Server-generated immutable primary key |
| 2 | `Idempotency_Key` | Text | Yes | Client-generated high-entropy key; unique within Actor_User_ID + Operation_Type; reuse only for retry of the same action |
| 3 | `Intent_Fingerprint` | Text (64-character SHA-256 hex) | Yes | Server-computed digest of canonical allowlisted operation intent; excludes credentials, tokens, secrets and sensitive document content |
| 4 | `Operation_Type` | Enum/Text | Yes | Server-allowlisted business operation code; never a browser-supplied function or table name |
| 5 | `Actor_User_ID` | Text ID | Yes | Server-verified initiating PPCS user |
| 6 | `Project_ID` | Text ID | Conditional | Required for project-scoped operation; must match every affected project record |
| 7 | `Status` | Enum | Yes | Prepared, Applied, Failed, Recovery_Required, Recovered, Abandoned; server-controlled transitions |
| 8 | `Started_At` | Timestamp | Yes | Server timestamp |
| 9 | `Updated_At` | Timestamp | Yes | Server timestamp on each state change |
| 10 | `Completed_At` | Timestamp | Conditional | Set only after all steps and final verification succeed |
| 11 | `Attempt_Count` | Integer | Yes | Non-negative count of execution attempts |
| 12 | `Schema_Version` | Text | Yes | Schema version used when the operation was prepared |
| 13 | `Error_Code` | Text | Conditional | Safe, non-secret diagnostic code; no credential or token |
| 14 | `Recovery_Required` | Boolean | Yes | True when partial work needs controlled recovery |

## Operation_Events

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Operation_Event_ID` | Text ID | Yes | Server-generated immutable primary key |
| 2 | `Operation_ID` | Text ID | Yes | Must reference one Operation_Journal record |
| 3 | `Step_Code` | Text | Yes | Server-allowlisted step identifier |
| 4 | `Event_Type` | Enum | Yes | Prepared, Step_Started, Step_Applied, Step_Failed, Verification_Passed, Verification_Failed, Recovery_Started, Recovery_Completed, Recovery_Failed, Abandoned |
| 5 | `Event_At` | Timestamp | Yes | Server timestamp |
| 6 | `Outcome` | Enum | Yes | Controlled result code |
| 7 | `Affected_Record_References` | Text | Conditional | Internal typed IDs only; no secrets, tokens or full request payload |
| 8 | `Error_Code` | Text | Conditional | Safe diagnostic code |
| 9 | `Notes` | Text | Conditional | Minimal operational note; must not contain credentials, tokens or sensitive document contents |

## Risks

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Risk_ID` | Text ID | Yes | Unique, immutable |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `Risk_Title` | Text | Yes | Short, clear description |
| 4 | `Cause` | Text | No | Potential source of the risk |
| 5 | `Event` | Text | Yes | What may happen |
| 6 | `Effect` | Text | No | Potential consequence |
| 7 | `Probability` | Integer | Yes | 1–5 using the approved project scale |
| 8 | `Impact` | Integer | Yes | 1–5 using the approved project scale |
| 9 | `Risk_Score` | Integer | Derived | Probability × Impact |
| 10 | `Response_Strategy` | Enum | No | Avoid, Reduce, Transfer, Accept, Escalate |
| 11 | `Owner_User_ID` | Text ID | No | Authorized project member |
| 12 | `Response_Due_Date` | Date | No | Valid date |
| 13 | `Status` | Enum | Yes | Open, Monitoring, Escalated, Closed |
| 14 | `Created_At` | Timestamp | Yes | Server-generated |
| 15 | `Created_By` | Text ID | Yes | Verified actor |
| 16 | `Updated_At` | Timestamp | Yes | Server-generated |
| 17 | `Updated_By` | Text ID | Yes | Verified actor |

## Issues

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Issue_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `Issue_Title` | Text | Yes | Clear summary |
| 4 | `Description` | Text | No | Details |
| 5 | `Priority` | Enum | Yes | Low, Medium, High, Critical |
| 6 | `Owner_User_ID` | Text ID | No | Authorized project member |
| 7 | `Date_Raised` | Date | Yes | Server date by default |
| 8 | `Due_Date` | Date | No | Valid date |
| 9 | `Status` | Enum | Yes | Open, In Progress, Blocked, Resolved, Closed |
| 10 | `Resolution` | Text | No | Required when closed, where applicable |
| 11 | `Created_At` | Timestamp | Yes | Server-generated |
| 12 | `Created_By` | Text ID | Yes | Verified actor |
| 13 | `Updated_At` | Timestamp | Yes | Server-generated |
| 14 | `Updated_By` | Text ID | Yes | Verified actor |

## Deliverables

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Deliverable_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `Deliverable_Code` | Text | No | Unique within project if used |
| 4 | `Deliverable_Name` | Text | Yes | Non-empty |
| 5 | `Description` | Text | No | Scope or acceptance notes |
| 6 | `Owner_User_ID` | Text ID | No | Authorized project member |
| 7 | `Planned_Submission_Date` | Date | No | Valid date |
| 8 | `Forecast_Submission_Date` | Date | No | Valid date |
| 9 | `Actual_Submission_Date` | Date | No | Valid date |
| 10 | `Review_Status` | Enum | Yes | Not Submitted, Submitted, Under Review, Accepted, Rejected, Revise and Resubmit |
| 11 | `Client_Visible` | Boolean | Yes | Default false; explicit authorization required |
| 12 | `Created_At` | Timestamp | Yes | Server-generated |
| 13 | `Created_By` | Text ID | Yes | Verified actor |
| 14 | `Updated_At` | Timestamp | Yes | Server-generated |
| 15 | `Updated_By` | Text ID | Yes | Verified actor |

## Deliverable_Reviews

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Review_ID` | Text ID | Yes | Unique |
| 2 | `Deliverable_ID` | Text ID | Yes | Must reference a deliverable |
| 3 | `Reviewer_User_ID` | Text ID | Yes | Verified user with review permission |
| 4 | `Decision` | Enum | Yes | Accepted, Rejected, Revise and Resubmit, Comment |
| 5 | `Comments` | Text | No | Review remarks |
| 6 | `Reviewed_At` | Timestamp | Yes | Server-generated |
| 7 | `Review_Version` | Integer | Yes | Version of deliverable reviewed |

## Change_Requests

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Change_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `Change_Title` | Text | Yes | Short description |
| 4 | `Change_Description` | Text | Yes | Requested change |
| 5 | `Requested_By` | Text ID | Yes | Verified user |
| 6 | `Date_Requested` | Timestamp | Yes | Server-generated |
| 7 | `Schedule_Impact` | Text | No | Defined impact format |
| 8 | `Cost_Impact` | Decimal | No | Numeric amount, currency recorded |
| 9 | `Scope_Impact` | Text | No | Description |
| 10 | `Risk_Impact` | Text | No | Description |
| 11 | `Decision` | Enum | Yes | Pending, Approved, Rejected, Withdrawn |
| 12 | `Decision_By` | Text ID | Conditional | Required for final decision |
| 13 | `Decision_At` | Timestamp | Conditional | Required for final decision |
| 14 | `Decision_Comments` | Text | No | Rationale |

## Budgets

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Budget_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `Budget_Version` | Integer | Yes | Sequential per project |
| 4 | `Currency_Code` | Text | Yes | ISO 4217 currency code |
| 5 | `Approved_Budget` | Decimal | Yes | Non-negative |
| 6 | `Status` | Enum | Yes | Draft, Submitted, Approved, Superseded |
| 7 | `Approved_By` | Text ID | Conditional | Required when approved |
| 8 | `Approved_At` | Timestamp | Conditional | Required when approved |

## Cost_Transactions

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Transaction_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `Transaction_Date` | Date | Yes | Valid date |
| 4 | `Cost_Type` | Enum | Yes | Actual, Commitment, Adjustment |
| 5 | `Amount` | Decimal | Yes | Actual and Commitment amounts are non-negative; Adjustment amounts are signed and may be positive or negative |
| 6 | `Currency_Code` | Text | Yes | Must match the approved project currency or have an approved conversion record |
| 7 | `Description` | Text | Yes | Transaction explanation |
| 8 | `Source_Reference` | Text | No | Reference to source evidence |
| 9 | `Adjustment_Of_Transaction_ID` | Text ID | Conditional | Required for Adjustment; must reference an Actual transaction in the same project and currency |
| 10 | `Adjustment_Status` | Enum | Conditional | Draft, Submitted, Approved, Rejected; required for Adjustment |
| 11 | `Approved_By` | Text ID | Conditional | Verified authorized approver; required when an adjustment is approved |
| 12 | `Approved_At` | Timestamp | Conditional | Server-generated; required when an adjustment is approved |
| 13 | `Entered_By` | Text ID | Yes | Verified actor |
| 14 | `Entered_At` | Timestamp | Yes | Server-generated |

## Project_Reports

| Column order | Physical column name | Data type | Required | Validation / meaning |
|---:|---|---|---|---|
| 1 | `Report_ID` | Text ID | Yes | Unique |
| 2 | `Project_ID` | Text ID | Yes | Must reference a project |
| 3 | `Reporting_Period_Start` | Date | Yes | Must not be after period end |
| 4 | `Reporting_Period_End` | Date | Yes | Must not be before period start |
| 5 | `Prepared_By` | Text ID | Yes | Verified user |
| 6 | `Overall_Status` | Enum | Yes | On Track, At Risk, Off Track, On Hold |
| 7 | `Executive_Summary` | Text | Yes | Plain-language summary |
| 8 | `Progress_Percent` | Decimal | No | 0–100; identify calculation source |
| 9 | `Schedule_Summary` | Text | No | Narrative |
| 10 | `Cost_Summary` | Text | No | Narrative |
| 11 | `Key_Risks` | Text | No | Narrative or linked risk IDs |
| 12 | `Decisions_Required` | Text | No | Narrative |
| 13 | `Report_Status` | Enum | Yes | Draft, Submitted, Approved, Published |
| 14 | `Created_At` | Timestamp | Yes | Server-generated |

## Limitations and review notes

- This register copies the current dictionary's field definitions; it does not resolve any design items marked Proposed, Conditional or open in the source documents.
- Some polymorphic fields require a discriminator plus a referenced ID and cannot be validated by simple text format checks alone.
- `Backup_Events` is included from the canonical level-two heading in `DATA_DICTIONARY.md`.
- Confirm the exact physical types and safe maximum lengths for long text, JSON snapshots, checksums, Drive IDs and numeric precision before implementation.
- Confirm retention, archive and concurrency controls; do not infer them from this column list.
- No workbook or app code was created; no tests or migrations were run.
