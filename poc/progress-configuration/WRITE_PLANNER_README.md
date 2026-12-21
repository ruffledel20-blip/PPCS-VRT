# Progress configuration write planner — offline tests

Run from the repository root with Node.js:

```bash
node poc/progress-configuration/ProgressConfigurationWriteRules.test.js
```

The test harness loads the existing pure resolver validation helper and the new pure assignment write planner. It uses synthetic rows only and has no Google, Sheets, Drive, Apps Script or network connection.

The planner validates Project defaults versus exact WBS overrides, method/formula catalogue membership and active status, method category versus server-derived target shape, inclusive dates, exact-key configuration versioning, immutable assignment IDs, and active-period conflicts. The next version is the maximum existing version plus one for the exact four-part key: Project_ID, Target_Type, Target_ID and Assignment_Scope. Version history is not renumbered.

A replacement that overlaps one active prior assignment requires the caller to identify that exact assignment explicitly. The plan closes its inclusive period on the calendar day before the new assignment begins. It rejects retroactive replacements and ambiguous/multiple overlaps. The planner returns a close instruction and a new row; it does not mutate the source rows or persist either change. Method, formula or weighting-basis changes require Change_Reason.

**Required future server service:** authenticate and authorize the actor; validate project and target ownership; acquire a lock; reload assignments and catalogue while locked; call the planner; verify expected previous Effective_To values; persist the close and insert with recovery handling; and append an audit event. Never trust target shape, actor, timestamp, catalogue rows or existing assignments supplied by the browser.

Evidence boundary: offline synthetic tests only. No Node CLI, Apps Script runtime, Sheets integration, authorization, locking, concurrent-write, migration or live test has been claimed until separately executed. No Google resources or production data are used.
