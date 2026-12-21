# WP-01 — Project Calendar and Scheduling Design

**Status:** Proposed design for review; not approved for implementation  
**Work package:** WP-01 — Architecture and Database Foundation  
**Scope:** Project working calendars, date calculations, schedule dependencies and baseline consistency  
**Testing boundary:** Examples are synthetic design checks only. No live testing is performed in WP-01.

## 1. Purpose and principles

This document completes calendar and scheduling rules that were only partly defined in the initial schema.

The design must:
- use an explicitly selected project calendar; never assume a default working week or silently move dates;
- distinguish working duration from elapsed calendar time;
- preserve the exact calendar version used by an approved baseline;
- calculate schedule dates on the server from validated inputs;
- prevent circular dependencies and inconsistent schedules;
- remain understandable and maintainable;
- avoid paid libraries, APIs or services.

The target hierarchy remains **Project → Module → Activity → Task → Sub-Task**. Schedule relationships may connect eligible Activities, Tasks, Sub-Tasks and Milestones, but must not create a second hierarchy.

## 2. Project calendar

Each project must have an explicitly configured calendar before working-day duration can be calculated.

A calendar version contains its project and calendar identifiers, sequential version number, selected working weekdays, working hours per day, named time zone (IANA identifier), effective date and status, plus dated holidays and project-specific closures.

A calendar version is immutable once activated or referenced by an approved baseline. To change working days, hours, holidays or time zone, create a new version. Existing baselines and historical calculations continue to use their captured version. New or revised planning uses the newly selected version.

A project may have one current active calendar version for new planning. Draft versions may be prepared without affecting current schedules. Activation must be authorized and audited. The system must not silently re-date existing tasks when a calendar changes; it must show the impact and require an authorized user to accept a schedule recalculation.

Holiday dates override ordinary weekday settings. Duplicate holiday dates in one calendar version must be rejected. A holiday on a weekday that is already non-working is valid but has no additional effect.

### Calendar configuration validation

- At least one working weekday is required.
- Hours per working day must be greater than zero and within a safe range; proposed initial range is 0.25 to 24.
- Time zone is required and must be a recognized IANA time-zone identifier.
- A calendar version belongs to exactly one project.
- Calendar version numbers are unique and sequential within a project.
- The same date cannot be entered twice in one version's holiday list.
- A project without an active calendar cannot use working-day duration calculations or submit a baseline that requires them.

## 3. Date, time and duration conventions

Store date-only schedule fields as calendar dates in YYYY-MM-DD form, not as UTC timestamps. Store event timestamps (creation, approval, audit) in UTC. Convert timestamps for display using the user's chosen display time zone; schedule calculations use the project's calendar time zone.

A working day is a date that is one of the calendar's selected working weekdays and is not listed as a holiday or closure in that calendar version.

**Working duration** counts eligible working time under the project calendar. **Elapsed calendar duration** measures passage of calendar time and includes weekends and holidays. These are different measures and must be labelled separately.

For the initial release:
- Schedule start and finish are date-only values.
- A one-working-day activity starts and finishes on the same working date.
- Planned working duration is an integer count of working days, inclusive of both start and finish.
- A duration of zero is reserved for a milestone, not an ordinary Task or Sub-Task.
- Partial-day durations and hour-level task scheduling are deferred. Hours_Per_Day is retained for future capacity calculations, but the first scheduling engine uses whole working days.
- A date on a non-working day is invalid for a planned start or finish. Do not automatically move it to the next working day.
- A finish date earlier than the start date is invalid.
- Missing dates or duration remain missing; the engine must not invent them.

If start date and working duration are supplied, finish date is calculated by counting the start date as working day 1. If start and finish dates are supplied, duration is calculated by counting working dates inclusively. If finish and duration are supplied, start is calculated backwards using the same inclusive convention. If all three are supplied, validate that they agree and reject inconsistent values rather than choosing one silently.

## 4. Dependency types and calculation

The four standard relationship types are supported:
- **FS — Finish-to-Start:** successor cannot start before predecessor finishes.
- **SS — Start-to-Start:** successor cannot start before predecessor starts.
- **FF — Finish-to-Finish:** successor cannot finish before predecessor finishes.
- **SF — Start-to-Finish:** successor cannot finish before predecessor starts.

