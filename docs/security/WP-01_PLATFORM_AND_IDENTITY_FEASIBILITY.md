# WP-01 — Platform and External Identity Feasibility Assessment

**Status:** Research assessment; no proof-of-concept executed  
**Date:** 2026-12-21  
**Branch:** development  
**Cost boundary:** Research and documentation only. No paid service, billing activation, deployment or production access.

## 1. Executive finding

The proposed Google Apps Script + Google Sheets + Google Drive stack is not yet approved as a secure application architecture. Official Google documentation confirms two materially different Apps Script web-app execution modes:

- **Execute as owner:** the script accesses resources as the owner, but the active visitor's email may be unavailable. The Session documentation explicitly identifies owner-executed web apps as a context where Session.getActiveUser().getEmail() may be blank.
- **Execute as accessing user:** the script runs under the visitor's Google identity and the visitor authorizes the requested scopes. This changes the resource-access model; it does not automatically provide safe access to a centrally owned multi-client database.

Google Identity Services can provide an ID token, but Google's server-side guidance requires verification of signature, issuer, audience and expiry. It recommends using the token's stable sub value as the account identifier, not email. The Google tokeninfo endpoint is documented as a debugging endpoint, not as a production authentication architecture.

**Conclusion:** the external identity requirement remains technically unresolved. Neither execution mode is accepted as sufficient. A secure, zero-cost architecture may still be possible, but must be demonstrated using synthetic accounts and isolated test resources before the architecture can pass its gate.

## 2. Official documentation reviewed

1. Apps Script Web Apps: execution as owner versus accessing user, consent and authorization behavior.
2. Apps Script Session: active-user email may be blank when the app runs as its owner.
3. Google Identity Services server-side ID token verification: verify signature, issuer, audience and expiry; use sub as stable identifier.
4. Google OpenID Connect reference: tokeninfo endpoint is for debugging.
5. Apps Script quotas: quotas differ between consumer and Workspace accounts, are subject to change, and execution limits apply.
6. Sheets API usage limits: per-minute quotas, atomic requests, retry/backoff guidance; Google states Sheets API use is available at no additional cost.
7. Personal Google storage: up to 15 GB shared across Drive, Gmail and Photos; this is not 15 GB reserved for PPCS.

Official links:
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/reference/base/session
- https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
- https://developers.google.com/identity/openid-connect/reference
- https://developers.google.com/apps-script/guides/services/quotas
- https://developers.google.com/workspace/sheets/api/limits
- https://support.google.com/drive/answer/9312312

## 3. Execution model comparison

| Concern | Execute as owner | Execute as accessing user |
|---|---|---|
| Server resource identity | Owner | Visitor |
| Active visitor email | May be blank; cannot be assumed | User context is available subject to authorization and policy |
| Access to owner's private central Sheet/Drive | Owner can access it | Visitor does not automatically inherit owner access |
| External users | Web app access setting permits logged-in users, subject to platform controls | Users authorize the app and act under their own authority |
| Main PPCS concern | Need a separate, verified authentication/session mechanism; owner authority creates a high-impact server boundary | Central database/document sharing and per-project isolation become difficult if users need direct resource access |
| Current decision | Not accepted without proof | Not accepted without proof |

The web-app access setting and execution identity are separate settings. A setting that allows any logged-in Google account to open the web app does not, by itself, prove that the app can securely identify and authorize that account.

## 4. Identity requirements for any acceptable design

- The browser must not be trusted to supply an email, user ID, role, project ID or permission assertion.
- A server must verify every authentication credential before using it.
- For Google ID tokens, validate signature, issuer, audience and expiry; validate other required claims and token use according to Google's current guidance.
- Use the verified sub claim as the immutable external identity key. Email is a contact/lookup attribute, not the primary identity key.
- Match the verified identity to an active PPCS user record. Unregistered, disabled or suspended accounts are denied.
- Create a server-controlled authenticated session or equivalent request authentication mechanism. Do not treat a decoded but unverified JWT payload as identity.
- Never store raw ID tokens, passwords or private credentials in Sheets, Drive documents or GitHub.
- Protect against replay, cross-site request forgery where applicable, token leakage, session fixation and unauthorized session reuse.
- Every read and write must enforce the user's current project membership, feature/action permission, record scope and record state on the server.
- A Client must be unable to retrieve internal-only data by changing a URL, record ID, request body or browser state.
- Authentication and authorization failures must be logged without logging secrets or tokens.

## 5. Proof-of-concept gate (not yet run)

A future isolated proof must use:
- synthetic Google accounts controlled for testing;
- a separate non-production Apps Script project;
- a separate test spreadsheet and Drive folder containing only dummy records;
- no real client information, production files or production credentials;
- no paid API, paid service, billing activation or storage purchase.

