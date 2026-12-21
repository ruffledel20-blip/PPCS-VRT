# WP-01 — Document Access Isolation Design

**Status:** Proposed design for review; not approved for implementation  
**Work package:** WP-01 — Architecture and Database Foundation  
**Security classification:** Design document; contains no user or project data

## 1. Purpose and security objective

Define how PPCS stores and serves project documents without allowing a user to access files merely because they know a Google Drive file ID, document URL, project ID or record ID.

A document must be protected by the same server-side identity, feature/action permission, project-membership and record-level checks as other PPCS data. Client users may see only documents explicitly made Client-visible for a project to which they have active access.

**Important:** A row in Google Sheets containing a Drive file ID is only a reference. It does not secure the underlying Drive file. Hiding a link or tab in the browser is not an access-control mechanism.

## 2. Proposed storage boundary

Subject to an isolated proof-of-concept:

- Google Sheets stores document metadata, version relationships, visibility settings, lifecycle state and audit events. It must not store file contents, passwords, identity tokens or access tokens.
- Google Drive stores the actual file content.
- Drive files and their containing storage location remain private to the application owner's account. Do not use “Anyone with the link”, public links, or broad sharing with Clients.
- The browser must not receive a reusable owner credential, OAuth token, unrestricted Drive URL or direct access to the central storage folder.
- All document operations must pass through a server-side application service that authenticates the caller and checks authorization before accessing Drive.
- A Drive file ID is an internal locator, not a credential. Supplying or guessing an ID must never grant access.
- Do not share the central spreadsheet or internal Drive folder with external Clients as a workaround.

This design does not yet prove that Apps Script can securely authenticate external users and mediate file transfer under the selected deployment mode. That remains a blocking feasibility question.

## 3. Proposed metadata model

### 3.1 Project_Documents — logical document register

| Field | Purpose and rule |
|---|---|
| Document_ID | Permanent PPCS ID; never reused |
| Project_ID | Required project owner; must resolve to an active project |
| Document_Name | Display name, validated and length-limited |
| Document_Category | Controlled category such as contract, drawing, report or correspondence |
| Confidentiality_Class | Internal, Project or Client; explicit value, no inferred visibility |
| Client_Visible | Boolean set only by an authorized Administrator or delegated permission |
| Current_Version_ID | Points to the current Document_Versions record |
| Document_Status | Draft, Submitted, Under_Review, Approved, Rejected, Superseded or Archived |
| Owner_User_ID | Verified PPCS user accountable for the document |
| Created_By / Created_At | Server-verified creator and timestamp |
| Updated_By / Updated_At | Server-verified last editor and timestamp |
| Is_Archived / Archived_By / Archived_At | Retain record and history; do not silently destroy it |

### 3.2 Document_Versions — immutable revision register

| Field | Purpose and rule |
|---|---|
| Document_Version_ID | Permanent unique version ID |
| Document_ID | Parent document |
| Revision_No | Sequential revision within the document |
| Drive_File_ID | Private Drive locator; never returned to an unauthorized browser |
| Original_File_Name | Uploaded filename, sanitized for display |
| MIME_Type | Validated media type; do not trust browser declaration alone |
| Size_Bytes | Server-observed size |
| Content_Checksum | Optional integrity fingerprint if safely computable |
| Uploaded_By / Uploaded_At | Verified actor and server timestamp |
| Version_Status | Quarantined, Pending_Review, Approved, Rejected or Superseded |
| Replaces_Version_ID | Prior version where applicable |
| Review_Reference | Link to the approval/review event, if applicable |

A revision creates a new version row and a new Drive file. Do not overwrite the prior file or rewrite its history. Only an authorized workflow may change which version is current. Rejected or superseded versions remain traceable according to retention policy.

### 3.3 Document_Access_Events — append-only access audit

Record a unique event ID, verified actor (or null for unauthenticated attempt), project/document/version IDs, action (list, metadata view, preview, download, upload, replace, submit, approve, reject, archive, restore), result (allowed, denied, failed), server timestamp, reason code and correlation ID. Do not log file contents, tokens, credentials or sensitive document text.

## 4. Authorization required for every operation

Before any document operation, the server must independently:

1. Validate the authenticated session and resolve the verified identity to an active PPCS User_ID.
2. Reject Pending, Suspended or Disabled users.
3. Resolve the document and its project from trusted database records. Never trust a browser-supplied project ID as proof of scope.
4. Confirm active project membership where the operation requires project membership.
5. Check the Administrator-configured feature permission and the exact action permission at the applicable Global, Portfolio, Project or Own_Record scope.
6. Apply document-specific restrictions: confidentiality class, Client_Visible flag, lifecycle state and any explicitly granted record restriction.
7. Check the requested operation is valid for the current document/version state.
8. Record the result in the access audit without exposing protected metadata in denial messages.

