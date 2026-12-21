# WP-01 Google-Native Capacity Monitoring and CAPACITY STOP Design

**Status:** Design baseline for WP-01 review; not implemented, deployed or runtime-tested.  
**Controlling decision:** DEC-052 (Google-only stack and CAPACITY STOP), retaining DEC-050 thresholds.  
**Scope:** Google Apps Script, Google Sheets, existing Google Drive capacity and GitHub Free only.

## 1. Purpose and binding constraints

This document translates DEC-050 and DEC-052 into an implementation contract. It does not authorize live Google resources, account inspection, deployment, production data access/change, billing, or testing. The design must not introduce another platform, paid monitoring, a paid quota, or an additional storage provider.

The application must preserve approved functional limits, records, immutable baseline snapshots, document versions and history. It must not delete records, shorten retention, omit history, or partially complete an operation to make capacity available.

The Sheets 20-million-cell limit is a hard platform ceiling, not a supported PPCS workload target. The source workload model already demonstrates that the full-density interpretation of approved maxima plus baseline snapshots can exceed it. The app therefore must preflight the actual workbook grid and each proposed expansion; it must not rely on theoretical maxima as a safe capacity estimate.

## 2. Resource telemetry and evidence classification

Every metric is independent. Store/report: resource name, measurement method, used amount, applicable limit, remaining amount, percentage, timestamp, measurement context, and status (MEASURED, UNAVAILABLE, STALE, or ERROR). Never combine different resources into a single score.

| Resource | Supported measurement/design | Important boundary |
|---|---|---|
| Google Sheets allocated grid cells | Sum getMaxRows() × getMaxColumns() for every sheet in the authoritative workbook. Include all tabs, not only PPCS data rows. Re-read before any operation that may add rows/columns or tabs. | This measures allocated grid cells, not merely non-empty cells. Validate against the actual workbook and current Google limit before implementation. |
| Google Account storage | DriveApp.getStorageUsed() reports bytes stored in the current user's Drive; DriveApp.getStorageLimit() reports the user's allowed Drive storage. These are not, by themselves, a reliable total-usage measure across Drive, Gmail and Photos. Google Drive API v3 about.get exposes storageQuota.usage (total across services), usageInDrive, usageInDriveTrash and limit. | Under USER_ACCESSING, all measurements describe the executing user. Use total storageQuota.usage/limit only when the Drive API Advanced Service is available and authorized without cost and the executing identity is the designated backup owner. Otherwise mark total account headroom UNAVAILABLE and require the owner to confirm total free Google storage. DriveApp File.getSize() returns 0 for Google Workspace application files, so it must not be used to estimate a native Sheets backup copy. |
| Native Google Sheets backup size | Google states that collaborative Google files created or edited after 1 June 2021 count toward account storage. | Apps Script File.getSize() returns 0 for Google Workspace application files; do not interpret that as zero storage consumption. Require conservative owner-confirmed headroom before copy and re-measure aggregate usage afterward. |
| Apps Script service quotas | There is no general Apps Script API in the reviewed quota guidance that reports live remaining consumption for every service quota. Use published quota limits as design constraints, track only specific remaining-quota methods that Google exposes (for example, MailApp remaining daily recipients if email is used), and inspect execution history during authorized diagnostics. | Do not invent a live percentage for unobservable per-user/day/service quotas. Mark them UNAVAILABLE. Treat a quota/limit exception as a stop trigger for the affected service/application operation. |
| Apps Script execution health | Use the Apps Script Executions dashboard for owner/operator diagnostics; application-side execution duration may be recorded for completed calls where safe. | Dashboard monitoring is not a real-time application API and does not prove remaining daily quota. A hard execution/runtime cutoff may prevent application code from sending its own notification. |
| Sheets API request quota (if API is used) | Apply bounded request accounting for PPCS-issued calls and use current published per-minute limits as constraints. | Client-side counters cannot observe all other users/scripts sharing a quota. A 429/quota response is authoritative; do not blindly replay a non-idempotent operation. |

Official references:
- DriveApp storage methods: https://developers.google.com/apps-script/reference/drive/drive-app
- Apps Script quotas and monitoring guidance: https://developers.google.com/apps-script/guides/services/quotas
- Google Sheets 20-million-cell announcement: https://workspaceupdates.googleblog.com/2026/09/doubled-cell-limits-in-google-sheets-now-generally-available.html
- LockService: https://developers.google.com/apps-script/reference/lock

