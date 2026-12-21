# WP-01 Synthetic Workload Model and Capacity Test Plan

**Status:** Design plan only — not executed  
**Owner:** PPCS modernization programme  
**Branch:** development  
**Cost constraint:** Free services only; no billing activation, paid upgrade, paid quota increase or production data

## 1. Current decision

Google Sheets remains a candidate, not an approved production database. The published 20-million-cell spreadsheet ceiling is a hard product limit, not a safe operating target. The application must demonstrate acceptable performance, quota headroom, concurrent-write integrity and recovery before Sheets can be accepted.

No supported maximum for users, projects, WBS records, transactions, history rows or documents is declared in this plan.

## 2. Workload inputs that must be supplied or explicitly approved

Do not silently invent these values. Record low, expected and peak values separately.

| Input | Meaning | Low | Expected | Peak |
|---|---|---:|---:|---:|
| Internal users | Administrators, Management, Project Leads and Team Members | TBD | TBD | TBD |
| External Client users | Client accounts with restricted project access | TBD | TBD | TBD |
| Concurrent active users | Users performing actions at the same time | TBD | TBD | TBD |
| Portfolios | Total portfolios in the organization | TBD | TBD | TBD |
| Projects per portfolio | Active and archived projects retained | TBD | TBD | TBD |
| Modules per project | Average and peak | TBD | TBD | TBD |
| Activities per Module | Average and peak | TBD | TBD | TBD |
| Tasks per Activity | Average and peak | TBD | TBD | TBD |
| Sub-Tasks per Task | Average and peak | TBD | TBD | TBD |
| Milestones per project | Average and peak | TBD | TBD | TBD |
| Dependencies per project | Schedule links | TBD | TBD | TBD |
| Progress observations per leaf item per reporting period | Retained submitted progress records | TBD | TBD | TBD |
| Calculation history per reporting period | Retained calculation snapshots | TBD | TBD | TBD |
| Baseline versions per project | Approved and superseded versions retained | TBD | TBD | TBD |
| Risks and issues per project | Current plus archived | TBD | TBD | TBD |
| Deliverables and reviews per project | Include review/version history | TBD | TBD | TBD |
| Change requests per project | Current plus archived | TBD | TBD | TBD |
| Cost transactions per project per month | Actuals, commitments and adjustments | TBD | TBD | TBD |
| Reports per project per year | Retained reporting snapshots | TBD | TBD | TBD |
| Documents per project | Metadata records | TBD | TBD | TBD |
| Document versions per document | Retained immutable revisions | TBD | TBD | TBD |
| Document access events per month | Retained audit events | TBD | TBD | TBD |
| Average/max attachment size | Drive storage use, not Sheets cell count | TBD | TBD | TBD |
| Retention horizon | Number of years of history to retain | TBD | TBD | TBD |

## 3. Row and cell sizing model

For each table: total cells = (data rows + 1 header row) × number of columns.

For a single-sheet database: total spreadsheet cells = sum of total cells for every table sheet.

Project/WBS row estimates use these multipliers:
- Projects = Portfolios × projects per portfolio.
- Modules = Projects × modules per project.
- Activities = Projects × modules per project × activities per module.
- Tasks = Activities × tasks per activity.
- Sub-Tasks = Tasks × sub-tasks per task.
- Dependencies = Projects × dependencies per project.
- Progress observations = leaf work items × observations per leaf item per reporting period × reporting periods retained.
- Baseline items = baseline versions × eligible WBS entities and milestones captured per baseline.
- Cost transactions = Projects × monthly transactions per project × months retained.
- Document versions = documents × average versions per document.
- Document access events = Projects × access events per project per month × months retained.

These are sizing equations, not capacity promises. The calculation must use actual column counts from the reconciled schema and actual row assumptions. Include retained history, archived records, approvals, audit events, failed/recovery operation records and version snapshots. Drive attachment bytes are tracked separately from Sheets cells. Available Google account storage is shared with other Google services and must not be assumed to be wholly available to PPCS.

## 4. Required table inventory for sizing

At minimum, count rows and columns for:
- Identity and permissions: Users, User_Identities, User_Status_History, Roles, Role_Permissions, User_Roles, Feature_Catalog, Action_Catalog, Permission_Catalog, User_Permission_Overrides, Access_Audit, Project_Members, Security_Audit.
- Portfolio/project: Portfolios, Projects, Project_Calendars, Project_Holidays, Project_Baselines, Baseline_Items, Baseline_Approvals.
- WBS/scheduling: Modules, Activities, Tasks, Sub_Tasks, Milestones, Dependencies.
- Progress: Progress_Method_Catalog, Progress_Method_Assignments, Progress_Observations, Progress_Calculation_History.
- Controls: Risks, Issues, Deliverables, Deliverable_Reviews, Change_Requests.
- Finance/reporting: Budgets, Cost_Transactions, Project_Reports.
- Documents/backup/operations: Project_Documents, Document_Versions, Document_Access_Events, Backup_Events, and proposed operation journal/recovery records.

Reconcile this list against the latest canonical schema and dictionaries before calculating a final total. Do not size from an obsolete table list.

## 5. Synthetic test stages

