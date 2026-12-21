# Progress configuration server-side persistence contract

**Status:** WP-01 design specification only. No Apps Script persistence service is implemented or connected to a Google workbook.

## 1. Purpose and scope

Define how a future PPCS server service safely creates a new `Progress_Method_Assignments` version and, when required, closes the one prior active period. The contract applies to Project defaults and exact WBS item overrides under DEC-041.

This contract does not solve the pending Google identity feasibility issue, authorize any Google resource creation, change database sharing, deploy the Web App, or authorize production access. The service must not be implemented against production until the identity and data-access architecture is resolved and explicitly approved.

## 2. Trust boundary

The browser may submit only the requested business inputs:

- Project_ID, Target_Type, Target_ID and Assignment_Scope;
- Method_Code, Formula_Version and Weight_Basis;
- Effective_From and optional Effective_To;
- Change_Reason;
- explicit closeAssignmentId when replacing one overlapping active assignment;
- a request/correlation ID used only for idempotency.

The browser must not supply authoritative values for:

- Actor_User_ID / Configured_By;
- Configured_At;
- Assignment_ID;
- Configuration_Version;
- Status;
- method category, target child shape or catalogue rows;
- existing assignments, project ownership, membership or permissions;
- calculated results, audit events or transaction stage.

The server derives these values from the verified identity, current database rows, authoritative WBS hierarchy and server clock. A request/correlation ID is not an identity credential or permission.

## 3. Required authorization sequence

Before reading or changing protected project data, the server must:

1. Verify the signed-in Google identity using the approved identity design. The current identity POC is not production authentication; until a supported identity proof is approved and verified, protected writes remain disabled.
2. Resolve the verified provider subject to exactly one active PPCS user. Never link by email equality alone.
3. Reject Pending, Suspended or Disabled accounts and revoked/unlinked identities.
4. Resolve the project from authoritative data and verify it belongs to the expected organization and exactly one portfolio.
5. For a Project default, verify the actor has permission to configure progress for that project. For an item override, verify the exact Module/Activity/Task/Sub_Task exists, its full parent chain resolves to the same Project_ID, and the actor is authorized for that project and action.
6. Evaluate the current Administrator-configured feature/action permissions and all mandatory scope restrictions. The permission catalogue must contain a dedicated progress-configuration action: Feature_Catalog `Feature_Code=PROGRESS` (display name `Progress`) paired with Action_Catalog `Action_Code=CONFIGURE` (display name `Configure`). Permission_Catalog must contain exactly one active row for that Feature_ID + Action_ID pair. Its Permission_ID is the generated stable row ID; do not invent or hard-code it. Role_Permissions or User_Permission_Overrides may grant it at Project scope, subject to active Project_Members and mandatory guardrails. This is a proposed catalogue definition for WP-02 to implement and verify; no catalogue row has been inserted.
7. Deny by default if identity, account state, project, target, membership, permission or scope cannot be verified.

A role title, hidden button, browser route or user-supplied project ID is not sufficient authorization. Ordinary progress-entry permission does not imply progress-configuration permission.

## 4. Serialized write sequence

All progress configuration writes must pass through one server-side service in the same Apps Script project. The service uses a script-wide lock so two Web App executions cannot both calculate the same next version.

1. Validate request shape and normalize dates to valid YYYY-MM-DD calendar dates. Reject unsupported types and unexpected fields.
2. Verify identity and permission. Acquire `LockService.getScriptLock()` with a bounded wait (initial design: 30 seconds). If unavailable, return a safe busy response; do not proceed without a lock.
3. Once locked, re-read identity/account status, permissions, project, target hierarchy, catalogue and all assignment rows for the exact configuration key. Do not rely on browser data, stale caches or pre-lock row snapshots.
4. Check for unresolved write transactions for this request or the same configuration key. Recover or block them before planning another write.
5. Call the pure `planPpcsProgressConfigurationWrite()` helper with only trusted server-loaded rows and server-derived target shape. Confirm the planner's expected prior `Effective_To` and target version are still current.
6. Generate server-side Assignment_ID, actor ID and timestamp. Preserve the helper's exact version and effective-period instructions. The client cannot choose these fields.
7. Persist using the staged sequence in Section 5.
8. Re-read the affected rows and verify the final state. Append the committed audit event only after final-state verification.
9. Return only a safe success response containing the new assignment ID, configuration version and effective date range. Do not return identity tokens, provider subject, private rows or internal security details.
10. Release the lock in a `finally` path on success or failure.

A script lock serializes executions of this Apps Script project only. It does not lock out a person directly editing the shared spreadsheet, another script project, or another external integration. Those paths remain a documented limitation of the chosen Sheets sharing model.

## 5. Staged persistence and recovery

Google Sheets does not provide a multi-row database transaction. A close-old + create-new operation must therefore be staged so an interruption cannot leave two active overlapping configurations. The resolver must continue to fail closed on overlaps.

### 5.1 Before any assignment row changes

Append a `Security_Audit` event with:

- unique Event_ID;
- Actor_User_ID;
- Event_Type = `PROGRESS_CONFIG_WRITE_PREPARED`;
- Resource_Type = `Progress_Method_Assignment`;
- Resource_ID = new Assignment_ID;
- Result = `Success` (the prepare record itself was written);
- Event_At from the server clock;
- Correlation_ID = request ID;
- Safe_Details containing only the proposed configuration key, new assignment ID/version/method/formula/effective dates, optional prior assignment ID and its expected prior Effective_To, and the planned stages.

Never include tokens, credentials, full identity claims, private user details or unrelated project data in Safe_Details.

### 5.2 Write stages

For a new assignment without a prior overlapping active row:

1. Append the new assignment as `Status=Draft`.
2. Re-read and verify the new row's ID, key, version, method/formula, date range and Draft status.
3. Change the row to `Status=Active`.
4. Re-read and verify the active row.
5. Append `PROGRESS_CONFIG_WRITE_COMMITTED`.

For a replacement with one explicitly identified overlapping prior active row:

1. Append the new assignment as `Status=Draft`. Draft rows are not eligible for resolution.
2. Re-read and verify the Draft row and re-check the prior row still has the exact expected Effective_To and remains Active.
3. Set the prior row's Effective_To to the day before the new Effective_From. Preserve its ID, configuration version, method/formula, actor and original configuration timestamp. Its status remains Active for its earlier inclusive period.
4. Re-read and verify the prior row's new end date and the new Draft row.
5. Change the new row to `Status=Active`.
6. Re-read and verify there is exactly one active assignment for the new period and no active-period overlap for the exact key.
7. Append `PROGRESS_CONFIG_WRITE_COMMITTED`.

