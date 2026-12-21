# PPCS schedule-rules synthetic checks

Run from the repository root:

```sh
node poc/schedule-rules/ScheduleRules.test.js
```

The Node.js built-in test harness uses synthetic in-memory records. It covers inclusive whole-working-day calculations, weekends and holidays, calendar effective periods, conflicting inputs, all four dependency relationship types, impact reporting without automatic movement, parent summaries and Project scope.

Passing tests demonstrate only the pure helper under Node.js. They do not test Apps Script, Sheets, authorization, concurrency, audit persistence, Web App behavior, private document access or live data. The trusted server adapter must load the correct calendar version and derive Project_ID and schedule records from authoritative server data. Working_Weekdays is a normalized adapter input, not a database column.
