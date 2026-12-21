# External Google Sign-In — Security Proof-of-Concept Plan

**Status:** Required before architecture approval  
**Work package:** WP-01 dependency / WP-02 implementation input  
**Production use:** Prohibited

## 1. Objective

Prove that a user with an external Google account can sign in to PPCS and that the server can reliably identify that user and enforce project-specific permissions without relying on a user-entered email address.

## 2. Required proof

The proof-of-concept must demonstrate:

1. A Google account can authenticate through the selected Google identity flow.
2. The server validates the identity credential using Google's recommended verification approach.
3. The server checks the token's signature, issuer, audience, expiry and relevant identity claims.
4. The stable identity subject is matched to an active PPCS user record.
5. An unregistered, suspended or disabled user is denied.
6. A registered user without project membership is denied access to that project.
7. A Client can access only explicitly permitted project content and actions.
8. Tampered, expired, replayed or otherwise invalid credentials are rejected.
9. Sensitive tokens and credentials are never written to logs or Sheets.
10. Authentication and authorization failures are logged safely.

## 3. Deployment model evaluation

**Ownership direction:** The user intends to own the application through a personal Google account. The proof-of-concept must therefore test this actual ownership context, including external Google-account access, account recovery/continuity, resource permissions and whether the arrangement can remain within the zero-additional-cost rule. Do not assume that a personal account can securely or reliably serve every required role until tested.

Evaluate both Apps Script web-app execution models:

- Execute as the deploying owner.
- Execute as the accessing user.

For each model, record:
- Whether the user's identity can be established reliably.
- What permissions the application receives.
- What OAuth consent the user sees.
- Whether external Google accounts can access the deployed app.
- Whether spreadsheet and Drive resources can be isolated by project.
- Any quotas, policy restrictions or cost implications.

Do not assume that active-user email is always available. Do not treat a browser-supplied email address as verified identity.

## 4. Safe test cases

Use synthetic accounts and non-sensitive test records only.

| Test | Expected result |
|---|---|
| Valid registered user | Authentication succeeds |
| Valid but unregistered user | Access denied or controlled registration flow |
| Suspended user | Access denied |
| Expired token | Access denied |
| Wrong audience token | Access denied |
| Invalid signature | Access denied |
| User changes a Project_ID in a request | Server denies access if not a member |
| Client requests an internal-only record | Server denies access |
| Client attempts an administrative action | Server denies access |
| User loses project membership | Subsequent requests are denied |
| Token or credential appears in logs | Test fails; remove logging exposure |

## 5. Acceptance evidence

Capture:
- Deployment configuration (without secrets).
- Test account types, anonymized.
- Test results and timestamps.
- Server-side authorization evidence.
- Denied-access evidence.
- Known limitations.
- Quota and cost review.
- Decision on whether the architecture is feasible.

## 6. Stop conditions

Stop and report before proceeding if:
- Secure identity verification cannot be implemented.
- External Google accounts are blocked by the deployment arrangement.
- The design requires a paid service or chargeable API.
- Client data cannot be isolated.
- Credentials would need to be stored insecurely.
- The only workaround is trusting browser-provided identity or role information.

## 7. Security boundaries

The proof-of-concept is not production security certification. It does not authorize public deployment, real client data, or production Drive/Sheets access.

No secrets, credentials, real client names, or production records may be committed to the public repository.



## 8. Research update — execution identity and token verification (2026-12-21)

Official Google documentation was reviewed and recorded in docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md. The key findings are:
- Owner-executed Apps Script web apps may not expose the visitor email through Session.getActiveUser().getEmail().
- Accessing-user execution runs under the visitor's authority and does not automatically provide safe access to a centrally owned database or Drive files.
- Google ID tokens require server-side verification of signature, issuer, audience and expiry. The stable sub claim, not email, should identify the account.
- Google's tokeninfo endpoint is documented for debugging and must not be adopted as the production verification architecture without a separate supported design.

**Result:** external identity and project/document isolation remain unresolved. Neither Apps Script execution mode is accepted. A synthetic, isolated, zero-cost proof-of-concept is still required. No deployment or test was performed in this research update.


## Document-access isolation POC extension (synthetic only)

The proposed access model and test cases are documented in `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md`. Extend the isolated POC with a separate dummy Drive folder and synthetic files. Do not use the central application folder or any production/client data.

