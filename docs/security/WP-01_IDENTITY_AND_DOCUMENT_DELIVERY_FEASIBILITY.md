# WP-01 Identity and Document Delivery Feasibility Assessment

**Status:** Research/design assessment — not proven by a proof-of-concept  
**Date:** 2026-12-21  
**Branch:** development  
**Cost rule:** Free services only; no billing activation, paid API, paid quota increase or paid third-party identity service.

## 1. Purpose and decision

This assessment narrows the unresolved identity and document-delivery questions for the proposed Google Apps Script + Sheets + Drive architecture.

**Decision: NOT APPROVED for production or real user data.** Google Identity Services (GIS) can issue Google ID tokens and Google's documented server verification requirements are clear. However, this repository has not yet demonstrated that Apps Script can securely receive, verify, bind and revoke those credentials for external users. Private Drive delivery also remains unproven. Both gates remain mandatory before implementation of real authentication or document access.

## 2. What the official Google documentation establishes

### 2.1 Apps Script execution identity

- An Apps Script web app can execute as its owner or as the user accessing the web app. These modes run under different authorities and change what data the script can access.
- In an owner-executed web app, `Session.getActiveUser().getEmail()` may return a blank string where identity is not available, including the documented execute-as-me context. `Session.getEffectiveUser()` identifies the owner in this mode, not the visitor.
- User-executed mode runs under the visitor's authority and requires that visitor to authorize the requested scopes. It does not automatically give the app a safe central owner-controlled data layer.
- Therefore, neither execution mode can be accepted merely by selecting a deployment setting. The selected mode must pass external identity, least-privilege, central-data isolation and revocation tests.

### 2.2 Google ID token verification

Google's current GIS guidance requires the server to:
1. Receive the credential securely over HTTPS and use POST, not place an ID token in a URL.
2. Apply CSRF protection to the login request. Google's GIS web guide describes a double-submit-cookie check comparing the `g_csrf_token` cookie and request-body value.
3. Verify the JWT signature using Google's published JWK or PEM public keys. Keys rotate; refresh behavior must respect the response `Cache-Control` header.
4. Validate `aud` against the exact PPCS OAuth client ID, `iss` against Google's accepted issuer values, and `exp` before accepting the token.
5. Use `sub` as the stable external identity key. Email is a contact attribute, not the permanent identity key.
6. Apply an explicit account-linking and registration process. A valid Google account is not automatically an authorized PPCS user.

The `tokeninfo` endpoint is documented by Google as a debugging endpoint. It is not accepted here as the production verification mechanism.

### 2.3 Apps Script request/response implications

- Apps Script web apps expose `doGet(e)` and `doPost(e)` request parameters and POST body content through the documented event object. The documented event fields do not provide a general incoming HTTP-header interface. The POC must specifically determine how the required GIS CSRF protection can be enforced; do not assume the cookie header is readable.
- `google.script.run` is asynchronous. Calls can complete in a different order than they were started, and the API permits up to ten concurrent server calls from an HTML-service page. Authentication and state-changing calls must not depend on assumed call order.
- `google.script.run` supports primitive values, strings, arrays and plain objects composed of supported values. It does not transport arbitrary binary Blob objects as RPC return values.
- Apps Script ContentService returns textual `TextOutput`; its web-app response is redirected to a different Google-hosted URL for security reasons. It is not a documented general-purpose binary streaming endpoint.

These documented interfaces make a small, bounded, server-mediated Base64 transfer through an authenticated `google.script.run` response a possible experiment, but not an accepted solution. Payload size, memory, execution time, browser reconstruction, concurrent calls, quotas, cache behavior and revocation must be tested. Do not assume that Base64 delivery scales to large files.

## 3. Candidate identity/session pattern for an isolated POC

This is a test hypothesis, not an approved implementation:

1. Display Google Identity Services sign-in using a dedicated OAuth web client ID for the PPCS test application.
2. Submit the returned ID token to a server-side Apps Script endpoint using HTTPS POST. Never put it in a query string, URL fragment, browser log, application log or persistent spreadsheet.
3. Implement and demonstrate CSRF protection. First test whether the standard GIS double-submit-cookie pattern can be enforced using Apps Script's actual request interface. If it cannot, stop and document the limitation; do not silently omit CSRF protection or invent an unreviewed substitute.
4. Verify the token signature with Google's rotating public keys and validate issuer, audience, expiry and required claims. The verification method must be maintained, independently reviewable and supported in the Apps Script V8 runtime. A decoded JWT payload without signature verification is never authentication.
5. Resolve the verified `sub` against `User_Identities`. Reject unknown, disabled, suspended, unlinked or revoked accounts. Never auto-link solely because email strings match.
6. Establish a short-lived, opaque server session with a cryptographically strong random identifier. Store only a safe session reference/hash and minimum state server-side; never expose owner OAuth credentials. Define expiry, logout, rotation, replay prevention and revocation behavior.
7. On every protected server operation, resolve the session to the user and re-check account status, active project membership, Administrator-configured feature/action permission, scope and record ownership. Do not trust browser-supplied User_ID, role, Project_ID or permission result.
8. Use a CSRF-protected state-changing request pattern and verify the session cannot be replayed from another account or reused after revocation.

