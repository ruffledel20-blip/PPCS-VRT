# PPCS Cost and Resource Register

**Policy:** Zero additional cost  
**Last updated:** 2026-12-22

## 1. Binding rule

Do not take any action that may incur a charge, subscription fee, usage fee or other cost. Use free options only. If cost is unclear, stop and ask the user before proceeding.

## 2. Proposed resources

| Resource | Intended use | Current position | Cost control |
|---|---|---|---|
| GitHub repository | Source control and documentation | Existing public repository | Use existing free access; do not enable paid features |
| Google Apps Script | Application runtime | Proposed | Check quotas and account eligibility; no paid upgrade |
| Google Sheets | Initial database | Proposed | Use existing account capabilities; monitor limits |
| Google Drive | Project document storage | Proposed | Use existing free storage allowance; do not purchase extra storage |
| Google Identity Services | Google sign-in | Proposed | Confirm applicable free usage and setup requirements before use |
| clasp | Apps Script source synchronization | Optional | Open-source tool; no paid service required |
| Third-party libraries | UI components and charts | Not selected | Avoid paid dependencies and unnecessary CDN runtime dependencies |

## 3. Cost gates

Before using a new service or enabling a feature:
1. Identify whether it requires a subscription, billing account, paid plan or usage-based charge.
2. Check whether the required capability is available on the user's existing free account.
3. Record relevant quotas and limitations.
4. If uncertain, do not activate or consume the service; ask the user first.

## 4. Prohibited without explicit user approval

- Paid hosting or database services.
- Paid APIs or usage-based API services.
- Google Workspace upgrades or additional storage purchases.
- Paid GitHub plans, add-ons or runners.
- Paid templates, themes, plugins or libraries.
- Any service that requires a billing account where charges may occur.

## 5. Resource constraints to monitor

- Apps Script daily and per-execution quotas.
- Apps Script execution duration.
- Google Sheets row, cell, concurrency and performance constraints.
- Google Drive storage limits and sharing behavior.
- Browser memory and client-side rendering performance.
- GitHub repository and automation limits.

## 6. Current cost position

No paid service has been selected or activated as part of this design work. This register does not guarantee that all proposed Google services will remain free under every account, usage pattern or future policy change. Validate before implementation and again before deployment.



## 7. Research update — platform quotas and capacity

Official Google documentation reviewed for WP-01:
- Apps Script quotas differ by account type and can change; ordinary script executions have a six-minute limit in the current published quota table, and simultaneous execution limits apply. These are constraints, not a capacity guarantee.
- Sheets API has per-minute request quotas and recommends backoff/retry for quota responses. Google states Sheets API use is available at no additional cost, but quotas and account restrictions still apply.
- A personal Google account has up to 15 GB shared across Drive, Gmail and Photos; PPCS does not receive a dedicated 15 GB allocation.

No maximum PPCS users, projects or records has been approved. Capacity must be tested with synthetic data against expected workload. Do not request paid upgrades or quota increases as part of this programme.


## 8. Updated platform limits and design implications (2026-12-21)

Official Google documentation reviewed:

- Google Sheets cell ceiling: Google announced on 2026-09-10 that the limit increased from 10 million to **20 million cells per spreadsheet**, for new, existing and imported spreadsheets, with availability for personal Google accounts and Workspace customers. This is a hard product limit, not a recommended working size or a performance/capacity guarantee.
- Sheets API: published standard quotas are 300 read requests/minute/project and 60 read requests/minute/user/project; write requests have the same 300/project and 60/user/project figures. Quotas are refilled each minute. Google recommends a maximum request payload of about 2 MB for performance and documents a 180-second processing timeout for a request. A single Sheets API request is applied atomically; separate requests are not one combined transaction. API use is stated by Google to be available at no additional cost.
- Apps Script: ordinary execution is limited to six minutes; current published simultaneous execution limits are 30 per user and 1,000 per script. Service quotas differ by account type, can change without notice and can stop executions when exceeded. These values must be rechecked before implementation/deployment.
- LockService: script locks can serialize critical sections across users of the same script, but serialization can reduce write throughput and does not make a sequence of spreadsheet writes transactional. A document lock may be unavailable in standalone/web-app contexts; use only a lock type confirmed for the chosen execution model.