The staged Draft row is not a new business configuration until it becomes Active. The pure planner's proposed final row may be staged as Draft by the persistence adapter; the adapter must not change the planned business fields or version.

### 5.3 Failure and recovery

- Never delete a partially written assignment row or erase an audit event as an automatic recovery action.
- If failure occurs before a Draft row is written, append a `PROGRESS_CONFIG_WRITE_FAILED` event when possible. The prior configuration remains unchanged.
- If failure occurs after Draft insertion but before prior closure, leave the Draft row inert and retain the prior Active row. Record failure and require recovery/reconciliation; the Draft's version remains consumed so versions are never reused.
- If failure occurs after prior closure but before Draft activation, the resolver may report no applicable configuration for the new period. This is a deliberate fail-closed state; do not restore the old open-ended period automatically.
- If failure occurs after activation but before the committed audit event, re-read the rows under the lock. If all planned final values match exactly, append the missing committed event; otherwise stop and require manual reconciliation.
- A prepared event without a matching committed/failed outcome is an unresolved transaction. Subsequent writes for that key must stop until the service verifies and resolves it.
- Recovery must compare exact IDs and expected prior values. The pure `planPpcsProgressConfigurationRecovery()` helper in `ProgressConfigurationRecoveryRules.gs` classifies a fresh snapshot into one safe next action or Manual Review; it never writes or mutates rows. Its 23 synthetic cases are in `poc/progress-configuration/ProgressConfigurationRecoveryRules.test.js`. The service must execute only the returned action after re-reading under the lock. It must never guess, overwrite unexpected direct edits or silently change a different assignment.
- If audit append fails, do not return success. Keep the prepared record and report a safe incomplete result for later reconciliation.

The append-only transaction events use the existing `Security_Audit` fields, with `Correlation_ID` tying stages together. The application must treat audit rows as append-only and must never update a prior event to rewrite history.

## 6. Idempotency and duplicate submissions

A user may double-click or retry after a timeout. The client should reuse the same request ID for retries of the same submission. Under the lock, the server checks existing audit events for that correlation ID:

- If a matching committed event exists and its safe request details match, return the recorded result without creating another assignment.
- If a prepared event exists without a terminal event, run the recovery checks and then return the recovered outcome or a safe pending/failure response.
- If the same correlation ID is associated with a different actor or different request details, reject it and record a security event.
- A new intentional change must use a new request ID.

The request ID is an idempotency key only. It never authenticates the user or grants access.

## 7. Audit requirements

Use the existing `Security_Audit` table for all transaction stages:

- `PROGRESS_CONFIG_WRITE_PREPARED`
- `PROGRESS_CONFIG_WRITE_COMMITTED`
- `PROGRESS_CONFIG_WRITE_FAILED`
- `PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED` (when manual reconciliation is necessary)

Use server-generated Event_ID and Event_At, authenticated Actor_User_ID, Resource_Type/Resource_ID, Result, Correlation_ID and concise Safe_Details. The details should preserve enough non-sensitive before/after values to explain which assignment version was created and which prior period was closed. Do not store raw authentication material.

Successful creation and replacement must have a matching prepared and committed event. A denied attempt must not create or close an assignment; it may append a Denied security event if the actor identity is verified. Unauthenticated attempts may have a null actor as permitted by the schema.

## 8. Concurrency, direct editing and limits

- `LockService.getScriptLock()` protects only application writes routed through this script project.
- The spreadsheet is configured by user decision as Anyone with the link — Editor. Anyone who obtains the workbook URL can edit the workbook directly and bypass application authorization, validation, locking and audit.
- Direct edits may invalidate application assumptions or alter audit rows. The application cannot claim tamper-proof or database-grade audit integrity while broad Editor access exists.
- Every write must therefore re-read and validate authoritative rows under the script lock, detect unexpected row changes, and fail closed.
- Never describe a script lock as protection against direct spreadsheet editing.
- If the direct-editor risk later becomes unacceptable, the data-sharing architecture must be revisited with the user's explicit approval; do not silently change sharing.

## 9. Data integrity and acceptance checks

Before the service may be considered ready for non-live integration, it must demonstrate in isolated tests:

- unauthenticated, unlinked, inactive, suspended and disabled users are denied;
- users without the exact configuration action or project scope are denied;
- cross-project or invalid WBS target IDs are rejected;
- browser-supplied actor, version, status, child shape, catalogue and existing rows are ignored/rejected;
- next version is calculated only after acquiring the lock and re-reading rows;
- two simultaneous application writes cannot create the same next version;
- duplicate requests with the same correlation ID do not create duplicate assignments;
- each staged failure point leaves no overlapping Active rows and produces a recoverable prepared/failed state;
- replacement closes only the explicitly identified prior row and preserves historical IDs/values;
- audit events are appended for prepare, commit, failure and recovery;
- no token or credential appears in logs, audit details or responses.

These are synthetic/isolated acceptance checks, not WP-09 live testing.

## 10. Current blockers and evidence boundary

- The native Google identity and private/shared workbook access model remains unproven for external Google accounts. The current identity POC is not production authentication.
- The proposed permission pair `PROGRESS + CONFIGURE` must be inserted and verified in the feature/action permission catalogue in WP-02; the Permission_ID is generated from the actual row and is not hard-coded.
- A source-only, adapter-driven orchestration service is now prepared in `ProgressConfigurationService.gs`. It wires the write planner to injected identity, authorization, lock, repository, audit, clock and ID ports; stages Draft/close/activate writes; verifies read-backs; records prepare/commit/recovery-required events; checks request idempotency; blocks unresolved same-key transactions; and calls the pure recovery planner to classify interrupted transactions. The service is not connected to Apps Script, Sheets, Drive or OAuth. No production adapter exists, and the service fails closed when required adapters or planners are missing.
- No Node CLI, Apps Script, Sheets, concurrent execution or resource-level test is claimed by this design document.
- No workbook was inspected, created, copied or modified. No sharing setting, script property or deployment changed. No production data was accessed. No paid service or billing activation occurred.
- This contract is a WP-01 design deliverable only. It does not close WP-01, authorize WP-02, or move live testing out of WP-09.


## 11. Source-only orchestration implementation status (2026-12-21)

`ProgressConfigurationService.gs` implements the application-service sequence behind injected ports. It deliberately contains no Google API calls and does not provide production adapters.