## 3. Warning thresholds and notification rules

Retain DEC-050 thresholds independently for every resource whose usage and limit can be measured reliably:

| Utilization | Severity |
|---:|---|
| 70% | Early warning |
| 80% | Warning |
| 90% | High usage |
| 95% | Critical |
| 100% / applicable hard limit | CAPACITY STOP |

At the first crossing of a band, notify the Administrator with the measured resource, numerator, denominator, remaining capacity, percentage, measurement timestamp, and recommended action. Suppress duplicate notifications within the same band; notify again on a higher band. Record notification attempts and delivery outcome only when the logging resource remains available. A recovery notice may be sent after usage falls below a crossed band.

Do not fabricate thresholds for a resource whose quota is not exposed as a measurable counter. For those resources, show UNAVAILABLE — Google does not expose a reliable live remaining-quota measurement — and use the service's actual quota exception as the stop trigger.

## 4. Mandatory server-side operation gate

Every callable server-side entry point must pass through one central capacity gate before reading protected data or performing business work. Hiding controls in the browser is not enforcement. No public callable function may bypass the gate.

The gate must:
1. Read the persistent stop state and reject normal operations if it is STOPPED, RECOVERY_PENDING, unreadable, malformed, or stale beyond its defined validity window.
2. Acquire the same script-wide lock protocol used by PPCS write operations before any multi-step state-changing operation. Lock timeout means reject the operation; do not proceed unlocked.
3. Measure applicable resources that can be checked safely. A failed or unavailable preflight must not be treated as zero usage.
4. Check projected spreadsheet grid growth, attachment bytes and backup package size before beginning the relevant operation.
5. Reject the operation before its first mutation if it would cross the approved operational stop boundary or exceed a hard limit.
6. Re-check relevant conditions immediately before the commit/mutation boundary when the operation can materially increase resource use.
7. Return one standardized capacity response; do not expose raw stack traces, internal IDs, workbook URLs or sensitive account details.

For spreadsheet capacity, use the actual allocated grid across all tabs, and calculate the proposed new grid before creating tabs or expanding row/column counts. The system must stop before the operation that would cross the boundary, not after a failed partial expansion.

### 4.1 Exact stop boundary and preflight decision

For every resource with a reliable numeric hard limit, calculate utilization as measured usage divided by that resource's applicable limit. The 70%, 80%, 90% and 95% bands are notification levels; **100% is the hard stop**. Do not invent a lower operational stop percentage or a reserve percentage without a separately approved decision.

For the Google Sheets workbook, the measured allocation is the sum of `getMaxRows() × getMaxColumns()` across every worksheet. Before a mutation that can increase allocation, calculate the projected post-operation allocation. If current allocation is already at or above the applicable hard limit, or the projected allocation would reach or exceed that limit, transition to STOPPED and reject the operation **before its first mutation**. Do not allow an operation to consume the final available cells and only then attempt to record its result. The same preflight principle applies to a file upload or backup when its known/owner-confirmed size would reach or exceed available storage.

If a resource's exact usage cannot be measured reliably, it remains UNAVAILABLE; do not substitute an estimate or percentage. For that resource, stop on an authoritative quota/limit exception and do not retry or continue the affected transaction. A failed required measurement is not zero usage.

**Recovery boundary:** normal operations remain stopped until a fresh measurement in the correct resource/owner context confirms that the applicable hard-limit condition has cleared and the next intended operation, including projected growth, fits below the hard limit. For opaque quotas, require authoritative evidence that the quota condition has cleared; a presumed daily reset alone is insufficient. Do not impose an additional percentage clearance threshold that has not been approved. All partial-operation and journal reconciliation checks remain mandatory.

## 5. CAPACITY STOP state and effects

Use an explicit server-side state machine:

- NORMAL — normal authorized operations permitted subject to the gate.
- WARNING — normal operations continue; threshold notifications are active.
- STOPPED — all ordinary application operations are rejected.
- RECOVERY_PENDING — ordinary operations remain rejected while an Administrator verifies capacity and recovery conditions.

