# WP-01 Synthetic Workload Model and Capacity Test Plan

**Status:** Design plan only — not executed  
**Owner:** PPCS modernization programme  
**Branch:** development  
**Cost constraint:** Free services only; no billing activation, paid upgrade, paid quota increase or production data

## 1. Current decision

Google Sheets is the fixed PPCS database under DEC-052; this plan does not reopen platform selection. Its feasibility is conditional on the actual workbook grid, actual operating records and Google quotas remaining within available free capacity. The published 20-million-cell spreadsheet ceiling is a hard product limit, not a safe operating target. The approved maximum-density stress case is structurally incompatible with the Sheets ceiling when complete baselines are included. The application must preflight actual growth and stop before a hard limit; this is a capacity safeguard, not a promise that every approved maximum can coexist or that any unmeasured workload is safe.

No supported maximum for users, projects, WBS records, transactions, history rows or documents is declared in this plan.

## 2. Approved workload dimensions and evidence boundary

DEC-047, DEC-049 and DEC-051 contain the user-approved planning populations, per-parent maxima, retention rules and snapshot policy. Those values are planning maxima/inputs, not a typical-use forecast or a measured workload. This table remains a model inventory; blank low/expected/peak fields must not be filled with invented occupancy percentages. No additional expected-density questionnaire is required to state the Google-only feasibility boundary.

| Input | Meaning | Low | Expected | Peak |
|---|---|---:|---:|---:|
| Internal users | Administrators, Management, Project Leads and Team Members | TBD | TBD | TBD |
| External Client users | Client accounts with restricted project access | TBD | TBD | TBD |
| Concurrent active users | Users performing actions at the same time | TBD | TBD | TBD |
| Portfolios | Total portfolios in the organization | TBD | TBD | TBD |
| Active projects (organization-wide) | Current user-approved planning assumption: 5 active projects. This is an assumption, not a proven capacity limit. Archived-project retention remains a separate row-volume input. | TBD | 5 | 5 |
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

## 8. Google-only feasibility decision rule (DEC-052)

- The platform choice is fixed: Apps Script + Sheets + existing Drive + GitHub Free. Do not present or evaluate an alternative platform.
- The maximum-density case is a documented NO-GO for simultaneous coexistence in one Google Sheets workbook: even one complete baseline per project at the approved maximum WBS density exceeds the 20-million-cell ceiling before the remaining tables and retained history are included.
- This maximum-density result is not a forecast of normal use. No typical-density profile or average record rate has been approved or measured; do not invent one or claim that a sensitivity row is expected use.
- The accepted operating rule is conditional: allow an operation only when actual measured capacity and projected growth fit within the applicable Google limit. Notify at the approved measurable thresholds and enter CAPACITY STOP before an operation would reach/exceed the hard limit. For opaque Apps Script quotas, mark telemetry UNAVAILABLE and stop on the first authoritative quota error.
- A successful design review does not certify runtime performance, concurrency, account storage or recovery. Those require the separately authorized implementation/synthetic checks and final WP-09 integrated/live validation. If actual Google capacity is insufficient, stop; do not delete records, shorten retention, omit snapshots, buy capacity or switch platforms.

## 9. Current status

- Workload assumptions: Current approved planning input is 1 Portfolio and 5 active Projects organization-wide (DEC-049); other workload and retention inputs remain as recorded in DEC-047 unless superseded.
- Row/cell estimate: Not calculated; the project-count input alone is insufficient without user, WBS, history, document and retention volumes.
- Synthetic test environment: Not created.
- Capacity tests: Not run.
- Pass/fail thresholds: Not approved.
- Architecture decision: Google Sheets is fixed by DEC-052; feasibility is conditional on actual measured capacity and CAPACITY STOP.
- WP-01 exit: Not ready.
- WP-09 live testing: Reserved for the end of the programme.

## 10. Workload-input closure

DEC-047/049/051 already define the approved planning population, WBS maxima, progress-capture rules, complete baseline snapshot rule and history/retention rules. No additional user-selected density factor is required for this feasibility disposition. These approved maxima are not a normal-use forecast. Where average/typical event rates or actual workbook occupancy are not known, retain them as UNMEASURED and use actual runtime measurements plus preflight checks; do not infer a safe supported user/project count from the project-count input alone.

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

**Status:** source schema/header reconciliation complete; DEC-047 workload inputs and DEC-050 notification thresholds approved; 45-table row-driver map added; expected-density and allocated-grid sizing, separate synthetic-test stop criteria and capacity evidence remain pending. AC-32 remains Pending and WP-01 remains OPEN.

### Setup preview and interrupted initialization safeguard

Source review confirms that `previewDatabaseSetup()` performs inspection only and does not create a workbook, change sharing or write headers. `setupDatabase()` then applies changes sequentially; it is not atomic. A later header mismatch or service failure can leave earlier missing tabs/headers created. Existing data rows are not cleared, and a corrected rerun is designed to resume by preserving existing sheets and adding missing expected tabs. After any setup run, inspect its report and run `verifyDatabaseSchema()`; do not treat a failed/partial run as complete. A future migration runner should preflight all sheets before writes and provide explicit resumable recovery. This remains source-only; no setup was executed.


## 16. Historical active-project planning input — superseded by DEC-047 (2026-12-21)

The earlier DEC-046 assumption of up to 9 active projects is retained for traceability only. The user's later consolidated response approved 10 active projects organization-wide. DEC-047 is controlling; do not use 9 in current expected or peak sizing.

## 17. Original consolidated workload assumptions — DEC-047 (2026-12-21; portfolio/project counts later superseded)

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

These are the original DEC-047 planning assumptions, not technical limits or performance guarantees. The portfolio and active-project counts in this historical baseline were subsequently superseded by DEC-048 and DEC-049. The current controlling counts are 1 Portfolio and 5 active Projects. All other values remain in force. The internal and external account populations are planning categories; dual classification does not necessarily create a second PPCS account. Concurrent users are independent of total account count.

### WBS compounding and scenario treatment