The POC must prove that owner-private files can be served only after server-side authorization; two synthetic users cannot cross-read each other's projects; Client access requires active membership and explicit Client_Visible; disabled users and revoked memberships are denied; known or tampered file IDs and replayed URLs do not bypass authorization; and no Drive sharing URL, owner credential or reusable token is exposed. Verify transfer behavior and quotas with small synthetic files first, then larger synthetic samples only within existing free-account limits.

**Stop condition:** If secure transfer requires public/broad Drive sharing, browser-trusted identity, exposing owner credentials, an unverified token mechanism, or paid services, do not implement it. Record the limitation and ask the user before considering any cost-bearing alternative. These are isolated non-live feasibility checks; final integrated/live validation remains WP-09.


## 9. Detailed identity and file-delivery feasibility gate (2026-12-21)

See `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md` for the current official Google documentation review and detailed test matrix.

Important additional POC requirements:
- Test GIS double-submit-cookie CSRF protection against the actual Apps Script request event. Apps Script's documented web-app event fields expose request parameters and POST body, but do not document a general incoming-header interface. Do not assume the cookie can be read.
- Verify ID-token signature using Google's rotating public keys and validate exact audience, issuer and expiry. A decoded JWT payload or Google's tokeninfo debugging endpoint is not acceptable production verification.
- Use verified `sub` to link an identity. Never auto-link solely by email.
- Test server-side session expiry, logout, rotation, replay and revocation. Every protected operation must re-check current user status, membership and permission.
- Test private file delivery using small synthetic files and bounded server-mediated transfer only. Apps Script ContentService is textual; `google.script.run` supports primitive/string/object values but not arbitrary binary Blob return values. Base64 delivery is a test hypothesis, not an accepted design.
- No POC or deployment was performed by this research update. AC-24, AC-25 and AC-27 remain Pending.


## 10. Public Web App and link-editable database preference — synthetic assessment extension

The user prefers the Web App to be accessible to anyone with its link and is willing to configure the Google Sheets database as Anyone with the link — Editor, while not intentionally giving the spreadsheet URL to users. Assess this as a separate design option; do not assume it removes the need for authentication or authorization.

Required synthetic checks:
- PUB-01: A visitor opens the public Web App URL without an authenticated session. Only the application shell/sign-in entry point is returned; no user, portfolio, project, document or database data is exposed.
- PUB-02: A valid registered synthetic user receives only the data permitted by current server-side membership and feature/action permissions.
- PUB-03: Unknown, disabled, suspended and expired-session visitors receive no protected data.
- PUB-04: Inspect browser source, client-side state, network responses and safe logs to confirm the spreadsheet URL, owner credentials, tokens and unrestricted Drive URLs are not exposed.
- PUB-05: Attempt browser-tampered User_ID, role, Project_ID and record IDs; the server must ignore untrusted identity/scope values and deny unauthorized access.
- PUB-06: If, and only if, the user separately authorizes changing the sharing setting on a dedicated synthetic spreadsheet, demonstrate that anyone obtaining its URL can directly edit it outside PPCS. Do not use the real database. Record the exact consequences and restore/delete only test resources created for this isolated experiment, subject to the user's authorization and safe cleanup.

A link-editable spreadsheet is not protected by the Web App's login or permission checks. Not distributing its URL is not an access-control mechanism. No production sharing settings may be changed as part of this POC. No test resource sharing setting may be changed without explicit user authorization.
## 11. Apps Script access-level and execution-mode test extension

Before selecting a deployment configuration, record the difference between these documented settings:
- `ANYONE`: any logged-in Google user may open/run the Web App.
- `ANYONE_ANONYMOUS`: any visitor may open/run the Web App, including a visitor not signed in to Google.
- `USER_DEPLOYING`: code executes as the deployer.
- `USER_ACCESSING`: code executes as the accessing user.

The access gate is not PPCS authentication or authorization. The POC must not treat a Google account being signed in as proof that the account is registered, active, a project member or allowed to perform a feature/action.