A transition to STOPPED is required when:
- a measured resource reaches its applicable hard limit;
- a proposed operation would exceed the approved safe boundary;
- Google returns a quota/limit-exceeded response for a required application service;
- a required capacity measurement fails in a way that prevents the operation's safety from being established; or
- the stop-state control record cannot be read or trusted.

In STOPPED:
- Reject all normal reads that expose business data, writes, CRUD, uploads/download initiation, baseline capture, progress submissions, approvals, history/audit-generating business operations, backups, and background/trigger work.
- Do not retry a quota-exceeded operation automatically or continue later steps of a multi-step operation.
- Permit only a minimal static status response and narrowly scoped Administrator-only read-only diagnostics/recovery where the required resource is not exhausted and the access check can still be completed safely.
- Do not let diagnostics create normal business records, consume the exhausted resource, or silently clear STOPPED.
- Do not perform automatic deletion, archival, retention reduction, baseline omission, or schema/workload changes to regain capacity.

## 6. State persistence, notification failure and atomicity limits

The stop-state record must be stored outside the spreadsheet whose cell limit may be exhausted (candidate: Apps Script ScriptProperties), with a compact version, state, resource, reason code, timestamp and authorized recovery metadata. ScriptProperties is still an Apps Script service with its own limits; it is not an infallible control plane. A secondary marker in the workbook may be used for audit only, never as the sole stop flag.

Use LockService to serialize cooperating executions that read/update the stop state and execute writes. LockService does not protect against direct spreadsheet Editors and does not make multiple Spreadsheet service calls transactional. Where a state-changing operation uses a Sheets API batch that is documented as atomic, keep all related changes in one validated batch; otherwise use the existing operation journal/recovery contract and do not claim transactionality.

If writing the STOPPED marker or sending a notification fails because the relevant service is also exhausted, abort the current request and do not continue business work. On the next executable request, the gate must re-check resource limits and fail closed. Do not assume the app can persist state or send email after every possible quota failure.

**Platform limitation:** If Apps Script itself cannot start or is terminated by a hard execution/quota limit, PPCS code may be unable to render its custom stop page, persist a stop flag, or notify the Administrator. The user may see Google's platform error instead. A static HTML status page can reduce dependencies only when the Web App execution can still start; it cannot override a Google-level execution block. This is an unavoidable availability limitation, not a reason to use another platform.

## 7. Drive uploads, versions and backup safeguards

Before an upload, immutable revision, export or backup:
- Check total Google Account storageQuota.usage/limit through Google Drive API v3 about.get in the verified designated-owner context, if the Advanced Drive Service is available and authorized at no cost. DriveApp.getStorageUsed() is Drive-only and is not total Drive+Gmail+Photos usage.
- Because native Google Sheets file size may report as zero through File.getSize(), do not use it as the expected backup-copy size. Require the designated owner to confirm sufficient total free Google Account storage for the copy using the account storage view and a conservative margin. Do not start if headroom is insufficient or unknown.
- Re-read aggregate storage usage after copy/backup and record the observed change where available.
- Check again immediately before file creation where possible.
- If Drive storage cannot be reliably measured in the execution context, require an owner-side confirmation of sufficient free storage for that operation; if confirmation is absent, reject it.
- On a Drive storage/quota exception, stop the affected operation, do not retry, and do not create a metadata row claiming a file exists.
- For multi-step file + metadata operations, use an operation journal and reconciliation. Never report success unless both the Drive file and corresponding PPCS metadata are verified.
- Backups remain user-initiated under the approved backup policy. Never automatically delete an older verified backup to make room.

The current Drive stress case (15,000 retained revisions × 15 MB = approximately 225 GB) is a conditional maximum, not an expected-use forecast. The existing account's actual free headroom has not been inspected. Preserve approved retention and attachment limits; reject operations that cannot fit.

## 8. Recovery and authorized resume

Only an Administrator with explicit capacity-recovery permission may request recovery. The process must:
1. Keep ordinary operations blocked.
2. Obtain a fresh measurement for the resource that caused the stop, from the correct owner/account context.
3. Verify that usage is below the applicable hard limit and that the intended next operation, including projected growth, fits without reaching or exceeding that limit.
4. Confirm that no partial operation, orphaned file, incomplete baseline, or unresolved journal entry requires reconciliation.
5. Record the recovery decision and evidence in the available control/audit store.
6. Change state from RECOVERY_PENDING to NORMAL only after all checks pass.