Required proof:
1. Authenticate a registered external Google account.
2. Verify the identity credential server-side using a supported, production-suitable verification method.
3. Resolve the verified sub to the PPCS user record.
4. Deny unknown, disabled and suspended users.
5. Deny a user who attempts to access another project's synthetic record.
6. Deny a Client requesting internal-only records or non-view actions.
7. Reject invalid, expired, wrong-audience and tampered credentials.
8. Confirm that a token or secret never appears in logs, Sheets or repository files.
9. Confirm that session termination and membership revocation take effect.
10. Record the exact deployment execution mode, OAuth scopes, resource ownership/sharing, quotas and cost implications.

The proof must be stopped if any step requires sharing the full central database or internal Drive folder with an external Client, trusting browser identity, or using a paid service.

## 6. Quota, capacity and storage observations

- Apps Script has execution time and service quotas. Current official documentation lists a six-minute execution limit for consumer accounts and Workspace accounts for ordinary scripts, and 30 simultaneous executions per user; quotas can change and are not a capacity guarantee.
- Sheets API documentation lists per-minute request quotas and recommends retry/backoff after quota responses. It states Sheets API use is available at no additional cost; this does not remove the need to design for quota limits or account-level service restrictions.
- A personal Google account includes up to 15 GB shared across Drive, Gmail and Photos. The amount available to PPCS depends on the owner's existing usage and is not reserved for application data or backups.
- Google Sheets has a current 20-million-cell-per-spreadsheet ceiling (announced September 2026), but that is not an operational capacity target. Sheets API quotas, payload guidance and request timeout also apply. Actual row counts, concurrent use, formulas, data shape and workload must be measured with synthetic data before selecting it as the long-term database.

No specific maximum user/project/record capacity is approved by this research. Define expected workload with the user and run non-live capacity checks later. Do not request quota increases or enable paid tiers as a workaround.

## 7. Architecture implications and recommendation

1. Keep Apps Script, Sheets and Drive as a candidate, not an approved final architecture.
2. Do not deploy an owner-executed public web app with real data until a secure external identity/session design is proven.
3. Do not share the full central spreadsheet or internal document folder with Clients as a shortcut.
4. Evaluate a narrowly scoped identity layer that can verify Google credentials server-side without a paid service; confirm its deployment, maintenance and cost before selecting it.
5. If no secure identity and data-isolation design can be demonstrated at zero additional cost, stop and present the user with the precise trade-offs. Do not weaken security to preserve the proposed stack.
6. Keep all testing isolated and synthetic until WP-09; the required identity proof is a non-live design feasibility exercise and must not touch production.

## 8. Open questions

- Can a production-suitable Google ID token verification and session design be implemented within the selected free platform without an unsupported verification shortcut?
- Can the owner-executed app safely expose a limited API to external accounts while keeping all Sheets and Drive access server-side?
- Can project document downloads be mediated without exposing the underlying Drive folder or file to unauthorized users?
- What expected user count, concurrent usage, project count, records per project and attachment volume should be used for non-live capacity checks?
- What amount of the owner's existing free Google storage is actually available for data and manual backups?

## 9. Acceptance status

**Not passed.** This document is a research assessment, not a successful proof-of-concept or security certification. AC-identity/security feasibility remains open. No app code, test deployment, production access or live test was performed.


## 10. Updated Sheets and Apps Script capacity assessment (2026-12-21)

Google's current published Sheets limit is 20 million cells per spreadsheet, following its September 2026 announcement. The limit applies to personal Google accounts and Workspace customers. It must not be interpreted as a promise that a PPCS workbook with millions of cells will remain responsive or reliable.

Published Sheets API limits are 300 read and 300 write requests per minute per Cloud project, and 60 read and 60 write requests per minute per user per project. Google recommends keeping payloads around 2 MB and documents a 180-second processing timeout. A single API request is atomic, but a multi-request workflow is not automatically atomic. The API is documented as available at no additional cost.

Apps Script ordinary executions have a six-minute limit; published simultaneous execution limits are 30 per user and 1,000 per script. These limits and other service quotas can change without notice. LockService provides mutual exclusion for selected script sections; a global script lock can become a throughput bottleneck and does not make several sheet writes transactional.

**Candidate operating design (not yet proven):**
- Keep Sheets private to the application owner and access it only through server-side application services; direct user edits would bypass application validation and audit controls.
- Use batch operations and bounded range reads/writes; avoid cell-by-cell access and routine full-sheet scans.
- Use server-side pagination/filtering and avoid loading whole project histories into the browser.
- Keep script-lock sections short and limited to shared writes requiring serialization.
- For multi-sheet operations, use a journaled, idempotent operation protocol with a recovery/compensation path. A partially completed operation must be detectable and must not be reported as successful.
- Apply bounded retry/backoff only to retryable quota/transient failures; never blindly repeat a non-idempotent write.
- Establish warning and stop thresholds well below the 20-million-cell hard limit, based on measured response time, errors and available storage.