Add the following synthetic checks if the test environment can support them without billing or paid setup:
- DEP-01: With `ANYONE`, an authenticated Google visitor can open the entry point; an unauthenticated visitor cannot.
- DEP-02: With `ANYONE_ANONYMOUS`, both signed-in and signed-out visitors can open only the application shell/sign-in entry point.
- DEP-03: In either access mode, no protected PPCS data is returned before the PPCS identity/session is verified.
- DEP-04: A signed-in but unknown Google account is denied protected access.
- DEP-05: A valid registered synthetic user is still restricted to active project membership and Administrator-assigned feature/action permissions.
- DEP-06: Compare `USER_DEPLOYING` and `USER_ACCESSING` against the private dummy database without sharing the central database or granting broad access.
- DEP-07: Confirm the deployer's effective identity is never mistaken for the visitor's identity; test blank/unavailable active-user email behavior.
- DEP-08: Confirm the exact deployment access/execution values and consent behavior in evidence.

If any test requires billing activation, a paid Cloud project, chargeable resource or unclear cost, stop and ask. No test deployment or setting change is authorized by this plan alone.


## 12. Repository-only probe scaffold (2026-12-21)

A deliberately limited, synthetic-only Apps Script probe has been prepared under `poc/security-identity/`:

- `README.md` states the safety boundary, preparation steps and what the probe cannot prove.
- `Code.gs` serves a static shell and a harmless POST request-shape diagnostic. It does not access Sheets or Drive, authenticate users, authorize requests, log or store request values, or return protected data.
- `Index.html` checks only whether the page can call a fixed server function.

The POST diagnostic reports only body presence/length, content-type availability and whether the parsed request parameter map contains the `g_csrf_token` field. It cannot read or compare the incoming cookie header and deliberately reports `csrfDoubleSubmitVerified: false`. It must not be mistaken for GIS CSRF protection or an identity proof.

**Status: prepared, not deployed and not executed.** No Apps Script project, OAuth client, test spreadsheet, Drive folder or deployment has been created. No Google sharing settings have been changed. This scaffold is not an authentication implementation and must never be connected to production data. The remaining ID, CSRF, session, authorization, document-delivery and capacity tests remain Pending.

## 13. Probe source-review clarification (2026-12-21)

The request-shape probe and instructions were refined after source review. `doPost(e)` now reports only whether `postData` exists, body character length, content-type availability and whether the event parameter map contains a field named `g_csrf_token`. It does not parse, store, log or echo the body. It does not establish whether that field originated in the body or URL parameters, and it cannot inspect request headers or cookies. It always reports CSRF verification as false.

Added `poc/security-identity/EVIDENCE_LOG_TEMPLATE.md` with separate pending checks for static shell, server call and harmless dummy POST formats. The dummy marker is explicitly not a valid token and must never be treated as CSRF evidence. No test has been run; all identity, CSRF, session, authorization, document-delivery and capacity gates remain Pending.

## 14. Apps Script V8 token-verification capability gate (2026-12-21)

Before writing an Apps Script JWT verifier, resolve the documented runtime limitation: Apps Script V8 does not expose the standard `crypto` or `SubtleCrypto` APIs. Several other standard browser/Node APIs commonly used by JWT libraries are also unavailable. `Utilities` supplies selected cryptographic methods, but no public-key JWT verification solution has yet been demonstrated.

Required next steps:
1. Inspect candidate maintained pure-JavaScript verifier libraries for license, provenance, maintenance, RSA/SHA-256 implementation, JWK parsing/key rotation, Apps Script V8 compatibility and dependency footprint. Do not copy an unreviewed crypto implementation into the application.
2. If a candidate passes source review, build a standalone synthetic test suite using fixed, non-secret test keys and tokens: valid signature, altered payload, altered signature, wrong key, unknown key ID, key rotation, wrong issuer, wrong audience, expired/not-yet-valid token, malformed token and algorithm-confusion attempts.
3. Confirm that the implementation uses a strict allow-list for the expected signing algorithm and does not trust token-provided key URLs or algorithm selection.
4. Test actual Apps Script V8 compatibility only in an isolated project after setup is confirmed free and explicitly authorized. A Node.js-only pass is not Apps Script evidence.
5. Separately prove the GIS CSRF request flow and session lifecycle; successful token verification does not prove those controls.
6. If the only workable verifier requires paid hosting, billing activation, paid quotas or an unclear recurring cost, stop and present alternatives.

No verifier library or external provider has been selected. No authentication source or deployment is authorized by this plan. Token verification, CSRF, session, authorization and document-delivery gates remain Pending.

Official references:
- https://developers.google.com/apps-script/guides/v8-runtime
- https://developers.google.com/apps-script/reference/utilities/utilities
- https://developers.google.com/identity/gsi/web/guides/verify-google-id-token