**Important:** This pattern is not approved until the POC demonstrates that session storage, CSRF, token verification, key rotation, expiry, logout, revocation and per-request authorization work in the actual Apps Script deployment environment and remain within existing free quotas.

## 4. Candidate private-document delivery pattern

1. Keep the Drive file and containing folder private to the application owner. Never set 'Anyone with the link' or share the central folder with Clients.
2. The browser requests a document version using a PPCS document/version ID, not a Drive URL.
3. The server authenticates the session and re-checks user status, active project membership, feature/action permission, document confidentiality, explicit `Client_Visible` status and version lifecycle on every request.
4. The server resolves the authoritative Drive file ID from protected metadata only after authorization. A client-supplied Drive file ID is never used as authority.
5. For the POC, test a small synthetic file delivered as a bounded Base64 string through `google.script.run`; reconstruct it in the browser only after a successful authorization response. Do not expose a reusable Drive URL or owner credential.
6. Test unauthorized, revoked, expired, replayed, tampered, cross-project and interrupted transfers. Ensure the response reveals no metadata or file bytes when denied.
7. Measure file sizes, encoded payload growth, Apps Script runtime, memory pressure, RPC failures, concurrency and free quota use. Define a maximum supported file size only after evidence.

**Fallback rule:** If the transfer method is not secure and usable within free limits, document downloads/previews must be deferred or the architecture reconsidered. Do not weaken privacy or use a paid service without explicit user approval.

## 5. Required POC test matrix

| ID | Test | Required result |
|---|---|---|
| ID-01 | Valid registered external Google account | Server verifies token and resolves the linked `sub` |
| ID-02 | Unknown but valid Google account | Denied; no automatic account creation/linking unless a separately approved invitation flow exists |
| ID-03 | Same email string but different/unlinked subject | No account merge; deny |
| ID-04 | Invalid signature or unknown signing key | Deny; refresh trusted keys only through the documented rotation mechanism |
| ID-05 | Wrong audience | Deny |
| ID-06 | Wrong issuer | Deny |
| ID-07 | Expired token | Deny |
| ID-08 | Missing/invalid GIS CSRF evidence | Deny |
| ID-09 | Token placed in URL or logged | Test fails; remove exposure |
| ID-10 | Suspended/disabled account | Deny even if a previously valid session is presented |
| ID-11 | Session expired, logged out or revoked | Deny on next protected request |
| ID-12 | Session replayed by a second synthetic user | Deny |
| ID-13 | Browser alters User_ID, role, Project_ID or permission | Server uses authoritative identity/scope and denies unauthorized access |
| ID-14 | Concurrent asynchronous state-changing calls | No order-dependent privilege or data corruption; operation protocol handles duplicates |
| DOC-01 | Authorized Client requests explicitly Client-visible file in own project | View-only delivery succeeds |
| DOC-02 | Client requests internal/non-visible file | Deny without metadata or bytes |
| DOC-03 | Client guesses another project's Drive file ID | Deny |
| DOC-04 | Membership or Client visibility is revoked after listing | Subsequent request denied |
| DOC-05 | Client replays a previous download response/URL | No reusable access path; a new request requires current authorization |
| DOC-06 | Transfer interrupted or times out | No false success; retry is safe; no cross-user cache leakage |
| DOC-07 | Small and progressively larger synthetic files | Measured limits and failures documented; no assumed maximum |
| DOC-08 | Drive folder sharing inspection | File and folder remain private; no broad or public sharing |

## 6. Stop conditions

Stop the POC and do not implement the affected feature if:
- Token signature verification cannot be performed safely in the selected free runtime.
- CSRF protection cannot be demonstrated for the actual request flow.
- Session storage/revocation cannot be made reliable without exposing reusable credentials.
- External users cannot be distinguished and authorized independently.
- Owner-only Drive files cannot be served without broad sharing or a reusable public link.
- File transfer exceeds safe free limits or exposes data during errors, retries or caching.
- The only viable route requires paid services, billing activation, paid quotas or an unapproved subscription.

Do not weaken identity, authorization, privacy or audit controls to preserve the Apps Script proposal. Present free alternatives and trade-offs for user decision if a gate fails.

## 7. Current decision and status