The service requires:
- `identity.authenticate()` to return a server-verified active PPCS actor; browser identity claims are not accepted.
- `authorization.authorize()` to verify the exact `PROGRESS + CONFIGURE` action, active membership, project and exact target scope, and to return the server-derived target child shape and actual Permission_ID.
- `lock.acquire()` / `lock.release()` to protect all application writes. The lock is acquired before permission re-evaluation, idempotency checks and authoritative repository reads.
- Repository methods for fresh assignment/catalogue/audit reads, key-scoped unresolved-transaction audit reads, append-only assignment insertion, expected-value updates and append-only audit writes.
- Server clock and ID generators for assignment/event IDs and timestamps.

The service uses the pure assignment write planner to determine the next configuration version and any explicitly authorized prior-period closure. It stages and verifies the Draft row, closes and verifies the prior period if needed, activates and verifies the new row, checks active-period overlap and appends the committed event. The browser cannot provide actor, permission, version, status, catalogue rows, current assignment rows or target child shape.

Idempotency binds the correlation ID to the authenticated actor and a deterministic descriptor of the normalized business request. A matching committed request returns the prior assignment; actor or descriptor mismatch is rejected. A prepared transaction without a terminal outcome blocks further writes for the same exact configuration key and is classified by `planPpcsProgressConfigurationRecovery()`. This version does not execute recovery actions automatically; it returns a recovery classification and requires controlled manual reconciliation.

The synthetic service harness is `poc/progress-configuration/ProgressConfigurationService.test.js`; it covers 17 cases using an in-memory fake repository and fake lock. All 17 passed in an isolated JavaScript runtime during this session. The Node CLI command is documented but has not been run in Node. No Apps Script runtime, Google account, OAuth, spreadsheet, lock service, concurrent execution or live integration was tested.

**Evidence boundary:** This is source-level orchestration only. It does not resolve the native external-user identity/data-access blocker, prove actual authorization, make Sheets transactions atomic, prevent direct edits by anyone holding the database link, or authorize protected writes. Do not connect real adapters or create Google resources until identity/data-access feasibility is resolved and the user explicitly approves a zero-cost test.


### 11.1 Required repository adapter behavior

The service's `repository.readAuditEventsForKey(projectId, targetType, targetId, assignmentScope)` method must return the complete audit history for every correlation ID whose successful PREPARED event describes that exact configuration key. It must include the matching PREPARED event and every later COMMITTED, FAILED or RECOVERY_REQUIRED event for each such correlation ID. Returning only PREPARED events would incorrectly make already-completed transactions appear unresolved.

The service also requires `readAuditEvents(correlationId)` to return the complete history for that correlation ID. Both methods must return trusted rows from the configured repository; callers must not pass audit rows from the browser. The service treats missing, malformed or incomplete audit history as a stop condition.

The service's `updateAssignment(id, patch, expectedValues)` adapter must update only the exact immutable Assignment_ID and verify expected old values at write time. It must not perform a broad range update. `appendAssignment` and `appendAuditEvent` must append rather than overwrite. The adapter must re-read rows after each stage because Google Sheets does not provide a multi-row transaction.


## 12. Security_Audit result-enum alignment

The physical `Security_Audit.Result` column permits exactly `Success`, `Denied` and `Failed`. The orchestration service must use one of those values for every event; the event type carries the more specific meaning. In particular, `PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED` uses `Result=Failed` and remains non-terminal for recovery classification. `ManualReview` is a recovery decision/status, not a valid `Security_Audit.Result` value. The source audit-event builder rejects any other value before appending an event.


## 13. Audit append failure behavior

The service treats audit persistence as part of the staged write protocol. If the commit event cannot be appended after the assignment has become Active, the service must not return COMMITTED; it attempts a recovery-required event and leaves the prepared event as evidence. The resulting active assignment without a commit event requires reconciliation. If the recovery-required event itself cannot be appended, the service returns INCOMPLETE with an explicit manual-inspection warning; the original prepared event remains the only guaranteed audit evidence. A repository adapter must therefore surface append failures and must never report a successful append unless persistence is confirmed.

## 14. Ambiguous repository outcomes and failure-injection requirements

A repository method can persist a write and then return an error (for example, a network or confirmation failure). The service must treat this as an unknown outcome, not proof that the write did not happen. It must never blindly repeat the same append or update.

The source-only service and fake-repository harness now define these boundaries:

- **PREPARED audit append:** This occurs before any assignment mutation. If it persists and then throws, the service records a pre-write FAILED event where possible. A retry must classify that terminal failure before considering the PREPARED event; it must not create an assignment.
- **Draft append, prior-period closure, or activation:** If the write may have persisted and then throws, the service returns INCOMPLETE, attempts a RECOVERY_REQUIRED audit event, and does not repeat the write. The prepared transaction and current rows must be inspected under the lock. Where a recovery-required event exists, this version requires manual review; it does not automatically execute a recovery action.
- **Assignment read-back failure after a mutation:** The service cannot assume the mutation failed. It returns INCOMPLETE and preserves recovery evidence. No subsequent stage is attempted.
- **COMMITTED audit append:** If the commit event persisted and then threw, the immediate response remains INCOMPLETE. A retry checks for the persisted matching commit event first and returns ALREADY_COMMITTED without writing again.
- **RECOVERY_REQUIRED audit append:** If this event persisted and then threw, the immediate response remains INCOMPLETE. A retry sees the recovery marker and stops for manual review.
- **Pre-write repository read failures:** Assignment, catalogue, correlated-audit or key-audit read failures stop before PREPARED and before assignment mutation. A best-effort FAILED event may be appended, but failure to append that event must not be interpreted as a successful log write.

The repository adapter must provide exact-ID updates, expected-old-value checks, append-only writes, and sufficiently consistent read-back to distinguish persisted states. An adapter that cannot support those guarantees must not be connected. A thrown error after a write is never a safe reason to retry that write.

The service now checks a matching terminal FAILED event before entering PREPARED recovery. This fixes the ambiguous-PREPARED case: the prepare append is before all assignment writes, so a recorded pre-write FAILED outcome is terminal and must not be mislabeled as an unresolved transaction.