Dependencies are directional. A predecessor and successor must be different eligible records in the same project. A record cannot depend on itself. Duplicate active dependency definitions for the same predecessor, successor and relationship type must be rejected unless a later design defines a legitimate distinct case.

For the first implementation, dependency lag is an integer number of project working days. Positive lag delays the successor relationship date; zero means no gap; negative lag (lead) is not supported initially and must be rejected.

The relationship constraint is evaluated using the project calendar. The successor's planned dates must satisfy the constraint; a dependency change does not silently move dates. The system reports the conflict and offers a controlled reschedule action for an authorized user. The reschedule action must show proposed date changes and require confirmation before saving.

For date arithmetic, the relationship target is derived from the predecessor's relevant start or finish date, then lag is applied by counting working days after that date:
- lag 0: target date is the predecessor relationship date;
- lag 1: target is the next working date after the predecessor relationship date;
- lag N: target is the Nth working date after it.

The successor's relevant date (start for FS/SS, finish for FF/SF) must be on or after the calculated target. This is a minimum constraint; it does not require the successor to start or finish exactly on that date.

For FS, successor start must be on or after predecessor finish plus lag. For SS, successor start must be on or after predecessor start plus lag. For FF, successor finish must be on or after predecessor finish plus lag. For SF, successor finish must be on or after predecessor start plus lag.

## 5. Dependency and schedule validation

Before saving an active dependency:
- verify both records exist and belong to the same project;
- verify both record types are eligible;
- reject self-dependency;
- reject a cycle by checking whether the proposed successor already reaches the proposed predecessor through active dependencies;
- verify the relationship does not create a direct date contradiction;
- verify lag is a whole number greater than or equal to zero;
- retain who created, changed, activated or removed the dependency and when.

The initial release uses a simple network of eligible schedule records. Dependencies between a parent and its own descendant are not allowed because they can duplicate hierarchy logic or create misleading constraints. Dependencies between sibling items or across different branches of the same project are allowed if cycle and date checks pass.

Removing a dependency is a controlled, audited status change; historical dependency records are retained.

## 6. Parent dates and summary scheduling

Parent dates are summaries of their immediate scheduled children, not separately scheduled work:
- parent planned start = earliest valid child planned start;
- parent planned finish = latest valid child planned finish;
- parent actual start = earliest recorded child actual start;
- parent actual finish = latest recorded child actual finish only when all required active children are complete and have valid actual finishes.

A parent with no eligible children has no derived dates and must not be assigned fabricated dates. A parent with incomplete child date information is marked as partially defined; do not silently ignore missing child dates when reporting schedule completeness.

Parent summary duration is the count of working days from the earliest child start through the latest child finish under the applicable calendar. It is a span, not the sum of child durations; overlapping work must not be added twice.

Parent dates are derived and read-only in the normal interface. To change a parent summary, change its children or the applicable dependency schedule, not the derived parent fields.

## 7. Actual dates and progress

Actual start and actual finish are recorded facts, not automatically generated from planned dates. Actual start cannot be after actual finish. A completed Task or Sub-Task must have a valid actual finish; if actual dates are unavailable, flag missing evidence rather than fabricate a date.

Duration-based progress remains a time-consumption proxy as already defined in the progress framework. It must not be represented as physical completion and must not automatically qualify for Earned Value. The calendar version used for a duration-progress calculation must be recorded with the calculation snapshot.

## 8. Baseline and calendar changes

An approved baseline freezes work-item planned start and finish, planned working duration and its unit, dependency definitions and lag values relevant to the baseline, project calendar ID and exact calendar version, and project time zone and applicable calendar configuration.

The baseline snapshot must preserve enough information to reproduce the planned schedule and time-phased PV calculation later. Changes to the live calendar, live dependencies or live schedule must not rewrite approved baseline values.

When a new calendar version is activated, existing live schedule dates remain unchanged until an authorized reschedule is confirmed. The user must be shown affected records and proposed date changes. Historical baselines remain tied to their original calendar versions.

## 9. Critical path and scope boundary