- Google Identity Services is a candidate sign-in provider, not a proven Apps Script authentication implementation.
- `Session.getActiveUser().getEmail()` is not an acceptable identity source for owner-executed external-user access.
- `tokeninfo` is not accepted as production verification.
- The ID-token signature verification and CSRF handling implementation in Apps Script remain unproven.
- Short-lived server session design remains a POC hypothesis.
- Private Drive file delivery through a bounded server-mediated response remains unproven.
- No synthetic POC has been created or run. No application source code, deployment, production data or paid service has been used.
- AC-24, AC-25, AC-27 and AC-28 remain Pending. WP-01 remains open. WP-09 remains the final integrated/live testing and acceptance stage.

## 8. Official references reviewed

- Google Identity Services — Verify the Google ID token on your server side: https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
- Google OpenID Connect — ID token validation: https://developers.google.com/identity/openid-connect/openid-connect
- Apps Script Session class: https://developers.google.com/apps-script/reference/base/session
- Apps Script Web Apps and execution modes: https://developers.google.com/apps-script/guides/web
- Apps Script HTML Service communication and legal RPC data types: https://developers.google.com/apps-script/guides/html/communication
- Apps Script ContentService and TextOutput: https://developers.google.com/apps-script/reference/content/content-service
- Google tokeninfo endpoint documentation (debugging use): https://developers.google.com/identity/openid-connect/reference


## 9. User-preferred Web App and spreadsheet sharing arrangement (2026-12-21)

The user prefers the Web App to be accessible to anyone with its link and is willing to set the Google Sheets database to **Anyone with the link — Editor**, while not intentionally distributing the spreadsheet URL to application users.

This changes the access-design question but does not resolve the identity or authorization gate:
- A visitor being able to open the Web App URL is not proof of identity and must not grant access to PPCS records.
- Authentication must still verify the user and establish a server-controlled session; every protected operation must re-check account status, project membership, feature/action permission and record scope.
- The Web App must not expose the spreadsheet URL or direct spreadsheet access details in its UI, client-side code, responses or logs.
- If the spreadsheet is configured as Anyone with the link — Editor, any person who obtains the URL can directly modify it outside the Web App. Not intentionally distributing the URL does not prevent forwarding, accidental exposure or other disclosure.
- The direct-edit route bypasses server validation, authorization, approval workflows, audit logging, locking and operation-journal controls. This is a material residual integrity and confidentiality risk.
- The preference applies to the Sheets database only; it does not permit public sharing of Drive document folders or files.

**Historical status superseded by DEC-038/DEC-039 and section 20:** the user explicitly accepted the direct-edit risk for the Sheets database under the Anyone-with-link Editor arrangement, while distributing only the Web App URL. A separate synthetic workbook was used for the POC; no real database sharing setting was changed. The POC evidence and its limits are recorded in section 20.
## 10. Apps Script public access settings and execution identity (official documentation review, 2026-12-21)

Google's Apps Script Web App configuration separates **who can open the Web App** from **whose authority executes its code**. The official deployment API and manifest document these exact values:

| Setting | Meaning | PPCS implication |
|---|---|---|
| `ANYONE` | Any logged-in Google user can access the Web App | A Google sign-in is required to open the entry point, but this is not proof of PPCS registration, project membership or permissions. |
| `ANYONE_ANONYMOUS` | Any visitor, signed in or not, can access the Web App | The application shell may be publicly reachable without Google sign-in; PPCS must not return protected data until its own verified authentication and authorization succeed. |
| `USER_DEPLOYING` | Script runs as the deploying user | The server may use the deployer's resource access, so every operation is a privileged boundary. Never trust browser-supplied identity, project scope or permission. |
| `USER_ACCESSING` | Script runs as the accessing user | The visitor's authority applies; this does not automatically provide access to the owner's private central Sheets/Drive resources. |

The access and execution settings are independent. The user's phrase "anyone with the link" does not, by itself, resolve whether the desired entry point allows any signed-in Google user (`ANYONE`) or also anonymous visitors (`ANYONE_ANONYMOUS`). Do not silently choose. Assess both options in the isolated feasibility plan, if available within existing free capabilities.

Important constraints:
- Neither public access value authenticates a PPCS account or grants access to a portfolio/project.
- A signed-in Google account at the Apps Script access gate is not equivalent to a verified PPCS identity link, active user status or project membership.
- For owner-executed deployment, `Session.getActiveUser().getEmail()` may be blank; `Session.getEffectiveUser()` identifies the deployer, not the visitor.
- A public entry point must reveal only the application shell/sign-in path before authentication. All data operations remain server-authorized.
- No real deployment or Google setting has been changed. Any feasibility deployment must use a separate synthetic project and be checked for cost/setup requirements first.

Official references:
- Apps Script Web Apps: https://developers.google.com/apps-script/guides/web
- Apps Script deployment API access and execution enums: https://developers.google.com/apps-script/api/reference/rest/v1/projects.deployments
- Apps Script manifest access and execution values: https://developers.google.com/apps-script/manifest/web-app-api-executable