Design implications:
1. Treat 20 million cells as a stop ceiling, not a target. Define a lower operational threshold using measured response time, error rate and available storage headroom.
2. Use batch reads/writes, bounded data ranges, server-side filtering/pagination and minimal spreadsheet service calls. Avoid per-cell calls and full-sheet scans on normal user requests.
3. Keep application users from directly editing the underlying data sheets; otherwise they can bypass server validation, authorization, audit and locking.
4. Serialize only critical write sections; do not hold a global script lock during slow calculations, file transfers or user interaction.
5. Use an operation journal with unique operation IDs, explicit prepared/applied/failed or recovery-required states, and idempotent retries for multi-sheet business operations. Add compensating/recovery handling for partial completion. Do not claim database-style transactions.
6. Treat API quota errors and Apps Script quota/runtime errors as expected failure modes: bounded exponential backoff for retryable 429/rate-limit responses, a maximum retry count, user-safe failure messages and no duplicate writes.
7. Avoid relying on spreadsheet formulas as the authoritative calculation engine for large tables. Keep business calculations server-controlled, versioned and auditable; use formulas only where their recalculation and performance behavior is acceptable.
8. No numeric maximum for users, concurrent users, projects, rows or attachments is approved. Capacity remains unproven until expected workload is agreed and isolated synthetic tests record latency, error rates, lock wait, runtime, quota consumption and data-integrity results.

Official references:
- https://workspaceupdates.googleblog.com/2026/09/doubled-cell-limits-in-google-sheets-now-generally-available.html
- https://developers.google.com/workspace/sheets/api/limits
- https://developers.google.com/apps-script/guides/services/quotas
- https://developers.google.com/apps-script/reference/lock/lock-service


## 9. Workload and capacity test cost gate

The workload sizing and synthetic test plan is maintained in docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md. Tests must use only existing free account capacity and synthetic data. Before creating any Cloud project, Apps Script deployment, Drive resources or other test resource, verify whether the action requires billing activation, a paid quota or a subscription. If cost is unclear or any charge may occur, stop and ask the user. No paid upgrade or quota increase is authorized. Test resource cleanup must be limited to resources created solely for the synthetic test.


## 10. Web App and spreadsheet sharing decision — security and cost boundary

The user has confirmed (DEC-036) that all intended PPCS users may have direct Editor access to the shared Sheets database. This is an accepted design trade-off, not a change to actual sharing settings or production approval.

- The candidate Web App mode is execute as the accessing user, with each intended PPCS user authorizing the required Google scopes and accessing the workbook under their own Google account.
- A spreadsheet Editor can directly view and change the workbook outside the Web App. This bypasses application permissions, validation, workflow rules, locks and application audit events. The database is not private from its Editors.
- The decision applies to intended PPCS users; it does not itself authorize anonymous or unknown link-holders. Whether access will be granted to individually listed Google accounts or by an anyone-with-the-link Editor setting remains to be finalized.
- No actual sharing setting has been changed. Do not alter the real database or distribute its URL without a separate explicit instruction.
- This decision does not extend to Drive document folders/files, which remain subject to a separate access design.
- Any synthetic test must use a separate dummy workbook and synthetic accounts. Confirm that no billing activation, paid service, paid quota or subscription is required; if cost is unclear, stop and ask.
- The Web App may remain link-accessible, but entry-point access and database sharing are separate settings. The chosen access setting must not silently admit anonymous visitors if the user has not approved that scope.
- No paid service, billing activation, subscription or quota increase is authorized.

## 11. Repository-only security probe cost boundary (2026-12-21)

The source scaffold under `poc/security-identity/` is stored in GitHub only. Preparing these text files did not create or deploy a Google resource and did not activate billing or paid services. The probe must remain disconnected from real Sheets/Drive data. Any later Apps Script project, OAuth client, deployment, spreadsheet or Drive test resource requires a fresh free-cost check before creation. If cost or billing requirements are unclear, stop and ask. No sharing-setting change is authorized by the scaffold.