**Not yet demonstrated:** realistic multi-user throughput, concurrent writes, recovery from interruption between sheet writes, Apps Script execution headroom, spreadsheet recalculation performance, actual available Drive storage, or suitability for the user's eventual organization/project/record volume. No capacity test has been executed. No maximum user/project/record count is approved.

### Required synthetic capacity evidence before architecture approval

A non-live test must record dataset size (rows and cells by table), request and operation mix, concurrent users, p50/p95 response time, error and retry rates, script runtime, quota use, lock wait time, partial-operation recovery, duplicate prevention, and relationship/history integrity after load. Test sizes must be selected only after the expected workload is established. The test must use a separate dummy spreadsheet and dummy accounts, with no production data, no billing activation and no paid service.

Official references:
- https://workspaceupdates.googleblog.com/2026/09/doubled-cell-limits-in-google-sheets-now-generally-available.html
- https://developers.google.com/workspace/sheets/api/limits
- https://developers.google.com/apps-script/guides/services/quotas
- https://developers.google.com/apps-script/reference/lock/lock-service


## 11. Detailed GIS token, CSRF and Apps Script request-interface review (2026-12-21)

A focused review of Google's current official documentation is recorded in `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md`.

Google Identity Services requires server-side ID-token signature verification using Google's rotating public keys, exact audience validation, issuer validation and expiry validation. Google directs applications to use `sub` as the stable user identifier and describes double-submit-cookie CSRF validation for the GIS POST flow. Google's tokeninfo endpoint is described as a debugging endpoint and is not accepted as the production verifier.

Apps Script documents that an owner-executed web app may not receive the active visitor's email through `Session.getActiveUser().getEmail()`; the effective user is the script owner. Apps Script's documented web-app event object exposes request parameters and POST body content but does not document a general incoming HTTP-header interface. Therefore, the standard GIS cookie/body CSRF comparison must be explicitly tested; do not assume the Apps Script endpoint can read the cookie.

A potential custom verification library or bounded session mechanism is not approved merely because it can be written in JavaScript. The POC must prove signature verification, key rotation, CSRF, session expiry/revocation, replay prevention and account/project authorization in the actual Apps Script V8 runtime. Never accept a decoded but unsigned JWT payload, email-only identity, browser-supplied role or Project_ID.

**Current result:** no production-suitable Apps Script identity implementation has been demonstrated. Neither execution mode is approved. AC-24 and AC-28 remain Pending. No test deployment, production data or paid service was used.


## 12. Apps Script V8 cryptographic API constraint (2026-12-21)

A fresh review of Google's official V8 runtime documentation identified a material constraint not explicitly captured in the earlier assessment: the Apps Script V8 runtime is not a standard Node.js or browser runtime. Google's documented unavailable APIs include the standard JavaScript `crypto` and `SubtleCrypto` objects. The same list includes `TextEncoder`, `TextDecoder`, `atob` and `btoa`. Google identifies selected `Utilities` cryptographic functions as alternatives, including digest, HMAC and RSA signature-computation methods.

This matters because Google Identity Services requires the server to verify the ID-token JWT signature against Google's published public keys, as well as validate issuer, audience and expiry. A function that only decodes the JWT payload is not signature verification. The Apps Script `Utilities` signing functions must not be assumed to provide a public-key signature-verification operation; no such verifier has been demonstrated in this project.

**Feasibility consequence:** an Apps Script-only verifier would need a carefully reviewed, compatible pure-JavaScript cryptographic verification implementation (including RSA signature verification, SHA-256, JWK/key parsing, key rotation/cache behavior and strict claim validation), or a separately hosted trusted verifier. Neither option is selected or proven. Any external verifier must be demonstrably free within the user's no-cost policy, and must not require billing activation or paid quotas. Google tokeninfo remains rejected as a production verifier because Google documents it for debugging.

The V8 runtime also lacks several common browser/Node convenience APIs. Any candidate library must be checked against the actual Apps Script runtime rather than assuming V8 means Node.js compatibility.

**Current result:** the Apps Script identity gate remains **NOT PASSED**. Do not write or integrate a home-grown cryptographic verifier merely to keep the stack unchanged. First identify a maintained, reviewable, zero-cost-compatible verification route and test it with known valid and invalid synthetic tokens, key rotation and all required claims. If no such route can be demonstrated, present an architecture alternative rather than weakening authentication.