## 11. Apps Script V8 cryptographic verification constraint (2026-12-21)

Google's current Apps Script V8 runtime documentation explicitly lists the standard JavaScript `crypto` and `SubtleCrypto` APIs as unavailable. It also lists several standard encoding/runtime APIs that many Node.js/browser JWT libraries expect. Apps Script `Utilities` offers digest, HMAC and RSA signature-computation functions, but this assessment has not established a supported public-key JWT signature-verification method using those functions.

This makes the previously described Apps Script-only ID-token verification route materially harder. Google requires verification of the JWT signature using its published keys plus issuer, audience and expiry validation. Decoding the JWT or calling `tokeninfo` is not an acceptable substitute.

Possible routes remain unapproved:
1. A maintained, independently reviewable pure-JavaScript verifier that is demonstrably compatible with Apps Script V8, with safe Google JWK retrieval/rotation, strict claim validation and a full negative/positive synthetic test suite.
2. A separately hosted verification endpoint, only if its ongoing service, quota, data handling and deployment are confirmed to remain within the user's strict zero-cost policy. No provider is selected.
3. A different free architecture with a supported identity verification layer, subject to the same security, privacy and cost gates.

Do not implement a home-grown RSA/JWT verifier without a reviewed cryptographic implementation. Do not use Google's tokeninfo debugging endpoint as the production verifier. Do not treat the V8 label as proof of Node.js or Web Crypto compatibility.

**Updated result:** identity feasibility remains NOT PASSED; AC-24 / AC-28 remain Pending. No token verifier, session, deployment, OAuth client or test resource has been created or executed. This is a technical finding, not a user-approved change to the PPCS business requirements.

Official references:
- https://developers.google.com/apps-script/guides/v8-runtime
- https://developers.google.com/apps-script/reference/utilities/utilities
- https://developers.google.com/identity/gsi/web/guides/verify-google-id-token


## 12. Candidate verifier boundary outside Apps Script (2026-12-21)

Cloudflare Workers Free is a candidate for a narrowly scoped token-verification endpoint because its official documentation lists native Web Crypto support, including RSASSA PKCS1 v1.5 verification. Its published Free plan is $0/month with a 100,000-request/day account limit and 10 ms CPU per request. Its paid plan starts at $5/month. No account or Worker has been created.

Potential division of responsibility:
- Worker: verify Google ID-token signature using Google's published keys; validate an allow-listed algorithm, issuer, exact audience, expiry and required claims; return only a minimal signed assertion bound to a one-time server challenge.
- Apps Script: call the Worker from the server (not directly trust a browser-supplied verification result); validate the assertion's signature/binding/expiry; resolve verified `sub` to the linked PPCS identity; check user status, membership, feature/action permission and record scope; issue and revoke PPCS sessions; access Sheets/Drive only after authorization.
- Worker must not receive PPCS project data, spreadsheet data, Drive documents or authorization policy.

This boundary is not yet proven. The Worker assertion format, key management, secret rotation, replay prevention, CSRF controls, failure behavior, Google key rotation, CPU usage and free-tier enforcement all require design and synthetic tests. Exceeding the free tier must fail closed; no automatic upgrade or paid fallback is permitted. No Workers KV or other billable add-on is assumed.

The `jsrsasign` project announced end of support on 14 August 2026 and npm package deprecation, so it is rejected as a new production authentication dependency despite its historical pure-JavaScript capabilities. `jose` supports Cloudflare Workers, but is not a drop-in Apps Script V8 verifier because Apps Script lacks the Web Crypto APIs used by supported runtimes.

**Status:** Cloudflare Workers Free is a research candidate only, not an approved dependency or selected architecture. Explicit user authorization is required before creating an external account/resource.


## 13. User decision — no external verifier; basic security only (2026-12-21)

The user declined Cloudflare Workers Free and instructed that security should not be overcomplicated. DEC-034 is binding.

- Cloudflare Workers and any separate identity-verification service are rejected for the current design. Earlier research is retained only as historical analysis, not as an architecture recommendation.
- Do not create an external account, Worker, API key, verifier endpoint or DNS resource.
- Continue with the simplest supported Google-native identity/access option, if it can meet the minimum controls without paid services.
- Minimum controls remain: supported identity proof; server-side account-status, project-membership and feature/action checks; private central Sheets/Drive resources; input validation; important-change audit history; and deny access when identity/permission is unknown.
- A browser-supplied email or role is not identity proof. Do not use plaintext passwords or trust an unsigned/decoded token.
- The unresolved owner-executed Apps Script visitor-identity limitation remains an engineering issue. Do not bypass it by sharing the central database or exposing internal documents.

The decision is to avoid unnecessary security infrastructure, not to accept cross-project data exposure. No deployment, sharing change, external resource, production access or live test is authorized.