## 12. Native Apps Script OpenID identity capability (2026-12-21)

Google documents ScriptApp.getIdentityToken() as a built-in Apps Script method that returns an OpenID Connect identity token for the effective user when the openid scope is granted. This is a native platform capability, not a separate identity provider or external verifier. No account or additional infrastructure is proposed by this finding.

The candidate must still be checked against the user's existing free Apps Script account, required OAuth consent, execution mode and current quotas. Do not enable billing, create a Cloud project, add an external service or purchase quota. The raw identity token must not be logged, stored or sent to the browser. Use only the stable sub claim extracted server-side from the token returned directly by Apps Script.

Official references:
- https://developers.google.com/apps-script/reference/script/script-app#getIdentityToken()
- https://developers.google.com/identity/openid-connect/reference


## 2026-12-21 — DEC-038 database sharing clarification

The user intends to use Google Sheets **Anyone with the link — Editor** for the PPCS database while distributing only the Web App URL, not the spreadsheet URL. This is a Google sharing configuration preference, not a paid resource or billing approval. Do not change the real workbook sharing setting without separate explicit authorization. The POC must use a separate dummy workbook and confirm that no paid service, billing activation or quota purchase is needed. Direct-edit/link-exposure risks are recorded in DEC-038. Drive document sharing remains separate.


## 13. DEC-039 — application controls and cost boundary (2026-12-21)

The user confirmed that the Web App is the intended controlled interface: users will make ordinary changes through the application, and server-side permissions will limit the actions they can perform. This clarification does not create a new service or resource and does not authorize deployment or a sharing-setting change.

- Keep the selected design on existing Google Apps Script and Google Sheets capabilities, subject to synthetic proof and current free-account limits.
- The POC allowlist is source-only until the user separately authorizes creation/deployment of synthetic resources and the free-cost requirements are confirmed.
- Do not activate billing, add a paid quota, subscribe to a service, or create a resource where cost is uncertain.
- No production Sheets sharing setting has been changed. The accepted direct-edit risk is recorded in DEC-038/DEC-039.


## 14. DEC-040 — SetupDatabase sharing automation (2026-12-21)

The database bootstrap source now configures Anyone with the link — Editor on the named PPCS development spreadsheet. This uses the existing Google Drive sharing capability and requires the Drive OAuth scope when an explicit manifest is used. No new paid product or external service is introduced by the code change.

- The setting is applied only to the `PPCS Database - Development` workbook held in the setup script's `PPCS_DATABASE_ID` property.
- No production spreadsheet is to be targeted by this initializer. A workbook with a different name is rejected.
- Google Workspace or Drive policy may prohibit link-editor access; setup must stop and report that restriction rather than bypass it.
- No spreadsheet, sharing change, Apps Script project or deployment was created/performed in this session. Actual runtime cost/quota and policy behavior remain to be verified before executing setup.


## 15. WP-01 database setup marker and offline sharing tests (2026-12-21)

- Source changes add a Drive file-description marker and automated Anyone-with-the-link Editor setup to the named development spreadsheet. These use built-in Google Apps Script/Drive functionality; no external paid service is introduced.
- A repeatable test harness uses a mocked Drive file and makes no Google calls. Seven isolated synthetic cases passed.
- No Apps Script project, spreadsheet, sharing permission change, deployment or production access was performed. No billing activation or paid service was used.
- Actual Google account authorization, Drive policy, Apps Script quotas and runtime behavior must be verified before setup is run. Stop if Google requires billing activation, paid quota or any unclear charge.


## 16. WP-01 physical schema consistency test (2026-12-21)

- Added an offline test that compares SetupDatabase.gs against the canonical physical column register. It uses local source files only and makes no Google API calls.
- The direct source comparison passed for 44 tables and 444 ordered columns. No spreadsheet, Apps Script project, deployment, sharing change or paid resource was created or used.


## 17. Alternative platform screening withdrawn by DEC-052 (2026-12-21)