## 15. Optional external verifier feasibility track — Cloudflare Workers Free (research only)

Cloudflare Workers Free is a candidate verifier host because its published $0/month tier includes up to 100,000 requests/day and 10 ms CPU per request, and the Workers runtime exposes Web Crypto including RSASSA PKCS1 v1.5 signature verification. The paid tier starts at $5/month. This is not authorization to create an account or Worker.

If the user later authorizes an isolated test, keep the Worker narrowly scoped to Google ID-token verification. It must not store PPCS user/project data or receive Sheets/Drive content. Apps Script must call it server-to-server and remain responsible for linking verified `sub`, account status, membership, permissions, session issuance/revocation and all data access. A minimal assertion must be cryptographically bound to a one-time challenge and protected against replay. A plain JSON response from a public endpoint is not trusted.

Required cost controls:
- Use Workers Free only; do not select Workers Paid, R2, paid add-ons, paid KV usage or paid services.
- Do not enter or activate billing for PPCS.
- Do not request limit increases.
- Fail closed when the free quota or 10 ms CPU limit is reached; never automatically upgrade.
- Do not assume free-tier capacity is enough; benchmark the verifier with synthetic tokens and monitor quotas.
- If setup requires payment details, billing activation or an unclear commitment, stop and ask.

No account or resource has been created. The existing Apps Script security probe remains separate and undeployed.


## 16. User decision — external verifier rejected; simplify the proof plan (2026-12-21)

DEC-034 records the user's explicit rejection of Cloudflare Workers Free and direction to keep PPCS security basic and not overcomplicated.

- The Cloudflare verifier track is rejected. Keep its prior research only as historical evidence; do not create an account, Worker, API key or endpoint.
- Do not substitute another external verifier or paid identity provider.
- Re-scope the next feasibility work to the simplest supported Google-native sign-in/access pattern. Test only what is necessary to establish the user's identity, check PPCS account status, enforce project/feature/action permissions server-side and keep central Sheets/Drive resources private.
- Retain the harmless, repository-only Apps Script request probe as a diagnostic scaffold; it is not authentication evidence and is not approved for production.
- Do not spend effort on custom cryptographic code, token infrastructure or elaborate session machinery unless the simplest supported platform approach requires it and the user approves the added complexity.
- If the native approach cannot provide the minimum protections at zero cost, stop and report the exact blocker and simplest safe alternatives. Do not lower the minimum protection by trusting browser fields or sharing the central database.

No external resource creation, deployment, billing activation, production data or sharing-setting change is authorized.


## 17. Revised native Google identity and shared-database feasibility (2026-12-21)

The earlier POC plan assumed the central workbook would remain private to the deploying owner. The user has now accepted direct Editor access to the shared database for all PPCS users (DEC-036). The simplest candidate is therefore a Web App that executes as the accessing user, with each intended user authorizing the required Google scopes and accessing the workbook using their own Google account.

The candidate is not yet proven. The synthetic feasibility test must verify:
1. A user from outside the deployer's Google Workspace domain can open the Web App when allowed by the selected access setting.
2. Session.getActiveUser().getEmail() identifies the accessing user after authorization; a blank value is a failure and must be denied.
3. SpreadsheetApp.openById() can read and write a separate dummy spreadsheet when that user has Editor access and has granted the required Sheets scope.
4. An account without permission to the dummy workbook cannot access it.
5. Revoking the user's Apps Script authorization causes subsequent calls to fail safely.
6. The required access and execution settings, scopes, consent experience, and onboarding steps are recorded.
7. The test uses only free existing account capabilities and does not require billing activation, a paid service or an external identity verifier.

**Accepted limitation:** all users with spreadsheet Editor access can directly read and edit the database outside the Web App. This bypasses Web App feature/action permissions, project-scoped visibility, input validation, workflow rules, locks and application audit events. The database must not be described as private or protected from its Editors. User-facing disclosure, backup, integrity checking and recovery are required.

The decision applies to intended PPCS users. It does not approve anonymous/unknown link-holders, public link-edit access, actual sharing changes, or sharing of Drive document folders/files. Drive document delivery remains a separate feasibility item.

No synthetic project, workbook, deployment or sharing change has been created. Any test resource requires a fresh zero-cost check and explicit user authorization before creation. This POC is non-live WP-01 feasibility work, not WP-09 live testing.



