# PPCS Project Controls and Finance — Data Dictionary

**Status:** Draft — WP-01  
**Purpose:** Define core project-control and reporting records without expanding the database unnecessarily.

## 1. Risks

### Risks

| Field | Type | Required | Rule |
|---|---|---:|---|
| Risk_ID | Text ID | Yes | Unique, immutable |
| Project_ID | Text ID | Yes | Must reference a project |
| Risk_Title | Text | Yes | Short, clear description |
| Cause | Text | No | Potential source of the risk |
| Event | Text | Yes | What may happen |
| Effect | Text | No | Potential consequence |
| Probability | Integer | Yes | 1–5 using the approved project scale |
| Impact | Integer | Yes | 1–5 using the approved project scale |
| Risk_Score | Integer | Derived | Probability × Impact |
| Response_Strategy | Enum | No | Avoid, Reduce, Transfer, Accept, Escalate |
| Owner_User_ID | Text ID | No | Authorized project member |
| Response_Due_Date | Date | No | Valid date |
| Status | Enum | Yes | Open, Monitoring, Escalated, Closed |
| Created_At | Timestamp | Yes | Server-generated |
| Created_By | Text ID | Yes | Verified actor |
| Updated_At | Timestamp | Yes | Server-generated |
| Updated_By | Text ID | Yes | Verified actor |

Risk thresholds (for example Low, Medium, High, Critical) must be configurable and documented. The numeric score alone must not silently determine a rating without the approved threshold matrix.

## 2. Issues

### Issues

| Field | Type | Required | Rule |
|---|---|---:|---|
| Issue_ID | Text ID | Yes | Unique |
| Project_ID | Text ID | Yes | Must reference a project |
| Issue_Title | Text | Yes | Clear summary |
| Description | Text | No | Details |
| Priority | Enum | Yes | Low, Medium, High, Critical |
| Owner_User_ID | Text ID | No | Authorized project member |
| Date_Raised | Date | Yes | Server date by default |
| Due_Date | Date | No | Valid date |
| Status | Enum | Yes | Open, In Progress, Blocked, Resolved, Closed |
| Resolution | Text | No | Required when closed, where applicable |
| Created_At | Timestamp | Yes | Server-generated |
| Created_By | Text ID | Yes | Verified actor |
| Updated_At | Timestamp | Yes | Server-generated |
| Updated_By | Text ID | Yes | Verified actor |

## 3. Deliverables and reviews

### Deliverables

| Field | Type | Required | Rule |
|---|---|---:|---|
| Deliverable_ID | Text ID | Yes | Unique |
| Project_ID | Text ID | Yes | Must reference a project |
| Deliverable_Code | Text | No | Unique within project if used |
| Deliverable_Name | Text | Yes | Non-empty |
| Description | Text | No | Scope or acceptance notes |
| Owner_User_ID | Text ID | No | Authorized project member |
| Planned_Submission_Date | Date | No | Valid date |
| Forecast_Submission_Date | Date | No | Valid date |
| Actual_Submission_Date | Date | No | Valid date |
| Review_Status | Enum | Yes | Not Submitted, Submitted, Under Review, Accepted, Rejected, Revise and Resubmit |
| Client_Visible | Boolean | Yes | Default false; explicit authorization required |
| Created_At | Timestamp | Yes | Server-generated |
| Created_By | Text ID | Yes | Verified actor |
| Updated_At | Timestamp | Yes | Server-generated |
| Updated_By | Text ID | Yes | Verified actor |

### Deliverable_Reviews

| Field | Type | Required | Rule |
|---|---|---:|---|
| Review_ID | Text ID | Yes | Unique |
| Deliverable_ID | Text ID | Yes | Must reference a deliverable |
| Reviewer_User_ID | Text ID | Yes | Verified user with review permission |
| Decision | Enum | Yes | Accepted, Rejected, Revise and Resubmit, Comment |
| Comments | Text | No | Review remarks |
| Reviewed_At | Timestamp | Yes | Server-generated |
| Review_Version | Integer | Yes | Version of deliverable reviewed |

Reviews are historical events. A new review must create a new row; it must not overwrite the earlier decision.

## 4. Change requests

### Change_Requests

| Field | Type | Required | Rule |
|---|---|---:|---|
| Change_ID | Text ID | Yes | Unique |
| Project_ID | Text ID | Yes | Must reference a project |
| Change_Title | Text | Yes | Short description |
| Change_Description | Text | Yes | Requested change |
| Requested_By | Text ID | Yes | Verified user |
| Date_Requested | Timestamp | Yes | Server-generated |
| Schedule_Impact | Text/Decimal | No | Defined impact format |
| Cost_Impact | Decimal | No | Numeric amount, currency recorded |
| Scope_Impact | Text | No | Description |
| Risk_Impact | Text | No | Description |
| Decision | Enum | Yes | Pending, Approved, Rejected, Withdrawn |
| Decision_By | Text ID | Conditional | Required for final decision |
| Decision_At | Timestamp | Conditional | Required for final decision |
| Decision_Comments | Text | No | Rationale |

Changes to approved baselines must only occur through an approved change process. Approval history must not be erased by later edits.

## 5. Budget and costs

