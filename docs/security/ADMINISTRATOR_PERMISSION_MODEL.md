# Administrator-Configurable User Permissions

**Work package:** WP-01 design foundation; detailed implementation and verification belongs to WP-02.  
**Status:** Proposed model reflecting the user's requirement.  
**Branch:** development

## 1. User requirement

The Administrator must be able to assign, for each user, which PPCS features/tabs the user can access and which actions the user can perform. Access must be configurable per user, not limited to fixed permissions automatically inherited from a role.

## 2. Permission levels

Each permission is defined by:

- **Feature/resource:** for example Portfolio Dashboard, Project Overview, WBS, Schedule, Progress, Risks, Issues, Deliverables, Finance, Reports, Documents, Administration.
- **Action:** View, Create, Edit, Submit, Review, Approve, Archive, Restore, Delete, Configure or Export, as applicable.
- **Scope:** Global, Portfolio, Project, Own Records or a specific record where required.
- **Effect:** Allow or Deny for a direct user assignment.
- **Validity:** Active status and optional effective dates.

A tab's visibility is derived from View permission. Other actions are separate permissions; seeing a tab does not automatically allow editing, approval or export.

## 3. Proposed permission data model

### Feature_Catalog
Defines the navigable features, tabs and resources.

Fields: Feature_ID, Parent_Feature_ID, Feature_Code, Feature_Name, Description, Navigation_Path_or_Key, Status, Sort_Order, Is_Client_Selectable.

### Action_Catalog
Defines allowed actions.

Fields: Action_ID, Action_Code, Action_Name, Description, Is_Sensitive_Action, Status.

### Permission_Catalog
Defines a feature/action combination.

Fields: Permission_ID, Feature_ID, Action_ID, Description, Status. A unique key prevents duplicate Feature_ID + Action_ID combinations.

### User_Roles
Assigns one or more role templates to a user at a defined scope.

Fields: User_Role_ID, User_ID, Role_ID, Scope_Type (Global, Portfolio, Project), Scope_ID, Status, Assigned_By, Assigned_At, Effective_From, Effective_To.

### Role_Permissions
Defines reusable default permissions for a role.

Fields: Role_Permission_ID, Role_ID, Permission_ID, Scope_Type, Status.

### User_Permission_Overrides
Allows the Administrator to configure an individual user's access.

Fields: Override_ID, User_ID, Permission_ID, Scope_Type (Global, Portfolio, Project, Own_Record), Scope_ID, Effect (Allow, Deny), Status, Effective_From, Effective_To, Reason, Assigned_By, Assigned_At.

A direct user Deny takes precedence over any inherited role Allow. A direct user Allow may add a permission where mandatory security guardrails, project membership and record-state rules permit it. At the same scope, a direct user override takes precedence over a role template. Where more than one active direct override exists for the same user, permission and scope, the system must reject the conflicting configuration rather than guess. A narrower scope does not grant access outside that scope. The system must not let a user-level override bypass Client restrictions or another mandatory security boundary.

### Access_Audit
Records every permission and role change.

Fields: Access_Event_ID, Target_User_ID, Actor_User_ID, Change_Type, Permission_or_Role_Reference, Scope_Type, Scope_ID, Previous_Value, New_Value, Reason, Event_At, Result.

Permission changes must be append-only audit events; do not silently rewrite prior history.

## 4. Effective permission evaluation

For every request, the server must:

1. Verify the user's Google identity and resolve it to an active PPCS user.
2. Confirm the account is not suspended or disabled.
3. Load applicable global, portfolio and project role assignments and their active role permissions.
4. Apply the user's direct permission overrides at the matching scope.
5. Apply mandatory security restrictions, including project membership, record ownership/state, client view-only limits, any workflow-specific separation-of-duties rule, and protected administrative operations. Baseline approval follows DEC-029: the submitter may also approve when explicitly granted project-scoped Approve Baseline permission; an independent second approver is not required.
6. Verify the requested action against the specific resource and record's actual project/portfolio parent chain.
7. Deny by default when identity, scope, permission or record ownership cannot be verified.
8. Record sensitive access and all permission/role changes in the security audit trail.

The browser must never be trusted to assert the user's role, permission, project scope or approval authority. Hiding a tab is only a user-interface convenience, not an access-control mechanism.

## 5. Role templates and user-specific configuration

Roles remain useful as starting templates, not as immutable permission bundles. The Administrator can:

- Create and maintain reusable role templates and their allowed feature/action combinations.
- Assign one or more roles to a user globally or within a portfolio/project.
- Give an individual user additional permissions or remove inherited permissions through explicit overrides.
- Choose which features/tabs are visible to a Client and to other users.
- Configure action permissions independently from feature visibility.
- Review a user's effective access before saving changes.

The user-level screen should show the source of each effective permission (role template or direct assignment) and clearly identify denied permissions. This avoids hidden or confusing inherited access.

For the same user and permission, the most specific applicable scope is evaluated first (record/Own_Record, then Project, then Portfolio, then Global). Within that scope, an explicit user Deny wins; otherwise an explicit user Allow wins; otherwise an applicable role-template Allow applies. If no applicable Allow exists, access is denied. A project-scoped role assignment requires active membership in that project.

## 6. Required guardrails

- **Client boundary:** Client users are view-only. They may receive View access only to explicitly selected features and authorized records. A Client assignment must not grant Create, Edit, Submit, Review, Approve, Archive, Restore, Delete, Configure or Export unless the user later explicitly changes the Client policy. The current confirmed policy is view-only.
- **Project scope:** Project Lead authority is limited to assigned projects and explicitly granted actions. Management has global view and is read-only by default.
- **Team Member workflow:** Team Members may log and submit permitted records and edit their own submitted records only before approval. Approved records require a controlled correction/revision action.
- **Approvals:** Approval requires a separate Approve permission, appropriate project scope, an eligible workflow state and any required separation-of-duties check. A role name alone does not grant approval.
- **Administrator:** The Administrator may configure other users' permissions. Do not allow an administrator to grant themselves owner-level access or bypass immutable safeguards. Protect the last active Administrator and require confirmation for high-impact changes. The owner-level account and authority to appoint another Administrator must be explicitly protected.
- **Deletion:** Ordinary Delete should normally be soft deletion/archive to preserve IDs, audit history and references. Permanent destruction must be a separate, restricted operation and is not implied by ordinary Delete.
- **Multi-role users:** Applicable permissions may be combined, but explicit Deny and mandatory security boundaries take precedence. Never allow a broad global role to defeat a narrower project or Client restriction.
- **Document access:** Drive file links must be checked separately. Permission to view a document record does not itself prove permission to read the underlying Drive file.
- **Default:** No matching Allow means Deny.

## 7. Administrator interface concept

The Administration area should provide:

1. **User directory:** search users, status, assigned roles and projects.
2. **User access editor:** choose a user, then configure feature visibility and actions with scope.
3. **Role templates:** configure reusable defaults for Administrator, Management, Project Lead, Team Member and Client.
4. **Effective access preview:** show exactly what the selected user can view and do, and why.
5. **Access history:** review who changed a permission, what changed, when and why.
6. **Safe save:** validate conflicting permissions and show a summary before applying changes.

## 8. Non-live permission examples

- A Client may be granted View on Project Overview and Milestones, but not Finance, Internal Documents or Administration. Server requests for hidden features must still be denied.
- A Team Member may have View, Create and Submit for progress updates and Edit Own_Record while the update is Draft or Submitted. Approve is denied.
- A Project Lead may have project-scoped Create, Edit, Review, Approve and Archive for assigned projects. They do not receive global access unless separately granted.
- Management may have global View for portfolio/project dashboards and reports, with Edit and Approve denied by default.
- An Administrator may grant a named user View and Export on a specific report feature, but only within allowed scope and mandatory security rules.

These are design examples, not evidence of implemented or tested controls.

## 9. Open WP-01/WP-02 items

- Define the full initial feature and action catalogue.
- Decide whether user-level Allow overrides can broaden role templates at all scopes, or whether some permissions require an explicit role/approval path.
- Finalize multi-role conflict handling, project membership rules and the effective-permission preview.
- Prove the selected Google identity method and server-side permission enforcement.
- Design and later test isolation of Client-visible Sheets data and Drive documents.
- Define who may grant or revoke Administrator privileges and how the last Administrator is protected.
- Implement and test this model in WP-02 after WP-01 exit approval.



## 8. User profile, identity and account lifecycle (WP-01 proposal)

The user database must distinguish the PPCS user profile from the external sign-in identity and from project membership/role assignments:

- **Users:** permanent PPCS User_ID, display name, contact email and account status.
- **User_Identities:** verified provider identifier (initially Google), stable provider subject, verified-email claim/status, link/revocation timestamps and actor. The provider subject—not email—is the identity key.
- **User_Status_History:** append-only Pending/Active/Suspended/Disabled status transitions with actor, timestamp and reason.
- **Project_Members:** project membership only.
- **User_Roles:** one or more role templates assigned at Global, Portfolio or Project scope.
- **User_Permission_Overrides:** individual Allow/Deny settings for feature/action permissions and scope.

Do not put Role_ID in Project_Members. Membership and role assignment are separate relationships. A user may be a project member with no active role while the Administrator configures access; no applicable permission means no access.

Account provisioning and identity linking must be controlled. Matching email addresses alone must never automatically merge two accounts or link a sign-in identity. Linking/replacing an identity requires a supported server-verified authentication process, authorized action and audit record. Revoking an identity, suspending or disabling a user must block subsequent server requests; session revocation behavior must be proven in the identity POC.

No passwords, raw ID tokens, access/refresh tokens, OAuth secrets or private credentials are stored in the database. Contact email is not a login credential and not proof of identity. These structures are proposed pending identity feasibility and WP-01 approval.


## 9. Baseline approval clarification (DEC-029)

Baseline approval is a separately permissioned action, not an automatic consequence of being a Project Lead, Management user or Administrator. The baseline submitter may approve the same submitted version when that same verified user has explicit project-scoped Approve Baseline permission. An independent second approver is not mandatory. The application must validate the Submitted state, project scope, current user status and permission on the server, and append the approval event with actor and timestamp. Other workflows may impose a distinct approver only if that rule is explicitly defined and approved for that workflow.



### Progress configuration permission

Progress method and weighting changes require a dedicated feature/action permission, separate from ordinary progress View, Edit or Submit permissions:

- `Feature_Catalog.Feature_Code = PROGRESS` (display name: Progress).
- `Action_Catalog.Action_Code = CONFIGURE` (display name: Configure).
- `Permission_Catalog` contains exactly one active combination of that Feature_ID and Action_ID. The Permission_ID is the actual generated catalogue row ID and must be resolved from the database, never hard-coded.
- Grant it only at an authorized scope, normally Project scope, through the existing role-template or direct user permission mechanism. A valid project membership and all mandatory restrictions remain required.
- The permission controls progress configuration only; it does not grant ordinary access to project records, observations, approvals or reports.

The catalogue pair is a design definition for implementation/verification in WP-02. No live catalogue records have been created.


## 10. External Client and internal-user classification (DEC-044)

- Client is an external-user classification; every other PPCS role is an internal organizational classification.
- One person is not both by default. An Administrator may explicitly authorize the same person to hold both classifications under one PPCS account.
- Dual classification must be an explicit, auditable action recording the Administrator and timestamp. It must not be inferred from matching email addresses, Google identity claims or project membership.
- Dual classification does not bypass project/portfolio scope, membership, feature/action permissions, Client-facing restrictions or server-side authorization. Explicit Deny and mandatory security boundaries continue to take precedence.
- This is a design rule for later implementation; it is not evidence that the control currently exists or has been tested.


## 11. Administrator-controlled Client identity methods — DEC-055 (2026-12-22)

The Administrator identifies the sign-in identity registered for each external Client PPCS account and explicitly assigns the Client role and applicable permissions to that PPCS User_ID. Supported design options are:
- PPCS-managed username/password credentials.
- A verified Google account identity linked to the PPCS user.

These are authentication methods, not roles. A valid Google account, Gmail address or PPCS username/password does not itself grant Client classification or permission. Authentication must resolve to an active PPCS User_ID; the server separately evaluates Client classification, account status, project membership, role, feature/action permissions, scope and workflow state on every protected request.

Identity linking/replacement must use a verified, authorized and audited process. Matching email addresses alone must never merge or link accounts. Do not create duplicate PPCS user profiles merely because a person uses a different permitted sign-in method.

For username/password credentials, plaintext or reversibly encrypted passwords are prohibited. A vetted password-storage design using unique salts and a deliberately expensive password-hashing/KDF process is required; fast unsalted hashes are not acceptable. Password reset, rate limiting/lockout, session expiry, logout, revocation and audit behavior must be specified before implementation. No particular algorithm is approved by this requirement alone.

The existing Google identity POC does not prove username/password-only Web App entry or deployment compatibility. WP-01 G03 must establish whether both methods can be supported with the fixed zero-cost Apps Script/Sheets stack. If not, document the exact limitation and return it to the user; do not silently remove a method or introduce a paid/external platform. This is a binding design requirement, not an implementation or test claim.