**Evidence boundary:** The in-memory harness now contains 31 synthetic cases, including persist-then-throw outcomes for assignment append, prior-period closure, activation, PREPARED/COMMITTED/RECOVERY_REQUIRED audit appends, and post-write read-back failures, plus pre-write repository read failures. The 31 service cases were executed against the actual helper/service/test source in an isolated JavaScript runtime and passed 31/31. The resolver, write-planner and recovery-planner harnesses also passed 24/24, 34/34 and 23/23 respectively in the same isolated runtime approach (112 cases total). This is not Node CLI, Apps Script, Sheets, real repository adapter, concurrency or deployment evidence.

## 15. Conflicting and malformed audit-history classification

A transaction history is not safe merely because it contains one event labelled COMMITTED. The service now validates the whole correlation history before deciding whether a retry is already complete, failed or unresolved.

- Duplicate COMMITTED events, duplicate FAILED events, or a COMMITTED + FAILED combination for the same correlation ID are classified as MANUAL_REVIEW.
- A COMMITTED event must have exactly one matching PREPARED event for the same assignment ID. A recovery-required event may coexist with a persisted COMMITTED event when the commit append returned an ambiguous error; in that case the matching commit is recognized, but no new write is performed.
- A FAILED event accompanied by a recovery-required event is contradictory and requires MANUAL_REVIEW.
- Transaction events with conflicting Resource_Type or Assignment_ID are rejected for manual review.
- A malformed or incomplete Request_Descriptor in correlated audit details is MANUAL_REVIEW, not a user-request mismatch. A valid but different descriptor remains REJECTED.
- The key-scoped audit classifier now requires every PREPARED event it receives to contain a valid matching transaction, actor, correlation ID, resource ID and configuration key. Duplicate PREPARED events, malformed records, conflicting terminal states, invalid results or resource mismatches stop the next configuration write.
- The repository's key-scoped audit reader must not silently filter out an unclassifiable PREPARED record. It must surface it to the validator or return an explicit error that stops the operation.

**Evidence:** The service harness now contains 36 synthetic cases. The 36 service cases passed 36/36 in an isolated JavaScript runtime. Companion resolver, write-planner and recovery-planner suites passed 24/24, 34/34 and 23/23; total 117/117. These are not Node CLI, Apps Script, Sheets, real adapter, lock/concurrency or deployment results.


## 16. Repository read completeness and freshness attestation

A repository read must not be represented by a bare array. An empty array is otherwise indistinguishable from a truncated, selectively filtered, stale-cache or failed query. Every read method consumed by the progress-configuration service must return an envelope with this shape:

```js
{
  rows: [],
  complete: true,
  source: 'AUTHORITATIVE',
  readId: 'unique identifier for this read',
  readAt: 'server-generated ISO 8601 timestamp after the source read'
}
```

The service rejects a missing envelope, a bare array, `complete !== true`, a non-authoritative source marker, a missing/blank read ID, an invalid/missing timestamp, or a non-array `rows` value. It applies this check to assignment reads, catalogue reads, correlated audit reads, key-scoped audit reads and every post-write assignment read-back. A rejected read stops the operation before the next write stage.

Adapter requirements:
- `readAuditEvents(correlationId)` must scan/resolve the complete authoritative audit history for that correlation ID, including every event type and terminal/recovery event. It must not return only the first page or only selected event types.
- `readAuditEventsForKey(...)` must identify all successful PREPARED events for the exact configuration key and include every related event for every matching correlation ID. It must surface malformed/unclassifiable PREPARED rows or fail the entire read; it must never silently drop them.
- `readAssignments(projectId)` and `readCatalogue()` must return all relevant authoritative rows, not a limited preview or cached subset.
- A successful read attestation is a repository-adapter assertion, not cryptographic proof. `readAt` must be generated after the source read, `readId` must identify that read, and the adapter must bypass application caches and propagate pagination, permission, timeout and source errors instead of returning partial rows as complete.
- Read-after-write verification must perform a new source read after each mutation. If the adapter cannot establish that the read is complete and freshly obtained, it must return an error/incomplete envelope and the service must stop. Do not infer that a timestamp alone proves freshness.
- The current service can validate the envelope's structure and explicit completeness declaration; it cannot independently prove that a future adapter is truthful or that Google Sheets provides a transactionally consistent snapshot. Direct spreadsheet Editors can also alter rows outside the application lock. Those limits remain explicit blockers to connecting a real adapter.

**Evidence:** ProgressConfigurationService.gs now rejects bare arrays and invalid/incomplete read envelopes at every repository read boundary. The service harness contains 39 cases; 39/39 passed in an isolated JavaScript runtime, including bare-array, incomplete-envelope and missing-attestation cases. This does not test an actual repository adapter, stale Google Sheets reads, pagination, Apps Script, Node CLI, concurrency or live data. No Google resource was created or accessed.


## 17. Google Sheets API transaction and concurrency findings

Official Google documentation was reviewed for the proposed Apps Script/Sheets repository adapter.

### Confirmed platform behaviour

- The Sheets API spreadsheets.batchUpdate validates all subrequests before applying them. If one subrequest is invalid, none of the batch is applied. Google describes the batch's updates as atomic.
- Google also warns that because Sheets is collaborative, the final spreadsheet may not reflect exactly the caller's changes after completion; collaborator changes may alter the resulting state.
- The standard REST spreadsheets.batchUpdate request body exposes requests, includeSpreadsheetInResponse, responseRanges, responseIncludeGridData and commentsViewMode. It does not expose a requiredRevisionId compare-and-swap field. Do not confuse the Google Docs API's WriteControl or the separately documented Sheets MCP server preview with the standard Sheets REST API.
- Apps Script LockService.getScriptLock() can serialize sections of code executed by the same script. It does not lock the spreadsheet against edits made directly by spreadsheet collaborators.
- Sheets API use is documented as having no additional cost, subject to per-minute quotas and request processing limits. The published limits currently include 300 read and 300 write requests per minute per project, and 60 per minute per user per project. Quotas are not a guarantee of application throughput.
- Drive revision history is not a safe substitute for a row-level compare-and-swap mechanism: Google says revisions may be incomplete for frequently edited Google Sheets and older revisions may be omitted; editor revisions may also be merged.

### Candidate safer write shape — not yet implemented

If a future adapter is authorized and identity/data access is resolved, investigate using one Sheets API spreadsheets.batchUpdate request for the final state transition, combining:

1. Update the prior assignment's Effective_To to the expected close date, if a prior row exists.
2. Append the new assignment already in Active state.
3. Append the matching PROGRESS_CONFIG_WRITE_COMMITTED audit event.

The PREPARED event would still be written first as a separate durable pre-write record. The final three operations, when all in the same spreadsheet and same valid batch, would then be all-or-nothing as one API batch. A read-back would still be required after the batch. If the request outcome is ambiguous, the service must inspect the complete correlation history and assignment state; it must not blindly replay the batch.