## 18. Native OpenID identity-token proof (2026-12-21)

The Apps Script ScriptApp service documents getIdentityToken(), which returns an OpenID Connect identity token for the effective user when the openid scope is granted. Google's example decodes the token payload to read the Google profile ID. Google's OpenID Connect documentation identifies sub as the stable account identifier.

The POC should test this native route rather than introducing an external verifier:
- Use a Web App configured to execute as the accessing user.
- Request openid and, only if required for contact display, userinfo.email.
- Call ScriptApp.getIdentityToken() inside server-side Apps Script code.
- Decode the payload inside the server. Do not send the token to the browser, log it, persist it, or accept a token from a browser field.
- Return only a minimal diagnostic result such as whether a token was issued, whether sub is present, and a non-sensitive masked identifier for the evidence screen. Do not display the raw sub or token in the UI.
- In the isolated evidence record, compare the two synthetic accounts' sub values privately without storing tokens. Confirm each account receives a distinct sub and that repeat sessions for the same account retain the same sub.
- Confirm that the effective user corresponds to the external account accessing the Web App, not the deploying owner.
- Separately verify read/write access to the dummy spreadsheet for an Editor and denial for an account without workbook permission.

The token is trusted in this candidate only because it is returned directly by the Apps Script runtime for the effective user. This is not permission to accept or decode arbitrary browser-supplied JWTs. If the effective-user mapping cannot be demonstrated, the candidate fails and the identity gate remains open.

No OAuth client, Apps Script project, spreadsheet, deployment or test account has been created. This POC remains design/source preparation only. Any resource creation or deployment requires a separate cost check and explicit user authorization. This is WP-01 non-live feasibility, not WP-09 live testing.

Official references:
- https://developers.google.com/apps-script/reference/script/script-app#getIdentityToken()
- https://developers.google.com/identity/openid-connect/reference



## 19. Native identity and shared-database POC source scaffold (2026-12-21)

Added a separate source-only POC folder: poc/native-identity-shared-database/.

Files:
- Code.gs — obtains the identity token directly from ScriptApp.getIdentityToken(), decodes it server-side, checks issuer/expiry/sub presence, compares the token email with the effective user's email, and returns only a short subject fingerprint and non-secret diagnostic flags. The raw token, full sub and email are not returned, logged or persisted.
- Index.html — diagnostic screen for identity, dummy workbook access and a deliberate write check.
- appsscript.json — candidate openid, userinfo.email and spreadsheets scopes; Web App access ANYONE (signed-in Google accounts) and USER_ACCESSING execution.
- README.md — setup, synthetic test sequence, safety limits and interpretation.
- EVIDENCE_LOG_TEMPLATE.md — records results without personal data, workbook IDs, URLs or tokens.

The workbook helper requires a script property named PPCS_POC_SPREADSHEET_ID, a workbook title beginning with [PPCS SYNTHETIC TEST], a tab named PPCS_POC_TEST, and an exact synthetic marker in A1. The write operation is limited to B2:C2 after a deliberate UI confirmation and checks for unexpected content/formulas first.

Static checks completed: Code.gs parses as JavaScript in an isolated V8 syntax check; appsscript.json parses as valid JSON. Source review confirms no UrlFetch/external verifier, no Drive access, no production ID, no token logging/persistence/return, and no deployment or resource-creation action.

**Evidence boundary:** static parsing and source review are not Apps Script runtime evidence. The POC has not been imported, deployed or executed. No dummy spreadsheet, Apps Script project, synthetic account or sharing change has been created. AC-56 and AC-57 remain Pending until an explicitly authorized synthetic run. This is WP-01 non-live feasibility work, not WP-09 live testing.


## 20. POC test model updated for DEC-038 and DEC-039 (2026-12-21)

The dummy Sheets workbook test must reproduce the user's intended setting: **Anyone with the link — Editor**. Synthetic users A and B receive only the Web App URL during the normal application scenario. The test verifies that USER_ACCESSING execution obtains the actual visitor identity and that the server can open and write the dummy workbook.

The test must distinguish two separate controls:

