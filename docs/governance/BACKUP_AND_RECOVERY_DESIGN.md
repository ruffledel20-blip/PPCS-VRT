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

## 3. Backup types

| Backup | Contents | Suggested timing |
|---|---|---|
| Full database copy | All PPCS database tabs and records | Daily or before major changes |
| Schema/configuration export | Sheet headers, schema version, configuration | Before each schema upgrade |
| Source-code backup | GitHub repository history | Every committed change |
| Pre-change backup | Database copy before bulk update or migration | Before each material data change |

The final frequency must be selected based on data volume, account quotas and acceptable data loss.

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

## 7. Open decisions

- Required recovery point objective (maximum acceptable data loss).
- Required recovery time objective (maximum acceptable restoration time).
- Backup frequency.
- Backup retention period.
- Who may initiate and approve restoration.
- Whether the existing free Drive storage allowance is sufficient.

## 8. Approval state

This is a proposed design, not an active backup system. No live spreadsheet has been created, copied or modified. The design must be validated against the user's existing account storage and quotas before implementation.