This is a technical candidate, not an approved change to the existing service or persistence protocol. It requires a dedicated pure request planner and synthetic tests before any adapter implementation. It also requires verifying the exact API request shapes for UpdateCellsRequest and AppendCellsRequest, sheet row mapping, and safe retry classification.

### Remaining concurrency boundary

A script lock coordinates PPCS script executions only. A spreadsheet Editor can change or insert rows outside that lock. The standard Sheets REST batch request has no documented revision precondition field, so the adapter cannot claim a database-style compare-and-swap against such edits. Google explicitly warns that collaborator changes can affect the resulting state. Because DEC-038/040 allow link-editor access to the database, this direct-edit bypass remains a known and accepted limitation of the user's chosen sharing model, not something the Web App can prevent.

Therefore:
- The future adapter may claim atomicity only for the subrequests in one Sheets API batch.
- It may claim script-to-script serialization only while every PPCS writer uses the same script lock.
- It must not claim protection from direct spreadsheet Editors, row insertions, manual edits, external scripts or other non-PPCS writers.
- If safe row mapping cannot be established immediately before the batch, stop rather than write by stale row number.
- No live adapter, Google resource, test workbook or API call was created or run during this review.

**Official references reviewed:**
- Sheets spreadsheets.batchUpdate: https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate
- Sheets API quotas and atomicity: https://developers.google.com/workspace/sheets/api/limits
- Apps Script LockService: https://developers.google.com/apps-script/reference/lock/lock-service
- Drive revision history limitations: https://developers.google.com/workspace/drive/api/guides/manage-revisions and https://developers.google.com/workspace/drive/api/guides/change-overview

**Conclusion:** Google Sheets can support an atomic multi-operation batch for the final transition, but it does not provide the full isolation/conditional-write guarantees of a transactional database against direct collaborators. A constrained adapter is technically plausible for PPCS-controlled writes, but the accepted link-Editor sharing model means direct-editor interference remains possible. Keep the adapter disabled until the identity/data-access blocker is resolved and the user authorizes a zero-cost synthetic adapter design/test stage.


## 18. Candidate atomic final-batch planner (source-only)

Added ProgressConfigurationBatchRules.gs and poc/progress-configuration/ProgressConfigurationBatchRules.test.js as a pure planner for the candidate final Sheets API batch described in section 17.

The planner creates one spreadsheets.batchUpdate request body containing:
- When replacing a prior assignment: one UpdateCellsRequest targeting only the prior row's Effective_To cell.
- One AppendCellsRequest for the new Active Progress_Method_Assignments row.
- One AppendCellsRequest for the successful PROGRESS_CONFIG_WRITE_COMMITTED Security_Audit row.

For a first assignment with no prior row, the request contains only the two append operations. The planner maps the current physical column order (15 assignment columns and 9 audit columns), writes Configuration_Version as a number, keeps blank cells blank, and validates assignment/audit actor, resource ID, event type, result, correlation ID and transaction snapshot. It validates calendar dates and timestamps and checks that the supplied prior row has the same configuration key, Active status, expected Effective_To and a zero-based row index after the header.

The helper returns a request body only. It does not call Google APIs, read Sheets, acquire a lock, prove that the row index remains current, verify a preflight read, or provide compare-and-swap protection. The caller must authenticate/authorize, acquire the script lock, read complete authoritative data, resolve the exact prior row mapping, and call the planner immediately before the write. Direct Editors remain outside the lock and can still change/insert rows between preflight and batch.

The planner does not replace or integrate with the existing staged service. It is a candidate design artifact only. Do not connect it to real Sheets until the identity/data-access blocker is resolved and a zero-cost adapter test is explicitly authorized.

**Evidence:** 31/31 synthetic planner tests passed in an isolated JavaScript runtime using the actual helper and test source. This does not verify the API payload against a live Google spreadsheet, Apps Script, actual row mapping, LockService, concurrent edits or ambiguous network outcomes.


## 19. Candidate atomic-batch outcome classifier

Added ProgressConfigurationBatchRecoveryRules.gs and poc/progress-configuration/ProgressConfigurationBatchRecoveryRules.test.js to classify a candidate final batch after an ambiguous API response.

The classifier requires complete authoritative assignment and correlated-audit read envelopes. It recognizes only three outcomes:
- ALREADY_COMMITTED: exactly one matching PREPARED and COMMITTED event, the exact new Active assignment, and (when replacing) the prior assignment closed exactly as expected, with no other overlapping Active assignment for the same configuration key.
- NOT_APPLIED: the matching PREPARED event exists, the new assignment and COMMITTED event are absent, and the prior assignment remains unchanged. This result explicitly sets retryAllowed=false; it is not permission to replay. A fresh lock and full preflight are required before considering another attempt.
- MANUAL_REVIEW: every other state, including duplicate/malformed audit events, partial/mismatched rows, missing/duplicated prior rows, changed prior-row fields, unexpected overlapping Active assignments, incomplete reads and contradictory commit evidence.

The classifier performs no writes and never retries or repairs. It does not prove read freshness, transactionally consistent snapshots, direct-editor exclusion or eventual completion of a timed-out request. Adapter-supplied read metadata remains an assertion. This helper is a candidate design artifact and is not integrated into the existing staged service.

**Evidence:** 21/21 synthetic classifier tests passed in an isolated JavaScript runtime. Combined with the candidate batch planner (31/31) and existing service suite (39/39), 91/91 tests passed in the isolated runtime. This is not Node CLI, Apps Script, Google Sheets, actual adapter, LockService, concurrency or live integration evidence.


**Implementation compatibility correction:** A source-to-source review against ProgressConfigurationService.gs confirmed that the existing audit detail builder stores the lifecycle marker under `Stage` (PREPARED / COMMITTED), not `State`. The candidate batch planner and batch outcome classifier were corrected to validate `Stage`, matching the actual service payload. All 31 planner tests and 21 classifier tests were rerun and passed; the 39-case service suite also passed (91/91 total).


## 20. Reconciliation with the current staged service

A direct review of ProgressConfigurationService.gs shows that the current service is still a staged writer. After the PREPARED audit event, it appends a Draft assignment, reads it back, closes the identified prior assignment, reads that back, activates the new assignment, reads it back, checks overlap, and finally appends the COMMITTED audit event. The candidate final-batch planner is not called by this service.