No applicable Allow means Deny. Explicit Deny wins. Client remains view-only under the confirmed direction and can access only Client-visible records. A Client_Visible flag never overrides project membership or account status.

### Operation rules

- **List/search:** Filter on the server before returning metadata. Do not return hidden document names, file IDs, folder IDs or counts that disclose restricted records.
- **View metadata:** Apply the same project and document-level checks as file access.
- **Preview/download:** Re-authorize at the moment of access; do not treat a previously loaded list as continuing permission.
- **Upload:** Require the exact Upload/Create action, project membership and valid file checks. Associate the file with the project only on the server. Newly uploaded content should remain quarantined or pending review until the configured workflow permits visibility.
- **Replace:** Create a new immutable version; require Replace/Edit permission and retain prior version and review history.
- **Approve/reject:** Require explicit Review/Approve permission, valid workflow state and any separation-of-duties rule. Do not infer approval from a role name.
- **Archive/restore:** Require explicit action permission; preserve metadata, versions and audit history.
- **Delete:** Prefer archive/soft deletion. Permanent destruction is a separate restricted retention operation and must not be exposed as ordinary Delete.

## 5. Client visibility and confidentiality

- Internal: visible only to users with an applicable internal permission; never Client-visible.
- Project: visible to authorized project members according to feature/action permissions; Client access is denied unless explicitly approved and marked Client-visible.
- Client: eligible for Client viewing only when Client_Visible is true, the Client has active membership in that exact project, the account is active, and the server authorizes the View operation.
- Client users cannot upload, replace, edit, approve, archive, restore or delete under the current confirmed view-only policy.
- Visibility changes must be audited. Turning Client_Visible off must immediately affect subsequent server requests; cached lists must not grant access.

A document must not be considered Client-visible merely because it is stored in a project folder or because the user has a Client role.

## 6. Drive folder and file handling

Proposed arrangement, subject to proof:

- Keep the application-owned root and project folders private to the owner.
- Store an internal mapping from Project_ID to the corresponding private folder ID. Do not expose folder IDs to clients.
- Keep each file's Drive permissions restricted to the application owner unless the verified architecture demonstrates a safer supported access model.
- Do not create public or “anyone with link” permissions.
- Do not return Drive sharing URLs as the application download mechanism.
- Do not rely on folder inheritance as the only PPCS authorization check.
- Validate file metadata and requested project association on the server.
- Treat uploaded files as untrusted input. Apply allow/deny rules for supported file types, file-size safeguards based on verified quotas, and safe display/preview handling. Do not render active HTML or scripts from uploaded files in the application origin.
- Avoid copying or moving files between projects unless an authorized, audited transfer operation checks both source and destination access.

## 7. Download and preview delivery — unresolved feasibility gate

A safe design must not hand out a permanent Drive sharing link or reusable owner credential. The preferred concept is an authenticated, server-mediated file transfer: authorize the user for the specific version, retrieve the private file server-side, and deliver only that file to the authorized session.

However, this is **not yet confirmed feasible** for the chosen Apps Script web-app deployment model. Apps Script response types, payload limits, execution time, memory, quotas, browser transfer behavior and identity propagation must be checked. Base64-encoding large files into google.script.run responses may increase payload size and memory use and is not accepted as a default design. Temporary signed URLs or public links are not an approved workaround because they may be forwarded or remain usable outside PPCS.

If a secure server-mediated transfer cannot be proven within existing free quotas and without exposing central Drive access, stop. Present the limitation and free alternatives before implementing document downloads. Do not weaken the access boundary to make the feature appear functional.

## 8. Synthetic non-live security scenarios

These are design acceptance cases, not executed tests:

| ID | Scenario | Expected result |
|---|---|---|
| DOC-SEC-01 | Client requests a document from a project with no active membership | Deny; disclose no document metadata |
| DOC-SEC-02 | Client guesses a valid Drive file ID from another project | Deny; file ID alone grants no access |
| DOC-SEC-03 | Client requests an Internal document in an authorized project | Deny |
| DOC-SEC-04 | Client requests a Project document not marked Client-visible | Deny |
| DOC-SEC-05 | Client requests a Client-visible document in their active project | Permit View only, if identity and session are valid |
| DOC-SEC-06 | Client attempts upload, replace, approve, archive or delete | Deny |
| DOC-SEC-07 | Suspended or disabled user reuses a previously valid session | Deny after status/revocation check |
| DOC-SEC-08 | User's project membership is ended after a document list was loaded | Subsequent file request denied |
| DOC-SEC-09 | Authorized user requests an archived document | Deny by default; allow only with explicit Restore/Archive-history permission and defined workflow |
| DOC-SEC-10 | New revision replaces current version | Prior version remains immutable and auditable |
| DOC-SEC-11 | User changes browser-supplied Project_ID or Document_ID | Server resolves authoritative relationships and denies cross-project access |
| DOC-SEC-12 | User forwards a previously obtained URL to another account | URL must not bypass authenticated PPCS authorization |
| DOC-SEC-13 | Administrator revokes Client visibility | Subsequent request denied; no stale link grants access |
| DOC-SEC-14 | Upload is rejected or quarantined | File is not visible to Clients and state is auditable |
| DOC-SEC-15 | Drive folder is accidentally shared broadly | Detection/mitigation procedure required; PPCS must not assume metadata permissions can compensate |

## 9. Proof-of-concept evidence required

Use only a separate synthetic Apps Script project, dummy spreadsheet and dummy Drive folder. Do not use production data or the central application folder. The POC must establish:

1. External Google user identity is verified server-side using a production-suitable method.
2. The server can distinguish two synthetic users and enforce different project permissions.
3. The owner-only Drive file can be read by the server without sharing the file/folder with the Client.
4. An authorized Client can receive only an explicitly permitted synthetic file.
5. A second Client, unauthenticated user and disabled user cannot retrieve that file, even with a known file ID or replayed URL.
6. Revoked membership and visibility changes take effect on subsequent requests.
7. No reusable owner credential, identity token or access token is exposed to the browser or written to logs.
8. Transfer sizes and execution behavior remain within verified free quotas.
9. Failure, timeout and interrupted-transfer behavior does not disclose partial or cross-project data.
10. The approach does not require paid services, quota upgrades or broad central Drive sharing.

Do not conduct live or production testing. These are isolated synthetic feasibility checks within WP-01; final integrated/live validation remains reserved for WP-09.

## 10. Risks and stop conditions

- **Identity unresolved:** no document endpoint can be considered safe until the external-user identity/session model is proven.
- **Owner-execution limitation:** owner execution may provide access to central Drive but may not expose visitor identity through Apps Script Session.
- **Accessing-user limitation:** visitor execution does not automatically provide safe access to owner-controlled central files.
- **Transfer constraints:** file size, response behavior, runtime and quotas may prevent safe server-mediated delivery.
- **Sharing leakage:** a public or broadly shared Drive file can bypass PPCS controls.
- **Cache leakage:** cached metadata or URLs may outlive membership or visibility changes.
- **Untrusted files:** malicious content may exploit previews or downstream users.
- **Retention uncertainty:** permanent deletion and legal/contractual retention periods need an agreed policy.

Stop implementation if the only workable approach requires public Drive links, sharing central folders with Clients, trusting browser-supplied identity, exposing owner credentials, or paying for an external service.

## 11. Approval state

This document is a proposed design only. The metadata structures and authorization rules require reconciliation into the final schema and data dictionary. The Drive mediation and file-transfer mechanism remain unproven. No application source code, POC, deployment, live test or production data operation is authorized by this document.


## 12. Focused review of Apps Script file-transfer options (2026-12-21)

The detailed feasibility assessment is in `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md`.

Current documented interface constraints:
- ContentService returns textual TextOutput; it is not documented as a general binary file-streaming service.
- `google.script.run` can return primitive values, strings and supported arrays/objects, but not arbitrary binary Blob values. Its calls are asynchronous and may complete out of order.
- A bounded Base64 string response from a server-authorized `google.script.run` call is a possible small-file experiment. It is not yet proven safe, scalable or within acceptable free quotas. Test encoded payload size, runtime, memory, concurrency, failure behavior and browser-side reconstruction.
- Every request must authenticate the session and re-check current membership, permission, confidentiality, Client_Visible and document-version status. Never trust a Drive file ID from the browser.
- No direct Drive URL, public link, broad folder sharing, reusable owner credential or unprotected cache entry is permitted.

The POC must test the standard GIS CSRF flow and Apps Script request interface before accepting the identity mechanism. File delivery is not safe until identity and session revocation have passed. AC-25 and AC-27 remain Pending. No POC, deployment or production document operation has occurred.