### Budgets

| Field | Type | Required | Rule |
|---|---|---:|---|
| Budget_ID | Text ID | Yes | Unique |
| Project_ID | Text ID | Yes | Must reference a project |
| Budget_Version | Integer | Yes | Sequential per project |
| Currency_Code | Text | Yes | ISO 4217 currency code |
| Approved_Budget | Decimal | Yes | Non-negative |
| Status | Enum | Yes | Draft, Submitted, Approved, Superseded |
| Approved_By | Text ID | Conditional | Required when approved |
| Approved_At | Timestamp | Conditional | Required when approved |

### Cost_Transactions

| Field | Type | Required | Rule |
|---|---|---:|---|
| Transaction_ID | Text ID | Yes | Unique |
| Project_ID | Text ID | Yes | Must reference a project |
| Transaction_Date | Date | Yes | Valid date |
| Cost_Type | Enum | Yes | Actual, Commitment, Adjustment |
| Amount | Decimal | Yes | Actual and Commitment amounts are non-negative; Adjustment amounts are signed and may be positive or negative |
| Currency_Code | Text | Yes | Must match the approved project currency or have an approved conversion record |
| Description | Text | Yes | Transaction explanation |
| Source_Reference | Text | No | Reference to source evidence |
| Adjustment_Of_Transaction_ID | Text ID | Conditional | Required for Adjustment; must reference an Actual transaction in the same project and currency |
| Adjustment_Status | Enum | Conditional | Draft, Submitted, Approved, Rejected; required for Adjustment |
| Approved_By | Text ID | Conditional | Verified authorized approver; required when an adjustment is approved |
| Approved_At | Timestamp | Conditional | Server-generated; required when an adjustment is approved |
| Entered_By | Text ID | Yes | Verified actor |
| Entered_At | Timestamp | Yes | Server-generated |

Actual expenditure, commitments and forecasts must be displayed separately. Do not add commitments to actual cost or treat a forecast as a transaction.

**Proposed AC treatment:** AC includes all eligible `Actual` transactions through the reporting date plus `Adjustment` transactions only after approval. An adjustment must link to the original Actual transaction, use the same project and currency, and carry a signed amount so a correction can increase or decrease the recorded actual cost. Unapproved or rejected adjustments do not affect AC. `Commitment` transactions never affect AC and are reported separately. The adjustment approver must be a verified user with an explicitly granted finance-adjustment approval permission; the exact role assignment is deferred to the permission design. An adjustment must not overwrite or delete the original transaction.

### Non-live Actual Cost adjustment example

Assume the reporting period contains two eligible Actual transactions of 1,200 and 300. An approved linked adjustment of −100 corrects an over-recorded amount. AC is 1,200 + 300 − 100 = 1,400. A Commitment of 500 and an unapproved adjustment of +50 are excluded from AC and shown separately. This is an arithmetic example only, not a live transaction.

## 6. Project reports

### Project_Reports

| Field | Type | Required | Rule |
|---|---|---:|---|
| Report_ID | Text ID | Yes | Unique |
| Project_ID | Text ID | Yes | Must reference a project |
| Reporting_Period_Start | Date | Yes | Must not be after period end |
| Reporting_Period_End | Date | Yes | Must not be before period start |
| Prepared_By | Text ID | Yes | Verified user |
| Overall_Status | Enum | Yes | On Track, At Risk, Off Track, On Hold |
| Executive_Summary | Text | Yes | Plain-language summary |
| Progress_Percent | Decimal | No | 0–100; identify calculation source |
| Schedule_Summary | Text | No | Narrative |
| Cost_Summary | Text | No | Narrative |
| Key_Risks | Text | No | Narrative or linked risk IDs |
| Decisions_Required | Text | No | Narrative |
| Report_Status | Enum | Yes | Draft, Submitted, Approved, Published |
| Created_At | Timestamp | Yes | Server-generated |

## 7. Project documents

### Project_Documents

| Field | Type | Required | Rule |
|---|---|---:|---|
| Document_ID | Text ID | Yes | Unique |
| Project_ID | Text ID | Yes | Must reference a project |
| Drive_File_ID | Text | Conditional | Reference only; not a security control |
| Document_Name | Text | Yes | Display name |
| Document_Type | Text | No | Controlled category |
| Version_Label | Text | No | Business-facing version |
| Access_Class | Enum | Yes | Internal, Project, Client |
| Client_Visible | Boolean | Yes | Default false |
| Document_Status | Enum | Yes | Draft, Current, Superseded, Archived |
| Uploaded_By | Text ID | Yes | Verified actor |
| Uploaded_At | Timestamp | Yes | Server-generated |

Drive permissions must be aligned with PPCS permissions. A hidden link or a Drive file ID is not sufficient protection. If the application cannot enforce the intended document audience reliably, client document sharing must remain disabled until a safe design is proven.

## 8. Design cautions

- The above tables are proposed logical structures and may be simplified further after workflow review.
- Approval and review events must preserve who decided, what was decided and when.
- Cost records must not be silently converted between currencies.
- Project report snapshots should preserve the values reported at the time, even if live project values later change.
- Client-visible fields require explicit authorization and server-side filtering.