Official references:
- Apps Script V8 runtime overview and unavailable APIs: https://developers.google.com/apps-script/guides/v8-runtime
- Apps Script Utilities cryptographic methods: https://developers.google.com/apps-script/reference/utilities/utilities
- Google ID-token server verification requirements: https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

This is a technical feasibility finding, not a new user-approved business decision. No source authentication code, deployment, OAuth client, Google resource or live test was created or run by this assessment.


## 13. External zero-cost identity-verification candidate review (2026-12-21)

A limited research pass identified Cloudflare Workers Free as a technically plausible *verification-only* companion to Apps Script, not as an approved PPCS platform choice.

Official Cloudflare documentation states:
- Workers Free is listed at **$0/month**, with 100,000 requests/day across the account and 10 ms CPU time per request.
- The free-plan limits also include 128 MB memory and 50 subrequests per invocation.
- Cloudflare Workers exposes `crypto.subtle` / Web Crypto and documents RSASSA-PKCS1-v1_5 verification support.
- The free tier is limited; the documented paid Workers plan starts at $5/month. The PPCS design must never enable/upgrade to that plan. Exceeding free limits must result in a safe failure, not a paid fallback.

A possible boundary is: the browser supplies a Google ID token to an Apps Script server function; Apps Script calls a narrowly scoped Worker verifier server-to-server; the Worker verifies Google's signature and claims using native Web Crypto and returns a minimal authenticated assertion. Apps Script must independently bind the verified `sub` to `User_Identities`, check account status, enforce all project/feature/action permissions and create/revoke PPCS sessions. The Worker must not receive project records, Sheets data, Drive file content or authorization rules. The assertion must be cryptographically bound to the server request/one-time challenge; a plain unsigned JSON response must never be trusted.

This is only a design candidate. Before approval it requires a threat model, secure secret exchange/rotation, request-origin and replay protections, key rotation/cache handling, synthetic positive/negative token tests, CPU benchmarking, failure-mode tests, and proof that the account remains on the $0 Free plan with no billing activation or automatic paid upgrade. Do not store sessions in Workers KV for this candidate unless its free write/delete limits and consistency are separately justified; a stateless verifier avoids adding that storage dependency.

**No Cloudflare account, Worker, DNS, API key, deployment or other external resource has been created.** This assessment is research only and does not authorize external account creation. The user must explicitly authorize any account/resource setup after the exact free-only controls are explained.

Official references:
- Cloudflare Workers pricing: https://www.cloudflare.com/plans/developer-platform-pricing/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers Web Crypto: https://developers.cloudflare.com/workers/runtime-apis/web-crypto/
- Google ID-token verification: https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

### Library screening note

The pure-JavaScript `jsrsasign` library is not a suitable new production dependency: its own project announcement states end of support on 14 August 2026 and that its npm packages are deprecated. The `jose` library documents support for Cloudflare Workers, but Apps Script V8 lacks the standard Web Crypto APIs it expects. Therefore, prefer a maintained runtime-native verifier over importing an unsupported cryptographic library into Apps Script.


## 14. User decision — Cloudflare verifier rejected; simplify security (2026-12-21)

The user explicitly declined Cloudflare Workers Free and directed that PPCS security should not be overcomplicated; basic security will suffice. DEC-034 records this decision.

**Disposition of the previous Cloudflare research:** historical feasibility research only. Cloudflare Workers is not selected, not an approved dependency and must not be set up for PPCS. No account, Worker, API key, DNS or deployment may be created for this purpose.

The architecture direction is now to prefer the simplest supported Google-native identity/access model and straightforward server-side authorization. Do not add an external verifier or identity platform. Keep these minimum protections:
- establish identity through a supported Google/platform mechanism, not a browser-supplied email or decoded token;
- deny unregistered, disabled or suspended PPCS accounts;
- check project membership and Administrator-assigned feature/action permissions on every protected server operation;
- keep Sheets and private Drive documents inaccessible directly to unauthorized users;
- validate all inputs and preserve audit history for important changes;
- fail closed when identity or authorization cannot be established.

**Remaining technical issue:** the prior research still applies: an owner-executed Apps Script Web App may not expose the visitor's email through `Session.getActiveUser().getEmail()`, and Apps Script V8 does not provide standard Web Crypto APIs. The user's decision does not authorize us to ignore these limitations. It does mean we should first investigate the simplest native Google access pattern and its actual limitations, rather than introducing a separate verifier.

If the native Google model cannot meet the minimum protections while keeping the central database private and remaining free, report the limitation and present the simplest safe alternatives. Do not choose a more complicated service without explicit approval. No deployment, sharing change, Google resource or live test is authorized by this decision.


