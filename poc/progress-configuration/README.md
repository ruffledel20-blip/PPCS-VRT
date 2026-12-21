# Progress configuration resolver — offline tests

Run from the repository root with Node.js:

```bash
node poc/progress-configuration/ProgressConfigurationRules.test.js
```

The test loads the pure resolver from `ProgressConfigurationRules.gs`. It uses synthetic assignment and catalogue rows only. It does not connect to Google, read/write Sheets, authorize users, create configurations, migrate a workbook, deploy the Web App, or access production data.

The resolver expects a trusted server adapter to load the relevant rows and supply a normalized reporting date (`YYYY-MM-DD`) plus the authoritative WBS immediate-child shape. It resolves an exact item override first; otherwise it chooses the Project leaf or roll-up default. Project-level results use the Project roll-up default. Formula versions are pinned by the assignment and looked up using the composite method/version key. Active assignment overlaps, missing configuration, invalid dates, incompatible method categories and unsupported methods fail closed.

The method catalogue's `Is_Active` flag controls whether a method/version may be newly assigned. An already-active assignment may continue to use its pinned catalogue version if that version remains present; deactivating a catalogue entry must not silently rewrite existing history. Assignment status must be Active and the assignment must be effective on the reporting date.

This is isolated synthetic source evidence only. Apps Script runtime, Sheets integration, authorization, locking/concurrency, migration and WP-09 live validation remain untested.


The current harness contains 24 cases. They were executed against the actual resolver and test body in an isolated JavaScript runtime. The Node CLI command is documented but has not yet been run in a Node process.


## Controlled assignment writes

The companion `ProgressConfigurationWriteRules.gs` planner creates a non-persistent write plan for new configuration versions. Its synthetic test command is:

```bash
node poc/progress-configuration/ProgressConfigurationWriteRules.test.js
```

See `WRITE_PLANNER_README.md` for its versioning, explicit prior-period closure, audit, lock and evidence boundaries. The planner does not write to Sheets.


## Recovery planner

The staged persistence recovery decision helper is `ProgressConfigurationRecoveryRules.gs`. Its isolated synthetic test command is:

```bash
node poc/progress-configuration/ProgressConfigurationRecoveryRules.test.js
```

It classifies a fresh, trusted transaction snapshot into a safe next action (record failure, close prior period, activate the Draft row, append commit, or manual review). It does not read/write Sheets, acquire locks or append audit events. The server service must execute its recommendation only after fresh reads under the script lock. Twenty-three synthetic cases passed in an isolated JavaScript runtime; Node CLI, Apps Script and Sheets integration remain untested.


## Orchestration service

`ProgressConfigurationService.gs` is the source-only application service that connects the write planner and recovery classifier through injected interfaces. Its test command is:

```bash
node poc/progress-configuration/ProgressConfigurationService.test.js
```

The harness uses an in-memory fake repository and fake lock. It checks staged creation and replacement, configuration version increments, idempotent retries, actor/request mismatch rejection, identity/account/permission/lock denial, unresolved same-key transaction blocking, recovery classification and partial failure handling. Seventeen synthetic cases passed in an isolated JavaScript runtime during the current session. The Node CLI has not yet been run.

The service contains no Apps Script, Sheets, Drive, OAuth or other Google adapters. Identity and authorization must be supplied by trusted server adapters and fail closed when absent. The service classifies interrupted transactions but does not automatically repair them. It must not be connected to real data or used to enable protected writes until external-user identity/data-access feasibility is resolved and a zero-cost test is explicitly approved.


**Audit-schema correction:** `Security_Audit.Result` accepts only `Success`, `Denied` or `Failed`. Recovery-required events use `Failed`; the event type identifies the recovery state. The service now rejects any other result value. The regression harness includes this rule and has 18 synthetic cases; the Node CLI and Apps Script/Sheets runtime remain untested.


**Audit append failure tests:** The harness now includes controlled failure cases for commit-event append and recovery-required-event append. These are regression cases only until executed; the Node CLI and Apps Script/Sheets runtime remain untested.

## Latest orchestration failure-path additions (2026-12-21)

The current ProgressConfigurationService.test.js harness contains **31 synthetic cases**. New cases inject repository operations that persist a change and then throw, including Draft append, prior-period closure, activation and audit append. They also inject assignment read-back and pre-write repository read failures.

The service now classifies a terminal pre-write FAILED event before a matching PREPARED event. This matters when the PREPARED audit append persisted but returned an error: assignment writes have not yet begun, so a recorded FAILED event is terminal and must not be treated as a partially written assignment transaction.

The 31 service cases were executed against the actual helper/service/test source in an isolated JavaScript runtime: **31/31 passed**. The companion resolver, write-planner and recovery-planner suites also passed **24/24, 34/34 and 23/23** respectively (112/112 total). This is not a Node CLI run; the Node command remains available for local reproduction. The tests use an in-memory fake repository only. No Google APIs, Sheets, Drive, OAuth, Apps Script deployment, production data or paid service is involved.