## 14. Revised native Apps Script identity and database-access candidate (2026-12-21)

The user has accepted that all PPCS users may have direct Editor access to the shared Sheets database (DEC-036). This changes the earlier private-database assumption.

**Candidate configuration for isolated feasibility verification:**
- Web App access: allow any logged-in Google account (ANYONE) if the final onboarding policy permits all Google accounts; this setting is distinct from execution identity.
- Execution: execute as the accessing user (USER_ACCESSING).
- Identity: obtain the active user's identity from the authorized Apps Script execution context; if the email is blank, deny access. Never accept a browser-supplied email as a substitute.
- Database: share the dummy/real database with each intended PPCS user as Editor only after the applicable explicit approval. Each user authorizes the spreadsheet scope and accesses the workbook under their own account.
- User permissions: the Web App can still check PPCS account status, feature/action permissions and project membership for operations made through the app. These checks cannot stop a database Editor from bypassing the app and editing the workbook directly.

Google documents that an accessing-user Web App runs under the active user's identity and presents that user with the OAuth consent screen. Session.getActiveUser().getEmail() is generally available when the user has explicitly authorized the script, but the result must be tested and blank identity must fail closed. SpreadsheetApp.openById() requires the Sheets scope and does not grant access to a workbook that the accessing user cannot access.

**Direct-edit risk accepted:** a spreadsheet Editor can view and edit the underlying workbook directly, including data beyond the app's visible project or feature scope. Application-level role restrictions are not a data confidentiality boundary against spreadsheet Editors. The system must disclose this clearly and provide backup, integrity checking and recovery procedures. Application audit history cannot be assumed to capture manual spreadsheet edits.

**Sharing clarification (DEC-038):** the user intends to set the Sheets database to Anyone with the link — Editor, while distributing only the Web App URL and withholding the spreadsheet URL. Anyone who obtains the Sheet URL can nevertheless edit the workbook directly; this is an accepted database exposure risk, not a security boundary. This does not authorize anonymous Web App access, any real sharing-setting change, or sharing Drive document folders/files.

### Required non-live evidence

Use synthetic accounts and a separate dummy workbook to prove:
1. External Google identity is available in the accessing-user execution context.
2. A permitted Editor can read/write the dummy workbook through the Web App.
3. An account without workbook permission is denied.
4. Missing identity and revoked consent fail closed.
5. The required scopes, consent flow, execution setting, entry access setting and user onboarding are workable.
6. The approach remains within existing free account capabilities and requires no billing activation or external identity provider.

No test resources or deployments have been created. Do not create or share a test resource until its cost/setup implications are checked and the user explicitly authorizes it. This is not WP-09 live testing.

### Document delivery remains a separate unresolved issue

DEC-036 concerns the Sheets database only. It does not grant every user Editor access to all Drive documents. Keep document folders/files private until a separate design proves the intended per-project document access and delivery behavior. Do not expose a Drive folder or file merely because the Sheets database is shared.

**Current status:** the native Google identity/database-access pattern is a plausible candidate, not a proven configuration. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

Official references:
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/reference/base/session
- https://developers.google.com/apps-script/guides/services/authorization
- https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app#openById(String)
- https://developers.google.com/apps-script/manifest/web-app-api-executable



## 15. Built-in Apps Script OpenID identity-token candidate (2026-12-21)

Google's Apps Script ScriptApp service includes getIdentityToken(). Official documentation states that it returns an OpenID Connect identity token for the effective user if the openid scope has been granted. The documentation demonstrates decoding the returned payload to read the Google profile ID. Google's OpenID Connect reference identifies the sub claim as the stable, never-reused Google account identifier and warns against using email as the primary identifier.

For PPCS, this may preserve the existing identity model without Firebase, Cloudflare, a third-party verifier or custom cryptographic code:
- Run the Web App as the accessing user.
- Request openid in the Apps Script manifest. Request userinfo.email only if the email contact field is needed.
- Obtain the token server-side with ScriptApp.getIdentityToken(); do not accept a token supplied by the browser.
- Decode only the token returned directly by the Apps Script runtime, extract sub and use it as the identity key.
- Keep email as a contact/lookup field, not the permanent identity key.
- Never log, persist or return the raw token. Do not store it in Sheets, Drive or GitHub.
- Deny access if no token is returned, decoding fails, or sub is absent.

This candidate relies on the trusted Apps Script runtime to issue the token for its effective user. It is not a general-purpose JWT verification implementation and must never be extended to trust arbitrary client-provided tokens. The crucial test is whether USER_ACCESSING makes the effective user the actual external visitor and whether the returned sub matches that visitor consistently.

