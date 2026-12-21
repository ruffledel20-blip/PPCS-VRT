# PPCS WBS sequence rules — synthetic checks

Run from the repository root:

```sh
node poc/wbs-sequence/WbsSequenceRules.test.js
```

The pure helper validates DEC-031 sibling-scoped Sequence_No uniqueness for Modules, Activities, Tasks and Sub_Tasks. It also creates a proposed complete reorder mapping while preserving record IDs and leaving approved baseline snapshots untouched.

The helper does not access Sheets, authorize actors, acquire locks, write rows or append audit events. Production integration must authenticate/authorize, load authoritative siblings, acquire a suitable server-side lock, re-read under the lock, validate, apply one bounded batch update and append an audit event. Do not accept sibling lists or parent IDs from the browser.

The 31 cases use synthetic in-memory data under Node.js; they are not Apps Script, Sheets, concurrency, authorization, integration or live tests.
