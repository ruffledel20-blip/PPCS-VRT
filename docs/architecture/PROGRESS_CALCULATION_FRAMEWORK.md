# Selectable Progress Calculation Framework

**Work package:** WP-01 — Architecture and Database Foundation  
**Status:** Progress configuration schema correction approved by user under DEC-041; resolver behavior and remaining progress workflow policies still require WP-01 implementation and verification. Pure calculation source component `ProgressRules.gs` and an offline synthetic test harness are now prepared; they are not yet integrated with Apps Script services or approved as final workflow policy.  
**Branch:** development

## 1. Purpose

PPCS must support more than one way to measure progress. The Administrator or another explicitly authorized project configuration user can select the appropriate method for a project or individual work item. A project must not be forced to use one universal calculation method.

The selected method, its inputs, formula version, reporting date and result must be traceable. Changing a method must not silently rewrite previously reported progress.

## 2. Supported methods

### 2.1 Duration-based progress

**Purpose:** Estimate progress from working time elapsed against the planned working duration.

Proposed formula:

`Duration Progress (%) = MIN(100, Elapsed Working Duration ÷ Planned Working Duration × 100)`

- Use the applicable project calendar, including configured working weekdays and holidays.
- A completed item is 100%; a not-started item is 0%.
- The elapsed duration is measured from the recorded actual start date to the reporting date, using the project calendar. If the project has not started, elapsed duration is zero.
- Planned working duration must be positive and available. Missing/invalid dates or calendar information make the result Not calculable.
- If elapsed duration exceeds planned duration, cap the progress display at 100% and show the overrun separately. Do not imply that the work is physically complete.
- This is a time-consumption proxy, not proof of physical work completed. It must be clearly labelled and must not silently replace quantity or physical progress for Earned Value.

### 2.2 Quantity-based progress

**Purpose:** Measure physical output.

`Quantity Progress (%) = Accepted Completed Quantity ÷ Planned Total Quantity × 100`

- Planned total quantity must be greater than zero.
- Completed and planned quantities must use the same defined unit and compatible measurement basis.
- Only accepted/verified completed quantity counts where the project requires review.
- Completed quantity must be non-negative. If it exceeds the planned total, retain the actual quantity and flag an over-delivery variance; cap the progress percentage at 100% for roll-up unless an explicitly approved project rule says otherwise.
- Missing total quantity, mismatched units or invalid inputs produce Not calculable.

### 2.3 Manually entered percentage

**Purpose:** Allow an authorized user to enter a direct progress estimate.

- The value must be between 0 and 100.
- Record who entered it, when, the reporting date and any explanatory note/evidence reference.
- A submitted update may be edited only while its workflow status permits editing. Approved progress is not silently overwritten; a new correction/revision event is recorded.

### 2.4 Manually weighted progress

**Purpose:** Allow a user to assign weights to children and have their parent progress calculated using those weights.

`Parent Progress (%) = SUM(Child Progress × Child Weight) ÷ SUM(Child Weights)`

- Weights are positive values relative to siblings under the same parent; they need not total 100 because the formula normalizes them.
- The authorized user assigns and maintains the weights.
- The selected weighting basis and weight values are recorded.
- If any required child weight or child progress is missing/invalid, the parent is Not calculable. Never silently substitute equal weights.
- A manually weighted calculation may be selected at Activity, Task or other supported parent level where child items exist.

### 2.5 Automatically weighted progress

**Purpose:** Have PPCS derive child weights using a selected, documented basis, then calculate the weighted parent result.

Permitted proposed weighting bases:
- Planned working duration;
- Planned quantity, where children use a common unit and comparable quantity basis;
- Approved baseline budget, where a valid baseline and consistent currency exist;
- Equal weighting, but only when an authorized user explicitly selects it.

The system must not silently choose a basis. The selected basis, source values and resulting weights must be saved with the calculation snapshot. For duration weighting, convert child planned working durations to sibling-relative weights. For quantity weighting, all included child quantities must share a comparable unit and measurement basis. For baseline-budget weighting, require an approved baseline and one consistent currency. If the chosen basis is missing, invalid or incomparable, show Not calculable and explain why. Equal weighting is not a fallback.

## 3. Where methods can be applied

