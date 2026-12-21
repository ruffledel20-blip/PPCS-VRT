# PPCS Native Identity + Shared Sheets Feasibility Probe

**Status:** Source prepared only. Not deployed, not executed, and not proof of authentication.  
**Work package:** WP-01  
**Related decisions:** DEC-034, DEC-036, DEC-037, DEC-038, DEC-039  
**Acceptance criteria:** AC-56 and AC-57

## Purpose

This isolated proof-of-concept tests whether a Google Apps Script Web App can:
1. Execute as the external Google account accessing it.
2. Obtain a Google OpenID Connect identity token directly from Apps Script.
3. Read the stable Google subject identifier (sub) from that runtime-issued token.
4. Access a separate dummy Google Sheet when the accessing user has Editor permission.
5. Fail when the accessing user does not have permission to the dummy Sheet.

This is not the PPCS application and does not connect to the real PPCS database or Drive documents.

## Important safety limits

- Use a separate Apps Script project and a separate dummy Google spreadsheet only.
- Never configure the real PPCS spreadsheet ID in the script property.
- Do not enter passwords, tokens, secrets, real client information or production identifiers.
- The raw identity token is never returned to the browser, logged or stored.
- The returned subject fingerprint is a full SHA-256 diagnostic hash of the stable subject, used only to compare synthetic accounts and populate the POC allowlist. It is not a login credential or a production identity key.
- Identity is not confirmed unless the token audience exactly matches the expected OAuth client ID configured in the server-side Script Property `PPCS_POC_EXPECTED_ID_TOKEN_AUDIENCE`. An audience claim being merely present is not sufficient.
- The token's `email_verified` claim must be true. If `Session.getActiveUser().getEmail()` is available, it must also match the token email; a blank active-user email is recorded as unavailable, not treated as a mismatch. The token email must match the effective-user email.
- The write test changes only cells B2:C2 in a tab named PPCS_POC_TEST, after checking the workbook title prefix and A1 marker.
- The test must not be deployed until the user explicitly authorizes the test resource/deployment and the exact Google setup is confirmed to be free.
- No Firebase, Cloudflare, external identity verifier, paid API, billing activation or paid quota is used.
- Do not use this POC for WP-09 live testing.

## Files

- Code.gs — server-side identity and dummy workbook checks.
- Index.html — simple test screen.
- appsscript.json — candidate OAuth scopes and Web App settings.
- EVIDENCE_LOG_TEMPLATE.md — record for a future authorized synthetic run.

## Candidate Apps Script settings

The manifest currently specifies:
- Web App access: ANYONE (any logged-in Google account; not anonymous access).
- Execution: USER_ACCESSING (runs as the user accessing the Web App).
- Scopes: openid, userinfo.email and spreadsheets.

These are candidate POC settings only. They are not production deployment approval. Do not switch to ANYONE_ANONYMOUS.

## Synthetic workbook preparation

Only after a separate test workbook is explicitly authorized and created:

1. Name it with this exact prefix: [PPCS SYNTHETIC TEST]
2. Create a tab named PPCS_POC_TEST.
3. Put this exact text in cell A1: PPCS POC ONLY - SYNTHETIC DATA.
4. Leave cells B2:C2 empty. The probe writes only to these two cells.
5. Set the dummy workbook to **Anyone with the link — Editor**. Do not send its URL to test users during the normal Web App scenario.
6. In the separate Apps Script project's Script Properties, set `PPCS_POC_SPREADSHEET_ID` to the dummy workbook ID. Do not expose this property in the browser.
7. Configure `PPCS_POC_EXPECTED_ID_TOKEN_AUDIENCE` in the POC project's Script Properties to the exact OAuth client ID that is expected in the Apps Script-issued identity token's `aud` claim. Obtain this value from the Apps Script project's associated Google Cloud OAuth configuration; do not guess it. If the expected client ID cannot be established without enabling billing or creating a paid resource, stop and ask. The diagnostic fails closed while this property is absent or does not match.
8. After test accounts A and B run the identity check, copy only their full subject fingerprints into `PPCS_POC_ALLOWED_SUBJECT_FINGERPRINTS`, one fingerprint per line. Do not add the control account's fingerprint. This POC-only allowlist demonstrates server-side application access control; it does not replace the production permission model.

## Test sequence

1. Confirm all setup steps are free and require no billing activation. If uncertain, stop and ask.
2. Deploy only the separate POC project as a Web App, executing as the accessing user. Keep access limited to signed-in Google accounts.
3. Open the test Web App using synthetic Google account A and authorize the requested scopes.
4. Run the identity check. Record whether a token was issued, whether sub was present, the full SHA-256 subject fingerprint, issuer/expiry checks, and whether the token email matched the active/effective account. Never record the raw token or full sub.
5. Repeat with synthetic Google account A in a new session. The fingerprint should match.
6. Repeat with synthetic Google account B. Its fingerprint should differ from account A.
7. Give account A and account B only the Web App URL. Confirm both pass the server-side POC allowlist and can perform the bounded dummy write to B2:C2.
8. Open the Web App with control account C. The identity diagnostic should work, but workbook access and write must be denied by the server-side POC allowlist. This is an application-level denial, not a Google Sheets permission denial: the anyone-with-link setting does not create a per-user deny list.
10. Separately verify the direct-link consequence by opening the dummy workbook URL with a test account. Record whether Google allows direct Editor access and whether a resource key is required. Do not send this URL to ordinary test users.
10. Revoke the Apps Script authorization for one test account and repeat. The test must fail safely or prompt for authorization again.
11. Record exact settings, scopes, errors and results in the evidence template.

## Interpretation

- A passing identity check establishes only that Apps Script returned a token for the effective user and that the expected claims were present. The test must separately establish that the effective user is the external visitor, not the deployer.
- A matching subject fingerprint across sessions and a different fingerprint for a second account is evidence that sub is stable and account-specific.
- A passing workbook check establishes that the allowed user can open the dummy workbook in this execution context.
- The control-account denial must come from the server-side POC allowlist. Anyone-with-the-link sharing itself does not restrict access to selected accounts.
- A passing write check establishes only that the POC's server-side allowlist and guarded dummy write work; it is not the full PPCS feature/action permission engine.
- The POC does not prove project-level application permissions, client document isolation, production security, capacity or WP-09 acceptance.
- Direct spreadsheet Editors can bypass Web App permissions and edit workbook data directly. This is an accepted design trade-off under DEC-036 and must be disclosed to PPCS users.

## Current result

Not run. No Apps Script project, test spreadsheet, synthetic account, deployment or sharing change has been created. No production data has been accessed. AC-56 and AC-57 remain Pending.


## Intended sharing arrangement (DEC-038)

The user intends to configure the PPCS Sheets database as **Anyone with the link — Editor**, but will distribute only the Web App URL and will not intentionally distribute the spreadsheet URL. The reason is to provide external users with spreadsheet permission when the Web App executes as the accessing user. This is a deliberate trade-off: anyone who obtains the spreadsheet URL and meets Google's access requirements can directly edit the workbook and bypass the Web App's controls. The POC must reproduce this setting on the dummy workbook only. Never change the real PPCS workbook sharing setting as part of this test.


## Operator runbook

Follow [WP-01_SYNTHETIC_IDENTITY_TEST_RUNBOOK.md](./WP-01_SYNTHETIC_IDENTITY_TEST_RUNBOOK.md) for the bounded setup and test sequence. The runbook includes a no-billing preflight and explicit stop conditions. It does not authorize production changes or paid services.