If the relevant measurement cannot be obtained or the evidence store is unavailable, remain stopped. A quota reset alone does not automatically clear the application stop state.

## 9. Implementation placement and acceptance evidence

Implementation belongs in the Google Apps Script application layer after WP-01 design acceptance. The guard must be invoked by every server-side entry point, including direct google.script.run calls and background triggers. Do not add a separate platform or paid monitoring service. Keep the principal application file structure governed by the MASTER PROMPT; organize the shared guard in the approved backend source file(s) rather than creating a second backend platform.

Required source-level and isolated synthetic checks before later integrated testing:
- Every server entry point is blocked in STOPPED, including direct calls bypassing the UI.
- Missing, malformed, stale or unreadable stop state fails closed.
- All thresholds fire once per band and again only at the next band; recovery behavior is recorded.
- Spreadsheet allocated-grid calculation includes every tab and projected row/column growth.
- Upload, revision and backup preflight rejects unknown/insufficient owner storage.
- Quota exception stops the operation; no automatic retry, duplicate write or continuation of later steps.
- Multi-step failure leaves a reconcilable journal state and never reports false success.
- STOPPED cannot be cleared by an ordinary user, browser input or quota reset alone.
- Admin recovery requires fresh evidence and leaves the system stopped if any check fails.
- Direct spreadsheet edits are documented as outside LockService and application authorization; integrity reconciliation must detect material drift where possible.

No test in this document has been executed. Actual Apps Script runtime behavior, owner storage context, quota exception handling, notification delivery and the static status fallback remain unproven. WP-01/G04 remains OPEN until its design and evidence boundary is formally reviewed; WP-02 remains gated by the accepted WP-01 Exit Audit; WP-09 remains the final integrated/live testing and acceptance stage.

## 10. Current feasibility conclusion

Google provides measurable Drive storage methods and workbook grid dimensions can be inspected through Sheets, but Apps Script does not expose a general live remaining-quota counter for every service. The application can provide measured warnings for resources it can reliably inspect, and it can fail closed on actual quota errors. It cannot guarantee advance 70–95% warnings for every opaque daily execution/service quota, nor can it guarantee a custom status page or notification when Apps Script itself is prevented from running.

This is the honest Google-only operating boundary. Do not describe all-resource predictive monitoring or uninterrupted custom stop messaging as guaranteed functionality.


## 11. Drive storage measurement correction (2026-12-21)

DriveApp.getStorageUsed() reports bytes stored by the current user in Drive; it is not total Google Account usage across Drive, Gmail and Photos. Google Drive API v3 about.get exposes storageQuota.usage (total usage across services), usageInDrive, usageInDriveTrash and limit. Use aggregate usage/limit only when the API is available at no cost and the executing identity is the designated PPCS backup owner. Otherwise total account headroom is UNAVAILABLE and must be confirmed by the owner.

Apps Script File.getSize() returns 0 for Google Workspace application files. Google Account storage guidance states that collaborative files created or edited after 1 June 2021 count against account storage. Therefore a zero getSize() value must not be treated as zero storage consumption or as an estimate for a native Sheets backup copy.

Official references:
- https://developers.google.com/apps-script/reference/drive/drive-app
- https://developers.google.com/workspace/drive/api/reference/rest/v3/about
- https://developers.google.com/apps-script/reference/drive/file#getSize()
- https://support.google.com/drive/answer/9312312

No API was enabled, no account storage was measured and no backup was created. This is a design correction only.


## 12. User reaffirmation and bounded feasibility disposition (2026-12-21)

The user reaffirmed the MASTER PROMPT and the fixed Google-only stack: Apps Script backend, Sheets database, existing Drive storage and GitHub Free. No alternative platform, paid service, storage purchase, billing activation, retention reduction or scope reduction is permitted. The application must notify at the approved thresholds where measurable and cease normal operations at the applicable hard limit.

The recovery rule is therefore expressed only as a verified clearance of the applicable hard-limit condition plus sufficient projected headroom for the next operation. The earlier proposed below-95% recovery clearance is withdrawn; it was not approved and is not required. Opaque Apps Script quotas remain UNAVAILABLE until an authoritative quota error/clearance can be evidenced. This remains design only: no source implementation, live measurement, runtime test, deployment or production change occurred.