- A Project can define a default progress method and default roll-up policy for its work breakdown.
- An authorized user may override the default for a Module, Activity, Task or Sub-Task when that method is applicable.
- Leaf items may use duration, quantity or manual percentage.
- Parent items with children may use manual-weighted or automatically weighted roll-up. A parent may also use a directly assigned manual percentage only if the authorized project configuration explicitly permits overriding child-derived progress; the display must identify that it is a direct manual override.
- A Task with Sub-Tasks normally derives progress from those Sub-Tasks when a roll-up method is selected. A Task without Sub-Tasks is a leaf and can use a leaf method.
- Mixed methods are allowed across different branches. Each parent must have a clearly defined rule for combining its immediate children. Do not aggregate all descendants directly or count the same work twice.

## 4. Selection and precedence

1. Project default applies when no more specific assignment exists.
2. A valid assignment at the work-item level overrides the project default for that item.
3. A parent roll-up uses its own selected aggregation method and immediate child results.
4. A more specific assignment must not silently change the method or historical result of a parent already reported.
5. Method changes create a new configuration version with effective date, author, reason and audit event. Existing progress history retains the method and formula version used at that time.
6. Only users granted the relevant progress-configuration permission may change methods, weighting bases or weights. Ordinary progress entry permission does not automatically grant configuration authority.

## 5. Proposed calculation data model

### Progress_Method_Catalog
A controlled catalogue of supported methods and versions.

Fields: Method_Code, Method_Name, Method_Category (Leaf or Rollup), Formula_Version, Required_Inputs, Description, Is_Active. The catalogue version key is (`Method_Code`, `Formula_Version`); Method_Code identifies the stable method family and Formula_Version identifies an immutable formula definition.

### Progress_Method_Assignments
Stores the selected method and configuration for a project or work item.

Fields: Assignment_ID, Project_ID, Target_Type (Project, Module, Activity, Task, Sub_Task), Target_ID (blank for Project defaults), Assignment_Scope (LEAF_DEFAULT, ROLLUP_DEFAULT, ENTITY_OVERRIDE), Method_Code, Formula_Version, Weight_Basis (Manual, Duration, Quantity, Baseline_Budget, Explicit_Equal), Effective_From, Effective_To, Configuration_Version, Status, Configured_By, Configured_At, Change_Reason.

### Progress_Observations
Stores dated inputs supplied or confirmed by users.

Fields: Observation_ID, Project_ID, Entity_Type, Entity_ID, Reporting_Date, Observation_Status (Draft, Submitted, Approved, Rejected, Superseded), Manual_Percentage, Planned_Quantity, Completed_Quantity, Quantity_Unit, Actual_Start_Date, Actual_Finish_Date, Evidence_Reference, Entered_By, Entered_At, Reviewed_By, Reviewed_At, Supersedes_Observation_ID, Note.

Only the input fields relevant to the selected method are required. The server validates the method-specific inputs and does not trust browser-supplied calculated results.

### Progress_Calculation_History
Append-only record of each calculated or approved progress result.

Fields: Calculation_ID, Project_ID, Entity_Type, Entity_ID, Reporting_Date, Method_Code, Formula_Version, Configuration_Version, Result_Percentage, Calculation_Status (Calculated, Not_Calculable, Overridden), Weight_Basis, Input_Snapshot, Child_Result_Snapshot, Calculated_By_or_System, Calculated_At, Source_Observation_ID, Explanation.

Input and child snapshots must preserve enough information to reproduce the result later. Do not store credentials or sensitive identity tokens in these fields.

## 6. Validation and display rules

- Percentage results are displayed from 0 to 100. Store numeric values, not formatted text.
- Display the selected method beside the result (for example, “68% — Quantity-based”).
- Display Not calculable with a plain-language reason when required data is missing or invalid.
- Distinguish physical progress from duration consumed and from financial performance.
- Keep planned quantity, completed quantity, planned duration, elapsed duration, weights and budget as distinct measures.
- Preserve original submitted/approved observations and calculation snapshots. Corrections create traceable new events.
- Completed status produces 100% only when the completion transition is authorized and recorded; status cannot be used to bypass approval or evidence rules.
- Blocked status does not automatically erase valid recorded progress.
- Cancelled scope is excluded from active roll-up only after approved scope change; retain its history and baseline snapshot.
- Round only for display; retain adequate precision internally.
- Never calculate a parent by summing all descendants. Use immediate children once.

## 7. Relationship to Earned Value

- Earned Value (EV) requires a defensible physical-progress result for each leaf cost account.
- Quantity-based and validated manual physical percentage are suitable candidates for EV.
- Duration-based progress is a time-consumption proxy and must be visibly identified. Do not use it for EV by default unless the project explicitly selects it and accepts the limitation.
- Parent weighted progress is a reporting roll-up. Do not add parent EV to child EV.
- If a selected method is unsuitable for EV, report the progress result but mark EV as unavailable for that cost account rather than inventing a conversion.