The minimum source migration, if later approved, is:

1. Keep the existing verified identity, permission/scope checks, script lock, idempotency checks, complete authoritative reads, pure write planner and separate PREPARED audit append.
2. Extend the repository read contract to expose an exact physical row location for the identified prior assignment, together with the assignment/audit sheet IDs and verified header-to-column mapping. The existing service currently consumes logical row records and does not receive this physical mapping.
3. Replace the Draft append, staged prior close, activation and separate COMMITTED append with one repository operation that submits the candidate final batch: prior Effective_To update (if replacing), new Active assignment append, and COMMITTED audit append.
4. After the batch response, perform new complete authoritative reads of assignments and correlated audit events. Use the batch outcome classifier; return COMMITTED only for ALREADY_COMMITTED. Do not infer success from an API success response alone.
5. If the batch call or read-back is ambiguous, preserve the PREPARED transaction and append a matching RECOVERY_REQUIRED marker where possible. The classifier may recognize one valid marker alongside a fully visible commit, or alongside a fully visible no-op. NOT_APPLIED still prohibits automatic replay. Partial or contradictory evidence remains MANUAL_REVIEW.
6. Do not retain a fallback to the old multi-write staged sequence. If the atomic-batch repository operation is unavailable, fail closed.

**Important limitation:** The candidate prior-row update uses a pre-read row index. Standard Sheets batchUpdate does not document a compare-and-swap condition for that row. A script lock blocks competing PPCS script executions, but not direct spreadsheet Editors. An editor could insert/delete rows or change the prior row between preflight and batch. The user's link-Editor sharing decision remains a known exposure if the spreadsheet URL is disclosed or obtained; withholding the URL reduces ordinary exposure but is not a technical lock. The batch improves application-level atomicity but cannot promise conflict-free behavior against direct editors.

**Service compatibility finding:** The existing service catch path appends PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED with Result=Failed and Safe_Details.Stage=RECOVERY_REQUIRED after a post-PREPARED failure. The candidate batch classifier originally rejected every recovery marker, which would prevent it from recognizing an actually committed batch after a lost/ambiguous response. The classifier has now been adjusted to accept at most one recovery marker only when its actor, resource, correlation ID and transaction snapshot match. A valid marker does not convert a partial state into success; the full final assignment/audit state is still required. Failed events, duplicate markers or mismatched markers remain MANUAL_REVIEW.

This is a source-only compatibility correction. The revised 24-case classifier harness has not yet been executed after the change. No real repository adapter, Google API call, workbook, OAuth, deployment or sharing change is authorized or implemented. The native identity/data-access blocker remains unresolved.



## 21. Candidate atomic-commit orchestration and fake-repository evidence

Added ProgressConfigurationBatchCommitService.gs as a candidate finalization layer for an already-prepared transaction. It is adapter-driven and does not call Google APIs or Apps Script services. It is not wired into the existing ProgressConfigurationService.gs.

The candidate finalizer requires a previously persisted and matching PREPARED event, trusted actor/correlation/transaction details, exact sheet IDs and (when replacing) a trusted prior-row mapping. It creates the COMMITTED audit record, invokes the pure one-batch planner, submits exactly one repository batch operation, and requires complete authoritative read-back through the batch outcome classifier before returning COMMITTED. It never retries. If the batch response is lost but read-back proves the full batch, it recognizes COMMITTED. If no write is visible, it records a recovery marker where possible and returns INCOMPLETE without replay. Incomplete reads return INCOMPLETE; conflicting or partial evidence returns MANUAL_REVIEW.

Added poc/progress-configuration/ProgressConfigurationBatchCommitService.test.js with an in-memory fake repository. The fake applies batch subrequests to cloned state and publishes them together, modelling atomic all-or-none behavior; it is not the Google Sheets API. Eight scenarios passed in the isolated JavaScript execution environment:
- replacement: one batch closes the prior period, appends the Active assignment and COMMITTED audit;
- lost response after apply: authoritative read-back confirms COMMITTED without replay;
- rejection before apply: no assignment mutation, recovery marker and no replay;
- first assignment: one batch with two append operations;
- tampered PREPARED actor: rejected before write;
- incomplete read-back: no success claim and no replay;
- unexpected prior-row change: MANUAL_REVIEW;
- invalid physical row mapping: rejected before write.

Regression results after these additions: existing progress-configuration service 39/39; batch outcome classifier 24/24; candidate atomic-commit fake-repository suite 8/8. These are isolated JavaScript tests, not Node CLI, Apps Script, Google Sheets API, actual adapter, LockService, concurrency or live integration.

**Boundary:** The candidate finalizer is not yet integrated into the existing service. The existing service still uses the staged Draft/close/activate/commit repository methods. No real Google adapter was created. The identity/data-access blocker remains unresolved, and direct spreadsheet Editors remain outside LockService. The fake repository proves only the candidate orchestration contract under its simulated all-or-none behavior.



### Section 21 correction — prepared snapshot and conflicting-state handling

A further review found two safeguards needed strengthening in the candidate finalizer:
- It must compare the complete prepared assignment snapshot and prior-period fields with the supplied transaction, not merely compare assignment ID/key. The finalizer now rejects a changed method/formula/date/configuration row even if the assignment ID is reused.
- A transport/API error must not downgrade a classifier result of MANUAL_REVIEW to INCOMPLETE. Conflicting or partial authoritative state remains MANUAL_REVIEW regardless of whether the batch call also threw.

Two additional fake-repository regression cases cover these conditions. The candidate finalizer suite is now 10/10, while the existing service remains 39/39 and the batch classifier 24/24 in isolated JavaScript execution. This remains fake-repository/source-only evidence.

## 22. Candidate finalizer preflight hardening and integration review

The candidate ProgressConfigurationBatchCommitService.gs now performs a complete pre-batch read of the requested Project's assignment rows and the exact request's correlated audit rows. It requires:

- Both reads to carry the existing complete/authoritative envelope.
- Every assignment row returned by the Project-scoped read to belong to that Project, and every audit row returned by the correlation-scoped read to carry the exact requested Correlation_ID.
- Exactly one persisted PROGRESS_CONFIG_WRITE_PREPARED event, whose actor, resource, request descriptor, transaction snapshot and event identity match the caller's prepared snapshot.
- No pre-existing COMMITTED, FAILED or RECOVERY_REQUIRED event for the request.
- No existing row with the new Assignment_ID.
- If replacing, exactly one prior assignment whose complete record still matches the preflight snapshot.
- No other Active assignment with an overlapping effective period for the same configuration key.