## 15. Revised native Apps Script access model after user decision (2026-12-21)

The earlier assessment assumed the central database would remain private to the deploying owner. The user has now accepted that all PPCS users may have direct Editor access to the shared database (DEC-036). This removes the requirement that the Web App access an owner-private spreadsheet on behalf of users.

Google's documented execution modes now lead to a simpler candidate:

| Configuration | Identity and resource authority | Revised PPCS assessment |
|---|---|---|
| Execute as deploying user | Runs under the deployer's authority. The visitor's email may be blank in this context. | Not preferred for individual PPCS identity when users are external to the deployer's Workspace domain. |
| Execute as accessing user | Runs under the active user's Google identity after authorization. The user must independently have access to the spreadsheet and any Drive files used. | Preferred candidate for a simple native Google approach, subject to synthetic verification. |

Google documents that Session.getActiveUser().getEmail() can be blank when the script runs without the user's authorization, including an owner-executed Web App. It also documents that identity is generally available in contexts where the user explicitly authorizes the script. The exact behavior must still be checked in the chosen deployment context; blank identity must fail closed.

Google documents that SpreadsheetApp.openById() requires the Sheets authorization scope and opens the spreadsheet for server-side modification. Under accessing-user execution, the user's Google account must itself have permission to the target workbook. DEC-036 accepts Editor access for all PPCS users, so this is now a candidate access model rather than a rejected shortcut.

**Accepted trade-off:** users with Editor access can directly view and change the workbook outside PPCS. They can bypass Web App permissions, validations, workflow transitions, concurrency controls and application audit events. Do not claim the Web App protects the underlying workbook from these users. Direct edits must be treated as an accepted operational risk and addressed through clear user notice, backups, integrity checks and reconciliation.

**Sharing clarification (DEC-038):** the user intends to set the Sheets database to Anyone with the link — Editor, but will distribute only the Web App URL and will not intentionally distribute the spreadsheet URL. This allows a person who obtains the spreadsheet URL to edit the workbook directly; withholding the URL is not an access-control boundary. Treat direct edits and link exposure as accepted database risks, disclose them, and design backups/integrity reconciliation accordingly. This applies to Sheets only; Drive documents remain separate. No real sharing setting has been changed.

### Required synthetic proof before selecting the candidate

Using only a separate dummy spreadsheet and synthetic Google accounts:
1. Confirm the external user's Google identity is available in the Web App when configured to execute as the accessing user and after required consent.
2. Confirm a user who has Editor access to the dummy workbook can open it through SpreadsheetApp.openById() and perform a bounded dummy read/write.
3. Confirm a user without workbook permission cannot read or write it.
4. Confirm the Web App can resolve the active user's email consistently; blank identity must be denied, not replaced with a browser-supplied value.
5. Confirm users can revoke the script's authorization and that subsequent access fails safely.
6. Record the exact OAuth scopes, access setting, execution setting, user-sharing method and any consent/onboarding friction.
7. Confirm no billing activation, paid service, quota purchase or external verifier is required.

This is isolated feasibility work, not WP-09 live testing. No test project, spreadsheet, OAuth client, deployment or sharing change has been created. A separate test resource or deployment must not be created until its cost and setup requirements are confirmed and the user explicitly authorizes the resource creation.

**Current result:** the native Google approach is now a plausible candidate because the user accepts direct database Editor access. It is **not yet proven**. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

Official references:
- Apps Script Web Apps: https://developers.google.com/apps-script/guides/web
- Apps Script Session: https://developers.google.com/apps-script/reference/base/session
- Apps Script authorization: https://developers.google.com/apps-script/guides/services/authorization
- SpreadsheetApp.openById: https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app#openById(String)
- Web App access/execution settings: https://developers.google.com/apps-script/manifest/web-app-api-executable



## 16. Native Apps Script OpenID token as stable user identity (2026-12-21)

A further official-documentation review identified a built-in Apps Script method that may resolve the stable-identity concern without an external verifier.

Google documents ScriptApp.getIdentityToken() as returning an OpenID Connect identity token for the effective user when the openid scope is granted. The documentation's example decodes the payload to obtain the user's Google profile ID. Google's OpenID Connect reference defines sub as a stable identifier unique among Google Accounts and never reused; email may change and must not be the primary identity key.

**Revised native candidate:**
1. Deploy the Web App to execute as the accessing user (USER_ACCESSING), so the effective user is expected to be the visitor who authorized the app.
2. Add the openid OAuth scope to the Apps Script manifest. Add userinfo.email only if the email claim is needed for contact/lookup.
3. Call ScriptApp.getIdentityToken() on the server. Do not receive this token from the browser.
4. Decode the token payload server-side using Apps Script-supported Utilities functions and obtain sub. Use sub as the external identity key; email remains a contact attribute.
5. Never return or log the raw token. Do not store it in Sheets, Drive or GitHub.
6. Fail closed if the token is null, malformed, missing sub, or the effective-user identity does not match the expected access context.