The user-run synthetic POC has since demonstrated identity-context checks and a permitted account's dummy-workbook read/write under the approved Anyone-with-link Editor arrangement; see section 20. It does not prove access to a Restricted workbook, a production permission model, session lifecycle or revocation. Those operational controls belong to WP-02. This finding does not change the separate Drive document access boundary. DEC-036 covers the Sheets database only. No real database sharing change, paid service or production access occurred.

Official references:
- https://developers.google.com/apps-script/reference/script/script-app#getIdentityToken()
- https://developers.google.com/identity/openid-connect/reference
- https://developers.google.com/apps-script/guides/web


## 16. Anyone-with-link Editor database access (2026-12-21)

The user clarified that the Sheets database is intended to use Anyone with the link — Editor, but the spreadsheet URL will not be intentionally distributed. Only the PPCS Web App URL will be shared with users. The objective is to let external users access the Sheet when the Web App executes as the accessing user, without separately sending the database URL to each user.

The design must state plainly that anyone who obtains the spreadsheet URL and meets Google's access requirements can directly view/edit the workbook. This bypasses Web App permissions, project scope, validation, workflow logic, locks and application audit events. Withholding the URL reduces ordinary exposure but is not a technical access restriction. This is accepted by the user as a database trade-off. It does not extend to Drive document files/folders, which remain separately protected.

The intended sharing mode was exercised in a separate synthetic workbook. The user-run results and limitations are recorded in section 20. The real workbook sharing setting remains unchanged. Session lifecycle, consent revocation and full production permission enforcement remain WP-02 work; this synthetic POC is not WP-09 integrated/live acceptance.


## 17. Application authorization remains enforced inside PPCS (DEC-039, 2026-12-21)

The user confirmed that the link-editable Sheets arrangement is acceptable because normal PPCS users will use the Web App and the Web App will limit the actions they can perform.

This does not make the Web App a security boundary for someone who obtains the spreadsheet URL. Google link-sharing permission and PPCS application permission are separate:

- The Web App must identify the accessing account and check current account status and permissions on the server for every protected read or write.
- The server must resolve feature/action permission, project membership, record scope and workflow state from trusted database records.
- Browser-side button visibility is only a usability feature. Server functions must reject unauthorized direct calls, modified parameters and attempts to access another user's/project's records.
- The POC's synthetic allowlist is only a simple demonstration of this server-side gate. It does not replace the production Administrator-configured permission model.
- Direct spreadsheet access remains possible for someone who obtains the Sheet URL; this is the user's accepted residual risk under DEC-038/DEC-039.
- Drive document files/folders remain separately protected and must be served only after independent project/document authorization.

The synthetic POC denied control account C at the application allowlist layer. Account B's successful read/write depended on the Anyone-with-link Editor workbook setting; when the workbook was changed to Restricted, B's later rerun returned server-call-failed/write-call-failed and did not establish access. Exact results and boundaries are in section 20. No real sharing setting, production deployment, production data access or paid service was changed or used.

## 18. Drive execution-authority conflict and per-file ACL alternative (2026-12-21)

A focused review of the repository's document design against Google's current Apps Script and Drive documentation establishes:

1. `USER_ACCESSING` executes as the visitor. It does not grant the visitor access to the application owner's private Drive files. The visitor would need their own Drive permission to each file.
2. `USER_DEPLOYING` executes as the deployer. That provides the owner's Drive authority but makes the effective user the deployer; the existing `ScriptApp.getIdentityToken()` candidate therefore cannot be treated as proof of the external visitor in this mode.
3. Consequently, the current native identity POC does not establish a safe way to combine external-user identity, owner-only Drive access and server-mediated file delivery.
4. Google Drive supports individual user-level file permissions (for example, Viewer) and permission removal. This can support a different operating model in which each explicitly approved file is shared directly with a Client's Google account. The Client then accesses the file through Drive itself, not exclusively through PPCS. Drive checks the account ACL when the link is opened; a forwarded link alone does not grant access to an account without permission.
5. This direct-file model is not automatically controlled by PPCS after sharing. Revocation must remove every direct permission, including permissions on old versions. Folder-inherited permissions cannot be reduced by deleting a child permission, and a separately granted child-file permission can remain after parent access is removed. Do not share project folders with Clients.

**Disposition:** Direct per-file Viewer sharing is a possible free Google-native product alternative, not an approved change to the current document design. It requires a separate user decision because it allows direct Drive access and does not provide in-Web-App-only viewing. Automated permission management still requires an owner-authority path and verified Client identity; those are unresolved. The current recommendation remains to keep Drive private and defer implementation rather than weakening the access boundary.

No Apps Script runtime, Drive API call, resource, ACL, sharing change, deployment or live test was performed. WP-01 remains open; WP-02 remains gated; WP-09 remains reserved for final integrated/live validation and acceptance.

Official references:
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/reference/script/script-app#getIdentityToken()
- https://developers.google.com/apps-script/reference/drive/file
- https://developers.google.com/workspace/drive/api/guides/manage-sharing