The approved WBS maxima apply independently at each parent level. If every parent were populated to its maximum, the arithmetic upper bound per project would be 20 Modules, 400 Activities, 8,000 Tasks and 160,000 Sub-Tasks. Across 5 active projects under DEC-049, that is 800,000 Sub-Tasks before audit/history and other related records. This is a severe stress bound, not a forecast or evidence that Sheets can support it. Model realistic expected density separately; do not silently reduce approved maxima. If the resulting platform feasibility is unacceptable, return with evidence and a clear decision.

Map each approved input to actual physical tables, calculate table-specific rows including retained history/audit records, multiply by verified column counts, and separately account for allocated sheet grid cells and Drive attachment bytes. Do not equate header count with allocated cells or claim capacity until quota/stop-threshold analysis and authorized synthetic evidence support it.

DEC-047 supersedes DEC-046's up-to-9 active-project assumption. Weekly progress reporting, five-year progress history, 15 document versions, 15 MB maximum attachment size and five-year document/access history must be reflected in sizing.

No capacity test has run. No Google resource creation, Apps Script execution, deployment, production data access/change, paid service or billing activation is authorized. Stop if free-tier quota, storage availability or cost is uncertain. AC-32 and WP01-G04 remain OPEN until the model and bounded feasibility evidence are complete.


## 18. DEC-047 maximum-density schema stress calculation — source-only (2026-12-21)

**Purpose:** Determine whether the simultaneous full-density interpretation of the user-approved per-parent maxima can be treated as a plausible Google Sheets sizing profile. This is arithmetic against the current canonical physical column register, not a benchmark or capacity test.

**Schema basis:** `docs/database/PHYSICAL_COLUMN_REGISTER.md`, current source inventory 46 tables / 465 columns, including the new 10-column Baseline_Dependencies table. The relevant physical column counts are Portfolios 4, Projects 10, Modules 6, Activities 6, Tasks 11, Sub_Tasks 11, Milestones 7, Dependencies 9 and Baseline_Items 14.

### Full-density live-record calculation

Assuming all 10 active projects simultaneously reach every approved per-parent WBS maximum:

| Table | Data rows across 10 projects | Columns | Cells including one header row |
|---|---:|---:|---:|
| Portfolios | 5 | 4 | 24 |
| Projects | 10 | 10 | 110 |
| Modules | 200 | 6 | 1,206 |
| Activities | 4,000 | 6 | 24,006 |
| Tasks | 80,000 | 11 | 880,011 |
| Sub_Tasks | 1,600,000 | 11 | 17,600,011 |
| Milestones | 300 | 7 | 2,107 |
| Dependencies | 1,000 | 9 | 9,009 |
| **Subtotal — these tables only** | **1,685,515** | — | **18,516,484** |

This subtotal excludes all other 37 tables, including user/security, calendar, progress, baseline, project-control, finance, document, access-audit, backup and operation-history tables. It also excludes allocated blank grid cells, formulas/formatting overhead and any archived-project records. Therefore it is not a complete spreadsheet cell forecast.

### Baseline snapshot stress calculation

The schema's Baseline_Items table stores a row per captured entity. If each of the 10 retained baseline versions in each of 10 projects snapshots every Project, Module, Activity, Task, Sub_Task and Milestone in the above full-density profile:

- Snapshot entities per project: 1 Project + 20 Modules + 400 Activities + 8,000 Tasks + 160,000 Sub_Tasks + 30 Milestones = **168,451**.
- Baseline_Items rows: 168,451 × 10 baseline versions × 10 projects = **16,845,100 rows**.
- Baseline_Items columns: **14**.
- Baseline_Items cells including header: **235,831,414**.

This is a conditional upper-bound scenario: it assumes every retained baseline contains every entity at the approved maximum density. The schema permits this scale of snapshot rows; the current plan has no approved sparsity/selection rule that would safely reduce it. It must not be assumed that only the latest baseline is retained, because the user approved 10 versions and the baseline design preserves historical versions.

### Finding and capacity disposition

The live WBS tables alone consume an estimated 18.52 million cells in this full-density scenario, before the remaining tables. If all 10 baseline versions snapshot all entities, Baseline_Items alone would require approximately 235.83 million cells. Both are above or very near the 20-million-cell Google Sheets hard file ceiling; the baseline scenario exceeds it by a wide margin. Google Sheets therefore **cannot be declared suitable for the simultaneous full-density maxima plus full baseline snapshots**. This is a conditional no-go for that extreme density interpretation, not a rejection of the approved functional requirements and not a conclusion about a lower, realistic operating density.

Do not silently lower the approved maxima, reduce baseline retention, omit history, change schema or switch to a paid service. Before any architecture choice, the model needs an explicit expected-density assumption (what share of each parent population is normally populated and whether all baselines snapshot every entity), plus a table-by-table history/row model. If expected operating density cannot be supported within the free platform's hard limits and safe operating headroom, return with a free alternative and the precise trade-off for user decision.

### Next bounded actions and status

1. Reconcile the full 45-table inventory to per-table row drivers and approved retention inputs; distinguish directly approved quantities from unknown multipliers.
2. Model progress observations, calculation history, baseline snapshots, access events, audit/journal events, document versions and backup metadata without inventing missing frequency/retention rules.
3. Present a small set of transparent expected-density scenarios for user selection only where assumptions materially change feasibility. Do not ask the user to repeat the 29 answered items.
4. Set numeric operating stop thresholds only after the row model and published quota analysis; retain the 20-million-cell product ceiling as a hard boundary, not a target.
5. No capacity test or Google resource creation is authorized by this calculation. No live workbook was inspected or changed. Stop if any further step entails cost, billing activation, paid quota or unclear storage.

**Gate:** WP01-G04 remains OPEN. AC-32 remains not demonstrated. WP-01 remains OPEN; WP-02 remains gated by the accepted WP-01 Exit Audit; WP-09 remains the final integrated/live testing and acceptance stage.


## 19. DEC-048 corrected portfolio count — source-only recalculation (2026-12-21)

