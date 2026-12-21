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
| Active projects (organization-wide) | User-approved planning input; fewer than 10 active projects, represented as a maximum of 9 for sizing. This is an assumption, not a proven capacity limit. Archived-project retention remains a separate row-volume input. | TBD | Up to 9 | Up to 9 |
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
- Identity and permissions: Users, User_Identities, Auth_Sessions, User_Status_History, Roles, Role_Permissions, User_Roles, Feature_Catalog, Action_Catalog, Permission_Catalog, User_Permission_Overrides, Access_Audit, Project_Members, Security_Audit.
- Portfolio/project: Portfolios, Projects, Project_Calendars, Project_Holidays, Project_Baselines, Baseline_Items, Baseline_Approvals.
- WBS/scheduling: Modules, Activities, Tasks, Sub_Tasks, Milestones, Dependencies.
- Progress: Progress_Method_Catalog, Progress_Method_Assignments, Progress_Observations, Progress_Calculation_History.
- Controls: Risks, Issues, Deliverables, Deliverable_Reviews, Change_Requests.
- Finance/reporting: Budgets, Cost_Transactions, Project_Reports.
- Documents/backup/operations: Project_Documents, Document_Versions, Document_Access_Events, Backup_Events, Operation_Journal and Operation_Events.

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

- Workload assumptions: Active project planning input supplied — fewer than 10 active projects organization-wide (use 9 as the conservative planning ceiling for expected and peak scenarios). Other workload inputs remain TBD.
- Row/cell estimate: Not calculated; the project-count input alone is insufficient without user, WBS, history, document and retention volumes.
- Synthetic test environment: Not created.
- Capacity tests: Not run.
- Pass/fail thresholds: Not approved.
- Architecture decision: Google Sheets remains provisional.
- WP-01 exit: Not ready.
- WP-09 live testing: Reserved for the end of the programme.

## 10. Next required input

The active-project input is now approved for planning: fewer than 10 active projects organization-wide, represented by a maximum of 9 in expected and peak sizing scenarios. Low active-project volume and all other workload dimensions remain TBD. Do not infer user counts, WBS volumes, concurrency, retention, attachment storage or numeric performance thresholds from this project count. This assumption is not a guaranteed supported capacity. Remaining inputs must be supplied or explicitly approved before a numeric row/cell forecast or capacity test.

## 11. Operation journal sizing and test coverage

Count one Operation_Journal row per logical operation and one Operation_Events row per operation step, retry, verification and recovery event. Include failed, abandoned and recovered operations in retention estimates. The journal is operational metadata, not a transaction engine. Synthetic tests must interrupt execution after each planned step, repeat requests with the same idempotency key, attempt a conflicting payload with the same key, and verify that the application never duplicates completed writes or reports a partial operation as successful. Verify that recovery cannot overwrite a newer unrelated change. These tests are part of the AC-33 journal design review and AC-32 capacity/recovery evidence.

## 12. Current official platform-limit baseline (reviewed 2026-12-21)

The following published limits are planning boundaries, not an operating-capacity promise. Google may change quotas without notice.

| Area | Published limit / behavior | PPCS design consequence |
|---|---|---|
| Google Sheets file size | Up to 20 million cells or 100 MB for spreadsheets created in/converted to Google Sheets | Treat both as hard ceilings. Set a substantially lower operational stop threshold after workload sizing; do not design toward the ceiling. |
| Apps Script execution | 6 minutes per execution | Every Web App request, backup, restore and batch must be bounded. Large jobs need resumable stages and visible status; never rely on one long-running request. |
| Apps Script simultaneous execution | 30 per user; 1,000 per script | These are concurrency ceilings, not a guarantee that 30 simultaneous PPCS operations will perform acceptably. |
| Sheets API request quota | 300 read requests/minute/project and 300 write requests/minute/project; 60 read and 60 write requests/minute/user/project | If the eventual adapter uses the Sheets API, account for both project-wide and per-user quotas. A single batch request counts as one request, regardless of its subrequests. |
| Sheets API payload/time | Google recommends keeping request payloads around 2 MB; an API request processing beyond 180 seconds times out | Bound batch size and response size; measure actual payload and runtime. |
| Apps Script LockService | Script lock serializes cooperating executions using that script lock; it does not lock out a person directly editing the spreadsheet in Drive | All PPCS writes must use the same server-side lock protocol and re-read after lock acquisition. Direct Editors remain outside the lock and can cause races. |

**Quota interpretation:** Apps Script service quotas are per user and differ between consumer and Workspace accounts; they reset on a rolling 24-hour basis and may change. The published six-minute runtime and simultaneous-execution limits apply to both consumer and Workspace accounts in the current quota table. The Sheets API quotas above are separate from Apps Script service quotas. Do not assume one quota table describes every service used by the application.