## 19. PPCS-authorized external document links — DEC-045 (2026-12-21)

**Status: Confirmed by user; binding product/security requirement.**

PPCS may display an external repository/document link to a Client only after server-side authorization for that specific link/document, considering current account/session status, project membership/scope, feature/action permission, Client visibility and document/version state. Once authorized and displayed, the Client may open the external link directly; the document need not be streamed through PPCS.

This does not make the destination public or anonymous and does not automatically grant/broaden external repository permissions. The destination may require its own authentication or file-level permission. PPCS link visibility does not itself revoke access already granted by the destination. The earlier section 18 description of direct per-file Viewer sharing as a rejected product alternative is superseded only to the extent it categorically disallowed a Client opening an authorized external link; it is not blanket approval to change Google Drive ACLs or share folders. Destination access and revocation behavior must be assessed before implementation.

PPCS must authorize each specific external document link before displaying it to a Client. The authorization check must use the current account/session status, project membership/scope, feature/action permission, Client visibility and document/version state. Once PPCS has authorized and displayed the link, the Client may open it directly; PPCS does not have to stream the file. The external destination may require separate sign-in or file-level permission. PPCS link visibility does not itself revoke access already granted by the destination. Do not expose unrelated links, credentials or privileged repository identifiers.

This decision does not prove that the complete identity and external-link authorization model is technically feasible in Apps Script. Identity verification, central data access and destination-side access behavior remain subject to the bounded zero-cost feasibility assessment. Do not make links public, automatically broaden repository ACLs or use a paid service. No resource, ACL, deployment, production data or live test was used. WP-01 remains OPEN; WP-02 gated; WP-09 final.


## DEC-045 correction — external link access (2026-12-21)

The categorical prohibition on Clients opening direct external links is superseded. PPCS may show a link only after server-side authorization for the specific Client and document; the Client may then open it directly. This is not blanket approval to make links public or to grant/broaden Drive permissions. The destination may require its own authentication/access rights, and PPCS link visibility does not itself revoke destination-side access.

## 20. User-run native identity and shared Sheets POC results (2026-12-21)

**Evidence source:** User-reported results from the separate synthetic Apps Script POC and its dummy spreadsheet after testing three Google accounts (A, B and C). The synthetic workbook contained only the PPCS_POC_TEST tab and small test values; no production records or real PPCS database content were present.

### 20.1 Identity and application-allowlist results

- Account A (the workbook owner and allowlisted test account) completed the identity check and the guarded dummy write.
- Account B's identity diagnostic returned identity-context-confirmed. The reported checks included configured and matching audience, valid issuer and expiry, verified email, token/effective-user email match, active-user match where available, and a masked subject fingerprint.
- After B's subject fingerprint was added to the POC-only server-side allowlist, B's dummy-workbook diagnostic returned dummy-workbook-accessible and the guarded write to B2:C2 returned dummy-write-verified.
- Account C was denied by the POC-only server-side allowlist before workbook access. This is an application-layer allowlist result, not a Google Drive/Sheets file-permission denial.

The POC obtains its token directly from ScriptApp.getIdentityToken() on the server. It does not accept a token supplied by the browser and does not return or store the raw token. The code decodes the runtime-issued token payload and checks issuer, expiry, subject presence, exact configured audience, email verification and effective/active-user consistency. This evidence is specific to the runtime-issued token and does not establish a general verifier for arbitrary client-supplied JWTs.

### 20.2 Spreadsheet sharing dependency and Restricted rerun

The user checked the dummy spreadsheet's sharing panel and found that only Account A was individually listed. General access was set to Anyone with the link — Editor, which allowed Account B to open and write the workbook under USER_ACCESSING. Therefore, B's successful workbook access was provided by the link-sharing setting, not by an individual B permission.

The user then changed the dummy workbook's General access to Restricted and reran B's checks. The browser reported server-call-failed and write-call-failed (writeVerified=false). This is explicitly **not a pass**. The reason for the RPC failure was not established, and this result does not prove B can access a Restricted workbook without direct permission. It also does not invalidate the selected Anyone-with-link Editor model, which is the user's accepted database-sharing arrangement under DEC-038/DEC-039.

### 20.3 Feasibility conclusion and boundaries

The POC provides bounded, user-run synthetic evidence for:
1. Apps Script runtime identity context for multiple Google accounts.
2. Stable, distinct account subject fingerprints and configured-audience/claim checks as reported by the POC.
3. Server-side POC allowlist denial for a control account.
4. Dummy Sheets read/write by an allowlisted external account when the workbook uses the user's approved Anyone-with-link Editor setting.