The user clarified that the 10 active Projects are all contained in **1 Portfolio**, not 5. This supersedes only the portfolio-count assumption in DEC-047; all other DEC-047 values remain in force, including 10 active Projects and the per-parent WBS maxima of 20 Modules/Project, 20 Activities/Module, 20 Tasks/Activity and 20 Sub-Tasks/Task.

| Table | Full-density data rows | Columns | Cells including one header row |
|---|---:|---:|---:|
| Portfolios | 1 | 4 | 8 |
| Projects | 10 | 10 | 110 |
| Modules | 200 | 6 | 1,206 |
| Activities | 4,000 | 6 | 24,006 |
| Tasks | 80,000 | 11 | 880,011 |
| Sub_Tasks | 1,600,000 | 11 | 17,600,011 |
| Milestones | 300 | 7 | 2,107 |
| Dependencies | 1,000 | 9 | 9,009 |
| **Subtotal — these tables only** | **1,685,511** | — | **18,516,468** |

The row subtotal is four lower than section 18; the cell subtotal is 16 lower because the Portfolio table has four fewer data rows at four columns each. All other table counts are unchanged. The result still excludes the other 37 tables, allocated blank grid cells, formulas/formatting overhead and retained history.

The conditional complete baseline snapshot calculation in section 18 is unchanged: it does not include Portfolio rows. This remains a maximum-density arithmetic scenario, not a forecast or capacity test. Do not treat the revised subtotal as a complete workbook forecast or as evidence that Google Sheets can support the workload. G04 remains OPEN.


## 20. DEC-049 reduced active-project count — source-only recalculation (2026-12-21)

The user narrowed the current workload assumption to **1 Portfolio containing 5 active Projects organization-wide**. This supersedes DEC-048's 10-project planning count and DEC-047's original 5-Portfolio / 10-project count for current capacity modelling. Every Project still belongs to exactly one Portfolio. All per-parent WBS maxima and all other DEC-047 workload, history, document, backup and recovery assumptions remain unchanged.

### Full-density live-record calculation

| Table | Full-density data rows | Columns | Cells including one header row |
|---|---:|---:|---:|
| Portfolios | 1 | 4 | 8 |
| Projects | 5 | 10 | 60 |
| Modules | 100 | 6 | 606 |
| Activities | 2,000 | 6 | 12,006 |
| Tasks | 40,000 | 11 | 440,011 |
| Sub_Tasks | 800,000 | 11 | 8,800,011 |
| Milestones | 150 | 7 | 1,057 |
| Dependencies | 500 | 9 | 4,509 |
| **Subtotal — these tables only** | **842,756** | — | **9,258,268** |

This subtotal excludes the other 37 tables, allocated blank grid cells, formulas/formatting overhead and retained history. It is not a complete spreadsheet forecast.

### Conditional full baseline snapshot scenario

If each of 10 retained baseline versions in each of 5 projects snapshots every Project, Module, Activity, Task, Sub_Task and Milestone at full WBS density:

- Snapshot entities per project: **168,451**.
- Baseline_Items rows: 168,451 × 10 versions × 5 projects = **8,422,550 rows**.
- Baseline_Items columns: **14**.
- Baseline_Items cells including one header: **117,915,711**.

This is a conditional maximum-density stress case, not a forecast. It still exceeds the 20-million-cell Google Sheets ceiling by a wide margin. The reduced live-table subtotal is below 20 million in isolation, but the remaining 37 tables, baseline snapshots, history and allocated blank grid cells must still be included before any capacity conclusion.

Do not silently reduce per-parent WBS maxima, baseline versions, history or retention. Model realistic expected density separately and use the 20-million-cell limit as a hard boundary, not a target. No capacity test or Google resource operation is authorized by this calculation.

**Gate:** WP01-G04 remains OPEN. AC-32 remains not demonstrated. WP-01 remains OPEN; WP-02 remains gated by the formal user-accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.


## 21. DEC-050 thresholds and DEC-052 capacity-stop feasibility (2026-12-21)

Retain the independent 70%, 80%, 90%, 95% and 100% thresholds for resources whose usage and applicable limit can be measured reliably. Notify on first crossing of each band, suppress duplicate alerts within the band, and notify again at the next higher band. Include measurement method, used amount, limit, remaining capacity, timestamp and measurement context. Do not calculate a percentage for an opaque quota.

The Google-native measurement boundary is now documented in docs/architecture/WP-01_GOOGLE_NATIVE_CAPACITY_STOP_DESIGN.md:
- Sheets allocated grid can be measured by summing every sheet's maximum rows multiplied by maximum columns; projected grid growth must be checked before expansion.
- DriveApp.getStorageUsed() and getStorageLimit() expose current-user Drive storage bytes. They are only valid for PPCS owner headroom if the executing identity is proven to be the owner/account holding PPCS files. Otherwise mark owner headroom UNAVAILABLE and require owner-side confirmation before storage-consuming work.
- Apps Script does not expose a general live remaining-quota counter for every service. Use any specific documented remaining-quota method where applicable; otherwise mark the metric UNAVAILABLE and stop on an actual quota exception.
- Apps Script execution history is diagnostic, not a live application quota meter.

CAPACITY STOP is a mandatory server-side gate. It blocks ordinary business reads/writes, uploads, baseline/progress submissions, history-generating operations, backups and background work. The gate fails closed on stopped, unreadable or invalid state, checks projected resource growth before mutation, and does not retry or continue partial operations after a quota/limit failure. The stop state must not rely solely on the workbook whose capacity may be exhausted. ScriptProperties is a candidate external-to-workbook marker but remains subject to Apps Script limits and is not an infallible control plane.

**Platform limitation:** when Apps Script itself cannot start or is terminated by a hard platform quota, the app may be unable to persist a stop marker, send a notification or render a custom static stop page. The user may receive Google's platform error. Do not claim guaranteed predictive warnings for opaque quotas or guaranteed custom messaging during a Google-level execution block.

No live account storage measurement, resource creation, runtime test, deployment or production operation has occurred. WP01-G04 remains OPEN pending review of the bounded design and evidence boundary. See the new Google-native capacity-stop design for the complete gate, state machine, recovery, atomicity limits and acceptance checks.