Critical-path calculation is not required to finalize this foundational calendar design. The initial implementation should first provide valid dependency constraints, cycle detection, forward date calculations and clear conflict reporting. Critical-path calculation may be added only after a separate design confirms treatment of multiple calendars, constraints, milestones and actual progress. Do not display a critical path indicator unless the calculation is implemented and verified.

Resource leveling, partial-day scheduling, multiple calendars within one project, recurring shifts, split work periods, negative lag, automatic date shifting and probabilistic scheduling are deferred.

## 10. Synthetic design checks (not executed application tests)

| ID | Setup | Expected result |
|---|---|---|
| CAL-01 | Monday–Friday calendar; no holidays; 5 working-day task starts Monday | Finish Friday; duration 5 working days |
| CAL-02 | Same calendar; 1 working-day task starts Friday | Finish Friday |
| CAL-03 | Monday–Friday; Monday is a holiday; 2-day task starts Friday | Finish Tuesday; Monday is skipped |
| CAL-04 | Saturday start under Monday–Friday calendar | Reject; do not move start automatically |
| CAL-05 | Start Monday, finish Friday, Monday–Friday calendar | Duration 5 working days |
| CAL-06 | Start Monday, duration 3 working days | Finish Wednesday |
| CAL-07 | FS predecessor finishes Friday, lag 0 | Successor may start Friday or later under the stated minimum-date rule |
| CAL-08 | FS predecessor finishes Friday, lag 1 | Successor must start Monday, assuming Monday is working |
| DEP-01 | SS predecessor starts Tuesday, lag 0 | Successor start must be Tuesday or later |
| DEP-02 | FF predecessor finishes Thursday, lag 1 | Successor finish must be Friday or later, if Friday is working |
| DEP-03 | SF predecessor starts Wednesday, lag 0 | Successor finish must be Wednesday or later |
| DEP-04 | Dependency proposes a path back to its predecessor | Reject as circular |
| DEP-05 | Dependency connects records in different projects | Reject |
| DEP-06 | Negative lag supplied | Reject in initial release |
| SCH-01 | Parent children start Monday and Wednesday, finish Friday and next Tuesday | Parent span is Monday through next Tuesday; count working days once, not sum of child durations |
| SCH-02 | Calendar version changes after baseline approval | Historical baseline and PV calculations continue using original version |
| SCH-03 | Calendar changes while live tasks exist | Keep dates unchanged; show impact and require confirmed rescheduling |

These examples are expected outcomes for design review only. They have not been run against application code.

## 11. Data model implications

The existing Project_Calendars, Project_Holidays, Dependencies, Tasks, Sub_Tasks and Baseline_Items entities remain the starting point. Before implementation, add or confirm:
- Time_Zone on each calendar version;
- Effective_From and Effective_To or an equivalent controlled activation history;
- immutable calendar-version identity on every baseline;
- dependency creation/update/removal audit fields or a dedicated dependency event history;
- baseline snapshot fields for dependency relationship and lag;
- a clear whole-working-day unit for initial Planned_Duration.

Do not create separate calendar tables for each schedule entity. One project calendar version governs the initial schedule.

## 12. Approved initial scheduling conventions — DEC-033 (2026-12-21)

The user confirmed all seven initial scheduling conventions recorded in DEC-033. They are approved requirements, replacing the former open questions in this section:

1. Planned duration is measured in whole working days, with inclusive start and finish counting. A one-working-day item begins and finishes on the same working date.
2. Reject planned start or finish dates that fall on non-working dates under the applicable calendar. Never auto-shift them.
3. Use one active project calendar version for new planning in a Project at a time. Preserve prior versions and retain the exact calendar version used by existing schedules and approved baselines.
4. Support FS, SS, FF and SF relationships. Lag is zero or a positive whole number of working days; negative lag/lead is not supported in the initial release.
5. A dependency change must not automatically move successor dates. Show the constraint/schedule impact and require an authorized, explicit rescheduling confirmation before changing dates.
6. Derive parent start and finish dates from immediate children. Parent duration is the overall working-day span between those dates, counting the project calendar once, not the sum of child durations.
7. Defer critical-path calculation until the basic scheduling engine has been implemented and verified. Any later critical-path feature requires separate design and verification, including calendars, constraints, milestones and actual-progress treatment.