It does **not** prove:
- access to a Restricted workbook by an external account lacking file permission;
- a private owner-only central database under USER_ACCESSING;
- production-grade session issuance, expiry, logout, revocation or replay protection;
- the full Administrator-configured feature/action and project-scope permission model;
- protection against a person who obtains the spreadsheet URL and edits the workbook directly;
- Drive file upload, preview, download, ACL automation or revocation.

The direct-edit exposure is an accepted residual risk for Sheets only. The real database's sharing settings were not changed. The user's product decision DEC-045 is to let Clients open an external repository/document link after PPCS authorizes that specific link before display; the destination's own authentication and permissions continue to apply. No public Drive sharing or automatic ACL broadening is implied.

**WP-01-G03 disposition:** The bounded feasibility requirement is met for the selected zero-cost model: runtime identity plus server-side allowlist can be exercised with an external account, and shared Sheets access works under the explicitly accepted Anyone-with-link Editor arrangement. External document links have a defined authorization/display boundary and destination-side access limitation. This is a WP-01 feasibility result, not production security certification. Session and full permission enforcement remain WP-02; final integrated/live testing remains WP-09.

**No-cost/evidence boundary:** the user-run POC used a separate synthetic workbook and Apps Script test project. No paid service, billing activation, real database sharing change, production data or production deployment was used. The failed Restricted rerun remains recorded and must not be reported as successful.


## 21. DEC-055 — Administrator-controlled Client identity options (2026-12-22)

The user confirmed that the Administrator, not the Client's email domain or the mere existence of an account, determines which identity is registered to the Client and assigns the Client role and permissions.

The required sign-in methods are:
1. PPCS username/password managed by the application.
2. Google account identity verified through the Google/Apps Script runtime and linked to the PPCS User_ID.

A successful authentication must resolve to the exact active PPCS User_ID. The server then enforces Client classification, project membership, feature/action permissions, record scope and workflow state. Do not auto-assign Client role based on Gmail, email match, username or successful authentication. Do not merge identities by email alone.

The existing three-account POC remains evidence only for the signed-in Google-account path and its POC allowlist. It does not test username/password authentication or prove that a username/password-only person can reach the deployed Web App. The POC's Restricted workbook failure remains a failed/unresolved result, not a pass.

G03 must assess whether Apps Script Web App access and execution can safely support both methods without requiring every Client to have a Google account. In particular, determine the deployment access mode and trusted server-side database access model for username/password-only users. The fixed Google-native stack and zero-cost rule remain binding. If either required method is not feasible, return the exact constraint and choices for user decision; do not silently omit it.

Username/password credentials require a vetted unique-salt, deliberately expensive password-hashing/KDF design and defined reset, throttling/lockout, session expiry, logout, revocation and audit controls. Plaintext, reversible storage and fast unsalted hashes are prohibited. This requirement is not implementation evidence.


## 22. DEC-055 working-reference evidence and G03 closure (2026-12-22)

The user confirmed the previously supplied working Google Apps Script program can be opened without signing into Google and accepts username/password login when the credential information is stored in that program's database. The original `Security.gs` and `index.html` were retrieved from conversation files and inspected. The source contains a database-backed credential table with `User_ID`, username, salt and password-hash fields; a custom PBKDF2-style HMAC-SHA-256 derivation configured at 120,000 iterations; failed-attempt counting and a five-attempt temporary lock; random bearer sessions with only SHA-256 token digests stored; eight-hour expiry; revocation; login audit events; a central API dispatcher; and Google Identity Services login.

This confirms practical feasibility of username/password-only entry within the Google Apps Script + Google Sheets pattern. Google's official Apps Script configuration includes `ANYONE_ANONYMOUS` access and `USER_DEPLOYING` execution. The exact settings of the reference deployment were not inspected, and PPCS itself has not been deployed or live-tested. The intended PPCS design must not rely on the active user's Google email for password-only sessions; authenticate against the database and resolve the session server-side to the exact active PPCS `User_ID`.

**G03 is PASS for feasibility only.** The Google-account option retains its separate user-run POC evidence. The username/password option is supported by user-confirmed operation of the working reference and source inspection. The original three-account POC's Restricted-workbook RPC failure remains unresolved and is not converted into a pass. The reference does not prove PPCS's full database-sharing, private Drive document delivery, production security or all permission rules.

WP-02 must reuse and adapt the reference rather than rebuild it. Required adaptations: PPCS identity-link records and stable `User_ID`; Administrator-controlled Client role/permissions; project/feature/action scope; canonical schema/initializer; and per-request authorization. Required verification: KDF safety and parameter choice; concurrent login throttling/lockout; session lifecycle/revocation; browser bearer-token and XSS exposure; Google ID-token verification; and coverage of every server API route. The reference's email-based Google account lookup is not acceptable as PPCS identity linking. Its custom KDF parameters are not approved for PPCS.

WP-01 remains OPEN pending remaining gates and formal Exit Audit/user acceptance. No PPCS deployment or Google resource was changed.