## 22. Complete physical-table row-driver map — source-only sizing (2026-12-21)

This section maps all 46 canonical physical tables to the approved workload inputs or to the missing multiplier that prevents a defensible expected-density count. Column counts below are taken from the reconciled SetupDatabase.gs / physical register (46 tables, 465 columns). The figures are planning arithmetic only; they are not live database measurements, capacity guarantees or test evidence.

| Physical table | Columns | Row driver / current sizing disposition |
|---|---:|---|
| Users | 8 | Up to 40 distinct accounts from 20 internal + 20 external planning populations; dual-classified people may overlap, so actual unique count may be lower. |
| User_Identities | 11 | Users × linked identity-provider records; identity-provider count/linking policy per user is not a numeric workload input. |
| Auth_Sessions | 9 | Successful login/session creation events, including concurrent devices; 20 concurrent users is not a total-session or retained-session count. Session-history retention is not specified. |
| User_Status_History | 7 | Account status-change events per user; frequency/retention unknown. |
| Roles | 5 | Seeded/system and configured role catalogue; exact seed count not stated in the workload inputs. |
| Role_Permissions | 5 | Role-to-permission assignments; role catalogue and assignment density not yet counted. |
| Project_Members | 6 | Up to 40 users × 5 projects = 200 membership rows as a theoretical population ceiling; actual assignments and inactive membership history are unknown. |
| Security_Audit | 9 | Security events generated by authentication, session, account and administrative actions; event rates and retention unknown. |
| Portfolios | 4 | 1 approved Portfolio. |
| Projects | 10 | 5 approved active Projects. Archived-project retention is a separate, currently unquantified input. |
| Project_Calendars | 10 | Calendar versions per project; version count/retention not numerically approved. |
| Project_Holidays | 4 | Holidays per calendar version/year; calendar period and holiday count not numerically approved. |
| Milestones | 7 | 30 per project × 5 projects = 150 rows. |
| Project_Baselines | 12 | 10 baseline versions per project × 5 projects = 50 rows. |
| Baseline_Items | 14 | Every in-scope Project, Module, Activity, Task, Sub_Task and Milestone is captured in every baseline, even when optional planning fields are blank. 168,451 entities/project × 10 versions × 5 projects = 8,422,550 rows at full-density maxima. Conditional maximum-density scenario, not expected usage. |
| Baseline_Dependencies | 10 | Every active dependency is captured in each baseline. Up to 100 dependencies/project × 5 projects × 10 versions = 5,000 rows under approved maxima. |
| Baseline_Approvals | 6 | Approval events per baseline; Project Leads may approve their own submissions, but number of approval/revision events per baseline is unknown. |
| Modules | 6 | 20 per project × 5 projects = 100 rows at approved maximum density. |
| Activities | 6 | 20 per Module × 100 Modules = 2,000 rows at approved maximum density. |
| Tasks | 11 | 20 per Activity × 2,000 Activities = 40,000 rows at approved maximum density. |
| Sub_Tasks | 11 | 20 per Task × 40,000 Tasks = 800,000 rows at approved maximum density. |
| Dependencies | 9 | 100 per project × 5 projects = 500 rows. |
| Progress_Method_Catalog | 7 | Seeded progress-method catalogue; exact catalogue size is not stated. |
| Progress_Method_Assignments | 15 | Assignments of progress methods to projects/WBS items and effective periods; assignment granularity and change history unknown. |
| Progress_Observations | 19 | User-entered dated observations for Module, Activity, Task or Sub_Task records; each correction/supersession remains traceable. Five years of weekly reporting equals 260 reporting periods, but existing design does not require every item to receive an observation every week. Conditional stress arithmetic only: 800,000 Sub_Tasks × 260 = 208,000,000 rows if every Sub_Task receives one observation each week; adding one weekly observation for every Task as well gives 218,400,000 rows. The latter may represent parent overrides in addition to child progress, not a requirement to double-count parent and child progress. Neither is an expected forecast. |
| Progress_Calculation_History | 16 | Calculation runs × entities/periods retained; recalculation frequency and snapshot granularity unknown. Do not assume it equals Progress_Observations. |
| Feature_Catalog | 8 | Defined application features; exact catalogue count not stated. |
| Action_Catalog | 5 | Defined actions per feature; exact catalogue count not stated. |
| Permission_Catalog | 5 | Permission definitions/feature-action combinations; exact catalogue count not stated. |
| User_Roles | 10 | User-to-role assignments and their history; actual assignments/retention unknown. |
| User_Permission_Overrides | 12 | Explicit user-specific overrides and their history; expected override rate/retention unknown. |
| Access_Audit | 12 | Administrator role/permission/scope-change events (not general protected reads); change rates and retention unknown. |
| Project_Documents | 16 | 200 documents per project × 5 projects = 1,000 metadata rows. |
| Document_Versions | 13 | 15 versions per document × 1,000 documents = 15,000 rows. |
| Document_Access_Events | 10 | 200 events per project/month × 5 projects × 60 months = 300,000 rows. |
| Backup_Events | 11 | Weekly manual backup, 12-week retention: approximately 12 retained backup records if one row represents each completed weekly backup. Additional start/verify/failure event semantics could increase this; confirm from implementation design. |
| Operation_Journal | 14 | One row per logical application operation; transaction volume and retention are not approved as a numeric input. |
| Operation_Events | 9 | Rows per operation step, retry, verification and recovery event; average events per operation and retention unknown. |
| Risks | 17 | 100 per project × 5 projects = 500 rows. |
| Issues | 14 | 100 per project × 5 projects = 500 rows. |
| Deliverables | 15 | 100 per project × 5 projects = 500 rows. |
| Deliverable_Reviews | 7 | Review cycles/revisions per deliverable; number of reviews and retained history unknown. |
| Change_Requests | 14 | 50 per project × 5 projects = 250 rows. |
| Budgets | 8 | Budget versions per project; version count and retained history unknown. |
| Cost_Transactions | 14 | 100 per project/month × 5 projects = 500 rows per month. Retention months are not approved; 30,000 rows would apply only if a separate 60-month cost-history horizon were selected. |
| Project_Reports | 14 | 52 reports per project/year × 5 projects = 260 rows per year. Report-retention years are not approved; 1,300 rows would apply only if a separate five-year report-history horizon were selected. |