**Retry policy:** For Sheets API rate-limit responses, use bounded truncated exponential backoff with jitter and a maximum retry count. A retry must preserve the same logical operation/idempotency key. Never replay a non-idempotent write solely because the client timed out. A timeout or lost response must trigger authoritative outcome verification and the existing recovery state model.

**Official sources:**
- Apps Script quotas and limits: https://developers.google.com/apps-script/guides/services/quotas
- Sheets API usage limits: https://developers.google.com/workspace/sheets/api/limits
- LockService: https://developers.google.com/apps-script/reference/lock
- Google Sheets file-size limit: https://support.google.com/drive/answer/37603

## 13. Concurrency and capacity design implications

1. The application must acquire the shared ScriptLock before any read-modify-write sequence that depends on uniqueness, sibling order, dependency cycle checks, progress assignment effective periods, financial approval state or operation-journal state.
2. After acquiring the lock, it must re-read the authoritative records used by the decision, validate again, persist the change and audit event, flush pending spreadsheet writes before releasing the lock, and release in a guaranteed cleanup path.
3. A ScriptLock is scoped to cooperating executions of the same Apps Script project. It does not prevent direct spreadsheet Editors from changing values, inserting/deleting rows or altering schema while PPCS is operating. DEC-038/039 accepts this direct-edit exposure; it remains an integrity risk and means Sheets cannot provide an absolute transaction boundary against direct Editors.
4. Do not hold the global script lock while doing slow unrelated work such as rendering reports or transferring files. Keep the critical section as short as safely possible; split long work into resumable, idempotent stages.
5. Reads that do not mutate state may be batched and cached only where the cache cannot outlive permission, membership, visibility or account-status changes. Protected document requests must re-check current authorization.
6. Capacity testing must measure lock wait, lock timeout, queueing, p50/p95 response time, Apps Script execution time, API requests, payload size, retry count, quota headroom and integrity outcomes under the approved synthetic workload.
7. The direct-Editor race must be included as an explicit negative/limitation scenario. The test must not claim that LockService protects against manual spreadsheet edits.

**Current status remains:** workload assumptions and numeric stop thresholds are not approved; row/cell sizing is not calculated from a reconciled canonical column inventory; no synthetic resource or test has been created. This section documents published limits and design implications only. AC-32 remains Pending/Not Demonstrated, and AC-33 remains Pending until the interrupted-operation evidence is complete.

## 14. Canonical table/column inventory reconciliation (source-only, 2026-12-21)

A repository source comparison was performed between:
- docs/database/PHYSICAL_COLUMN_REGISTER.md;
- the PPCS_TABLE_HEADERS object in SetupDatabase.gs; and
- the table inventory listed in this workload plan.

**Verified result before DEC-043:** 44 tables / 446 columns were reconciled. DEC-043 added Auth_Sessions with nine columns. Current source reconciliation confirms 45 tables / 455 ordered columns in the physical register and SetupDatabase.gs; the sizing inventory includes Auth_Sessions.

This closes the table-name/column-count inventory reconciliation for the current source version. It does not calculate allocated spreadsheet cells or expected data rows. Actual sheet grid dimensions (maximum rows × maximum columns), approved workload volumes, retained history, archive growth, formulas/formatting overhead and attachment storage remain to be measured or supplied. The 455 header cells are not the workbook's full allocated cell count.

**Current result:** canonical table inventory reconciliation — Complete at source level; row-volume model and allocated-cell estimate — Pending; capacity test — Not run; AC-32 — Pending.


## 15. Physical initializer and grid-sizing reconciliation (source-only, 2026-12-21)

The current `SetupDatabase.gs` was compared against the physical database specification and column register.

- All 45 table names and all ordered header arrays match exactly; there are no missing tables, extra tables, missing columns, extra columns or ordering differences.
- The verified total is 455 physical header columns. Earlier 444-column summary statements in the physical specification/register were stale and are corrected in this review.
- The initializer creates missing worksheets, uses a blank default `Sheet1` for `Users` where available, writes headers only to blank sheets, rejects header mismatches/extra populated columns, freezes row 1, applies column widths and basic header formatting, and preserves unexpected tabs.
- The initializer does not explicitly set maximum row/column counts, data validation, dropdowns, formulas, filters or protected ranges. It does not provide relational constraints; application logic must enforce those.
- Because maximum grid dimensions are not explicitly set, the allocated cell count cannot be calculated from the 455 header columns. A future sizing exercise must inspect actual sheet grid dimensions in a synthetic workbook and separately estimate retained data rows.

### Draft workload scenario structure — not approved