**Implementation boundary:** approval closes the business-design questions only. It does not prove that schedule calculation, date validation, dependency impact preview, controlled rescheduling, calendar version selection or parent roll-up is implemented. These require server-side implementation and synthetic verification. Live/integrated validation remains reserved for WP-09.


## 13. Confirmed calendar effective-period rule (DEC-028, 2026-12-21)

The user confirmed that calendar versions should align with the Project Schedule. Each calendar version therefore has an inclusive `Effective_From` and `Effective_To`. The end date may be blank only for the current open-ended version. Versions for one project must not have overlapping effective periods; do not leave an uncovered period for schedule dates that require a project calendar. When a successor version becomes effective, close the previous version at the agreed transition boundary. Each schedule calculation and baseline must retain the exact calendar-version ID used, and that version's effective period must cover the schedule dates it governs. Calendar changes never silently move live schedule dates or rewrite approved baselines.

This resolves the effective-period representation decision only. Other proposed scheduling conventions in this document remain subject to their own design review.


## 14. Confirmed dependency duplicate and direction rules (DEC-032, 2026-12-21)

Within one Project, the dependency uniqueness key is the directed predecessor endpoint (type + ID), directed successor endpoint (type + ID), and Relationship_Type. Lag_Days is deliberately excluded from the key.

- Reject a second active dependency with the same directed endpoints and relationship type, even when the proposed Lag_Days differs.
- To change lag, update the existing dependency through an authorized server-side operation. Validate the new lag and resulting schedule constraints, then record the change in dependency audit/event history.
- The reverse direction is a different directed edge and is not a duplicate of the forward edge.
- Before accepting any new or updated edge, run cycle detection against the resulting project dependency graph. Reject self-links, cross-project links, invalid endpoint types, ancestor/descendant-invalid links and any edge that creates a cycle.
- Concurrent creates must not bypass the duplicate check. The application must serialize or otherwise safely coordinate the uniqueness check and write, and must recheck the graph before commit. Google Sheets does not provide a native unique constraint or graph-cycle constraint.

### Additional synthetic dependency checks (design expectations only; not executed)

| ID | Setup | Expected result |
|---|---|---|
| DEP-07 | Same project, same directed predecessor/successor and relationship type, same lag | Reject second dependency as duplicate |
| DEP-08 | Same project, same directed predecessor/successor and relationship type, different lag | Reject second dependency; change lag by updating the existing record |
| DEP-09 | Reverse-direction edge with no resulting cycle | Treat as a distinct edge and allow only if all other validations pass |
| DEP-10 | Reverse-direction or other edge that closes a path into a cycle | Reject the edge as circular |
| DEP-11 | Two concurrent create requests for the same directed endpoints and relationship type | At most one active dependency is created; the other request receives a duplicate/conflict result |

DEC-032 confirms the business rule only. These expected outcomes have not been executed against application code; server-side enforcement, concurrency handling and synthetic verification remain WP-01 work.


## 15. Dependency validator source preparation (WP-01, 2026-12-21)

Added `DependencyRules.gs` as a pure server-side validation helper and
`poc/dependency-rules/DependencyRules.test.js` as an offline synthetic test
harness. The helper accepts a candidate dependency, current dependency rows and
server-derived endpoint metadata. It checks:

- eligible endpoint types (Activity, Task, Sub_Task and Milestone);
- existence and same-Project_ID scope of both endpoints;
- self-links and WBS parent/descendant links;
- FS/SS/FF/SF relationship type and non-negative whole-day lag;
- DEC-032 duplicate uniqueness, excluding Lag_Days;
- update-by-existing-Dependency_ID semantics; and
- cycle creation, including reverse-direction and multi-edge paths.

Cycle detection uses an iterative graph traversal rather than recursive calls,
to avoid unnecessary call-stack growth on larger project graphs.

**Integration boundary:** this helper does not read or write Sheets, authenticate
or authorize users, calculate schedule dates, apply project-calendar lag, or
write audit events. Its `Ancestors` metadata must be built by the trusted
server from the validated WBS parent chain; never accept it from the browser.
The eventual create/update service must perform permission and workflow checks,
then re-read the relevant rows and run validation inside a concurrency-safe
server-side critical section before writing. A pure validator alone cannot
prevent two simultaneous requests from passing against the same old snapshot.

