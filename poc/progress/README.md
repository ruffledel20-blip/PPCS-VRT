# PPCS progress rules — offline checks

This folder contains repeatable tests for the pure calculation helpers in the root `ProgressRules.gs`.

## Run

From the repository root, with Node.js installed:

```bash
node poc/progress/ProgressRules.test.js
```

## Included calculations

- Duration progress from trusted whole working-day counts.
- Quantity progress from accepted completed quantity and matching units.
- Manual percentage validation.
- Manually weighted immediate-child roll-up.
- Automatic duration, comparable-quantity, approved-baseline-budget and explicitly selected equal weights.
- Automatic weighted immediate-child roll-up.

## Boundaries

These are pure calculation helpers. They do not read or write Google Sheets, calculate calendar dates, authenticate or authorize users, approve observations, select effective configurations, save immutable snapshots, or append audit history. Those duties belong to a trusted server-side application service and are not implemented by this helper.

The caller must supply server-resolved child records and trusted inputs. In particular, do not accept calculated child percentages, approved quantities, planned durations, baseline budget values, units, currencies or record IDs from the browser without loading and validating their authoritative source records.

Parent manual override, quantity review/approval policy, cancellation treatment and Earned Value eligibility remain design proposals awaiting user acceptance. This helper deliberately does not implement those workflow decisions.

The tests are offline source-level synthetic checks only. They do not constitute Apps Script/Sheets integration, live testing, WP-09 validation or WP-01 exit evidence for authentication, capacity, document isolation or backup/recovery.
