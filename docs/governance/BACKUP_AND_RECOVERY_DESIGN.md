# PPCS Backup and Recovery Design

**Status:** Draft — WP-01  
**Cost requirement:** No paid backup service or additional storage purchase.

## 1. Objectives

Protect application configuration and project records from accidental deletion, corruption, unauthorized modification and service interruption. Recovery must preserve record identifiers and historical information.

## 2. Proposed zero-additional-cost approach

Subject to the user's existing Google Drive storage allowance and account capabilities:

1. Maintain a controlled backup folder in the existing Google Drive account.
2. Create dated copies/exports of the PPCS database spreadsheet on an agreed schedule.
3. Export important configuration and schema definitions alongside the data backup.
4. Keep backup files separate from the live working spreadsheet.
5. Maintain a backup register recording backup time, source file, destination file, record counts where practical and verification result.
6. Periodically test restoration into a separate test spreadsheet.
7. Never restore over production without explicit user authorization.

No additional Drive storage is to be purchased. If available storage is insufficient, stop and ask before using any paid option.

## 3. User-directed manual operation

The user has selected manual initiation for backup and recovery. The application should provide an understandable manual backup action and a guided restore process, rather than require scheduled/automatic backups.

| Operation | User action | Required safeguard |
|---|---|---|
| Full database backup | User initiates a dated copy/export | Confirm source, destination, completion and record counts where practical |
| Schema/configuration export | User initiates before a schema upgrade | Include schema/version information and configuration without secrets |
| Pre-change backup | User initiates before a material/bulk change | Do not proceed if the backup cannot be verified |
| Recovery | User initiates restore | Restore to a separate test location first; verify IDs, relationships, history and counts |

The interface must explain what will be copied/restored and ask for confirmation before a destructive or irreversible step. No production restoration occurs without explicit user authorization.

## 4. Restore principles

- Restore first into a separate test location.
- Confirm the source backup and its date.
- Verify sheet names, headers, row counts and key relationships.
- Check that IDs remain unchanged.
- Confirm historical event tables are present.
- Record missing, duplicate or inconsistent records.
- Obtain explicit authorization before any production restoration.
- Never silently overwrite newer data.

## 5. Recovery testing

Required tests:
- Restore a full backup to a test spreadsheet.
- Compare key record counts.
- Check uniqueness of IDs.
- Check parent-child references.
- Check representative historical records.
- Confirm formulas and configuration are intact.
- Record recovery duration and issues.

## 6. Security

- Restrict backup folder access.
- Do not expose backup links to Clients unless explicitly intended and separately secured.
- Do not put real project records or personal data in the public GitHub repository.
- Do not include secrets, tokens or credentials in backups intended for source control.
- Log backup and restore operations without exposing sensitive content.

## 7. Remaining design checks

- Confirm that the existing free Drive storage allowance is sufficient; do not purchase extra storage.
- Define the manual backup file format, naming, destination and verification checklist.
- Define restore authorization and safeguards, including separate test restoration before any production restore.
- Explain the data-loss and recovery-time implications of user-initiated rather than scheduled backups.

## 8. Approval state

This is a proposed design, not an active backup system. No live spreadsheet has been created, copied or modified. The design must be validated against the user's existing account storage and quotas before implementation.


## 9. Proposed manual backup package and register

The user initiates each backup. The backup action must create a coherent package from a single confirmed source snapshot; it must not silently run on a timer or require a paid service.

### 9.1 Backup package contents

Each package should contain, as applicable:

1. A dated private copy of the complete PPCS database spreadsheet, preserving sheet names, headers, formulas and values.
2. A schema/version manifest identifying the application schema version and backup format.
3. A backup manifest containing Backup_ID, source identifier, creation timestamp, initiating User_ID, package contents, sheet/table names, row counts where practical, and verification outcome.
4. Separate exports of configuration/schema definitions needed to interpret the data, without credentials, tokens or secrets.
5. A clear status: Started, Completed, Failed or Verification_Failed.