**Offline synthetic check:** the Node.js test harness uses only built-in modules
and synthetic records. The expected test result is recorded in the WP-01
tracking and exit-audit evidence after execution. This is not a live test,
Google-resource test, security proof, integration test or WP-09 acceptance.

## 16. DEC-033 implementation and verification notes (2026-12-21)

The approved rules in Section 12 are binding for the initial release. Implementation must additionally preserve the following safeguards:

- Resolve every working-day calculation against the applicable, versioned Project calendar and its time zone/holidays; never substitute a system-wide assumed work week.
- Validate supplied start, finish and duration together. If they conflict, return a clear validation error rather than choosing one silently.
- A dependency constraint impact preview is informational until an authorized user confirms a reschedule. Confirmation must identify the affected items and proposed date changes; persist the actor, time, before/after values and reason/confirmation in audit history.
- A dependency create/update can be saved without moving dates only when the resulting schedule remains in a valid state under the approved rules, or when the workflow explicitly records an authorized unresolved scheduling conflict. The exact conflict-handling workflow still requires design.
- Parent dates and duration are calculated from immediate children and the calendar version applicable to the parent schedule. Missing or invalid child dates must produce a clear not-calculable/validation state, not a guessed date.
- A single active calendar for new planning does not authorize rewriting historical calendar versions, existing approved baselines or prior calculation snapshots.
- Critical-path calculations, resource leveling, partial-day scheduling, multiple simultaneous calendars within one Project, negative lag, automatic date shifting and probabilistic scheduling remain deferred.

**Verification status:** DEC-033 is a confirmed design decision. No schedule engine test, Apps Script test, Google Sheets test, integration test or live test was performed by recording this decision.


## 17. Pure schedule-rules helper preparation (WP-01, 2026-12-21)

Added root-level `ScheduleRules.gs` and the offline harness in `poc/schedule-rules/`. The helper validates inclusive whole-working-day schedules, derives missing start/finish from a date and duration, rejects inconsistent inputs and non-working dates, checks calendar effective periods, assesses FS/SS/FF/SF constraints without moving dates, and derives parent summaries from immediate children.

The trusted server adapter supplies the correct calendar version, holidays, effective period, normalized `Working_Weekdays` (ISO Monday=1 through Sunday=7) and server-derived `Project_ID`. Dependency records and both endpoint schedules must match that Project; the helper checks this scope and requires a positive whole-number Calendar_Version. The weekday array is an in-memory adapter representation of stored `Working_Days`, not a new database field. Never trust browser-supplied calendar or Project scope. Milestone adapters map the authoritative forecast date to both schedule endpoints.

**Schema boundary:** Tasks/Sub_Tasks currently store planned start/finish but no persisted `Planned_Duration`; Modules/Activities do not currently store planned date fields. The helper calculates duration and parent summaries in memory only. This work does not add or authorize stored columns. Resolve the persistence/derived-field design before integration. The helper does not implement calendar activation, schedule writes, authorization, concurrency locks, impact-confirmation workflow or audit history.

**Node.js evidence:** `node poc/schedule-rules/ScheduleRules.test.js` is the offline test command. The 31 synthetic cases passed in the isolated Node.js test run during preparation. This is not Apps Script, Sheets, security, integration, concurrency, production or WP-09 live-test evidence.


## 18. Schedule value persistence recommendation (2026-12-21)

To avoid unnecessary database columns, the recommended implementation is to treat live `Planned_Duration` as a derived/transient value: users may enter a start plus duration (or finish plus duration), the server calculates the missing date, and the live Task/Sub_Task records retain the existing `Planned_Start` and `Planned_Finish` fields only. Duration is recalculated from the selected calendar version when displayed or used in calculations.

Module and Activity schedule summaries should likewise be calculated from their immediate children when requested; do not add stored parent planned-date columns. The existing `Baseline_Items` snapshot already has `Planned_Duration`, so the approved baseline can retain the duration calculated at snapshot time together with its start/finish and exact calendar-version reference.

This is an implementation recommendation, not a new user-approved business decision. Keep it as the no-schema-change approach unless later evidence demonstrates a necessary requirement for stored live duration or parent dates; any proposed column addition must first be reconciled and explicitly reviewed.
