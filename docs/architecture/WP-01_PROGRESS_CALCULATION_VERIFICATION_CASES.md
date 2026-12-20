# WP-01 Progress Calculation — Synthetic Verification Cases

**Work package:** WP-01 — Architecture and Database Foundation  
**Status:** Non-live design verification cases; not live or integrated test evidence.  
**Branch:** development  
**Purpose:** Check arithmetic, input validation, weighting and mixed-method roll-ups before WP-01 exit.

## 1. Verification rules

1. Calculations use the method, formula version, configuration version and reporting date recorded for the result.
2. The server recalculates results from validated inputs. A percentage sent by the browser is never trusted as the calculation result.
3. Store sufficient decimal precision; round only for display.
4. A missing or invalid required input produces **Not calculable** with a reason. Do not guess, substitute zero or silently use equal weights.
5. Parent roll-ups use immediate children only. A parent result is not added again to its children's result.
6. Duration progress measures elapsed working time and is not proof of physical completion.
7. A quantity overrun is retained as an actual quantity variance; the displayed progress is capped at 100%.
8. Approved observations and calculation snapshots are immutable. A correction creates a new traceable record.

## 2. Positive arithmetic cases

| Case | Method and inputs | Expected result | Check |
|---|---|---:|---|
| P-01 | Duration: planned 10 working days; actual start Monday; reporting date Friday of the same uninterrupted 5-day workweek; 5 elapsed working days including start date | 50% | 5 ÷ 10 × 100 |
| P-02 | Quantity: planned 60 units; accepted completed 36 units | 60% | 36 ÷ 60 × 100 |
| P-03 | Manual percentage: authorized user enters 42% | 42% | Value is within 0–100 |
| P-04 | Manual weighted roll-up: Child A 80%, weight 30; Child B 40%, weight 70 | 52% | (80×30 + 40×70) ÷ 100 |
| P-05 | Automatic duration-weighted roll-up: Child A planned duration 8 days, progress 75%; Child B 4 days, progress 30% | 60% | (75×8 + 30×4) ÷ 12 |
| P-06 | Mixed methods: Activity A is quantity-based at 60%; Activity B is manual at 40%; their parent Activity Group (Module) uses manual weights 50 and 50 | 50% | (60×50 + 40×50) ÷ 100 |
| P-07 | Mixed methods across levels: Activity A has 50% result; Activity B has 80% result; Module uses automatic duration weights 5 and 15 working days | 72.5% | (50×5 + 80×15) ÷ 20 |
| P-08 | Quantity overrun: planned 60 units; accepted completed 72 units | 100% displayed; 12-unit overrun retained | 72 ÷ 60 = 120%; cap display only |
| P-09 | Duration overrun: planned 10 working days; elapsed 12 working days; work not confirmed complete | 100% time-progress cap plus 2-day overrun warning; not marked physically complete | Time proxy cannot change completion status |

## 3. Invalid and boundary cases

| Case | Inputs | Expected result | Required reason/action |
|---|---|---|---|
| N-01 | Duration method with missing planned duration | Not calculable | Positive planned duration required |
| N-02 | Quantity method with planned quantity 0 | Not calculable | Planned quantity must be greater than zero |
| N-03 | Quantity method with mismatched units (e.g. planned metres, completed pieces) | Not calculable | Units must be comparable |
| N-04 | Manual percentage −1% or 101% | Rejected | Input must be between 0 and 100 |
| N-05 | Manual-weighted parent with one required child weight missing | Not calculable | Do not infer or equalize weights |
| N-06 | Manual-weighted parent with a zero or negative child weight | Not calculable | Every included child weight must be positive |
| N-07 | Automatic quantity weights where child units differ | Not calculable | No comparable quantity basis |
| N-08 | Automatic baseline-budget weights where a child has no approved baseline budget | Not calculable | Do not fall back to equal weighting |
| N-09 | Automatic weights where all eligible basis values total zero | Not calculable | Weight denominator must be positive |
| N-10 | Reporting date earlier than actual start date | Not calculable / reject observation | Dates are inconsistent |
| N-11 | Actual finish date earlier than actual start date | Rejected | Finish cannot precede start |
| N-12 | A cancelled child without approved scope change | Retain in calculation or block pending scope decision | Cancellation cannot silently remove scope |
| N-13 | User submits a client-side calculated percentage that differs from server calculation | Ignore/reject client result; calculate server-side | Server is authoritative |
| N-14 | User changes method after an approved report | New configuration version and new calculation event | Prior result remains reproducible |

## 4. Calendar boundary checks

Use a synthetic project calendar with Monday–Friday working days and a holiday on Wednesday.

- Planned duration counts only working days, excluding the configured holiday.
- A reporting date on a weekend or holiday does not add elapsed working duration.
- A date range from Monday through Friday with Wednesday a holiday contains four working days, not five.
- Approved baseline calculations retain the calendar version used at approval. Editing a later calendar version must not rewrite historical baseline calculations.
- If a required calendar version is missing or cannot be resolved, duration progress is Not calculable; do not substitute a default calendar.

## 5. Roll-up and double-counting checks

- A Task with Sub-Tasks derives its parent progress from those immediate Sub-Tasks when a roll-up method is configured.
- An Activity derives progress from its immediate Tasks; a Module derives progress from its immediate Activities; a Project derives progress from its immediate Modules.
- A parent result is not averaged together with the same descendants a second time.
- Different branches may use different leaf methods. Each parent must explicitly identify its roll-up method and weighting basis.
- A parent-level manual override, if permitted, must be visibly identified as an override and must not be confused with a child-derived result.

## 6. Earned Value safeguards

- P-02 quantity progress and a validated physical manual percentage may be eligible for EV at a leaf cost account.
- P-01 duration progress is not automatically eligible for EV because elapsed time does not establish physical accomplishment.
- A parent roll-up is not an additional cost account. Do not add parent EV to child EV.
- Where progress is not eligible or not calculable, EV for that cost account is unavailable; never fabricate an EV percentage.

## 7. Verification outcome

These cases confirm the arithmetic of the stated formulas and define expected failure behavior at design level. They do **not** prove that application code, Google identity, Sheets persistence, concurrent writes, authorization, Drive isolation or end-to-end workflows work.

- Arithmetic spot-check: P-01 to P-09 manually calculated; expected values listed above.
- Invalid-input behavior: specified, not executed against application code.
- Calendar behavior: specified, not executed against an application.
- Integrated/live testing: reserved exclusively for WP-09.
- WP-01 exit: remains pending until the design is reviewed, unresolved questions are settled, and the formal exit audit is accepted.

## 8. Remaining decisions

1. Whether a parent with children may use a direct manual override, or must always derive its progress from children.
2. Which automatic weighting bases are enabled in the initial release. The proposed choices are duration, comparable quantity, approved baseline budget and explicitly selected equal weighting.
3. Whether quantity observations require approval for every project or can be configured per project.
4. Whether duration progress is display-only schedule/time progress, or may be explicitly selected as an EV basis with a warning.
5. The final rules for cancelled scope and incomplete child inputs in parent roll-ups.