The manifest must be stored alongside the backup in the restricted backup location. A backup is not reported as successful merely because a copy operation returned without an error.

### 9.2 Backup verification

Before marking a package Verified:

- Confirm the copied file exists and is readable by the owner.
- Compare expected and copied sheet names and header rows.
- Compare row counts for each data sheet where practical.
- Check representative permanent IDs and parent-child references.
- Confirm required history/event sheets are present.
- Confirm schema version and manifest match the package.
- Record any skipped, incomplete or failed component.
- Never claim that a checksum or integrity test was performed unless it was actually calculated.

If verification fails, mark the package Verification_Failed and do not present it as a valid recovery point.

### 9.3 Recovery workflow

1. User selects a specific verified backup package and confirms its date/source.
2. System restores into a separate test spreadsheet/location only.
3. User reviews the restore report: sheet/header match, row counts, ID uniqueness, relationships, history records and configuration.
4. Differences and data-loss window are displayed; newer live data must never be silently overwritten.
5. A production restore remains blocked until the user gives explicit, separate authorization. The user must confirm the exact target and consequences immediately before the operation.
6. Record the restore attempt and result. Preserve the original backup unchanged.

### 9.4 Retention and storage safeguards

- Do not automatically delete old backups in the initial design.
- Do not promise unlimited retention or capacity.
- Before creating a backup, check available account storage where a supported reliable check exists; otherwise require the owner to confirm sufficient space and provide a clear failure path.
- Do not purchase additional storage, activate a paid backup service or enable billing.
- The user's existing personal Google storage is shared with Gmail, Drive and Photos; PPCS must not assume that the full advertised allowance is available.
- Manual initiation means no new backup is guaranteed unless the user initiates it. The interface should show the last verified backup date and warn when no verified backup exists.
- Backup frequency, retention duration and recovery-point/recovery-time targets remain user decisions and must not be invented.

## 10. Proposed backup metadata

A Backup_Events table may record Backup_Event_ID, Backup_ID, Operation, Source_Reference, Destination_Reference, Initiated_By, Started_At, Completed_At, Status, Verification_Summary and Error_Code. Do not store public links, credentials or file contents in this table. The separate manifest remains with the backup package so that the package can be identified even if the live database is unavailable.

## 11. Approval and test status

This is a proposed manual process. No backup has been created and no restore has been executed. A safe non-live restore test is required before WP-01 can pass its recovery criterion. Production restore requires explicit user authorization. Backup retention, frequency and recovery objectives remain open.

## 12. Capacity, consistency and account-storage constraints (reviewed 2026-12-21)

The backup design must operate within the owner's existing free Google account storage. Google states that personal account storage is shared across Drive, Gmail and Google Photos (currently up to 15 GB for a standard personal account, subject to the account's actual plan/promotions and current usage). PPCS must not assume all of that space is available. No additional storage may be purchased for this programme.

A full database copy consumes additional Drive storage while the backup exists. Before backup, the owner must confirm sufficient free space unless a reliable supported storage check is implemented and verified. If space is insufficient or uncertain, stop before creating the copy; do not silently delete older backups or purchase storage.

A backup copy is not automatically a complete recovery solution. It must be independently verified against the source schema, sheet list, headers, row counts and key relationships. The app must not report success based only on a successful Drive copy call.

**Consistency limitation:** The PPCS ScriptLock can prevent concurrent writes from cooperating PPCS executions, but it cannot prevent someone with direct spreadsheet Editor access from manually editing the workbook during backup. Therefore, a backup must record its start/end times and verification results, and the owner must be instructed not to edit the database directly during the backup window. If verification detects changing/inconsistent counts or headers, mark the backup Verification_Failed. Do not claim a transactionally consistent point-in-time snapshot unless a future implementation proves one.

