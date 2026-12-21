# WP-02 Security and User Permissions — Implementation Plan

**Work package:** WP-02  
**Status:** In progress — paused at session close after repository-wide inventory and initial security-method research (2026-12-22)  
**Branch:** development  
**Cost boundary:** Google Apps Script, Google Sheets, existing free Google Drive and GitHub Free only  
**Production boundary:** No production deployment, production data changes or live Google resource changes are authorized.

## 1. Purpose and scope

WP-02 establishes the trusted identity, session and permission foundation used by every protected PPCS operation. It adapts the user's previously supplied working `Security.gs` and `index.html` reference rather than rebuilding the concept from scratch. The reference is a starting point only; its implementation details are not automatically approved for PPCS.

Included deliverables:

1. PPCS canonical identity resolution for both approved sign-in methods: PPCS username/password and verified Google account.
2. Credential lifecycle, session creation/validation/expiry/logout/revocation and safe authentication audit.
3. Administrator-controlled role assignment and per-user feature/action permissions, including scope and mandatory Client restrictions.
4. Server-side authorization for every protected backend entry point and external repository/document link display.
5. Safe account status changes and identity linking/revocation, with session invalidation.
6. User-initiated manual backup service and synthetic restore rehearsal, sequenced only after the trusted security foundation. The exact no-cost synthetic restore resource requires separate explicit user authorization.
7. Offline/synthetic test evidence, security review, implementation notes and a formal WP-02 Exit Audit.

## 2. Explicit exclusions

- Portfolio/project feature implementation, WBS, schedule, Gantt, progress, project controls, finance and reporting workflows owned by WP-03 through WP-08.
- Production deployment, production data access/migration/change, live Google integration testing, final integrated testing or user acceptance. WP-09 remains the final integrated/live verification stage.
- Automatic/scheduled/background backups, automatic retention deletion or restore to production.
- Any paid service, new platform, external database/hosting, billing activation, storage purchase or cost-unclear action.
- Changing the user's accepted spreadsheet sharing arrangement or distributing the database URL.

## 3. Repository-wide inventory and reuse findings (2026-12-22)

The current `development` branch contains:

- `SetupDatabase.gs`: canonical `Users`, `User_Identities`, `Auth_Sessions`, `User_Status_History`, `Roles`, `Role_Permissions`, `Project_Members`, `Security_Audit`, `Feature_Catalog`, `Action_Catalog`, `Permission_Catalog`, `User_Roles`, `User_Permission_Overrides` and `Access_Audit` table headers. This is a development database initializer, not an authentication service.
- `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md`: detailed role-template, direct override, scope, Client, project membership, audit and deny-by-default design.
- `poc/native-identity-shared-database/`: isolated synthetic Google identity/shared-Sheets feasibility code and runbook. It is not the PPCS application or a production identity provider.
- `poc/security-identity/`: static shell/request-shape probe only. It does not implement authentication, authorization, sessions, CSRF verification or data access.
- Existing record validation and membership helper files. Reuse the canonical `User_ID` and `Project_Members` structures; do not add a parallel identity or membership model.
- No root-level production `Security.gs`, `Code.gs` or `Index.html` application entry point exists in this repository inventory. The user-supplied reference source remains external reference material to adapt when the application source structure is established.

### 3.1 Reference-code differences that must not be copied unchanged

The supplied reference demonstrates a working username/password entry pattern, sessions, a central dispatcher and Google sign-in UI. However:

- Its role names and page/module permission model are from a different PM Dashboard and do not match the canonical PPCS `Roles`, `User_Roles`, `Feature_Catalog`, `Action_Catalog`, `Permission_Catalog` and `User_Permission_Overrides` model.
- Its Google sign-in path finds a user by email. PPCS must resolve Google identity by the explicit verified `User_Identities.Provider_Subject` link, never email matching alone.
- It dynamically creates authentication tabs at runtime. PPCS must use the canonical database initializer and a controlled schema change, not create competing tables during login.
- Its custom PBKDF2-style routine is configured at 120,000 iterations. This is not approved for PPCS and is below the current OWASP PBKDF2-HMAC-SHA256 recommendation.
- Its browser `sessionStorage` bearer token creates an XSS exposure that requires explicit mitigation and review; it is not approved as a drop-in choice.
- Its email-based identity mapping, role permission ceilings and API allowlist must be replaced/adapted to PPCS's canonical identity, role, feature/action and project-scope model.

## 4. Canonical data contract and identified schema gaps

Existing canonical tables to reuse:

- `Users`: permanent PPCS `User_ID` and account profile/status.
- `User_Identities`: provider, stable provider subject, verified email claim, link/revocation status and actor.
- `Auth_Sessions`: token digest, user, creation/expiry, last-seen, revocation and status.
- `User_Status_History`: append-only account lifecycle history.
- `Roles`, `User_Roles`, `Role_Permissions`, `User_Permission_Overrides`.
- `Feature_Catalog`, `Action_Catalog`, `Permission_Catalog`.
- `Project_Members`: membership only; never store Role_ID here.
- `Security_Audit`: security/authentication/session outcomes.
- `Access_Audit`: role and permission changes.

Identified gaps requiring a controlled design/schema update before implementation:

1. No canonical `Auth_Credentials` table is currently present in `PPCS_TABLE_HEADERS`, although username/password authentication is a binding requirement. Add one canonical credential table rather than creating it dynamically at login.
2. `Auth_Sessions` does not currently identify the authentication method or the linked Google identity record. Decide whether to add `Auth_Method` and nullable `User_Identity_ID` so sessions are traceable without storing raw identity tokens.
3. Confirm unique constraints through server-side validation for normalized usernames, provider + provider-subject pairs, and active/conflicting role/permission assignments. Google Sheets does not provide relational unique constraints; writes must be protected against races.
4. Keep contact email separate from username and verified sign-in identity. One person retains one PPCS `User_ID`; authentication methods must not create duplicate user profiles.

No schema has been changed by this assessment.

## 5. Authentication design requirements

### 5.1 Username/password

- Administrator provisions or authorizes a credential for an existing active PPCS `User_ID`.
- Username is normalized and unique under a defined case-insensitive rule.
- Password is never stored plaintext or reversibly encrypted.
- Use a vetted, salted, deliberately expensive password KDF; store algorithm/version/parameters, unique salt and derived hash. A fast digest is prohibited.
- Login failure throttling and temporary lockout must be concurrency-safe; client-side counters are not authoritative.
- Password reset/change must revoke existing sessions as specified and produce safe audit events.
- Password login does not automatically grant Client or internal role privileges.

### 5.2 Google identity

- Verify the Google ID token's cryptographic signature and required claims on the server.
- Match the stable `sub` to exactly one active `User_Identities` link and then resolve its PPCS `User_ID`.
- Do not link accounts by email, auto-merge users or infer role from a Google claim.
- Identity link/replacement/revocation is an authorized, audited process.
- The supplied reference's email lookup and tokeninfo debugging flow are not approved production verification methods.

### 5.3 Sessions

- Store only a digest of a high-entropy random bearer token; never store or log the raw token.
- Resolve every protected request to one active PPCS `User_ID` and re-check current account status and authorization.
- Enforce expiry, logout, administrator revocation, user disable/suspension and identity revocation.
- Define idle and absolute expiry, last-seen write throttling, replay behavior and concurrent request handling.
- Review browser token exposure and XSS protections before selecting the client storage mechanism.

## 6. Permission evaluation contract

Every protected server request must:

1. Validate the session and resolve the exact active PPCS `User_ID`.
2. Reject suspended/disabled users and revoked/expired identities or sessions.
3. Load active role assignments from `User_Roles` and their applicable `Role_Permissions`.
4. Confirm active `Project_Members` membership whenever project scope is required.
5. Resolve the target record's actual Project_ID and Portfolio_ID from server-side data; never trust a browser-supplied scope or parent ID without validating the relationship.
6. Apply the most-specific applicable scope, direct user Deny before Allow, then applicable role permission; no matching Allow means Deny.
7. Enforce mandatory guardrails that no user override can bypass, including Client view-only policy, account status, project membership and workflow state.
8. Append required security/access audit events without logging passwords, tokens, hashes or secrets.

Administrator permission changes must be authorized, validated for conflicts, previewed and audited. Protect the last active Administrator and owner-level authority. Baseline self-approval remains permitted only where the user has the explicit project-scoped approval permission, as already decided.

## 7. Client and external document-link boundary

- Client is an external classification; all other roles are internal.
- Client access remains view-only under the currently approved policy and only for explicitly authorized projects/features/records.
- Administrator assigns the Client classification and permission set; authentication method alone grants nothing.
- Server-side authorization must occur before the Web App displays or returns an external repository/document link.
- Destination-side login and file permissions remain independent. PPCS must not broaden destination ACLs automatically.
- The accepted Anyone-with-link Editor spreadsheet arrangement remains a documented residual risk: anyone obtaining the Sheet URL can bypass the Web App. Do not represent the Web App permission engine as protection from direct Sheet access.

