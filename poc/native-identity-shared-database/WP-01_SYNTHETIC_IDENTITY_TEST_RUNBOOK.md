# WP-01 Synthetic Google Identity and Shared Sheets Test — Operator Runbook

**Purpose:** Execute the already prepared native Apps Script identity/shared-Sheets feasibility probe using synthetic-only resources.  
**Status:** User-run synthetic POC partially executed; evidence is recorded in docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md section 20. The repository preparation did not create or deploy the Google resources.  
**Authorization:** The user approved proceeding with preparation of this isolated test. This does not authorize production access, production sharing changes, or any paid service.  
**Cost rule:** Use existing free Google account capability only. Do not enable billing, purchase storage/quota, subscribe, add a paid service, or proceed when a cost is unclear.

## 1. Scope and safety boundary

This runbook is for one separate Apps Script project and one separate dummy spreadsheet. It is not a PPCS deployment.

Never use:
- the real PPCS spreadsheet ID, database, Drive folder or project/client records;
- real client documents or production credentials;
- production Web App deployments or production sharing settings;
- a paid identity provider, paid API, billing-enabled resource or quota purchase.

Use the existing files in this folder:
- `Code.gs`
- `Index.html`
- `appsscript.json`
- `EVIDENCE_LOG_TEMPLATE.md`

The probe only writes its fixed marker and timestamp to `PPCS_POC_TEST!B2:C2`, after its workbook-name, tab-name and A1-marker guards pass and the tester explicitly confirms the write.

## 2. Free-cost preflight — stop/go checkpoint

Before creating anything, sign in to the Google account that will own the test resources and check that ordinary Apps Script and Google Sheets creation are available without a payment prompt.

**STOP immediately** if Google asks for:
- a billing account, payment method, paid Cloud service or paid quota;
- a Google Workspace upgrade or paid subscription;
- a storage purchase;
- a service with unclear charges.

Do not click through a billing prompt to see what happens. Do not enable billing "temporarily". If the free path is not clearly available, record the exact screen/message without personal data and return for a decision.

A standard Apps Script/Sheets test is intended to use Google's ordinary free account features. This runbook does not guarantee that every account, policy or quota permits every step.

## 3. Test accounts

The test sequence needs three distinct Google identities:
- **A:** allowed test account.
- **B:** second allowed test account.
- **C:** control account, deliberately not placed on the application allowlist.

Use existing Google accounts that the user controls and can authorize. Do not create accounts if Google imposes a charge, paid verification or an unacceptable signup requirement. Do not record account email addresses in the evidence log. If three distinct accounts are not available, stop and report which tests cannot be completed; do not pretend the missing test passed.

## 4. Create the isolated dummy spreadsheet

1. In Google Sheets, create a new blank spreadsheet. Do not copy a production workbook.
2. Name it exactly with the prefix `[PPCS SYNTHETIC TEST]`, for example `[PPCS SYNTHETIC TEST] Identity Access`.
3. Rename the first tab to `PPCS_POC_TEST`.
4. Enter exactly `PPCS POC ONLY - SYNTHETIC DATA` in cell A1.
5. Leave B2 and C2 empty.
6. Set this dummy spreadsheet's sharing to **Anyone with the link — Editor**, only if this option is available without a paid plan or policy change. Do not change any real PPCS file.
7. Keep the spreadsheet URL private except when conducting the separate direct-link consequence test. Normal test accounts receive only the Web App URL.

If the sharing option is unavailable or requires a paid upgrade, stop. Do not weaken or alter a real database's sharing.

## 5. Create the separate Apps Script project