## Audit-history integrity hardening (2026-12-21)

The latest service harness contains **36 synthetic cases**. It now checks contradictory COMMITTED/FAILED events, duplicate commits, mismatched assignment/resource IDs, malformed request descriptors, malformed key-scoped PREPARED details, and conflicting key history.

The latest isolated JavaScript run passed:
- Service: **36/36**
- Resolver: **24/24**
- Write planner: **34/34**
- Recovery planner: **23/23**
- **Total: 117/117**

This is not a Node CLI run, Apps Script execution, Google Sheets test, real repository adapter, concurrency test or deployment. The repository adapter must surface malformed PREPARED audit rows rather than silently omit them. No Google resource, production data or paid service was used.


## Repository read-envelope hardening (2026-12-21)

The service now rejects bare-array repository reads. Each repository read must return an envelope containing `rows`, `complete: true`, `source: 'AUTHORITATIVE'`, a nonblank `readId` and a valid ISO `readAt` timestamp. This applies to assignment, catalogue, correlated audit, key-scoped audit and post-write read-back calls.

The updated service harness contains **39 synthetic cases**; **39/39 passed** in an isolated JavaScript runtime. Three new cases verify that bare arrays, explicitly incomplete reads and missing read-attestation metadata stop the process before assignment writes.

This only validates the service boundary. The future adapter must scan complete audit history, surface malformed rows, bypass caches and perform a new source read after each mutation. The adapter's own completeness/freshness assertions are not independent proof, and actual Google Sheets consistency remains untested. No Node CLI, Apps Script, Sheets adapter, Google resource, deployment, production data or paid service was used.


## Google Sheets adapter feasibility findings (2026-12-21)

Official documentation confirms that Sheets spreadsheets.batchUpdate applies its subrequests atomically, while warning that collaborator changes can affect the resulting state. Apps Script LockService.getScriptLock() serializes executions of the same script but does not lock direct spreadsheet edits. The standard Sheets REST batch request does not expose a documented revision precondition for compare-and-swap. Drive revision history may be incomplete or merged for frequently edited Sheets and is not a safe row-level conflict detector.

A candidate final batch can combine prior-assignment closure, new-assignment activation and the COMMITTED audit append in one atomic Sheets API request, with PREPARED recorded separately. This reduces partial-write stages but does not protect against direct Editors. This is a technical candidate only, not implemented.

Google documents Sheets API usage as no additional cost, subject to quotas and request time limits. No Google API request, Apps Script execution, workbook, deployment, sharing change or paid service was used. The real adapter remains disabled.


## Candidate atomic final-batch planner (2026-12-21)

Added ProgressConfigurationBatchRules.gs and its synthetic harness. The helper builds one candidate Sheets spreadsheets.batchUpdate request body containing (when replacing) the prior assignment Effective_To update, new Active assignment append and matching COMMITTED audit append. First-time assignments use the two append operations only.

The planner validates the 15-column assignment row, 9-column audit row, actor/resource/correlation identity, COMMITTED event details, dates, timestamps and prior-row key/status/expected-date preconditions. Its 31 synthetic cases passed 31/31 in an isolated JavaScript runtime.

This is a pure planner only. It does not call Google APIs, read a workbook, acquire LockService, guarantee current row mapping or protect against direct spreadsheet Editors. It is not integrated with the staged service. No Google resource, API request, deployment or paid service was used.


## Candidate atomic-batch outcome classifier (2026-12-21)

Added ProgressConfigurationBatchRecoveryRules.gs and its synthetic harness. It classifies a candidate final batch as:
- **ALREADY_COMMITTED** only when the matching PREPARED/COMMITTED events, exact new Active assignment, expected prior closure and no overlapping Active assignment are all visible.
- **NOT_APPLIED** only when the new assignment and COMMITTED event are absent and the prior assignment remains unchanged. This does not authorize replay.
- **MANUAL_REVIEW** for all partial, duplicate, malformed, contradictory, mismatched or incomplete evidence.

The classifier does not write, repair or retry. Its 21 synthetic tests passed 21/21 in an isolated JavaScript runtime. Together with the candidate batch planner (31/31) and existing service suite (39/39), the current isolated run total is **91/91**.

This is not Node CLI, Apps Script, Google Sheets or real adapter evidence. No Google API request, workbook, deployment, sharing change, production data or paid service was used.


**Compatibility correction:** Candidate batch audit checks now use the existing service's actual `Stage` field (PREPARED / COMMITTED), rather than a different `State` property. After correction, the service suite passed 39/39, batch planner 31/31 and batch outcome classifier 21/21 in isolated JavaScript (91/91 total).