## 8. Backup/recovery transfer

After trusted identity/session and Administrator permission enforcement exist, implement the user-initiated backup action under DEC-053/054. Use only the user's existing free/private Google Drive; verify owner/effective identity and Administrator authority; preflight storage; reject uncertain/insufficient capacity; independently verify the package; no scheduled/background copies or automatic deletion. Synthetic restore is to a separate test spreadsheet only after explicit authorization for the exact no-cost resource. Production restore requires separate explicit authorization.

## 9. Security implementation research findings

OWASP currently recommends Argon2id as the preferred password-storage method and PBKDF2-HMAC-SHA256 at 600,000 iterations where PBKDF2 is selected. Apps Script V8 is not a standard Node/browser runtime and does not expose the Web Crypto `crypto`/`SubtleCrypto` APIs; the documented Apps Script Utilities service exposes digest and HMAC operations, not a native PBKDF2 or Argon2id password KDF.

The reference's 120,000-iteration routine is not approved. A promising no-cost candidate for offline evaluation is a pinned, vendored `@noble/hashes` PBKDF2-HMAC-SHA256 implementation: the project describes itself as pure JavaScript, zero-dependency and MIT-licensed, with PBKDF2 support and test-vector coverage. Its independent Cure53 audit covered version 1.0.0, not the current 2.5.x release, so it is a candidate for review, not a security approval. Before adoption, verify its dependency/build output, Apps Script V8 compatibility, published test vectors, 600,000-iteration behavior and execution-time profile. If the KDF cannot be defensibly implemented and verified within Apps Script limits, stop and return the exact limitation rather than weakening password storage or adding a paid/external platform.

For Google sign-in, the preferred route to evaluate is Google's OAuth 2.0 authorization-code flow using Google Identity Services: the browser obtains a one-time code, the Apps Script backend exchanges it directly with Google's token endpoint over HTTPS using a server-held client secret, and the backend validates state/nonce plus issuer, audience, expiry, verified-email policy and stable `sub` before resolving the explicit PPCS identity link. Google documents that an ID token received directly from Google over HTTPS with the client secret can be trusted as Google-issued; Google's `tokeninfo` endpoint is for debugging and should not be the production verifier. This route may avoid maintaining a custom RSA/JWT verification library, but Apps Script Web App callback compatibility, CSRF/state handling, redirect URI behavior and reuse of an existing OAuth client must be verified first. Do not create or alter OAuth credentials or other Google Cloud resources without separate explicit user authorization and a confirmed no-cost path.

The previously considered `jsrsasign` library is not suitable as a new dependency because its maintainers announced end of support in August 2026. Do not adopt it. No KDF library or Google OAuth client has been installed, configured or approved by this assessment.

## 10. WP-02 exit gates and acceptance criteria

| Gate | Required deliverable | Exit evidence |
|---|---|---|
| WP02-G01 | Canonical identity/credential/session schema contract | Schema and initializer agree; unique-key/race behavior specified; no data loss or duplicate identity path |
| WP02-G02 | Username/password authentication and credential lifecycle | Vetted KDF, test vectors, credential provisioning/reset, throttling/lockout and safe audit verified |
| WP02-G03 | Google identity linking and sign-in | Cryptographic token verification; provider-subject mapping; invalid/unlinked/revoked identities denied |
| WP02-G04 | Session lifecycle | Digest-only token storage; expiry, logout, revocation, account disable and identity revocation verified |
| WP02-G05 | Server-side authorization engine | Deny-by-default role/feature/action/scope evaluation and project membership checks verified on every protected route |
| WP02-G06 | Administrator permission management and audit | Role assignments, direct overrides, conflict rejection, effective-access preview and append-only audit verified |
| WP02-G07 | Client and external-link authorization | Client view-only/project isolation and server-side link display authorization verified; destination ACL boundary documented |
| WP02-G08 | Manual backup and synthetic restore | DEC-053/054 controls implemented; synthetic restore only after separate no-cost resource authorization |
| WP02-G09 | WP-02 verification and handover | Offline/synthetic evidence, defects/risks, limitations, dependencies and formal Exit Audit complete and user accepted |

## 11. Test and authorization boundary

- Offline deterministic tests and code review may be used during WP-02.
- Do not create an Apps Script project, OAuth client, spreadsheet, Drive folder, deployment or alter sharing settings without the required separate explicit authorization and a confirmed zero-cost path.
- Do not perform live integrated testing before WP-09.
- Do not claim Apps Script runtime, live Google, production or end-to-end results without actually executing the corresponding test.
- No production deployment or production data operation is authorized.