The prior Cloudflare Workers + D1, Supabase and Firebase comparison is historical research only. It is not an approved option, approved alternative or active recommendation. The user reaffirmed the MASTER PROMPT and fixed the PPCS stack to Google Apps Script (backend), Google Sheets (database), existing Google Drive storage and GitHub Free (source control). Do not recommend or introduce another database, hosting or storage platform. Do not activate billing, paid quotas, usage-based services or paid tiers.

The approved operational response to capacity constraints is DEC-052 CAPACITY STOP: warn at the approved resource thresholds and cease normal application operations when any applicable hard Google limit is reached. If the Google-native free capacity is insufficient, stop and report the limitation; do not migrate platforms or silently reduce approved scope/history.

## 18. Document storage upper-bound and free-headroom warning (2026-12-21)

The approved maxima (1,000 documents, 15 retained versions/document, 15 MB maximum per attachment) imply up to 15,000 separate version files. The current document design creates a new Drive file per immutable revision. At 15 MB for every version, the conditional upper bound is approximately **225 GB**; even one 15 MB current file for each of 1,000 documents is approximately **15 GB**.

A standard personal Google Account provides up to 15 GB shared among Drive, Gmail and Google Photos. The PPCS-available amount is unknown and not reserved for PPCS. At 15,000 version files, an average near 1 MB/version consumes the entire nominal allowance before existing account use, backups or headroom. These are stress calculations, not an expected-size forecast.

The earlier Cloudflare R2 comparison is historical research only and is withdrawn under DEC-052. No external storage provider may be used or further evaluated. If existing Google Drive capacity is insufficient, stop the affected operation and notify the Administrator; do not migrate files or activate billing.

WP-01 must resolve average/upper-percentile attachment size, normal retained versions, full-file-per-revision requirement and actual Drive headroom before declaring document storage feasible. Preserve approved limits until the user decides otherwise.


## 19. DEC-052 fixed Google-only stack and capacity-stop cost control (2026-12-21)

Approved stack: Google Apps Script, Google Sheets, existing Google Drive capacity and GitHub Free. No external database, hosting, storage provider, paid monitoring, billing activation, paid quota or usage-based service. The application warns as resources approach their limits and enters CAPACITY STOP at a hard limit. Normal business operations and writes cease; only a static stop message and safe read-only Administrator diagnostics/recovery may remain where technically possible. No automatic deletion or retention reduction. If required functionality cannot run within existing Google free capacity, stop and explain rather than substitute a platform or incur cost.

## 20. Google Account storage measurement boundary (2026-12-21)

Do not treat DriveApp.getStorageUsed() as total Google Account storage consumption: it reports Drive usage only, while personal account quota is shared across Drive, Gmail and Photos. Google Drive API v3 about.get exposes storageQuota.usage (total across services), usageInDrive, usageInDriveTrash and limit. Use aggregate values only in the designated PPCS backup-owner context and only if the Apps Script Advanced Drive Service is available/authorized without cost. Otherwise total headroom is UNAVAILABLE and requires owner confirmation.

DriveApp File.getSize() returns 0 for Google Workspace application files and cannot estimate native Sheets backup-copy size. Google confirms collaborative Google files created or edited after 1 June 2021 count toward account storage. Do not use a zero file-size result as evidence that a backup consumes no storage.

No new platform, paid service or storage purchase is introduced. No account storage was measured and no backup/restore test was run.


## 21. WP-02 session close — zero-cost confirmation (2026-12-22)

The user requested a pause after WP-02 repository inventory, bounded design documentation and initial security-method research. This session used the existing GitHub Free repository/documentation workflow only. No paid service, subscription, usage-based service, billing activation, storage purchase, external platform or new Google resource was used or created.

No Apps Script project, spreadsheet, Drive folder, OAuth client, deployment, backup or restore was created or executed. No Google account, workbook, sharing setting or production data was accessed or changed. No application code or database schema was changed, and no tests were run. No cost incurred.

At the next session, continue using existing free resources only. Before any OAuth credential, Google resource, synthetic test spreadsheet or other resource is created/altered, confirm its exact cost and obtain the separate explicit authorization required by the programme controls. If cost is unclear, stop and ask.