**Why this differs from the earlier token-verification blocker:** the earlier concern was receiving an untrusted ID token from a browser and having to verify its signature in Apps Script V8. This candidate obtains the token directly from Google's Apps Script runtime for the effective user. It does not accept a user-supplied token and does not call tokeninfo or an external verifier. This trust premise must remain explicit; it does not authorize decoding arbitrary browser-supplied JWTs.

**Required proof:** confirm that in a USER_ACCESSING Web App the effective user is the accessing external account, ScriptApp.getIdentityToken() returns that account's token, the sub claim is present and stable across sessions, and the shared dummy workbook can be accessed using the same user's Editor permission. Test a user without workbook permission and revoked authorization. Confirm exact scopes, consent experience, no billing activation and no paid/external service.

This remains a candidate, not proven authentication. No test project, OAuth client, workbook, deployment or sharing change has been created. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

Official references:
- https://developers.google.com/apps-script/reference/script/script-app#getIdentityToken()
- https://developers.google.com/identity/openid-connect/reference
- https://developers.google.com/apps-script/guides/web


## 17. Anyone-with-link Editor database access clarified (2026-12-21)

The user confirmed the intended Google Sheets sharing arrangement: **Anyone with the link — Editor**. The spreadsheet URL will not intentionally be distributed; only the PPCS Web App URL will be shared. The user's reasoning is that an Apps Script Web App executing as the accessing user requires that user's Google account to have permission to the spreadsheet.

This is a deliberate usability-versus-exposure trade-off. Any person who obtains the spreadsheet URL and meets Google's access requirements can edit the workbook directly. Not distributing the URL does not prevent forwarding, accidental disclosure or direct edits. Direct Editors can bypass application-level permission checks, validations, workflows, locks and audit events. Do not claim the Web App protects the underlying Sheet from a person who has the Sheet URL.

The POC must test the dummy workbook configured with Anyone with the link — Editor, while test users receive only the Web App URL. Test two distinct external Google accounts, direct read/write through the Web App, and a control account that does not have the link permission. Do not change the real database sharing setting. Drive documents remain private and separately controlled. No production sharing change, deployment, billing activation or paid resource is authorized by this clarification.


## 18. Web App application-permission boundary clarified (DEC-039, 2026-12-21)

The user confirmed that the selected database-sharing arrangement is acceptable because PPCS users are expected to work through the Web App, where the application limits available features and actions.

The architecture must implement that expectation on the server:

- Every server-callable operation that reads or changes protected data must obtain the accessing user's identity from the trusted Apps Script execution context.
- Resolve the user's current account status and effective feature/action permissions from authoritative server-side records.
- For project-scoped operations, confirm active membership, applicable scoped role/overrides, record ownership or scope, and workflow state.
- Reject requests when the user is inactive, unlinked, lacks an applicable Allow, supplies an invalid scope, or attempts an action not permitted in the current workflow state.
- Do not rely on hidden/disabled browser controls. Do not trust browser-supplied User_ID, role, permissions, Project_ID or record IDs as proof of authority.
- Apply authorization inside every callable server function, not only in the page-loading function. A direct google.script.run call must receive the same authorization checks as a button-driven action.

The Anyone-with-the-link Editor setting is still a Google file permission, not a PPCS permission. It does not prevent a person who obtains the spreadsheet URL from editing the workbook directly. The user accepts that residual direct-edit risk; backups, integrity checks, recovery and user notice remain required. This decision does not extend to Drive documents, which remain separately protected.

The synthetic POC has been updated with a test-only server-side allowlist so it can demonstrate that an unlisted control account is denied by the application even when the workbook uses link-based Editor sharing. This is not the production permission engine and is not runtime proof. AC-56, AC-57, AC-59 and the application-authorization test remain pending until the explicitly authorized synthetic run. No Google resource, deployment, sharing change, billing activation or paid service has been created.


## 11. Alternative-platform research withdrawn by DEC-052 (2026-12-21)

The Cloudflare Workers + D1, Supabase and Firebase research below this section in the earlier version is historical only and is superseded by DEC-052. The user reaffirmed the MASTER PROMPT: PPCS must use Google Apps Script as backend, Google Sheets as database and existing Google Drive storage, with GitHub Free for source control. No alternative database, hosting, cloud or storage platform may be selected, pursued, integrated or recommended. If the available Google quotas or account storage are insufficient, PPCS must enter CAPACITY STOP and cease normal operations rather than migrate platforms, exceed quotas, incur charges or silently reduce approved scope/history.