## Batch recovery marker compatibility correction (2026-12-21)

The current service writes a PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED event with Result=Failed and Safe_Details.Stage=RECOVERY_REQUIRED when an error occurs after PREPARED. The batch outcome classifier now permits one such marker only when its actor, resource, correlation ID and transaction snapshot match. It can then recognize a fully visible committed batch or a fully visible no-op. A marker never makes a partial write successful, and NOT_APPLIED still does not authorize replay.

Four regression scenarios were added/revised. The updated classifier harness has **not yet been executed** after this change; no new pass count is claimed. The service remains on its staged repository interface and is not integrated with the candidate atomic batch. The minimum migration and the row-index/direct-editor limitation are documented in the persistence contract section 20.



## Candidate atomic commit finalizer

Added root-level `ProgressConfigurationBatchCommitService.gs` and test harness `ProgressConfigurationBatchCommitService.test.js`. The candidate finalizer accepts an already-persisted matching PREPARED transaction, trusted sheet/row mapping and injected repository ports. It builds one final batch, submits it once, and returns COMMITTED only after complete authoritative read-back and classification. It never automatically retries. This candidate is not wired into the existing staged `ProgressConfigurationService.gs`.

The fake repository simulates atomic batch behavior by applying all subrequests to cloned in-memory state before publishing the result. Its 8/8 scenarios cover replacement, first assignment, lost response after apply, rejected batch, invalid PREPARED actor, incomplete read-back, prior-row mutation and invalid row mapping. This is not a Google Sheets API or Apps Script test.

Latest combined isolated-JavaScript results: existing service 39/39, batch outcome classifier 24/24, candidate finalizer fake-repository suite 8/8. Do not describe these as live or Apps Script tests.



### Atomic finalizer hardening update

The candidate finalizer now requires an exact match between the full assignment/prior-period transaction snapshot and the persisted PREPARED event. It also preserves MANUAL_REVIEW when authoritative read-back shows conflicting or partial state, even if the batch call returned an error.

The fake-repository suite now has 10/10 passing scenarios. Latest related isolated-JavaScript results: existing service 39/39, batch outcome classifier 24/24, candidate finalizer 10/10. No Node CLI, Apps Script, Google Sheets API or live adapter test has been performed.

## Atomic finalizer preflight hardening and service comparison (2026-12-21)

The candidate finalizer now performs complete authoritative preflight reads before submitting its batch. It independently finds the persisted PREPARED event in the correlated audit read and verifies that it matches the caller's transaction snapshot. It also rejects pre-existing terminal/recovery events, an already-existing new Assignment_ID, a prior assignment whose full record changed, overlapping Active assignments, cross-Project assignment rows and unscoped audit rows.

Five additional fake-repository cases cover missing and duplicate PREPARED events, a stale prior snapshot, an unexpected active overlap and cross-Project rows. The candidate finalizer suite now passes **15/15** in isolated JavaScript execution.

The combined relevant suites now pass:
- Existing staged service: **39/39**
- Candidate atomic batch planner: **31/31**
- Candidate atomic outcome classifier: **24/24**
- Candidate atomic finalizer: **15/15**
- **Total: 109/109**

This remains source/harness evidence only. It is not a Node CLI run, Apps Script execution, Google Sheets API request, real repository adapter, LockService or concurrent-edit test.

The side-by-side service review confirms that the existing outer service already owns identity verification, active-account checks, exact permission/target-scope authorization, lock acquisition and finally release, request idempotency, unresolved-key recovery checks and PREPARED creation. These controls must remain if the finalizer is later integrated.

Integration is still blocked by the physical row-mapping contract: the existing service passes logical rows, while the atomic planner needs exact sheet IDs, header/column mapping and the prior assignment's physical row index. The adapter must prove that the row index belongs to the same authoritative scan that returned the prior record. A caller-supplied row number is not sufficient. Direct spreadsheet Editors can also change rows after preflight because the standard batch does not provide a documented compare-and-swap guard.

The candidate finalizer remains separate; the existing service still uses staged Draft/close/activate/commit writes. No actual Google adapter, workbook, OAuth, deployment, sharing change, production data or paid service was used.

## Physical row-mapping envelope hardening (2026-12-21)

The candidate finalizer no longer trusts a caller-supplied prior row index. The trusted caller supplies the prior logical record and date preconditions only. The finalizer now requires its own complete assignment preflight read to include the exact spreadsheet ID, assignment sheet ID, header row/data start positions, canonical ordered 15-column header list and a one-to-one physicalRows sidecar. Each sidecar entry carries the record ID, zero-based row index and same readId as the parent envelope. The finalizer derives the prior row index from this same read. The audit read must also identify the exact spreadsheet, audit sheet and canonical 9-column audit headers.