The finalizer stops before submitting the batch when any preflight condition fails. Five new fake-repository regression cases cover missing/duplicate persisted PREPARED events, stale prior snapshots, unexpected active overlap and cross-Project rows. The finalizer suite now passes 15/15 in isolated JavaScript execution.

**Integration review result:** The existing ProgressConfigurationService.gs already owns verified identity/active-account checks, exact server-side PROGRESS + CONFIGURE authorization and target-scope checks, script-lock acquisition, Correlation_ID/request-descriptor idempotency, unresolved-key transaction detection, PREPARED creation, and finally lock release. These must remain in the outer service if the candidate finalizer is integrated. The candidate finalizer is not a replacement for those controls and is still not called by the existing service.

**Remaining adapter contract blockers:**

1. The service currently consumes logical assignment rows. The candidate batch planner requires sheet IDs, exact column mapping and a physical prior-row index. The adapter must derive the row index from the same authoritative source scan that identifies the prior record and prove the mapping corresponds to the current canonical header order.
2. The finalizer compares the prior record against a fresh preflight read, but its supplied physical row index is not independently proven by the logical row list. The adapter must provide a verifiable record-to-row mapping; a caller-supplied integer alone is insufficient evidence.
3. The repository methods must perform complete, uncached, project-scoped assignment reads and exact-correlation audit reads. Their complete/source/readId/readAt fields are adapter assertions, not independent proof of freshness or pagination completeness.
4. The outer service must translate finalizer outcomes deliberately: COMMITTED only after classifier confirmation; INCOMPLETE/ambiguous outcomes preserve the same Correlation_ID and record recovery-required evidence where possible; MANUAL_REVIEW must never be converted to success or retried; lock release must remain in finally.
5. There must be no fallback to the old staged Draft/close/activate/commit write sequence if the atomic adapter is missing or fails.

The preflight narrows stale-state exposure but does not create compare-and-swap. A direct spreadsheet Editor can still change or insert rows after preflight and before the batch. The accepted Anyone-with-the-link — Editor setting therefore remains an explicit direct-edit interference risk. The candidate batch can provide atomicity for the submitted PPCS batch only; it cannot guarantee isolation from direct spreadsheet Editors.

**Evidence:** Existing service 39/39, candidate batch planner 31/31, candidate batch classifier 24/24 and candidate finalizer 15/15 passed (109/109 total) in isolated JavaScript execution against the repository source and test harnesses. No Node CLI, Apps Script execution, real Sheets API request, actual adapter, LockService, concurrent-edit test, Google resource, deployment, production data or paid service was used.

**Disposition:** Candidate source hardening is complete at the isolated fake-repository level. Integration remains deferred until the physical row-mapping adapter contract is defined and the identity/private-data-access blocker is resolved. Do not enable a real adapter or use production data.

## 23. Physical row-mapping envelope for the candidate batch

The candidate finalizer no longer accepts a caller-supplied physical row index as authoritative. For a replacement, the caller supplies only the prior logical assignment record and its expected/new Effective_To values. The finalizer derives the physical row index from the same complete authoritative assignment read used for its preflight.

The required assignment read envelope is:

- Existing fields: rows, complete=true, source=AUTHORITATIVE, readId and readAt.
- spreadsheetId: the trusted development database spreadsheet ID.
- sheetId: the exact assignment sheet ID supplied by the trusted server configuration.
- headerRowIndex=0 and dataStartRowIndex=1.
- headers: the exact ordered 15-column Progress_Method_Assignments header list used by the batch planner.
- physicalRows: one mapping per logical row, each containing recordId, zero-based rowIndex (minimum 1 because row 0 is the header), and readId equal to the parent envelope's readId.

The finalizer validates spreadsheet/sheet identity, header order, row counts, one-to-one record IDs, unique physical row indices and matching read IDs. For a prior assignment it requires exactly one physical mapping for that Assignment_ID from the same read envelope, then passes the derived row index to the pure batch planner. The audit read similarly must identify the same spreadsheet, exact audit sheet, header row and canonical 9-column audit header list.

This removes the caller's ability to supply an arbitrary row number detached from the finalizer's own preflight read. It does not independently prove that a future Google adapter has correctly associated each physical row with the returned record; the adapter must build the logical rows and physicalRows sidecar from the same sheet scan and must not reconstruct row indices from a later or differently filtered list.

The physical row index remains vulnerable to direct-editor row insertion/deletion or edits after preflight. There is no documented compare-and-swap condition in the standard Sheets batch request. The source-level contract narrows the adapter ambiguity but does not remove the direct-editor concurrency limitation.

**Evidence:** Candidate finalizer suite now passes 17/17 after adding wrong-sheet-identity and non-canonical-header rejection cases. Existing service 39/39, batch planner 31/31 and batch classifier 24/24 also pass: 111/111 combined in isolated JavaScript execution. The fake repository supplies the envelope fields; no real adapter or spreadsheet has verified them. No Node CLI, Apps Script, Sheets API, LockService, concurrency or live test was performed.

**Disposition:** The source-level physical mapping contract is now defined and enforced at the candidate finalizer boundary. A real adapter remains unimplemented and prohibited pending identity/private-data-access resolution and explicit zero-cost synthetic test authorization. The finalizer remains separate from the existing staged service.

 
**Section 23 regression correction:** The physical mapping validator now also rejects duplicate logical Assignment_ID values and requires a one-to-one set match between logical row IDs and physical mapping IDs. A further fake-repository regression was added. The finalizer suite is now 18/18; combined relevant isolated JavaScript suites are 39/39 service + 31/31 planner + 24/24 classifier + 18/18 finalizer = **112/112**. This remains fake-repository evidence only.

## 24. Atomic strategy integrated into the application service (synthetic only)

The application service now supports an explicit trusted server-side `commitStrategy`:

- `STAGED`: preserves the existing staged Draft/close/activate/commit path for the existing isolated test harness and transitional compatibility.
- `ATOMIC_BATCH`: requires the candidate finalizer to be loaded, a trusted `atomicCommit` configuration containing the development spreadsheet ID and exact assignment/audit sheet IDs, and a repository `batchUpdate` port. Missing configuration or ports fail closed before authentication or mutation.
- The strategy is server configuration, not a browser request field. Browser input cannot select the commit strategy or supply spreadsheet/sheet IDs.
- Both modes retain the same outer service flow: verified active identity, exact `PROGRESS + CONFIGURE` authorization and project/target scope, script lock, request descriptor/Correlation_ID idempotency, complete correlated and key-scoped audit reads, unresolved-key recovery detection, authoritative current assignment/catalogue reads, write planning, and persisted PREPARED audit event.
- In `ATOMIC_BATCH`, after PREPARED is persisted, the service invokes the candidate finalizer while retaining the same script lock. The finalizer verifies the persisted PREPARED event and its transaction snapshot, re-reads assignments/audit, derives the prior physical row from the same authoritative mapping envelope, submits one batch and classifies complete read-back.
- Only a finalizer `COMMITTED` result becomes service `COMMITTED`. `INCOMPLETE` remains incomplete; other unrecognized/rejected/manual outcomes become `MANUAL_REVIEW`. No staged Draft/close/activate fallback is attempted in atomic mode. The outer `finally` still releases the lock.
- Atomic batch requests update the prior assignment's Effective_To (if replacing), append the new Active assignment and append the COMMITTED audit event in one Sheets batch. The PREPARED event remains a separate prior write.
- A lost batch response can be recognized as committed only if complete authoritative read-back proves the exact expected state. No automatic batch replay is performed.

**Integrated synthetic test evidence:** The service test harness now loads the write/recovery planners, batch planner/classifier, candidate finalizer and outer service together. It verifies new configuration and replacement through one batch, no staged writes, identity denial, permission denial, lock contention/release, missing atomic adapter fail-closed behavior, persisted PREPARED event, request idempotency, lost-response read-back, rejected batch recovery marker and physical mapping failure. The combined relevant suites pass: service integration 49/49, batch planner 31/31, outcome classifier 24/24 and candidate finalizer 18/18 (**122/122** isolated JavaScript cases).

**Evidence boundary:** This integration is a source-level service orchestration path exercised with a fake repository. It is not a real Sheets adapter, Node CLI test, Apps Script execution, Google Sheets API request, LockService test or concurrent direct-editor test. The fake adapter's spreadsheet IDs, sheet IDs, header lists, physical row mappings and batch behavior are synthetic. The accepted direct-Editor interference limitation remains. No Google resource, workbook, OAuth, deployment, production data, sharing change or paid service was used.

**Disposition:** The atomic strategy is integrated into the application service behind an explicit trusted server configuration, with no staged fallback in that mode. Keep the real Google adapter disabled until the external identity/private-data-access blocker is resolved and a zero-cost synthetic test is explicitly authorized. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains the final integrated/live testing and acceptance package.

## 25. Atomic retry verification after ambiguous read-back

The integrated test exposed a critical idempotency edge case: the atomic batch may successfully append both the Active assignment and its COMMITTED audit event, while the immediate post-batch read-back fails. The finalizer then appends a RECOVERY_REQUIRED marker. Previously, the outer service could see the COMMITTED event on retry and return ALREADY_COMMITTED without re-reading the assignment.

**Correction:** In ATOMIC_BATCH mode, an existing COMMITTED event is no longer sufficient by itself for an idempotent success response. Before returning ALREADY_COMMITTED, the service now:
1. Reads the current Project assignment rows through the complete authoritative repository-read contract.
2. Requires exactly one row with the committed Assignment_ID.
3. Compares the complete assignment record against the New_Assignment snapshot stored in the matching PREPARED event, including Active status and all configuration/version/actor/date fields.
4. If replacing, requires exactly one prior assignment still Active with Effective_To equal to the recorded Prior_Close_Effective_To.
5. Rejects any other overlapping Active assignment for the same configuration key.
6. Returns INCOMPLETE if the verification read cannot be completed; returns MANUAL_REVIEW if the current records conflict. It does not replay or repair.

This permits a retry to safely confirm a batch that actually applied after a transient read failure, while preventing an audit-only COMMITTED record from bypassing current-state verification. The existing staged mode retains its prior idempotency behavior; this stricter verification is applied to the integrated atomic strategy.

**New error/recovery coverage:** Atomic service tests now cover PREPARED append failure, PREPARED append that persists then throws, preflight read failure, batch applied but post-batch read-back failure, recovery-marker append failure, retry after a temporary read-back failure, and a current assignment changed after commit. In the read-back failure case, the first call returns INCOMPLETE; the retry performs a new authoritative assignment read and returns ALREADY_COMMITTED only when the exact assignment and prior state match. A deliberately altered assignment returns MANUAL_REVIEW.

**Evidence:** Integrated service/error-recovery suite 55/55; batch planner 31/31; batch outcome classifier 24/24; atomic finalizer 18/18. Total **128/128** isolated JavaScript cases. The fake repository simulates batch atomicity and authoritative read envelopes; no real adapter, Node CLI, Apps Script, Sheets API, LockService or concurrent-editor test was performed.

**Disposition:** Atomic retry verification is implemented and covered synthetically. Real adapter and runtime remain unverified; external identity/private central data access and direct-editor interference remain unresolved. WP-01 remains OPEN, WP-02 gated, WP-09 reserved for final integrated/live testing and acceptance.


## 26. Atomic read-back must confirm the configured physical tables

A complete/authoritative flag alone is not sufficient for the finalizer to confirm that the batch affected the intended database. The post-batch assignment and audit reads must pass the same physical-envelope checks as preflight:

- exact configured spreadsheet ID;
- exact configured assignment or audit sheet ID;
- header row at index 0 and the complete canonical ordered header list;
- assignment reads must also provide a one-to-one logical Assignment_ID to physical row mapping, with every mapping tied to that read's readId; both post-batch read IDs must differ from their corresponding preflight read IDs so a cached preflight snapshot cannot be relabelled as read-back;
- the read must still declare complete authoritative rows and a nonempty read ID and timestamp.

If either post-batch read fails these checks, the finalizer returns INCOMPLETE, records a best-effort recovery marker, and prohibits replay. It does not classify the outcome from rows returned by an unexpected sheet or schema.

**Regression evidence:** four cases deliberately changed the post-batch assignment sheet ID, audit header mapping, or reused a preflight read ID. All were rejected as INCOMPLETE; none caused a second batch attempt. Atomic finalizer suite: 22/22.

**Evidence boundary:** The checks validate the adapter's returned envelope; they do not independently prove that an adapter truthfully scanned the live workbook or that its read is transactionally consistent. No real adapter, Google API, Apps Script runtime, LockService or direct-editor concurrency test has been performed. The known direct-Editor race remains.

**Disposition:** Source-level read-back validation is hardened. WP-01 remains OPEN; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.