The workload model remains deliberately formula-driven until actual operating volumes are supplied or explicitly approved. The low / expected / peak columns remain TBD rather than using invented figures. The minimum scenario inputs are:
- organization users, split into internal and external Client accounts;
- active portfolios and active/archived projects per portfolio;
- Modules per project, Activities per Module, Tasks per Activity and Sub-Tasks per Task;
- milestones, dependencies, baselines and baseline items per project;
- progress observations and calculation snapshots per leaf item per reporting period, plus reporting periods retained;
- risks, issues, deliverables, reviews, change requests and monthly cost transactions per project;
- documents, versions per document and document-access events per project per month;
- concurrent users and concurrent active sessions (including multiple devices/browsers per user), average/max attachment size and retention horizon.

The sizing model must multiply these assumptions into table-specific row estimates, add fixed/reference rows and all audit, approval, journal, retry, recovery and archive history, then multiply each table's row count (plus one header row) by its verified column count. Include Auth_Sessions growth per login and retained revoked/expired history; the retention period remains undecided. Spreadsheet allocated grid cells must be measured separately; Drive attachment bytes must be estimated separately. No user count, project count, workload ceiling or performance promise is approved by this draft.

**Status:** source schema/header reconciliation complete; initializer behavior documented; allocated grid sizing, numeric workload assumptions, thresholds and capacity tests remain pending. AC-32 remains Pending and WP-01 remains OPEN.

### Setup preview and interrupted initialization safeguard

Source review confirms that `previewDatabaseSetup()` performs inspection only and does not create a workbook, change sharing or write headers. `setupDatabase()` then applies changes sequentially; it is not atomic. A later header mismatch or service failure can leave earlier missing tabs/headers created. Existing data rows are not cleared, and a corrected rerun is designed to resume by preserving existing sheets and adding missing expected tabs. After any setup run, inspect its report and run `verifyDatabaseSchema()`; do not treat a failed/partial run as complete. A future migration runner should preflight all sheets before writes and provide explicit resumable recovery. This remains source-only; no setup was executed.


## 16. Historical active-project planning input — superseded by DEC-047 (2026-12-21)

The earlier DEC-046 assumption of up to 9 active projects is retained for traceability only. The user's later consolidated response approved 10 active projects organization-wide. DEC-047 is controlling; do not use 9 in current expected or peak sizing.

## 17. User-approved workload assumptions — DEC-047 (2026-12-21)

| Dimension | Approved value |
|---|---:|
| Internal user accounts | 20 |
| External Client user accounts | 20 |
| Concurrent users | 20 |
| Portfolios | 5 |
| Active projects organization-wide | 10 |
| Modules per project | 20 |
| Activities per Module | 20 |
| Tasks per Activity | 20 |
| Sub-Tasks per Task | 20 |
| Milestones per project | 30 |
| Dependencies per project | 100 |
| Progress reporting frequency | Weekly |
| Progress history | 5 years |
| Baseline versions per project | 10 |
| Risks per project | 100 |
| Issues per project | 100 |
| Deliverables per project | 100 |
| Change Requests per project | 50 |
| Cost transactions per project/month | 100 |
| Reports per project/year | 52 |
| Documents per project | 200 |
| Versions per document | 15 |
| Document access events per project/month | 200 |
| Maximum attachment size | 15 MB |
| Document/access history | 5 years |

These are approved planning assumptions, not technical limits or performance guarantees. The internal and external account populations are planning categories; dual classification does not necessarily create a second PPCS account. Concurrent users are independent of total account count.

### WBS compounding and scenario treatment

The approved WBS maxima apply independently at each parent level. If every parent were populated to its maximum, the arithmetic upper bound per project would be 20 Modules, 400 Activities, 8,000 Tasks and 160,000 Sub-Tasks. Across 10 active projects, that is 1,600,000 Sub-Tasks before audit/history and other related records. This is a severe stress bound, not a forecast or evidence that Sheets can support it. Model realistic expected density separately; do not silently reduce approved maxima. If the resulting platform feasibility is unacceptable, return with evidence and a clear decision.

Map each approved input to actual physical tables, calculate table-specific rows including retained history/audit records, multiply by verified column counts, and separately account for allocated sheet grid cells and Drive attachment bytes. Do not equate header count with allocated cells or claim capacity until quota/stop-threshold analysis and authorized synthetic evidence support it.

DEC-047 supersedes DEC-046's up-to-9 active-project assumption. Weekly progress reporting, five-year progress history, 15 document versions, 15 MB maximum attachment size and five-year document/access history must be reflected in sizing.

No capacity test has run. No Google resource creation, Apps Script execution, deployment, production data access/change, paid service or billing activation is authorized. Stop if free-tier quota, storage availability or cost is uncertain. AC-32 and WP01-G04 remain OPEN until the model and bounded feasibility evidence are complete.