## 9. Separation of Web App access, database sharing and document sharing

The user prefers the PPCS Web App to be openable by anyone with its link and is willing to make the Sheets database Anyone with the link — Editor, without intentionally distributing the spreadsheet URL to users. This is a user preference for the application/database arrangement, not an approved production security configuration.

The controls must remain separate:
- Opening the Web App URL must expose only the public application shell/sign-in entry point until the visitor is authenticated.
- Every document listing, preview and download must require a verified server-side identity, active project membership, current feature/action permission, confidentiality check and explicit Client_Visible status.
- The Web App must never expose a Drive file URL, central folder URL, owner credential or unrestricted database URL.
- Public/link-editable Sheets sharing, if used, allows anyone who obtains the spreadsheet URL to bypass PPCS and directly modify database contents. This can corrupt document metadata, access settings and audit records. Link secrecy does not prevent this bypass.
- This preference does not authorize public or broad Drive sharing. Document files and folders remain private; a Drive file ID is only an internal locator and is never authorization.

No actual sharing settings have been changed. Any test of link-editable database sharing must use a separate synthetic spreadsheet and must be explicitly authorized before changing that test resource's sharing setting. AC-25 and AC-27 remain Pending.

## 13. Execution-identity conflict and native Drive ACL alternative review (2026-12-21)

A repository-wide source review and official Google documentation check identified a fundamental conflict between the current native identity candidate and the proposed private-Drive mediation design:

- With `USER_ACCESSING`, Apps Script executes with the visitor's authority. The visitor does not automatically gain access to the owner's private Drive files or folders. The native identity POC's shared-Sheets arrangement does not change Drive permissions.
- With `USER_DEPLOYING`, Apps Script executes with the deployer's authority and can access the deployer's private Drive resources, but `Session.getEffectiveUser()` and `ScriptApp.getIdentityToken()` identify the effective user (the deployer), not the external visitor. The current POC therefore cannot simply be switched to owner execution to solve private Drive access.
- The repository contains no implemented Drive document service or Drive file-access source code. The document model and mediation approach remain design-only.

**A separate Google-native alternative exists, but it changes the user experience:** an owner-authorized process can grant an explicitly selected Client Google account Viewer permission on each approved file, without sharing the containing project folder. Drive then enforces that account's file-level permission even when the person opens the file URL outside PPCS. The permission can be removed later. This is not server-mediated PPCS delivery: the Client accesses the file directly in Drive, and access remains until the Drive permission is revoked. It also requires reliable mapping from the verified PPCS account to the Google account email used for the Drive ACL.

Important controls and limitations if this alternative is ever considered:
- Grant Viewer only to the individually selected Client account and only to the specific approved file/version; never share a project folder or use Anyone/Anyone-with-link.
- Keep each version's permissions separately tracked. A newly uploaded version does not inherit the intended PPCS visibility automatically; old versions and direct permissions must be handled explicitly.
- Revocation must remove every direct file permission previously granted to that Client and verify the resulting ACL. Removing a parent-folder permission does not remove separate direct permissions on child files.
- Drive links are not secret or PPCS-only. A Client with Viewer permission can open the file directly in Drive, subject to Google's file controls. This does not meet a strict requirement that all viewing occur inside the PPCS Web App.
- The owner-executed permission-management operation still needs a trustworthy external-user identity and a safe authorization path. The current native POC does not provide that under owner execution.

**Current engineering conclusion:** Neither server-mediated private Drive delivery nor automated owner-managed per-file ACL sharing is proven end-to-end under the currently selected Apps Script identity approach. Do not implement either by assuming that Sheets sharing grants Drive access. Keep documents private and defer the document upload/preview/download implementation until the identity and execution-authority boundary is resolved. If the user later prefers direct Drive Viewer access for approved files, record that as a separate explicit product/security decision before implementation.

Official references reviewed:
- Apps Script Web Apps — execution as owner versus accessing user: https://developers.google.com/apps-script/guides/web
- Apps Script `ScriptApp.getIdentityToken()` — token is for the effective user: https://developers.google.com/apps-script/reference/script/script-app#getIdentityToken()
- Apps Script Drive `File` — individual viewer/editor permissions and removal: https://developers.google.com/apps-script/reference/drive/file
- Google Drive API — per-file ACLs, inherited permissions, direct permission revocation: https://developers.google.com/workspace/drive/api/guides/manage-sharing

No Drive resource, permission, sharing setting, deployment, production data or paid service was created, changed or accessed.