### What this model establishes

- Directly countable workload rows are now mapped for all 45 tables. Some values are approved maxima or derived planning quantities; they must not be mistaken for expected actual usage.
- Several high-growth tables remain unbounded by approved multipliers: identity/session history, status/security/access audits, calendars/holidays, baseline snapshot selection, progress observations/calculation history, permission assignments/overrides, deliverable reviews, operation journal/events, archived projects and budget versions.
- The five-year weekly progress-history requirement is especially material. The conditional 208.0m–218.4m observation-row arithmetic shows why the observation granularity must be explicit before selecting a database. It does not prove that every WBS item receives an observation every week.
- The 8.42m full-density Baseline_Items scenario remains conditional on every retained baseline capturing every WBS entity. It is not an expected count.
- The 300,000 document-access events are direct arithmetic from the approved five-year document/access history. Cost transactions are 500 rows per month across five projects, and project reports are 260 rows per year; their retention horizons are not approved, so total retained rows cannot yet be stated. The 15,000 document-version rows follow directly from 1,000 documents × 15 versions.
- Row counts alone are not total spreadsheet cells. Multiply each table's data rows plus header by its actual column count, then separately account for allocated blank grid dimensions. Drive file bytes, Apps Script quotas and runtime remain separate resource measures.
- DEC-050's 70/80/90/95/100% notification thresholds are approved design thresholds. They are not the numeric stop criteria for synthetic performance tests; those still require separate definition before any test.
- No single complete workbook forecast is defensible yet because the unknown row drivers, expected-density rates and allocated grid dimensions remain unresolved. Do not invent them or silently reduce the approved history/retention requirements.

### Exact stop and recovery boundary clarification

For measurable resources, the approved alert bands remain 70%, 80%, 90% and 95%; 100% or the applicable hard limit is CAPACITY STOP. Preflight must reject an operation before its first mutation if current usage is already at the hard limit or projected post-operation usage would reach or exceed it. In particular, sum allocated grid cells across every worksheet and compare the projected grid after the proposed row/column/tab expansion with the applicable Sheets file limit. A request must not consume the final available capacity and then attempt to write a success/audit record.

Proposed recovery clearance for user review: a fresh measurement in the correct account context showing usage below 95%, plus sufficient headroom for the next intended operation. This is not treated as approved until the user accepts it. For opaque Apps Script quotas, retain UNAVAILABLE until an authoritative quota error occurs; recovery requires evidence that the condition cleared, not merely an assumed reset. No lower stop threshold, extra reserve percentage, workload reduction or retention change is introduced.

### Bounded next step

Resolve only the material multipliers that change the architecture decision: (1) which WBS levels receive weekly progress observations and calculation snapshots; (2) what each baseline version captures; and (3) retention/volume rules for audit and operation-history tables. First inspect existing design documents and source for any already-defined rules before asking the user. No runtime test, Google resource creation, deployment or production change is authorized by this model.

**Status:** all 46 physical tables have a documented row driver; expected-density workbook total and allocated-grid count remain pending; capacity tests remain not run; WP01-G04 remains OPEN.


## 23. Existing progress, baseline and history rules — repository reconciliation (2026-12-21; superseded where DEC-051 applies)

A focused review of the existing progress framework, progress data dictionary, project-calendar/baseline design, and operation persistence contract clarifies several row drivers:

### Progress observations and calculation history

- Progress_Observations are dated user-supplied/confirmed inputs for Module, Activity, Task or Sub_Task records. The schema does not define an automatic weekly observation for every WBS item.
- The approved weekly reporting frequency establishes the reporting cadence, and five-year progress history establishes the planning horizon (260 weekly periods). It does not by itself establish 260 observations for every item.
- Corrections/supersessions create traceable new records; prior observations are not silently rewritten.
- Progress_Calculation_History is append-only and records each calculated or approved result. The number of rows depends on which entities are recalculated, when calculations are triggered, whether parent roll-ups/overrides are calculated, and whether unsuccessful/not-calculable results are persisted. The existing design does not prescribe one calculation per item per week.
- The progress framework's initial policy section remains explicitly proposed, not approved. It must not be used to invent a mandatory observation or calculation frequency.

### Baseline snapshots

- Project_Baselines has one header per version; the approved planning input gives 10 versions × 5 projects = 50 baseline headers.
- Baseline_Items stores immutable snapshot records for Project, Module, Activity, Task, Sub_Task and Milestone entities. It is a snapshot, not a live mirror; approved items must not be edited or deleted.
- The calendar/scheduling design requires approved baselines to preserve schedule inputs sufficient to reproduce planned schedule and time-phased PV, including calendar-version context. The exact rule for including entities with no planned values, and whether every WBS entity is always captured, is not explicitly closed.
- Therefore 8,422,550 Baseline_Items remains a conditional full-density scenario (168,451 snapshot entities per project × 10 versions × 5 projects), not a confirmed expected count. A lower selected-entity snapshot must not be assumed without an explicit rule.
- The scheduling design also calls for dependency relationship and lag values to be preserved in baselines. The current 14-column Baseline_Items physical definition does not visibly include dependency relationship/lag fields or a separate baseline-dependency table. This is a schema/design reconciliation item; do not silently claim that dependency snapshots are already represented or add columns without review.

### Audit and operation-history retention