The finalizer rejects wrong sheet identity, non-canonical headers, missing/duplicate row mappings, duplicate row indices and mismatched read IDs before batch submission. Two additional tests cover wrong sheet identity and header mismatch. The candidate finalizer suite now passes **17/17**.

Updated combined isolated JavaScript results:
- Existing staged service: **39/39**
- Candidate atomic batch planner: **31/31**
- Candidate atomic outcome classifier: **24/24**
- Candidate atomic finalizer: **17/17**
- **Total: 111/111**

The fake repository supplies the new envelope; this is not evidence that a real Google Sheets adapter has correctly mapped records to physical rows. The adapter must build logical rows and physicalRows from the same authoritative sheet scan. Direct spreadsheet Editors can still change or insert rows after preflight; no compare-and-swap guarantee exists. The candidate remains separate from the existing staged service. No Node CLI, Apps Script, Google API request, real adapter, workbook, deployment, production data or paid service was used.

 
**Mapping integrity correction:** The assignment read validator now also rejects duplicate logical Assignment_ID values and requires the logical row ID set to match the physical mapping ID set exactly. Added a regression case. Updated results: finalizer 18/18; service 39/39; planner 31/31; classifier 24/24; combined **112/112** isolated JavaScript cases. No real adapter or Google runtime was tested.

## Atomic service orchestration integration (2026-12-21)

The outer ProgressConfigurationService.gs now supports a trusted server-side `commitStrategy` setting. When set to `ATOMIC_BATCH`, it requires the candidate atomic finalizer, trusted development spreadsheet/sheet IDs and the repository batchUpdate port. Missing pieces fail closed. The service retains identity verification, account status, permission/scope checks, lock acquisition/release, request idempotency, unresolved-key recovery checks and PREPARED audit creation. After PREPARED, it invokes the atomic finalizer under the same lock. It does not invoke the staged Draft/close/activate/commit methods and has no staged fallback in atomic mode.

The integrated synthetic tests now cover:
- New assignment and replacement, both committed by one batch.
- Confirmation of a lost batch response through authoritative read-back, without replay.
- Same-request idempotency and rejection of changed request details.
- Verified identity and permission gates.
- Lock contention and guaranteed release after acquired lock.
- Missing atomic adapter and invalid physical mapping fail-closed behavior.
- Rejected batch outcome, recovery marker and no staged fallback.

Updated isolated JavaScript results:
- Integrated service: **49/49**
- Batch planner: **31/31**
- Batch classifier: **24/24**
- Atomic finalizer: **18/18**
- **Combined: 122/122**

This is synthetic service integration only. The fake repository simulates Sheets batch behavior and physical row mapping. No Node CLI, Apps Script, real Sheets API, real adapter, LockService, concurrency test or Google resource was used. The external identity/private central data access blocker and direct-editor concurrency limitation remain unresolved. No production data, deployment, sharing change or paid service was used.

## Atomic retry and ambiguous recovery hardening (2026-12-21)

A critical retry issue was found and corrected. If a batch applied but its immediate read-back failed, the batch could already contain both the Active assignment and a COMMITTED audit event, followed by a RECOVERY_REQUIRED marker. The service previously could treat the COMMITTED event alone as sufficient on retry.

In ATOMIC_BATCH mode, a retry now re-reads the Project's assignments and verifies the complete committed assignment against the PREPARED transaction snapshot. For replacements it also verifies the prior row's closure and checks for overlapping Active assignments. If the read is incomplete, the service returns INCOMPLETE; if the current records differ, it returns MANUAL_REVIEW. It never replays the batch. Only a matching authoritative current state returns ALREADY_COMMITTED.

Added synthetic cases for PREPARED append failure and ambiguous append, preflight read failure, post-batch read-back failure, recovery-marker append failure, successful retry verification after a transient read failure, and altered committed assignment rejection.

Updated isolated JavaScript results:
- Integrated service/error-recovery: **55/55**
- Batch planner: **31/31**
- Batch classifier: **24/24**
- Atomic finalizer: **18/18**
- **Combined: 128/128**

No real Sheets adapter, Node CLI, Apps Script, Sheets API, LockService, concurrency test or Google resource was used.


Atomic finalizer read-back hardening:
- Post-batch assignment and audit reads now have to match the exact configured spreadsheet and sheet IDs, canonical ordered headers and complete authoritative envelope used by the finalizer.
- Assignment read-back must also include a valid one-to-one physical row mapping tied to the same read ID.
- A wrong sheet identity or header map returns INCOMPLETE, records a best-effort recovery marker and never replays the batch.
- New regression cases: wrong assignment sheet identity after batch and non-canonical audit headers after batch.

Latest isolated JavaScript result for this suite: **22/22**. The fake integrated-service repository was also corrected to issue a unique read ID for every read call, rather than deriving it from row count. This validates the source against a fake repository only; it does not prove a real adapter or Google runtime.
