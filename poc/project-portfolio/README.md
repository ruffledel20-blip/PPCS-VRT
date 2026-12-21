# PPCS Project / Portfolio integrity rules — synthetic checks

Run from the repository root:

```sh
node poc/project-portfolio/ProjectRules.test.js
```

The pure helper implements the confirmed DEC-027 and DEC-030 constraints: every Project must reference one existing Portfolio, and Project_Code is unique only within that Portfolio. The same code may be reused in another Portfolio. Reassignment checks the destination Portfolio's code uniqueness.

The helper does not read or write Sheets, authorize users, lock concurrent operations, verify organization ownership or append audit history. A trusted server adapter must load authoritative rows, validate the Portfolio/Project organization relationship, authorize the actor, re-read under a lock, persist and audit. Tests are synthetic only, not Apps Script, Sheets, concurrency, authorization, integration or live tests.
