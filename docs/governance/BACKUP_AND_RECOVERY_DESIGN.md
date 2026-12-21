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

The following remain deliberately unselected because the user has not supplied the business requirements:

- Backup frequency (manual only is confirmed; no scheduled or automatic backup).
- Retention duration / number of verified copies to keep.
- Recovery Point Objective (maximum acceptable data-loss window).
- Recovery Time Objective (acceptable time to restore and resume work).
- Required minimum free storage headroom before starting a backup.

The application should display the last verified backup and its age, and warn that manual initiation means no new recovery point is guaranteed until the owner creates one. It must not invent a retention period or delete older backups automatically.

A safe non-live recovery rehearsal must restore a verified package to a separate synthetic spreadsheet and compare schema version, sheet names, ordered headers, row counts, key uniqueness, parent-child relationships, history/event tables and representative values. Record actual recovery duration and any data loss. This rehearsal is not WP-09 live testing and must use synthetic resources only after the user explicitly authorizes the exact zero-cost setup.

**Current status:** No backup has been created and no restore has been run. AC-29 remains Pending. No production restore is authorized.


## 14. User-approved backup policy inputs — DEC-047 (2026-12-21)

The user approved weekly manual backup initiation, 12-week retention, RPO 7 days, RTO 2 business days and existing free Google Drive storage only, with no additional purchase.

These are policy targets, not demonstrated operational performance. Manual weekly backup is not automatic. If the owner does not initiate and verify a backup, the latest recoverable point may be older than seven days and the RPO may be breached. The interface and operating procedure must show the last verified backup date and warn when overdue; do not represent this as scheduled backup unless a later approved zero-cost implementation is proven.

Before creating a backup, confirm actual free Drive storage headroom, including space consumed by Gmail, Drive and Photos and the backup package size. If storage is insufficient or uncertain, stop. Never delete older verified backups automatically to make room, purchase storage or switch to a paid service.

Retain up to 12 weeks of verified backup packages. Rotate only after a newer backup is independently verified and preserve the 12-week retention objective. A successful Drive copy operation alone is not verification.

The 7-day RPO and 2-business-day RTO are targets, not tested results. A restore rehearsal must measure actual recovery time and data-loss point. No backup or restore has been executed. Any synthetic exercise requires explicit authorization for exact no-cost resources. Production restore requires separate explicit authorization. No purchase, paid service, billing activation or production change is authorized.