Google Drive's revision history is not a substitute for the PPCS backup package. Older binary revisions may be automatically purged unless retained, and the revision-list API may omit older entries for frequently edited Workspace files. Keep explicit verified backup copies and manifests; do not rely on undocumented or assumed unlimited revision retention.

Official references:
- Personal Google storage sharing: https://support.google.com/drive/answer/9312312
- Apps Script LockService: https://developers.google.com/apps-script/reference/lock
- Drive revisions and retention: https://developers.google.com/workspace/drive/api/guides/manage-revisions

## 13. Open backup policy decisions and non-live evidence

The business-policy inputs below were subsequently approved in DEC-047 and are not open questions: weekly manual initiation, 12-week retention, RPO 7 days, RTO 2 business days and existing free Google Drive storage only.

The remaining G05 evidence dependencies are:
- Actual total free Google Account storage in the designated backup owner's account.
- Confirmation that the backup actor is the designated owner account and that the restricted backup folder is in that account.
- A separately authorized synthetic backup and restore rehearsal; no such rehearsal has been run.
- Manual handling of backup packages that have reached the 12-week retention age.

The application should display the last verified backup and its age, and warn when it is overdue. Weekly manual initiation does not guarantee the 7-day RPO if the owner misses a backup.

**Retention handling:** Do not automatically delete backups. At 12 weeks, mark a package as due for owner review. Manual deletion may occur only after a newer backup has been independently verified and the owner explicitly confirms the exact backup package(s) to delete. If storage is insufficient and the owner has not authorized cleanup, stop the new backup operation; do not delete older verified backups automatically.

A safe non-live recovery rehearsal must restore a verified package to a separate synthetic spreadsheet and compare schema version, sheet names, ordered headers, row counts, key uniqueness, parent-child relationships, history/event tables and representative values. Record actual recovery duration and any data-loss point. This rehearsal is not WP-09 integrated/live acceptance and must use synthetic resources only after the user explicitly authorizes the exact no-cost setup.

**Current status:** No backup has been created and no restore has been run. AC-29 remains Pending. No production restore is authorized.


## 14. User-approved backup policy inputs — DEC-047 (2026-12-21)

The user approved weekly manual backup initiation, 12-week retention, RPO 7 days, RTO 2 business days and existing free Google Drive storage only, with no additional purchase.

These are policy targets, not demonstrated operational performance. Manual weekly backup is not automatic. If the owner does not initiate and verify a backup, the latest recoverable point may be older than seven days and the RPO may be breached. The interface and operating procedure must show the last verified backup date and warn when overdue; do not represent this as scheduled backup unless a later approved zero-cost implementation is proven.

Before creating a backup, measure total Google Account usage through Drive API v3 about.get in the designated owner context only if the Apps Script Advanced Drive Service is available and authorized without cost. DriveApp.getStorageUsed() is Drive-only and cannot establish total Drive+Gmail+Photos headroom; File.getSize() returns 0 for native Google Workspace files and cannot estimate a Sheets copy. If aggregate measurement is unavailable, the designated owner must manually confirm sufficient total free account storage and a conservative margin. If storage is insufficient or uncertain, stop. Never delete older verified backups automatically to make room, purchase storage or switch to a paid service.

The target retention window is 12 weeks. At or after 12 weeks, mark a package due for owner review; do not automatically delete it. Manual deletion requires a newer independently verified backup and explicit owner confirmation of the exact package(s). A successful Drive copy operation alone is not verification.

The 7-day RPO and 2-business-day RTO are targets, not tested results. A restore rehearsal must measure actual recovery time and data-loss point. No backup or restore has been executed. Any synthetic exercise requires explicit authorization for exact no-cost resources. Production restore requires separate explicit authorization. No purchase, paid service, billing activation or production change is authorized.


## 15. DEC-047 backup policy implementation boundary and storage measurement (2026-12-21)

The controlling policy remains: weekly manual backup initiation; 12-week retention; RPO 7 days; RTO 2 business days; existing free Google Drive storage only. These are policy targets, not demonstrated recovery performance. No scheduled trigger or automatic backup is required.