## 8. Non-live examples

**Quantity:** 60 accepted units ÷ 100 planned units = 60% progress.

**Manual weights:** Child A is 50% complete with weight 60; Child B is 25% complete with weight 40. Parent = (50 × 60 + 25 × 40) ÷ 100 = 40%.

**Automatic duration weights:** Two children have valid planned working durations of 6 and 4 days. Their weights are derived as 60 and 40. If their progress is 50% and 25%, parent progress is 40%.

**Not calculable:** If a selected automatic budget-weighted method has no approved baseline budget for one required child, the parent is Not calculable. The system must not substitute equal weights.

These are illustrative design examples, not live test evidence.

## 9. Recommended initial policy (proposed; not yet user-approved)

To keep the first release understandable while retaining flexibility, the following defaults are recommended:

1. **Parent manual override:** Permit a direct manual percentage on a parent with children only when an authorized user explicitly selects the Manual Override method, supplies a reason, and the system preserves the child-derived result separately. Show a visible Override label. A direct override must not erase or modify child progress history.
2. **Initial automatic weighting bases:** Enable planned working duration, comparable planned quantity, approved baseline budget and explicitly selected equal weighting. Require the basis to be selected; never fall back automatically. Budget weighting requires one currency and an approved baseline. Quantity weighting requires comparable units.
3. **Quantity review:** Require a review/approval step by default before submitted completed quantities become accepted progress. An authorized project configuration may disable this requirement for a project where the work measurement is objectively captured and the Administrator accepts that control choice. Preserve submitter and reviewer history.
4. **Duration progress:** Treat duration progress as schedule/time-consumption information only in the initial release. Do not use it to calculate EV. Physical EV uses an eligible physical-progress method at a leaf cost account.
5. **Cancelled and incomplete children:** Exclude cancelled scope only after an approved scope change. Until then, retain it in scope and flag the cancellation. If an included child lacks a valid result or required weight, the parent is Not calculable with the missing item identified; do not silently omit it or substitute a value.

These are design recommendations to be reviewed during WP-01. They are not user-confirmed decisions and must not be implemented as final policy until accepted.

## 10. Synthetic verification cases

The companion document `docs/architecture/WP-01_PROGRESS_CALCULATION_VERIFICATION_CASES.md` contains positive arithmetic cases, invalid-input cases, calendar boundaries, mixed-method roll-ups and Earned Value safeguards. These are design-level expected results only, not executed application tests or live validation.


## 11. Initial source component — calculation boundary

`ProgressRules.gs` implements pure calculation functions for duration, quantity, manual percentage, manual weighted roll-up and automatic weighted roll-up. It returns either a calculated numeric percentage with explanation and relevant overrun/child-weight snapshot, or `NOT_CALCULABLE` with a reason. Duration inputs are whole working-day counts supplied by a trusted calendar service; this file does not calculate dates or holidays. Automatic weighting requires an explicitly supplied basis (`Duration`, `Quantity`, `Baseline_Budget` or `Explicit_Equal`); it never chooses equal weights as a fallback. Quantity and budget weighting require comparable units/currency. Parent calculations use only the immediate child list supplied by the caller.

The component is deliberately limited to arithmetic and validation. It does not authenticate/authorize, read/write Sheets, resolve effective assignments, approve quantity observations, decide cancellation treatment, apply parent direct override, determine EV eligibility, create IDs, persist immutable snapshots or append audit events. A future server-side service must load authoritative inputs, enforce scope/permission/workflow, acquire suitable locks, re-read data and persist calculation history. Browser-supplied percentages, weights, child IDs or financial values must not be trusted.

The initial policy in section 9 remains proposed and is not silently promoted to approved policy by the existence of this helper. Test source: `poc/progress/ProgressRules.test.js`; instructions: `poc/progress/README.md`. Twenty-eight synthetic cases were executed against the helper in an isolated JavaScript runtime and passed. The Node CLI harness and Apps Script runtime have not yet been executed.


## 12. Configuration resolution — approved schema correction (DEC-041, 2026-12-21)

A review of the existing logical schema and physical column register found that the current `Progress_Method_Assignments` shape cannot safely represent all configuration behavior described in this framework:

1. It has one `Method_Code` per target, but the project needs separate defaults for leaf items and parent roll-ups. A single Project-level assignment cannot represent both defaults without ambiguity.
2. The catalogue contains `Formula_Version`, and calculation history records the version used, but an assignment does not pin the formula version it selected. A later catalogue update could otherwise change the formula used by an existing active assignment.
3. `Configuration_Version` is described as sequential per target, but once a Project has two defaults it must be sequential within the specific configuration purpose, not shared ambiguously.

### Approved minimal logical correction

Add two fields to `Progress_Method_Assignments`:

- `Assignment_Scope` (enum): `LEAF_DEFAULT`, `ROLLUP_DEFAULT`, or `ENTITY_OVERRIDE`.
- `Formula_Version` (text): the exact formula version selected from the method catalogue when this assignment version is created.

Clarify the catalogue key:

- `Method_Code` identifies the stable method family (for example, `DURATION` or `AUTOMATIC_WEIGHTED`).
- The unique catalogue key becomes (`Method_Code`, `Formula_Version`), allowing a new formula version without rewriting the old one.
- An assignment must reference an existing method/version pair. A new version must not silently alter an existing assignment.

Assignment target rules:

- A Project default has `Target_Type=Project`, blank `Target_ID`, and scope either `LEAF_DEFAULT` or `ROLLUP_DEFAULT`. This permits two independent project defaults.
- An item-specific override has the exact WBS `Target_Type` and `Target_ID`, with scope `ENTITY_OVERRIDE`. It applies only to that item; it does not silently cascade to descendants.
- `Configuration_Version` increments within (`Project_ID`, `Target_Type`, `Target_ID`, `Assignment_Scope`).
- Active effective-date ranges are inclusive and must not overlap for the same project/target/scope. A new version must close or supersede the prior range without rewriting calculation history.
- A resolver uses an item-specific override first. Otherwise, it selects the Project's leaf or roll-up default based on the item's server-resolved WBS shape. A parent uses only its immediate children. A Project-level result uses the roll-up default.
- Leaf methods are Duration, Quantity and Manual Percentage. Parent methods are Manual Weighted and Automatic Weighted. A parent direct manual override remains excluded from implementation until its separate policy proposal is approved.
- If the required assignment, method/version pair, effective date or WBS shape is missing or ambiguous, return Not calculable with a reason. Never guess a method or weighting basis.

The existing physical register and `SetupDatabase.gs` remain unchanged pending acceptance of this proposal. Do not add these fields to the live database or create a migration on the strength of this design note alone. Once accepted, update the logical schema, physical register, initializer and consistency harness together, then verify the exact table/header counts.

### Required non-live verification

The configuration resolver must test: both independent Project defaults; item override precedence; correct leaf/parent default selection; Task leaf versus Task with Sub-Tasks; date boundaries; gaps and overlapping active assignments; duplicate versions; inactive/draft/superseded rows; inactive or missing formula versions; wrong-project and wrong-target IDs; unsupported method/category combinations; and historical version pinning. It must use only server-loaded WBS and assignment records. No browser-supplied target shape, project ID, method, formula version or effective date may be trusted.

The user approved this schema correction. The physical column register and SetupDatabase.gs have been updated together. Resolver implementation, repeatable synthetic tests, and any development-workbook migration remain WP-01 work. WP-01 remains open and WP-02 remains gated.


### Physical implementation status after DEC-041

The canonical physical register and root `SetupDatabase.gs` now include `Assignment_Scope` and `Formula_Version` in `Progress_Method_Assignments`. The expected schema is 44 tables and 446 ordered columns. Existing workbooks created before this source change will not gain the two columns automatically merely because the source changed; a controlled development-only migration is required and must preserve all existing rows. Do not run the revised initializer against an older workbook until the migration/backup path is defined and explicitly selected.


## 13. Progress configuration resolver source component

`ProgressConfigurationRules.gs` resolves an effective assignment using the approved schema. The caller supplies a project ID, entity type/ID, reporting date normalized to `YYYY-MM-DD`, authoritative `hasChildren` value for WBS entities, and trusted server-loaded assignment/catalogue rows. Project results use the Project ROLLUP_DEFAULT. WBS items use an exact ENTITY_OVERRIDE first; otherwise a server-derived parent uses ROLLUP_DEFAULT and a leaf uses LEAF_DEFAULT. An override applies only to the exact item and never cascades.