All tests use a separate dummy Apps Script project, dummy spreadsheet, dummy Drive folder and synthetic accounts. No real user/client information, live application database or production Drive content is permitted.

| Stage | Purpose | Workload | Required evidence |
|---|---|---|---|
| 0 — schema sizing | Calculate row/cell/storage forecast | Approved low, expected and peak assumptions | Reproducible row/cell calculation and assumptions |
| 1 — single-user baseline | Establish normal operation cost | Small synthetic dataset | p50/p95 response time, runtime, API calls, error rate |
| 2 — increasing data volume | Identify growth effects | Progressively larger synthetic datasets up to agreed peak | Latency, recalculation, runtime, cell growth |
| 3 — concurrent reads | Check simultaneous viewing/reporting | Ramp to agreed peak concurrent users | p50/p95 latency, errors, quota use |
| 4 — concurrent writes | Check contention and uniqueness | Distinct and conflicting writes from concurrent dummy users | No duplicate IDs, lost updates, invalid relationships or unlogged changes |
| 5 — interrupted multi-step writes | Check journal/recovery behavior | Simulated interruption after each operation stage | Operation is fully applied or visibly recoverable; never falsely reported successful |
| 6 — quota/transient failure | Check bounded retry behavior | Controlled test failure where safely simulated | No unbounded retries or duplicate non-idempotent writes |
| 7 — retention growth | Check historical data growth | Add approved periods of progress, cost, access and document history | Growth forecast remains below operating thresholds |
| 8 — recovery rehearsal | Verify restore to a separate test location | Synthetic backup package | Manifest, row counts, IDs, relationships and schema version verified |

Testing stops at the agreed peak workload or earlier if error rate, latency, lock wait, runtime, quota consumption or data integrity breaches pre-approved stop thresholds. Do not keep increasing load merely to find a breaking point.

## 6. Measurements and proposed pass/fail gates

Before execution, approve numeric thresholds for:
- p50 and p95 response time for reads and writes.
- Maximum acceptable error and retry rate.
- Maximum Apps Script runtime per operation.
- Maximum lock wait time and lock contention rate.
- Maximum Sheets API requests per minute, with reserved quota headroom.
- Maximum spreadsheet cell count and minimum free-cell/storage headroom.
- Maximum Drive storage consumed by synthetic documents.
- Zero duplicate primary IDs, orphan references, cross-project references, lost acknowledged writes or unexplained history gaps.
- Every interrupted multi-step operation is either confirmed complete or explicitly marked recovery-required and safely recoverable.
- No credential, identity token, owner credential or unrestricted file URL appears in logs or browser responses.

No numerical pass threshold is assumed here. Select thresholds based on the user's expected operating needs before testing, not after seeing unfavorable results.

## 7. Execution safeguards

1. No paid Cloud project, billing activation, paid quota increase or paid third-party tool.
2. Verify the selected Google account and service quotas before creating any test resource.
3. If a service requires billing activation or cost is unclear, stop and ask before proceeding.
4. Use synthetic records and dummy identities only.
5. Keep the test spreadsheet and Drive folder separate from all application or personal business records.
6. Never expose the dummy spreadsheet directly to test users; use the intended server-side access pattern.
7. Log test setup, code version, schema version, dataset seed, concurrency profile, start/end time and cleanup outcome.
8. Delete only synthetic test resources after preserving required evidence; do not delete user files or other resources.
9. Do not deploy a public production app or change any production setting during this test.
10. WP-09 remains the only work package for final integrated/live testing and acceptance. These WP-01 activities are isolated non-live feasibility checks only.

## 8. Decision rule

- Pass: all agreed workload profiles and integrity/recovery gates pass with adequate quota and storage headroom; Sheets may proceed to the next architecture approval gate, not automatically to production.
- Conditional: performance passes only below expected/peak workload or some safeguards remain unproven; record limits and do not claim suitability for the full requirement.
- Fail: integrity, secure isolation, recovery, quota or performance gates fail; do not build the production data layer on Sheets. Present free alternatives and explain limitations. Never silently switch to a paid service.

## 9. Current status

- Workload assumptions: Not supplied.
- Row/cell estimate: Not calculated; canonical table/column reconciliation and workload values required.
- Synthetic test environment: Not created.
- Capacity tests: Not run.
- Pass/fail thresholds: Not approved.
- Architecture decision: Google Sheets remains provisional.
- WP-01 exit: Not ready.
- WP-09 live testing: Reserved for the end of the programme.

## 10. Next required input

The user must provide or approve low, expected and peak workload assumptions in Section 2. If the user does not know them yet, the team may first produce a draft planning scenario clearly labelled as an estimate; it must not be represented as a guaranteed supported capacity.

## 11. Operation journal sizing and test coverage

Count one Operation_Journal row per logical operation and one Operation_Events row per operation step, retry, verification and recovery event. Include failed, abandoned and recovered operations in retention estimates. The journal is operational metadata, not a transaction engine. Synthetic tests must interrupt execution after each planned step, repeat requests with the same idempotency key, attempt a conflicting payload with the same key, and verify that the application never duplicates completed writes or reports a partial operation as successful. Verify that recovery cannot overwrite a newer unrelated change. These tests are part of the AC-33 journal design review and AC-32 capacity/recovery evidence.