### 15.1 Designated owner and storage measurement

Because the selected Web App executes as the accessing user, Drive operations run under the initiating user's authority. Only the designated backup-owner account may initiate the central PPCS backup, and the server must verify that the authenticated effective user is that designated owner before copying the database. This keeps backup copies in one known account rather than distributing them across individual administrators' Drives.

DriveApp.getStorageUsed() is Drive-only usage, not total Google Account usage across Drive, Gmail and Photos. DriveApp.getStorageLimit() alone therefore cannot establish total remaining account storage. Google Drive API v3 about.get exposes storageQuota.usage (total across services), usageInDrive, usageInDriveTrash and limit. The Advanced Drive Service may be used only if it is available and can be authorized without charge; if not, total account headroom is UNAVAILABLE and the owner must manually confirm free Google Account storage before a copy.

Do not use DriveApp File.getSize() as the estimated size of a native Google Sheets backup: Google documents that Workspace application files return 0 bytes through this method, while Google Account storage guidance states that collaborative files created or edited after 1 June 2021 count against storage. Require owner-confirmed headroom before copy, then re-measure aggregate storage usage after the copy where the aggregate API measurement is available. A storage/quota exception stops the backup; do not retry automatically or report a completed backup.

### 15.2 Backup isolation and consistency

- The backup destination folder must remain private to the designated owner; the database's Anyone-with-link Editor setting must never be copied to the backup folder or package.
- Do not return a public backup URL to normal users or Clients.
- Hold the PPCS script lock while quiescing cooperating application writes and initiating the copy, but disclose that direct spreadsheet Editors can still edit manually outside ScriptLock.
- Record backup start/end timestamps and verification results. If sheet/header/row-count checks indicate concurrent manual edits or inconsistent contents, mark Verification_Failed.
- Do not claim a transactionally consistent point-in-time snapshot unless a later implementation proves it.

### 15.3 Retention and recovery safeguards

- Keep up to 12 weeks of verified backup packages as the target retention window.
- Do not automatically delete backup files. Flag packages at/after 12 weeks for owner review; manual deletion requires a newer independently verified backup and explicit confirmation of exact package(s).
- If no space is available and no cleanup has been authorized, stop before creating a new backup. Do not purchase storage, switch platforms or silently delete old backups.
- Restore only to a separate synthetic/test spreadsheet during WP-01. Production restore requires a separate explicit authorization naming the exact target and consequences.
- Measure actual restore duration and data-loss point; do not claim the 2-business-day RTO or 7-day RPO has been demonstrated before a rehearsal.

### 15.4 Current G05 evidence

The repository contains the backup/recovery design and Backup_Events schema, but no verified backup package or restore rehearsal is recorded. No backup/restore application service has been accepted as implemented. Actual total owner storage headroom remains unknown. A synthetic restore rehearsal requires the user's explicit authorization for the exact no-cost test resource. WP01-G05 remains OPEN.

Official references:
- DriveApp storage methods: https://developers.google.com/apps-script/reference/drive/drive-app
- Drive API v3 about.get storageQuota: https://developers.google.com/workspace/drive/api/reference/rest/v3/about
- Apps Script File.getSize(): https://developers.google.com/apps-script/reference/drive/file#getSize()
- Google Account storage rules: https://support.google.com/drive/answer/9312312
- Apps Script LockService: https://developers.google.com/apps-script/reference/lock


## 16. Backup-owner and storage verification status — superseded by DEC-053

The user has identified their own existing free Google Drive as the backup destination and confirmed that backups will be user-driven only. The user is the designated backup owner; a separate owner account is not required.

The prior draft request for the user to submit a storage screenshot, total used/quota figures and owner attestation before design closure is withdrawn. Those details are not a current programme dependency. Actual available storage is checked or confirmed only when the user explicitly initiates a backup.