## 12. Current status and next action

WP-02 has started with repository-wide inventory and design assessment only. No application source code or database schema has been changed. The immediate next task is to finalize the minimal additive authentication schema and resolve the no-cost password KDF and Google ID-token verification approaches before implementing protected request/session services. The existing PPCS schema, permission model and supplied working reference must be reconciled before any code is written.


## 13. Follow-up security research (2026-12-22)

- **Password KDF candidate:** evaluate a pinned vendored `@noble/hashes` PBKDF2-HMAC-SHA256 build at the OWASP-recommended 600,000 iterations. It is MIT-licensed, zero-dependency and pure JavaScript, but its independent Cure53 audit covered v1.0.0 rather than current v2.5.x. It remains a candidate only until source/build review, test-vector verification, Apps Script V8 compatibility and execution-time behavior are established.
- **Google identity candidate:** evaluate Google Identity Services authorization-code flow. The backend receives a one-time code, exchanges it directly with Google's token endpoint over HTTPS using a server-held client secret, and validates state/nonce and the returned ID-token claims before mapping the stable `sub` to `User_Identities`. Google says a token received directly from Google over HTTPS with the client secret can be trusted as Google-issued; the tokeninfo endpoint is debugging-only. Apps Script callback/redirect compatibility and CSRF handling remain unverified.
- **Rejected dependency candidate:** do not adopt `jsrsasign`; its maintainers ended support in August 2026.
- No dependency has been installed, no OAuth client created/changed, and no live Google test performed. Reuse an existing credential only if its presence and intended purpose can be confirmed; otherwise pause for explicit authorization before creating or changing any Google credential/resource.


## 14. Session pause and next-session resume point (2026-12-22)

The user requested a pause at the end of the 2026-12-22 session. WP-02 remains **IN PROGRESS**, not complete, accepted or advanced to WP-03. Work completed in this session is limited to repository-wide inventory, bounded scope/exit-gate documentation and initial security-method research. No application source code or database schema was changed, no tests were run, and no live Google resource or production environment was accessed.

### Resume sequence
1. Recheck the live `development` and `main` branch heads and the current blob SHAs of every file to be changed. Use only `development`; leave `main` untouched.
2. Re-read this plan, `docs/work-packages/WORK_PACKAGES.md` section 74 and `docs/governance/SESSION_HANDOFF.md` section 74.
3. Continue with the smallest additive authentication schema design: credential record for the approved username/password method, plus the minimum session-to-auth-method/identity traceability needed. Reconcile against `SetupDatabase.gs`, the canonical physical column register and existing permission model before editing schema.
4. Evaluate the pinned `@noble/hashes` PBKDF2-HMAC-SHA256 candidate offline: exact version/source/build, MIT license, transitive dependency/build output, published test vectors, Apps Script V8 compatibility, 600,000-iteration runtime and memory behavior. Do not adopt it until all evidence is reviewed; do not substitute the reference's 120,000-iteration routine.
5. Evaluate Google Identity Services authorization-code flow against Apps Script Web App behavior, including callback/redirect compatibility, one-time code exchange, state/nonce/CSRF protection, server-held secret handling, token claim validation and explicit stable-`sub` link resolution. Do not create or alter OAuth credentials/resources without separate explicit authorization and confirmed zero cost.
6. Only after the above contracts are defensible, begin bounded source implementation using the supplied working reference as reference material. Do not create live Google resources, run live integrated tests, deploy, or change production data.

### Current blockers and controls
- No canonical `Auth_Credentials` table exists yet; do not create it dynamically during login.
- The existing `Auth_Sessions` schema lacks explicit auth-method/identity traceability; decide the minimal additive contract before implementation.
- The reference's email-only Google mapping, old role/module matrix, dynamic auth-table creation, 120,000-iteration custom KDF and browser `sessionStorage` bearer token are not approved drop-in controls.
- `jsrsasign` is not an approved candidate because it is end-of-support.
- No root-level PPCS application `Security.gs`, `Code.gs` or `Index.html` exists in the current repository inventory. Do not invent integration points; establish the actual app entry-point contract first.
- WP-09 remains the final integrated/live testing, verification and acceptance stage. Each WP still requires its own documented and user-accepted Exit Audit before the next WP.

**Session close evidence:** documentation-only updates; no application code, database schema, Google account/resource/workbook/Drive folder, OAuth credential, deployment, backup, restore or production data changed/accessed. No tests run. No cost incurred.