- Auth_Sessions explicitly retains session records for audit and says they are not physically deleted. With multiple sessions per user, total rows depend on cumulative successful logins; 20 concurrent users does not bound lifetime session rows.
- User_Status_History, Baseline_Approvals, Progress_Observations, Progress_Calculation_History and Operation_Events preserve event/history rather than overwriting prior events. The reviewed definitions do not establish a numeric retention period for these tables.
- Security_Audit and Access_Audit have no numeric retention period in their reviewed dictionary definitions. Access_Audit records Administrator role/permission/scope changes; it is not the general protected-read log. Document_Access_Events is the separate document access event table and has the approved five-year history horizon.
- Operation_Journal tracks each logical operation and Operation_Events are append-only; neither table currently has a numeric retention period or expected operation volume.
- The approved 12-week backup retention is not an instruction to delete application audit/history rows after 12 weeks. Do not conflate backup-copy retention with record retention.

### Resulting sizing position

The repository now defines the *kind* of records and several immutability rules, but not the exact event rates or retention horizon for several high-growth tables. Do not multiply every WBS item by 260 unless the product explicitly adopts that capture policy. Do not truncate session, approval, progress, audit or operation history to fit a spreadsheet without an explicit user decision and impact assessment.

**Remaining bounded design closures:** (1) observation/calculation capture trigger and granularity; (2) exact Baseline_Items inclusion rule and dependency snapshot representation; (3) numeric retention/archival rules for session, security/access, progress and operation histories. The repository has no existing approved numeric rule for these gaps. WP01-G04 remains OPEN.


## 24. DEC-051 approved progress, baseline and history sizing rules (2026-12-21)

- Progress_Observations are created from user-submitted progress updates; weekly reporting is cadence, not an automatic no-change record generator. Corrections are new traceable observations. Recalculate the changed item and affected ancestors when relevant inputs change, appending immutable Progress_Calculation_History results with their formula/configuration and input/child snapshots.
- Each baseline captures every in-scope Project, Module, Activity, Task, Sub_Task and Milestone, including entities with blank optional planning fields. The 50 planned baseline headers remain 10 versions × 5 projects. Under full WBS density, Baseline_Items is 8,422,550 rows; this is a conditional maximum-density stress case.
- Each baseline also captures every active dependency in Baseline_Dependencies. At the approved 100 dependencies/project, 5 projects and 10 baseline versions, this adds up to 5,000 rows × 10 columns = 50,000 data cells (plus one header row). The source table is now 10 columns.
- Five-year active history horizon applies to Security_Audit, Access_Audit, Operation_Journal, Operation_Events, Cost_Transactions and Project_Reports. Existing five-year Progress_Observations/Progress_Calculation_History and Document_Access_Events horizons remain. Auth_Sessions are retained indefinitely. Twelve-week backup-copy retention remains separate.
- Older records may be copied to existing free Drive storage only after actual free headroom is confirmed and archive integrity/retrievability is verified. No automatic deletion; any active-workbook cleanup requires a separately authorized controlled process. If storage is insufficient/unmeasurable, preserve source records and notify the Administrator. No paid storage or billing activation.
- Numeric retention remains unassigned for User_Status_History, Baseline_Approvals, Deliverable_Reviews, User_Permission_Overrides and other unlisted history. Preserve existing history protections; do not infer retention.
- Physical source inventory changes from 45 tables/455 columns to 46 tables/465 columns. This does not establish live capacity or Google Sheets suitability; the full-density Baseline_Items stress case still exceeds the Sheets cell ceiling.

**Status:** DEC-051 resolves the three previously identified user decisions. WP01-G04 remains OPEN for the complete expected-density/grid model, no-cost feasibility, and implementation-ready safeguards. No runtime test, resource creation, deployment or production change was performed.


## 25. DEC-051 complete-baseline full-density capacity consequence (2026-12-21)

DEC-051 closes the baseline inclusion rule: all in-scope Project/WBS entities and milestones are captured, including rows with blank optional fields, and all active dependencies are captured separately. Applying that rule to the approved maximum-density WBS assumptions produces the following conditional stress arithmetic:

| Component | Data rows | Columns | Cells including one header |
|---|---:|---:|---:|
| Eight directly modelled live tables (Portfolios, Projects, Modules, Activities, Tasks, Sub_Tasks, Milestones, Dependencies) | 842,756 | Mixed | 9,258,268 |
| Baseline_Items: 168,451 entities/project × 10 versions × 5 projects | 8,422,550 | 14 | 117,915,714 |
| Baseline_Dependencies: 100 dependencies/project × 10 versions × 5 projects | 5,000 | 10 | 50,010 |
| **Subtotal across these ten tables only** | **9,270,306** | — | **127,223,992** |

Even with only **one** baseline version per project at the same maximum WBS density, the eight live tables plus Baseline_Items and Baseline_Dependencies would require **21,054,862 cells**, before the other 36 tables, allocated blank grid dimensions and retained history. This exceeds the current 20-million-cell Google Sheets file limit.

**Capacity disposition:** Google Sheets is a **no-go for simultaneous maximum-density WBS records plus even one complete baseline per project** under these assumptions. Ten complete baseline versions at full density are further beyond the limit. This is a conditional maximum-density architecture finding, not a forecast that normal use will reach those maxima. It does not justify reducing approved functional scope, deleting history, omitting baseline items, or silently changing the approved workload inputs.

The expected/typical-density case remains unquantified because the user approved maxima, not average actual occupancy. A viable zero-cost path must demonstrate how ordinary operating density and all other tables/history remain safely below the limit, or identify a genuinely free alternative storage design. Capacity alerts do not solve a structural over-capacity design. Do not purchase storage, activate billing, or move to a paid service. Do not start live tests or migrations. WP01-G04 remains OPEN and the storage-platform feasibility disposition is now an explicit exit prerequisite.


## 26. Illustrative WBS-density sensitivity — ten-table subtotal only (2026-12-21)

The approved inputs define per-parent maxima, not average occupancy. To show how nested WBS density changes cell consumption without pretending to know actual use, this sensitivity applies one uniform occupancy factor to each WBS level independently:

- Modules/project = 20 × r
- Activities/project = 20 × 20 × r²
- Tasks/project = 20 × 20 × 20 × r³
- Sub_Tasks/project = 20 × 20 × 20 × 20 × r⁴
- The model retains 5 projects, 1 Portfolio, 30 Milestones/project and 100 Dependencies/project at their approved maxima.
- It assumes **one complete baseline per project**, capturing all Project/WBS entities and Milestones, plus all active Dependencies.
- Cell counts include one full header row for each table (all columns in that header).