At the time of a user-requested backup:
- Verify that the authenticated initiating account is the user's designated backup-owner account and has Drive authority to create the private copy.
- Use an approved no-cost Google-native aggregate storage measurement in that execution context if available. DriveApp.getStorageUsed() alone is Drive-only and is not total Google Account storage.
- If aggregate storage cannot be measured, ask the user to confirm sufficient free storage at that time.
- If storage is insufficient or uncertain, reject before copying. Do not create a partial backup, retry automatically, delete older backups or purchase capacity.

**Current status:** owner/destination model resolved at design level under DEC-053; actual storage is unmeasured until a user-requested backup. No Google Account was accessed, no backup was created and no restore was run. Manual backup service implementation and the separately authorized synthetic restore rehearsal remain outstanding; WP01-G05 remains OPEN for those evidence items.

## 17. User clarification — user-driven backups only (2026-12-21)

**Controlling user direction:** the user will use their own existing free Google Drive storage. Every PPCS backup must be initiated deliberately by the user. There shall be no automatic backup, scheduled backup trigger, time-driven Apps Script trigger, background backup job, automatic duplicate/copy creation or automatic retention cleanup. This section supersedes any wording in earlier sections that could be read as requiring an automated backup schedule or a separate backup-owner account to be identified by a second party.

### 17.1 Owner and destination

The user is the designated backup owner. The backup destination is a private folder in the user's own existing free Google Drive account. The same Google account must be the authenticated account initiating the manual backup and owning the resulting copy. The server must enforce the Administrator-only backup action and verify the effective identity and Drive authority at execution; a browser-supplied email or client-side role is not proof. Do not store the user's full email address in public repository records.

### 17.2 Manual initiation and storage control

- A backup is created only after the user explicitly selects the backup action and confirms the operation. No schedule or automatic trigger may invoke it.
- The interface should show the last verified backup date and package size/status where known, and explain that the user controls when another copy is made. The existing DEC-047 weekly manual initiation remains a target/reminder only; it is not a scheduled job and a missed target may breach the 7-day RPO.
- Immediately before a user-requested backup, check total Google Account storage in the executing user's context if an approved Google-native, no-cost measurement is available. DriveApp.getStorageUsed() is Drive-only and must not be represented as total account headroom. If aggregate measurement is unavailable, ask the user to confirm sufficient free storage at that time. Do not require a storage screenshot or disclose account figures in the public repository as a prerequisite to design closure.
- If available space is insufficient or cannot be reasonably confirmed, reject that requested backup before copying. Do not retry automatically, delete older backups, purchase storage or switch platforms. The user may decide whether to free space manually and initiate a new request.
- After a successful copy, verify the package independently and report the result. A copy operation alone is not a verified backup.

### 17.3 Retention and recovery

The existing 12-week retention, 7-day RPO and 2-business-day RTO remain policy targets from DEC-047; they are not guarantees. No backup is automatically removed at 12 weeks. The system may flag a package for user review, but any deletion must be separately user-initiated, name the exact package(s), and require a newer independently verified backup. Restore remains user-initiated; first restore to a separate synthetic/test spreadsheet. Production restore requires separate explicit authorization.

### 17.4 Dependency disposition

The user has now identified their own existing free Google Drive as the backup destination and confirmed manual/user-driven operation. The former dependency to identify a separate backup-owner account and obtain storage screenshots in advance is **RESOLVED at the design/ownership level**. Actual available storage is not measured by this repository decision and must be checked or confirmed only when the user requests a backup. The manual backup and restore service is not yet implemented, no backup/restore has been executed, and the separately authorized synthetic restore rehearsal remains outstanding. WP01-G05 therefore remains OPEN for implementation feasibility and non-live recovery evidence, not because the user must now submit account storage figures before design can proceed.


## 18. WP-01-G05 implementation boundary and dependency assessment (2026-12-21)