## 12. Google Drive document-version storage stress check (2026-12-21)

The existing document design says each uploaded revision creates a **new Drive file** and a new immutable Document_Versions row; it does not overwrite the prior file. The approved workload inputs are 5 projects, 200 documents/project (1,000 documents total), up to 15 versions/document (15,000 retained version files), and a maximum attachment size of 15 MB.

Conditional upper-bound arithmetic if every retained version file were 15 MB:
- 1,000 documents × 15 versions = 15,000 files.
- 15,000 files × 15 MB = **225,000 MB (approximately 225 GB decimal)**.
- Even one 15 MB current file for each of 1,000 documents would total **15,000 MB (approximately 15 GB decimal)**.

A standard personal Google Account provides up to 15 GB shared across Drive, Gmail and Google Photos; it is not reserved for PPCS. The actual available headroom is unknown and will be lower if any other Google services use the account. Therefore, the approved maxima cannot be treated as a viable Drive storage forecast. The 225 GB figure is a maximum-density/maximum-file-size stress case, not an expected usage forecast.

With 15,000 retained versions, an average of about 1 MB per version would already consume roughly the entire 15 GB standard account allowance before existing Gmail/Photos/Drive usage, backup copies or operational headroom. The actual sustainable average must be calculated from the measured free headroom, not the nominal 15 GB.

The earlier Cloudflare R2 comparison is historical research only and is withdrawn under DEC-052. Do not use or further evaluate an external storage platform. PPCS remains on existing Google Drive capacity; if it is insufficient, stop the affected operation and notify the Administrator. Do not migrate files to another provider or activate billing.

**Required unresolved inputs:** typical and upper-percentile file size; expected retained versions per document; whether every version must retain a full independent file or whether a different immutable/version storage strategy is acceptable; actual free Drive headroom; and whether 15 MB is a hard maximum per version or per document. Do not reduce approved 15-version retention or the 15 MB cap without user approval. No live storage measurement, file upload, account connection or resource operation was performed.

Official references:
- Google standard account storage is up to 15 GB shared across Drive, Gmail and Photos: https://support.google.com/googleone/answer/9004014
- Cloudflare R2 free tier and overage pricing: https://developers.cloudflare.com/r2/pricing/
- PPCS immutable new-file-per-revision design: docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md, section 3.2.


## 13. DEC-052 Google-native capacity stop boundary (2026-12-21)

Use only Google Apps Script, Google Sheets and existing Google Drive capacity, plus GitHub Free for source control. The application must provide advance warnings at DEC-050 thresholds and enter CAPACITY STOP at an applicable hard limit. In CAPACITY STOP, reject all normal writes and business actions, uploads, baseline/progress submissions and background jobs; fail closed with a clear notification. Retain only a minimal static status message and safe read-only Administrator diagnostics/recovery if technically possible without the exhausted resource. Do not retry after a quota error, automatically delete data, shorten retention or migrate to another platform. If a quota cannot be pre-measured, identify it as unavailable and stop immediately on the service's quota-exceeded response. No cost, billing, resource setup or implementation test is authorized by this design decision.

## 19. User-run native identity and shared Sheets feasibility result (2026-12-21)

The earlier research-only conclusion is superseded for the bounded WP-01 feasibility question by the user-run synthetic evidence in docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md section 20.

The POC exercised three Google accounts:
- Account A (owner/allowlisted) completed the identity and guarded dummy-write checks.
- Account B passed the runtime-issued identity diagnostic, was added to the POC-only server-side subject allowlist, opened the dummy workbook and verified the guarded B2:C2 write while the workbook was Anyone with the link — Editor.
- Account C was denied by the POC allowlist before workbook access.
- The sharing panel showed only A individually listed; B's successful workbook access therefore depended on general link-Editor access.
- After the user changed the dummy workbook to Restricted, B's rerun returned server-call-failed and write-call-failed (writeVerified=false). This is not a pass and does not establish access to a Restricted workbook. The RPC failure cause was not established.

The selected architecture is the user's accepted DEC-038/DEC-039 model: Apps Script executes as the accessing user; the Sheets database is Anyone with the link — Editor; only the Web App URL is intentionally distributed. The direct-edit bypass risk for anyone who obtains the spreadsheet URL is accepted and must remain explicitly disclosed. The POC-only allowlist is not the production permission catalogue. Production session lifecycle, per-request authorization and project/feature/action enforcement belong to WP-02.