| Uniform WBS occupancy factor | Modules | Activities | Tasks | Sub_Tasks | Eight live tables (cells) | Baseline_Items (cells) | Baseline_Dependencies (cells) | Ten-table subtotal (cells) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10% | 10 | 20 | 40 | 80 | 7,168 | 4,284 | 5,010 | 16,462 |
| 25% | 25 | 125 | 625 | 3,125 | 47,818 | 56,784 | 5,010 | 109,612 |
| 50% | 50 | 500 | 5,000 | 50,000 | 613,968 | 779,884 | 5,010 | 1,398,862 |
| 75% | 75 | 1,125 | 16,875 | 253,125 | 2,982,868 | 3,798,984 | 5,010 | 6,786,862 |
| 100% | 100 | 2,000 | 40,000 | 800,000 | 9,258,268 | 11,791,584 | 5,010 | 21,054,862 |

**Interpretation and limitations:** These are arithmetic sensitivity cases, not measured or approved expected-density profiles. The same factor is applied at each WBS level, so lower-level counts compound non-linearly. The 100% case reproduces the maximum-density one-baseline calculation above. Even the 10% case is **not a whole-workbook forecast**: it excludes the other 36 physical tables, additional baseline versions, five-year history, other retained records, blank allocated sheet grids, formulas/formatting and Drive attachment bytes. The table therefore cannot establish that Google Sheets is suitable at any listed factor. It only quantifies the ten-table component under explicit assumptions.

### Sensitivity using the approved 10 baseline versions per project

The programme's approved planning input is 10 baseline versions/project. The following companion table therefore applies the same WBS occupancy factors while snapshotting every entity and all dependencies in **10 complete baseline versions per project**. This is the more relevant sensitivity for the approved baseline-volume assumption.

| Uniform WBS occupancy factor | Eight live tables (cells) | Baseline_Items rows across 50 baselines | Baseline_Items (cells) | Baseline_Dependencies (cells) | Ten-table subtotal (cells) |
|---:|---:|---:|---:|---:|---:|
| 10% | 7,168 | 3,050 | 42,714 | 50,010 | 99,892 |
| 25% | 47,818 | 40,550 | 567,714 | 50,010 | 665,542 |
| 50% | 613,968 | 557,050 | 7,798,714 | 50,010 | 8,462,692 |
| 75% | 2,982,868 | 2,713,550 | 37,989,714 | 50,010 | 41,022,592 |
| 100% | 9,258,268 | 8,422,550 | 117,915,714 | 50,010 | 127,223,992 |

This remains a ten-table subtotal only. It excludes the other 36 physical tables, progress and other retained histories, archived projects, actual allocated blank sheet grids, formulas/formatting and Drive attachment bytes. The table makes the baseline-version assumption explicit; it still cannot establish whole-workbook suitability or expected use. At 75% uniform density the ten-table component alone exceeds the 20-million-cell Sheets ceiling. At 50% it remains below that ceiling, but the omitted tables/history and allocated grid may materially change the outcome.

No density factor is adopted as expected use. The sensitivity is retained only to show that nested WBS occupancy compounds non-linearly; it is not a forecast, pass criterion or request for the user to select a percentage. Actual allocated grid dimensions and all other table/history rows must be measured in the authorized test/runtime context before an operation is allowed to grow the workbook.


## 27. Alternative-platform screening withdrawn by DEC-052 (2026-12-21)

The earlier Cloudflare Workers + D1, Supabase and Firebase desk research is retained only as historical research evidence. The user has reaffirmed the MASTER PROMPT and confirmed the Google-native stack only: Google Apps Script backend, Google Sheets database, Google Drive storage and GitHub Free source control. No alternative platform may be selected, pursued, implemented or recommended for PPCS. Do not repeat this comparison or propose migration to another platform. If Google-native free capacity is insufficient for an operation, apply the DEC-052 CAPACITY STOP policy; do not change platforms or silently reduce approved scope/history.

## 28. Document version and Drive storage stress check (2026-12-21)

The existing document design creates a new Drive file for each immutable revision. With 5 projects × 200 documents/project = 1,000 documents, 15 retained versions/document = 15,000 files. At the approved 15 MB maximum per attachment, the conditional maximum is **225,000 MB (approximately 225 GB)**. Even one 15 MB current file for each document would total approximately 15 GB.

A standard personal Google Account has up to 15 GB shared across Drive, Gmail and Google Photos, not dedicated to PPCS. Actual free headroom is unknown. At 15,000 retained version files, an average of approximately 1 MB/version consumes the entire nominal 15 GB before existing account usage, backup copies and safe headroom. This is a conditional maximum-file-size stress case, not an expected usage forecast.

The earlier Cloudflare R2 comparison is historical research only and is withdrawn under DEC-052. No external storage provider may be used or further evaluated. If existing Google Drive capacity is insufficient, stop the affected operation and notify the Administrator; do not migrate files or activate billing.

The full issue and official references are recorded in docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md section 12. DEC-047 already fixes the maximum attachment size and version-count planning assumptions; no typical file-size or normal-use version rate is approved. Do not invent one or change approved retention/limits. Apply owner-context storage preflight to each storage-consuming operation and stop if headroom is unknown or insufficient. No account/storage resource was inspected or changed.

**Gate:** Drive document storage feasibility remains OPEN and must be included in WP01-G03/G04 zero-cost architecture disposition.


## 29. Capacity input questionnaire withdrawn by DEC-052 (2026-12-21)

The proposed expected-density and alternative-platform questionnaire is withdrawn. The user directed the programme to follow the MASTER PROMPT, use only Google Apps Script, Google Sheets and existing Google Drive capacity, and stop normal application operations when an applicable hard limit is reached. Do not ask the user to approve speculative occupancy percentages or alternative platforms as a prerequisite to following this policy. Approved workload maxima and retention rules remain unchanged; they are not a guarantee that every maximum can coexist within the spreadsheet ceiling. The capacity guard must prevent PPCS from continuing beyond actual safe Google capacity.