A fresh repository-wide source inventory at development commit `c6dd8f7811047fa9520e9f0fd4e57d5bc0681b05` confirms that the current source defines the ten-column `Backup_Events` worksheet in `SetupDatabase.gs`, but contains no executable backup/restore service, no production Web App entry point/API adapter, and no production session/security layer. The initializer is explicitly development-only and is not a backup service.

This is a material implementation dependency, not a reason to create a parallel platform or bypass the approved work-package sequence. A callable backup endpoint cannot safely authorize the action using a browser-supplied email, client-side Administrator flag, or an unverified identity. It must consume the trusted effective-user/session and server-side permission contract established by the application security work. No backup code is to be placed in `SetupDatabase.gs`, and no new standalone identity/session system is to be invented solely for backup.

### 18.1 Required implementation contract

When the trusted application execution context exists, the manual backup operation must:

1. Run only after an explicit Administrator action and confirmation; no timer, installable trigger, scheduled job, background copy or automatic retry may invoke it.
2. Verify the authenticated effective user is the designated backup owner, has the required server-side Administrator permission, and has Drive authority to create the private destination copy.
3. Verify the source is the marked PPCS database and the destination is a private folder in the same owner's existing free Drive. Do not copy the source's Anyone-with-link Editor exposure to the backup package; verify the resulting package's actual access state before reporting success.
4. Perform the point-of-action storage preflight using a no-cost aggregate Google-native measurement if available; otherwise obtain the owner's explicit confirmation of sufficient free storage. If storage or authority is uncertain, stop before copying.
5. Acquire the PPCS script lock for cooperating application writes, record start/end metadata, and instruct the owner not to edit the Sheet directly during the backup window. ScriptLock cannot prevent direct edits by spreadsheet Editors.
6. Copy the complete workbook and required manifest into the private destination, then independently verify sheet names, ordered headers, row counts, representative permanent IDs, parent-child references and required history/event sheets. Do not claim transactional point-in-time consistency or checksum verification unless actually proven/calculated.
7. Record `Succeeded` only after verification. Use `Failed` or `Verification_Failed` otherwise. Do not automatically retry, delete older backups, or silently delete an incomplete copy. Never expose the private backup URL to Clients or ordinary users.
8. Keep 12-week retention as an owner-review target only. Any deletion is a separate owner-initiated action naming exact package(s), after a newer independently verified backup.
9. Restore only to a separate synthetic/test spreadsheet for the WP-01 rehearsal. Do not overwrite the source or any production workbook. Production restore remains blocked absent separate explicit authorization.

The existing `Backup_Events` table is an event register, not a substitute for the manifest stored with each package. The manifest must identify the backup, source, timestamp, initiating user ID, schema version, contents, verification result and any failure without storing credentials, tokens or public links.

### 18.2 Current gate disposition

The owner/destination policy and storage-at-request rule are resolved by DEC-053. The user approved Option B under DEC-054: WP01-G05 is PASS only for the bounded design/contract and transfer scope. The executable manual backup service and synthetic restore rehearsal are transferred to the first bounded WP-02 application-security/integration scope after the trusted server-side identity/session and permission foundation exists. This is a sequencing transfer, not implementation acceptance or proof of recovery capability. The exact no-cost synthetic test resource still requires separate explicit user authorization. Do not bypass WP-02's security boundary by trusting client-supplied identity.



## 19. DEC-054 — approved WP-01-G05 disposition (2026-12-21)

The user approved closing WP01-G05 on the bounded backup/recovery design and implementation contract, and transferring executable implementation plus synthetic restore rehearsal to the first bounded WP-02 application-security/integration scope after trusted server-side identity/session and permissions exist.

This does not authorize a backup, restore, synthetic spreadsheet/resource creation, production restore, deployment, account access, paid service or billing. The separate synthetic test resource requires explicit authorization for the exact no-cost setup. All DEC-053 manual-only, private free-Drive, storage preflight, identity, authorization, verification and no-automatic-deletion constraints remain binding.