DEC-045 defines the document-link model: PPCS authorizes a specific external repository/document link before showing it to a Client; the Client opens the destination directly, and the destination's own login/file permissions continue to apply. This does not require PPCS to expose its private central Drive or make destination links public.

**WP-01-G03 feasibility disposition: PASS recommended.** The synthetic evidence supports the selected zero-cost identity + link-editable Sheets access path and the external-link authorization/display boundary. It is not a production security certification, does not prove Restricted-workbook access, and does not close WP-02 or WP-09. The real database sharing settings remain unchanged. No production data, paid service or billing activation was used.


## 20. DEC-055 — username/password and Google-account Client access (2026-12-22)

The user clarified that external Clients are not required to all use Google accounts. The Administrator identifies the sign-in identity for each Client PPCS account and assigns its Client role and permissions. Required sign-in options are PPCS-managed username/password and a verified Google account identity.

The existing POC evidence in section 19 remains valid only for the tested signed-in Google-account configuration. It does not demonstrate:
- a Client signing in with a PPCS username/password and no Google account;
- anonymous access to the Apps Script Web App;
- a deployment setting that admits username/password-only users;
- safe database access when the request has no Google identity under USER_ACCESSING; or
- an alternative owner-executed model with complete server-side identity/session/permission enforcement.

G03 must now assess these deployment and execution dependencies for both methods within the fixed Google Apps Script + Google Sheets + existing Drive + GitHub Free stack. A login form by itself does not prove the Apps Script Web App can be reached without Google sign-in. Do not change the accepted stack or silently drop username/password. If the fixed stack cannot support one of the required methods safely at zero cost, present the exact technical no-go and trade-off for user decision.

For username/password, no plaintext or reversibly encrypted password storage is permitted. Before implementation, define a vetted salted, deliberately expensive password-hashing/KDF method and the associated reset, throttling/lockout, session expiry, logout, revocation and audit controls. A fast unsalted digest is not acceptable. No specific algorithm is selected here.

**Status:** Product requirement confirmed; technical feasibility for username/password-only entry remains unproven. The Google-account POC remains bounded evidence only. G03 is therefore OPEN pending a documented feasibility/no-go disposition for both paths. No implementation, live Google resource, deployment, production data, billing or paid service was used.


## 21. DEC-055 working-reference evidence and G03 disposition (2026-12-22)

The user confirmed direct successful use of the previously supplied working Apps Script program: the Web App can be opened without signing into Google, and a registered username/password can authenticate against credential information saved in the program's database. The source files `Security.gs` and `index.html` were retrieved from the prior conversation and inspected; they show database-backed username/password credentials, password salt/hash fields, a PBKDF2-style HMAC-SHA-256 routine (120,000 configured iterations), failed-attempt lockout, hashed bearer-session storage, eight-hour expiry, revocation, audit events, a central API dispatcher and a Google Identity Services sign-in path.

Google's official Apps Script deployment configuration supports access `ANYONE_ANONYMOUS` and execution `USER_DEPLOYING`. This is the compatible design pattern for password-only Clients who do not authorize Google access. Under deployer execution, the server must not rely on `Session.getActiveUser().getEmail()` to identify such Clients; it must authenticate the supplied username/password and resolve a valid server-side session to the exact PPCS `User_ID` before any protected operation. The user's working-program confirmation provides practical evidence of this access pattern, but the reference deployment's exact settings have not been independently inspected and PPCS has not been deployed or tested.

**WP01-G03: PASS for bounded zero-cost feasibility only.** The Google-account path remains supported by the separate user-run synthetic POC. The username/password-only path is supported by the user's working-reference confirmation and inspected source. Transfer production implementation, security review and integration to WP-02. Do not treat the reference code as drop-in or security-certified.

Reuse/adaptation findings:
- Reuse as reference: database-backed credential/session model, salted password derivation, random bearer token, token-digest persistence, expiry/revocation, audit, dispatcher and dual sign-in UI.
- Adapt: PPCS canonical `User_ID`, explicit Google identity links, Administrator-controlled Client role assignment, PPCS permission catalogue and project scope, canonical schema/initializer, and trusted server-side session checks on every protected operation.
- Verify before reuse: password KDF design and implementation, concurrency-safe rate limiting/lockout, browser `sessionStorage` bearer-token/XSS exposure, session expiry/revocation behavior, Google ID-token verification and non-email-only identity linking, and authorization coverage of every API route.

The reference uses an email lookup for its Google sign-in mapping; PPCS must instead use a verified, explicitly registered identity link and must not auto-link by email. The reference's PBKDF2-style routine and 120,000-iteration setting are observations, not an approved PPCS algorithm or parameter. The exact reference deployment settings remain unverified. No live Google resource or PPCS deployment was accessed or changed.