The resolver requires exactly one active assignment effective on the reporting date for the selected scope. It rejects overlapping candidates, malformed effective periods, missing assignments, missing/duplicate method-version catalogue keys, unsupported method families, formula-version gaps, invalid configuration version values and method-category/target-shape mismatches. Effective start/end dates are inclusive. Manual weighted roll-up requires `Weight_Basis=Manual`; automatic weighted roll-up requires an explicitly supported basis. Formula versions are returned in the resolved snapshot and are never inferred from the current catalogue version.

The catalogue `Is_Active` flag controls whether a method/version may be newly assigned. An already-active assignment may continue to use its pinned formula version while that catalogue version remains present; deactivating a catalogue entry must not silently invalidate existing calculations or rewrite history. Assignment status must be Active and effective on the reporting date.

The helper does not read/write Sheets, authorize users, create assignments, enforce sequential version writes, acquire locks, validate every cross-table relationship, persist audit/history, calculate progress, or migrate an existing workbook. The future service must perform those duties, derive WBS shape from trusted records, and re-read/validate under a lock before writes. Synthetic test source is `poc/progress-configuration/ProgressConfigurationRules.test.js`; 24/24 cases passed in an isolated JavaScript runtime. The Node CLI harness and Apps Script/Sheets integration have not been executed.



## Controlled progress configuration assignment writes (WP-01)

The approved assignment key is `Project_ID + Target_Type + Target_ID + Assignment_Scope`. A new assignment receives the highest existing `Configuration_Version` for that exact key plus one. Existing versions are retained; history is never renumbered. The method catalogue entry must exist exactly once for the selected (`Method_Code`, `Formula_Version`) pair and must be active for a new assignment.

Project defaults use `Target_Type=Project`, blank `Target_ID`, and either `LEAF_DEFAULT` or `ROLLUP_DEFAULT`. WBS item assignments require an exact nonblank target ID and `ENTITY_OVERRIDE`. The selected method category must match the Project default scope or the target's server-derived immediate-child shape. A Sub-Task cannot be treated as a parent.

Effective dates are inclusive. A proposed active period that overlaps an active assignment for the same exact key is rejected unless the caller explicitly identifies the one prior assignment to close. The prior period is closed on the calendar day before the new assignment's `Effective_From`; the old row remains Active for its earlier historical dates. The planner rejects ambiguous/multiple overlaps and retroactive replacements (new start on or before the old start). Corrections to historical periods require a separately designed and approved correction process; no automatic rewrite is allowed.

A change to method, formula version or weighting basis requires `Change_Reason`. The planner returns a new assignment row plus explicit prior-row close instructions, and does not mutate inputs or persist either change.

Source: `ProgressConfigurationWriteRules.gs`; synthetic harness: `poc/progress-configuration/ProgressConfigurationWriteRules.test.js`. Thirty-four synthetic cases passed in an isolated JavaScript runtime. The planner is pure and does not read/write Sheets, authorize users, verify cross-project target ownership, acquire locks, append audit history or guarantee atomic persistence. The future server service must authorize the actor, validate target ownership, acquire a lock, reload rows and catalogue under the lock, verify the expected prior end date, apply the close and insert with recovery handling, and append an audit event. Node CLI, Apps Script, Sheets integration and live validation remain untested; live validation remains reserved for WP-09.



### Server-side persistence contract

The service-level sequence for configuration changes is specified in `docs/architecture/PROGRESS_CONFIGURATION_PERSISTENCE_CONTRACT.md`. The browser supplies business inputs only; identity, actor, project/target ownership, permission, child shape, catalogue rows, assignment ID, version, status and timestamp are resolved by the server. The service acquires a script-wide lock, reloads authoritative rows under the lock, and uses the pure write planner.

Because Sheets has no multi-row transaction, the contract stages a new row as Draft, closes only the explicitly identified prior period when necessary, then activates the new row and appends a committed Security_Audit event. Prepared/committed/failed events are tied by Correlation_ID. Recovery is fail-closed and never silently restores or overwrites unexpected data. The script lock does not prevent direct spreadsheet editors from bypassing application controls; this remains an explicit limitation of the Anyone-with-link Editor design.



The recovery decision helper `ProgressConfigurationRecoveryRules.gs` classifies a prepared transaction from fresh authoritative rows into a safe next action or Manual Review. It is a pure decision component only; the service must hold the script lock, reload rows and then execute the recommendation. See `docs/architecture/PROGRESS_CONFIGURATION_PERSISTENCE_CONTRACT.md`. The dedicated configuration permission is `Feature_Code=PROGRESS` + `Action_Code=CONFIGURE`, with the actual Permission_ID resolved from the catalogue and project scope enforced.