1. Open Google Apps Script using the same account that owns the dummy spreadsheet.
2. Create a new standalone project named `[PPCS SYNTHETIC TEST] Native Identity Probe`.
3. Replace the default server file with the repository's `Code.gs`.
4. Add an HTML file named `Index` and paste the repository's `Index.html`.
5. Open Project Settings and enable the display of the `appsscript.json` manifest file.
6. Replace its content with the repository's `appsscript.json`. Confirm the manifest still has:
   - `openid`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/spreadsheets`
   - Web App access `ANYONE` (signed-in Google users, not anonymous)
   - execution `USER_ACCESSING`
7. Save the project.

If Apps Script asks to enable billing, add payment information or enable a paid service at any point, stop. Do not proceed.

## 6. Configure Script Properties

In the Apps Script project settings, add these Script Properties:

| Property | Value |
|---|---|
| `PPCS_POC_SPREADSHEET_ID` | ID of the separate dummy spreadsheet |
| `PPCS_POC_EXPECTED_ID_TOKEN_AUDIENCE` | Exact expected `aud` value for the runtime-issued identity token, established from the project's Google OAuth configuration; never guess |
| `PPCS_POC_ALLOWED_SUBJECT_FINGERPRINTS` | Leave unset until A and B have completed their first identity checks |

The spreadsheet ID and expected audience are server-side configuration only. Never place them in HTML, browser code, evidence screenshots or public repository files.

**Audience checkpoint:** If the exact expected audience cannot be identified from the Google configuration without enabling billing or a paid service, stop and report that. Do not guess an OAuth client ID. The diagnostic deliberately fails closed when the property is absent or mismatched.

## 7. Deploy the isolated test Web App

1. Use **Deploy → New deployment → Web app** in this separate project.
2. Set **Execute as** to **User accessing the web app**.
3. Set access to **Anyone** (signed-in Google accounts only). Do not choose anonymous access.
4. Review the requested OAuth scopes and consent screen.
5. Proceed only if no billing, paid service or unclear cost is required.
6. Keep the deployment URL private and distribute it only to the three controlled test accounts.

This is an isolated POC deployment, not a PPCS production deployment. Do not deploy the real PPCS application.

## 8. Run the tests in this order

### A. Account A
1. Open the Web App URL while signed in as account A.
2. Complete the Google consent flow for the displayed scopes.
3. Click **Check my Google identity**.
4. Record only the status, boolean checks and subject fingerprint in the private evidence log. Do not record email, raw token or raw `sub`.
5. Confirm issuer, expiry, expected audience, email-verified claim and token/effective-user email match all pass.
6. Repeat in a fresh session. The subject fingerprint must be identical.
7. Click **Check dummy workbook access**. It should pass only after the identity check and allowlist are configured; before allowlisting, an application denial is expected.
8. Copy the full subject fingerprint to a private temporary note for allowlist configuration.

### B. Account B
1. Repeat the identity check using account B.
2. Confirm its fingerprint is different from account A.
3. Repeat in a fresh session and confirm B's fingerprint remains stable.
4. Keep the fingerprint in the private temporary note.

### C. Configure allowlist and retest A and B
1. In Script Properties, set `PPCS_POC_ALLOWED_SUBJECT_FINGERPRINTS` to the full A fingerprint, a newline, then the full B fingerprint.
2. Do not add C.
3. Open the Web App as A and B. Each should pass the dummy workbook check.
4. Use the explicit write-confirmation button. Confirm only B2:C2 changes and read-back verifies the marker and timestamp.

### D. Control account C
1. Open the Web App as C and authorize the same scopes.
2. Its identity diagnostic may succeed, but workbook read and write must be denied by the server-side POC allowlist.
3. Confirm no dummy workbook read/write was performed for C.

### E. Direct-link consequence and revocation
1. Separately give a controlled tester the dummy spreadsheet URL and observe whether direct Editor access works. This documents the accepted consequence of Anyone-with-link Editor sharing. Do not share this URL with ordinary Web App users.
2. Revoke the Apps Script authorization for one test account through its Google Account security settings, then repeat. Access must fail safely or require consent again.
3. Record exact non-sensitive outcomes and errors.

## 9. Pass/fail rules

The **full POC runbook** is not complete unless all of the following are evidenced:
- A and B each have a stable, distinct subject fingerprint across sessions.
- The runtime identity corresponds to the accessing account under USER_ACCESSING, not the script owner.
- Issuer, expiry, expected audience, email-verified and effective-user consistency checks pass.
- A and B are allowed by the server-side POC allowlist; C is denied before workbook read/write.
- A and B can open the dummy workbook and complete the bounded write.
- Direct-link consequences are recorded accurately.
- Consent revocation fails safely.
- No billing activation, paid service, paid quota or storage purchase was required.

Any missing, ambiguous or failed condition means the **full runbook is NOT PASSED**. Do not infer success from a working page alone.

**WP01-G03 boundary:** the WP-01 feasibility gate is narrower than full authentication/session acceptance. It requires evidence that signed-in Google-account identity can be established under USER_ACCESSING, the POC allowlist can admit/deny accounts, and the selected Anyone-with-the-link Editor workbook can be read/written by an allowed external account at zero additional cost, with the direct-edit risk accurately disclosed. Consent revocation, session expiry/logout and full production permission enforcement are WP-02 responsibilities. The user-run results meet the bounded G03 feasibility scope but do not complete this full runbook.

## 10. Record and clean up

1. Complete `EVIDENCE_LOG_TEMPLATE.md` with aliases and non-sensitive results only.
2. Do not commit fingerprints, spreadsheet IDs, deployment URLs, account emails, tokens, credentials or screenshots containing personal data to GitHub.
3. Record any cleanup/revocation performed. Do not delete the test resources until evidence is captured and the user decides whether to retain or remove them.
4. The POC result is WP-01 feasibility evidence only. It does not implement production authentication, PPCS roles/permissions, Drive document isolation, capacity or WP-09 integrated acceptance.

## 11. Important technical limitation

The probe obtains the token directly from `ScriptApp.getIdentityToken()` on the Apps Script server and does not accept a browser-supplied token. It decodes the payload and checks claims but does not independently verify the JWT signature. This is a feasibility probe relying on the Apps Script runtime-issued token context, not a general-purpose JWT verification implementation. A successful POC does not by itself approve production authentication. Any production design must be separately reviewed against Google's current supported identity guidance and the accepted threat model.


## 12. User-run execution update (2026-12-21)

The user completed a synthetic test using three Google accounts and a separate dummy workbook. Account A (owner/allowlisted) completed identity and guarded write. Account B passed identity checks; after its subject fingerprint was added to the POC-only allowlist, B opened and wrote the dummy workbook while General access was Anyone with the link — Editor. Account C was denied by the POC allowlist.

The user confirmed that only A was individually listed in the spreadsheet sharing panel. B's successful workbook access depended on the general link-Editor setting. The user then changed General access to Restricted and reran B; the browser returned server-call-failed and write-call-failed (writeVerified=false). This is not a pass and does not establish Restricted workbook access. The reason for the RPC failure was not established.

The user-reported evidence is recorded in the identity feasibility assessment section 20. This POC supports the selected DEC-038/DEC-039 link-Editor operating model, with its accepted direct-edit risk. It does not prove production session lifecycle, revocation, full Administrator permission enforcement, or WP-09 integration. The revocation step in section 8.E is not evidenced as completed and remains WP-02 authentication/session work.

No real PPCS database, production data, production sharing setting, paid service or billing-enabled resource was used. Do not repeat this POC unless new evidence or a source change creates a specific gap.