## 30. DEC-052 Google-only capacity stop policy (2026-12-21)

PPCS remains on the MASTER PROMPT's Google-native stack only: Apps Script backend, Sheets database, Drive storage and GitHub Free source control. Alternative-platform research is withdrawn as an active direction. Operate within the actual available Google quotas and account storage; no paid services, billing, external database, hosting or storage provider.

Keep the 70%/80%/90%/95%/100% independent alerts from DEC-050. When any applicable hard operating limit is reached, enter CAPACITY STOP: cease normal operations, reject new business transactions and all state-changing/background work, fail closed with a clear stop notification, and do not retry or partially continue after a quota-exceeded response. Only a minimal static stop/status message and safe read-only Administrator diagnostics/recovery may remain available where technically possible without using the exhausted resource. Resume only after the resource is verified below its safe threshold and the stop condition is cleared through an authorized process. Never delete data or shorten retention automatically to regain capacity. If preflight measurement is unavailable, report it as unmeasured and fail closed on the first actual quota/limit error. The 95% alert should provide advance warning; the final stop must not rely on writing an alert to an already-full resource.

This is a binding design rule, not implementation/test evidence.

## 31. WP-01 Google-native capacity-stop design baseline (2026-12-21)

Added docs/architecture/WP-01_GOOGLE_NATIVE_CAPACITY_STOP_DESIGN.md. It converts DEC-050/DEC-052 into a bounded implementation contract covering measurable resources, the 70/80/90/95/100 thresholds, owner-context Drive storage checks, server-side gating, CAPACITY STOP states, quota failures, notification limitations, operation consistency, recovery authorization and source-level acceptance checks.

The key feasibility finding is that Drive storage can be measured through DriveApp only for the executing user's storage context; Apps Script does not expose a general live remaining-quota counter for every service. If the executing identity is not proven to be the owner of the PPCS storage, owner Drive headroom must be marked UNAVAILABLE. Opaque quotas must not be assigned invented percentages. A Google-level execution block may prevent custom notification/status rendering.

This is a design artifact only. No application source code was changed; no Apps Script runtime, Google account storage, workbook, deployment, test resource or production data was accessed. No test was run. WP01-G04 remains OPEN pending bounded design review and later evidence; WP-02 remains gated by the accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.


## 32. Google Account storage measurement correction for backup and capacity (2026-12-21)

DriveApp.getStorageUsed() reports bytes stored by the current user in Drive; it is not the total Google Account usage across Drive, Gmail and Photos. Google Drive API v3 about.get exposes storageQuota.usage (total usage across services), usageInDrive, usageInDriveTrash and limit. Under USER_ACCESSING, these values describe the executing user, so use them for PPCS owner headroom only when the executing identity is the designated backup owner and the API can be used without charge. Otherwise mark total account headroom UNAVAILABLE and require owner confirmation.

DriveApp File.getSize() returns 0 for Google Workspace application files. This cannot be used to estimate a native Google Sheets backup copy. Google Account storage guidance states that collaborative Google files created or edited after 1 June 2021 count toward storage. Before a backup, require owner confirmation of sufficient total free account storage; re-measure aggregate usage after copying when available. If storage is insufficient or uncertain, stop before creating the backup.

Official references:
- https://developers.google.com/apps-script/reference/drive/drive-app
- https://developers.google.com/workspace/drive/api/reference/rest/v3/about
- https://developers.google.com/apps-script/reference/drive/file#getSize()
- https://support.google.com/drive/answer/9312312

This corrects the earlier assumption that DriveApp's Drive-only usage alone could establish total account headroom. No account storage was measured and no backup/restore test was run.


## 33. WP-01 capacity-feasibility closure under DEC-052 (2026-12-21)

**User direction reaffirmed:** retain only Google Apps Script, Google Sheets, existing Google Drive and GitHub Free; do not use another platform, purchase capacity, activate billing, shorten retention or reduce approved functional scope. Notify at the approved thresholds where measurement is reliable; cease normal PPCS operations at the applicable hard limit through CAPACITY STOP.

**Evidence now sufficient for the bounded WP-01 feasibility disposition:**
- DEC-047/049/051 provide the approved planning population, WBS maxima, progress-capture rules, complete baseline snapshot rule and history/retention policy. They are not typical-use forecasts.
- The reconciled 46-table / 465-column physical schema is the sizing baseline.
- The full-density conditional stress calculation demonstrates that the approved maximum WBS density plus even one complete baseline per project exceeds the 20-million-cell Sheets ceiling before the other tables, retained histories and allocated blank grid are counted. This is a maximum-density NO-GO, not an assertion that ordinary use will reach it.
- The actual typical/average workload is not known and is not fabricated. No density questionnaire is required to close the documentary feasibility finding.
- Sheets allocated grid cells can be measured from every worksheet and projected growth can be checked before mutation. Total Google Account storage is measurable only in the verified designated-owner context through Drive API v3 about.get when available/authorized at no cost; otherwise it remains UNAVAILABLE and requires owner confirmation. DriveApp usage alone is Drive-only.
- Apps Script does not expose a general live remaining-quota counter for every service. Such quotas remain UNAVAILABLE until an authoritative quota exception. Google-level execution failure may prevent PPCS from rendering its own stop notice.
- The 70/80/90/95% notification bands and 100%/applicable hard-limit CAPACITY STOP remain controlling. Preflight must reject before first mutation if current or projected usage would reach/exceed the hard limit. No automatic retry, partial continuation, data deletion or retention reduction.

**Gate disposition:** WP01-G04 is closed as a bounded Google-native feasibility/design finding with explicit limitations. This is not a runtime performance/concurrency test, not a guarantee of a supported user/project volume, and not proof that a maximum-density workload fits. Implementation-level source checks and final integrated/live behavior remain subject to the approved WP sequence and WP-09. No live Google resource, account measurement, deployment, production data, billing or test was used in this documentary closure.