1. **Google file sharing:** Anyone-with-the-link is a general file permission. It does not create a per-user workbook deny list. Do not expect an account to be denied by Google file sharing merely because the tester did not send that account the workbook URL. Record the actual SpreadsheetApp.openById result for the accessing user. A separate direct-link check records whether a person with the dummy workbook URL can edit directly and whether a resource key is required.
2. **PPCS application authorization:** A server-side POC allowlist must permit accounts A and B and deny control account C before any workbook read/write function runs. This is the expected control-account denial. It demonstrates that application permission is checked by the server rather than inferred from the workbook's link-sharing permission or from hidden browser controls.

The POC allowlist is a test-only stand-in. The production application must enforce active user status, Administrator-assigned feature/action permissions, project membership, record scope and workflow state from authoritative server-side data on every protected operation. Every callable server function that reads or changes protected data must apply these checks. Do not accept browser-supplied User_ID, role, permission, Project_ID or scope as authority.

Do not apply this setting to the real PPCS database. No real sharing setting, deployment, production access or paid service is authorized. The user accepts the risk that a person who obtains the database URL can edit the workbook directly. Firebase and Cloudflare remain unapproved.

## 15. Review of user-supplied Security.gs reference (2026-12-21)

The user supplied a 658-line server-side `Security.gs` reference but did not have its matching frontend login code. The file was reviewed as a reference only; it was not copied into PPCS.

Useful patterns to consider in a future PPCS implementation:
- Build a server-controlled authentication context for every protected request.
- Use expiring and revocable sessions; store only a cryptographic hash of a session bearer value.
- Restrict callable server functions through an explicit API allowlist.
- Enforce feature/action permission, project scope and record scope on the server for each operation.
- Record security-relevant events with deliberate secret redaction.

Do not copy the reference implementation wholesale. Its email-based identity matching conflicts with the PPCS stable external `sub` identity key; its fixed role ceilings conflict with the approved Administrator-configurable feature/action permission model; and its custom password authentication is not currently required. Its Google ID-token flow sends a browser-supplied token to Google's `tokeninfo` endpoint, which is not accepted as the production verification design. The global mutable dispatch-token/context approach also requires a separate concurrency and request-isolation review before any adaptation.

The repository already contains `poc/native-identity-shared-database/` with a server-side `ScriptApp.getIdentityToken()` candidate and a diagnostic `Index.html`, as well as `poc/security-identity/` with a separate request-surface diagnostic. These are distinct probes, not duplicate production login implementations. The native probe obtains its token directly from Apps Script for the effective user rather than accepting a token from the browser. Google documents this method as returning an OpenID Connect token for the effective user when the `openid` scope is granted. The probe remains unexecuted and must not be treated as proof that the visitor is the effective user until the synthetic A/B/C account tests are completed.

Source-review items to resolve before any authorized synthetic run: compare the token audience against the expected Apps Script project audience (the current probe checks only that an audience claim is present); make the evidence record distinguish effective-user identity from visitor identity; confirm repeat-session subject stability and cross-account separation; and verify that unallowlisted accounts are denied before any spreadsheet read or write. Do not return the raw token, full `sub`, or email to the browser or logs.

No frontend login implementation, session service or production authentication code has been added. No Google project, OAuth client, spreadsheet, deployment, sharing change, paid service or production access was created or used. All identity/security acceptance criteria remain pending.


## 16. Native identity probe source hardening (2026-12-21)

The native identity probe now fails closed unless all of the following source-level checks pass: Google issuer is one of the documented account issuers; token expiry is in the future; a subject is present; the token audience exactly equals the server-side Script Property `PPCS_POC_EXPECTED_ID_TOKEN_AUDIENCE`; `email_verified` is true; the token email matches the effective-user email; and, when an active-user email is available, it also matches the token email. The diagnostic reports only boolean outcomes and the POC subject fingerprint, never the raw token, full subject, email or audience. A missing expected-audience property causes identity confirmation to fail.

This is source hardening, not runtime verification. The expected audience must be obtained from the exact Apps Script project's associated OAuth configuration and explicitly configured in its isolated POC Script Properties before any test. Do not guess the value. If determining it requires billing activation or a paid resource, stop. No such property has been configured, no test has been run, and no Google resource or deployment has been created. Also note that the probe decodes claims from a token returned directly by `ScriptApp.getIdentityToken()`; it does not implement independent JWT signature verification. Runtime trust depends on Apps Script issuing this token server-side and the code never accepting a browser-supplied token. This limitation must remain explicit in the POC evidence.
