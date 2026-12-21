# PPCS Decision Log

**Status:** Active  
**Last updated:** 2026-12-21

| ID | Decision | Status | Notes |
|---|---|---|---|
| DEC-001 | Use PPCS-VRT as the designated development repository | Confirmed | Repository is public and under the user's control |
| DEC-002 | Use the hierarchy Project → Module → Activity → Task → Sub-Task | Confirmed | Legacy terms must not become target architecture names |
| DEC-003 | Apply a strict zero-additional-cost policy | Confirmed | Stop and ask if cost is unclear or a paid option is required |
| DEC-004 | Do not deploy to production or change production data without explicit user authorization | Confirmed | Applies throughout development |
| DEC-005 | Support Clients signing in with their own Google accounts, including external accounts | Confirmed | User confirmed this requirement on 2026-12-21 |
| DEC-006 | Use Google Apps Script, HTML/CSS/JavaScript and Google Sheets as the PPCS stack | Confirmed by DEC-052 | Google Apps Script backend, Google Sheets database and Google Drive storage only; GitHub Free for source control. No alternative platform or paid service. |
| DEC-007 | Use five initial roles: Administrator, Management, Project Lead, Team Member and Client | Proposed | Detailed permissions require WP-02 |
| DEC-008 | Reserve WP-09 for final integrated testing, live validation, verification and acceptance | Confirmed | Live testing and validation occur at the end only, after WP-01 through WP-08; earlier isolated non-live checks are permitted |
| DEC-009 | Complete a documented Work Package Exit Audit before advancing | Confirmed | Exceptions must be explicitly recorded |
| DEC-010 | Use only the `development` branch for all programme work | Confirmed | No parallel branches are to be created or used. The existing `main` branch is inactive and is not to be used for programme work. |
| DEC-011 | Define baseline approval transitions and separation of duties | Confirmed by DEC-029 | The baseline submitter may also approve when explicitly granted project-scoped Approve Baseline permission; an independent second approver is not mandatory. |
| DEC-012 | Use straight-line working-day time-phasing for initial Planned Value, with leaf-level cost accounts | Proposed | PV is spread across inclusive baseline working days; EV is baseline cost × validated leaf physical progress; AC includes Actual transactions and approved linked signed adjustments. Subject to user/design approval and project suitability. |
| DEC-013 | Use weighted progress entered at leaf work items and rolled up through immediate children only | Proposed | Positive sibling weights are required; missing/invalid weights produce Not calculable rather than an assumed equal weighting. Completed work is 100%; blocked work retains progress; approved cancellations are excluded from active roll-up. |
| DEC-014 | Include only approved, linked signed adjustments in Actual Cost | Proposed | Adjustment must link to an Actual transaction in the same project/currency. Commitments and unapproved/rejected adjustments are excluded from AC. Project Lead and Administrator are the user-designated approver roles, subject to server-side permission and audit controls. |
| DEC-015 | One organization with multiple portfolios and projects | Confirmed by DEC-027 | Each project belongs to exactly one portfolio; `Projects.Portfolio_ID` is mandatory. |
| DEC-016 | Support selectable progress calculation methods | Confirmed | Include duration-, quantity-, manual-percentage-, manually weighted- and automatically weighted methods, plus documented extensible methods. Exact formulas and mixed-method roll-ups remain WP-01 design work. |
| DEC-017 | Provide comprehensive but practical core financial controls | Confirmed | Include approved budgets/baselines, actuals, commitments, forecast final expenditure and valid cost performance indicators. Keep measures distinct. |
| DEC-018 | Client access is view-only and Administrator-configurable | Confirmed | Administrator selects Client-visible tabs/features and may configure role/user access; server-side authorization remains mandatory. |
| DEC-019 | Personal Google account is intended application owner | Confirmed | Subject to identity, security, recovery, isolation and zero-cost feasibility. |
| DEC-020 | Project Lead, Management and Team Member authority model | Confirmed | Project Lead manages assigned projects and authorized records; Management has global read-only view by default; Team Members can log/submit and edit unapproved records. Exact matrix is WP-02 work. |
| DEC-021 | Configurable project working days and holidays | Confirmed | Calendar versions used by approved baselines must be retained. |
| DEC-022 | Manual backup and recovery initiation | Confirmed | User initiates backup and restore; restoration first goes to a separate test location. Production restore requires explicit authorization. |
| DEC-023 | Support selectable progress calculation methods | Confirmed | Required methods include duration-based, quantity-based, manual percentage, manually weighted and automatically weighted progress. Methods may vary by project/work item; formulas, applicability and history are documented in the progress framework. |
| DEC-024 | Administrator configures each user's feature access and actions | Confirmed | Administrator assigns visible features/tabs and separate actions per user, using role templates plus scoped user-level Allow/Deny overrides. Server-side enforcement and audit are mandatory. |
| DEC-025 | Preferred Web App and database sharing arrangement | Preference recorded; security approval pending | Web App accessible to anyone with its link; user is willing to set Sheets to Anyone with the link — Editor without intentionally distributing the spreadsheet URL. Direct-edit bypass risk remains unresolved; no settings changed. |

## Open decisions

- Final external Google identity verification and Apps Script execution model, including CSRF/session handling, at zero additional cost.
- Secure project and document access isolation for external Clients, including the unresolved risk in the user's preferred Sheets link-editor arrangement (DEC-025); no sharing settings have been changed.
- Detailed feature/action catalogue and final permission matrix, including protected Administrator/owner controls and workflow-specific approval boundaries. Existing permission precedence and scope rules remain the design baseline.
- Whether straight-line PV time-phasing is suitable for all initial project types or whether a non-linear profile is required.
- Review and approval of proposed initial progress policy: parent manual override, automatic weighting bases, quantity review default, duration-only treatment and cancelled/incomplete child handling.
- Detailed signed Actual Cost adjustment workflow and the exact user permission catalogue for finance approvals.
- Project lifecycle, portfolio closure/reassignment safeguards and archive/restore rules.
- Expected user, project, WBS, history, transaction and document volumes for capacity sizing.
- Backup/recovery objectives and entity-specific retention/permanent-destruction policy.
- Implement and synthetically verify the confirmed DEC-031 WBS sibling Sequence_No rule and integrate DEC-032 dependency validation with authorization, concurrency-safe writes and audit history. The pure DEC-032 validator has 21/21 offline synthetic cases passing; full application enforcement remains pending.
- Remaining field length/precision, snapshot-size, polymorphic-reference and implementation-level validation details.

Decisions marked Proposed must not be treated as approved implementation requirements until validated and accepted. Decisions confirmed by DEC-027, DEC-028, DEC-029 and DEC-030 are closed at business-rule level and must not reappear as open decisions.

## WP-01 calendar and scheduling proposals (2026-12-21)

The following proposals are documented in `docs/architecture/PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md` and are not yet approved: one active project calendar version for new planning; whole working-day duration counted inclusively; date-only schedule fields with project IANA time zone; reject non-working planned dates rather than shift them; support FS/SS/FF/SF dependencies; non-negative whole-working-day lag only; defer negative lead and critical-path calculation; derive parent summary dates from immediate children; require confirmed rescheduling after calendar changes; snapshot calendar and dependency versions in approved baselines. User review is required before these become implementation rules.



## WP-01 platform feasibility research update (2026-12-21)

Official Google documentation indicates that owner-executed Apps Script web apps may not expose visitor email through Session.getActiveUser().getEmail(), while accessing-user execution runs under the visitor's authority. Google ID tokens require server-side signature, issuer, audience and expiry verification; the stable identity key is sub. The tokeninfo endpoint is documented for debugging. Therefore neither execution mode is accepted yet, and tokeninfo is not approved as a production verification shortcut. A synthetic isolated proof is required. See docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md.

Apps Script quotas are account-dependent and changeable; Sheets API request quotas require backoff; a personal-account up-to-15-GB storage is shared across Drive, Gmail and Photos. These observations do not establish PPCS capacity. User/project/record capacity and available storage remain open pending agreed workload assumptions and synthetic checks. No paid service or quota increase is approved.


## WP-01 document access isolation design update (2026-12-21)

Proposed design is recorded in `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md`. Sheets holds metadata and audit events; Drive holds file content. Drive files must remain private, no public links or broad Client folder sharing are permitted, and every operation must be authorized server-side using verified identity, active project membership, per-user feature/action permission, confidentiality class and explicit Client_Visible status. Client remains view-only. Revisions are immutable version records. Server-mediated download/preview is not yet proven; if it cannot be made secure within existing free quotas, stop and present alternatives.

These are proposed rules, not approved implementation. AC-27 has been added and remains Pending. No POC or live test has been performed.


## WP-01 user database clarification (2026-12-21)

The user database is confirmed as part of the PPCS design. The proposed model now separates: (1) Users for PPCS profile/account status; (2) User_Identities for verified external identity links, keyed by provider + stable provider subject; (3) User_Status_History for append-only account lifecycle events; (4) Project_Members for membership; and (5) User_Roles and User_Permission_Overrides for scoped access configuration. Project_Members must not duplicate Role_ID; membership and role assignments are separate. Email is contact/lookup information, never the permanent identity key or proof of sign-in. No passwords or identity/access tokens are stored. This is a schema clarification, not approval of an identity implementation; AC-24 remains Pending.


## WP-01 backup/recovery procedure clarification (2026-12-21)

The manual backup design now proposes a private backup package containing a full database copy, schema/configuration manifest and verification report. A package is not called verified until file existence/readability, sheet/header/row counts, representative IDs, relationships and history presence have been checked. Restore goes to a separate test location first; production restore requires separate explicit user authorization. No automatic deletion/retention policy is proposed. Backup frequency, retention duration and recovery objectives remain open. AC-29 is Pending; no backup or restore has been executed.


## WP-01 canonical database schema reconciliation (2026-12-21)

The schema review found inconsistent and duplicated definitions across the logical schema and supporting dictionaries. Corrections made: removed the obsolete compact Project_Documents inventory row and marked the duplicate project-controls definition as superseded by Project_Documents + Document_Versions + Document_Access_Events; aligned dependency Lag_Days to a non-negative whole working-day integer; expanded Project_Calendars with version/time-zone/effective/status fields; added user role, feature, action, permission and override entities to the schema inventory; and superseded the compact Progress_History table with Progress_Observations and Progress_Calculation_History. Added AC-30. The complete schema remains a draft and AC-30 is Pending.


## WP-01 permission catalogue normalization (2026-12-21)

The legacy generic Permissions table is superseded by Feature_Catalog + Action_Catalog + Permission_Catalog. Permission_Catalog provides the canonical Permission_ID referenced by Role_Permissions and User_Permission_Overrides. Do not implement duplicate generic and feature/action permission tables. AC-30 remains Pending.


## Open WP-01/WP-02 decision — baseline approval authority (2026-12-21)

The current draft contains a policy conflict requiring user confirmation. The baseline design proposes that a Project Lead prepares/submits a baseline and designated Management approves/rejects it, with submitter self-approval prohibited. The wider permission design allows Project Leads to approve some project records when explicitly granted the relevant permission. These statements do not establish whether Project Leads may approve baselines. No authority is assumed. Before implementation, confirm whether baseline approval is reserved to Management or may be assigned to any appropriately authorized user (including a different Project Lead), while retaining explicit permission checks and separation-of-duties controls. Administrator status alone must not imply approval authority.

## WP-01 schema reconciliation follow-up (2026-12-21)

Aligned the main schema inventory with the project-controls data dictionary for Risks, Issues, Deliverables, Deliverable_Reviews, Change_Requests, Budgets, Cost_Transactions and Project_Reports. Added field-level Milestones and Backup_Events definitions. The canonical field/relationship review remains open under AC-30.


## WP-01 cross-table integrity rules (2026-12-21)

Added Section 11 to DATA_DICTIONARY.md and Section 16 to DATABASE_SCHEMA.md. Rules cover parent-chain and same-project validation, project membership before project-scoped roles, scope/type checking for polymorphic references, same-project dependency endpoints, versioned calendar/baseline/document/progress relationships, same-project/currency adjustments, append-only history and archive rather than cascade deletion. Dependencies now carry Project_ID to support explicit same-project validation. The design notes that Sheets has no native foreign-key constraints and LockService does not provide multi-sheet transaction atomicity. Added AC-31; it remains Pending until the design and isolated platform feasibility are verified.

## Superseded portfolio/project policy note (2026-12-21)

The earlier open question about portfolio membership and Project_Code uniqueness is superseded by user-confirmed DEC-027 and DEC-030. Every Project belongs to exactly one Portfolio; Project_Code is unique within that Portfolio and may be reused in a different Portfolio. Do not ask the user to reconfirm these matters or treat them as open.


## WP-01 updated Google Sheets and Apps Script capacity assessment (2026-12-21)

Reviewed current official Google documentation. Sheets now has a 20-million-cell-per-spreadsheet hard ceiling (announced September 2026); this is not an operational capacity target or performance guarantee. Sheets API standard quotas are 300 read/write requests per minute per project and 60 per user per project; Google recommends approximately 2 MB maximum payloads and documents a 180-second request processing timeout. A single Sheets API request is atomic, but a sequence of requests is not one transaction. Google states Sheets API use has no additional cost. Apps Script ordinary executions have a six-minute limit and published simultaneous execution limits of 30 per user and 1,000 per script; limits can change. LockService serializes selected code sections but does not make multiple sheet writes transactional.

Design direction recorded (not yet implementation-approved): bounded batch operations, server-side pagination, private owner-only data sheets, short critical-section locks, operation journals with idempotency and compensation/recovery for partial multi-sheet updates, bounded retry/backoff, and warning/stop thresholds below the hard cell ceiling. No direct user edits to source data sheets. AC-32 added and remains Pending until workload targets are established and synthetic capacity/interrupted-write tests provide evidence.

Open decision: expected PPCS workload is still unknown. Need user-approved planning assumptions for number of internal users, external Clients, simultaneous active users, portfolios, projects per portfolio, WBS records per project, history/transaction/document volumes and attachment sizes. Do not infer a supported capacity from Google's product limits. No paid quota increase or upgrade is permitted.

Official sources:
- https://workspaceupdates.googleblog.com/2026/09/doubled-cell-limits-in-google-sheets-now-generally-available.html
- https://developers.google.com/workspace/sheets/api/limits
- https://developers.google.com/apps-script/guides/services/quotas
- https://developers.google.com/apps-script/reference/lock/lock-service

## WP-01 dictionary cleanup (2026-12-21)

Removed the stale statement that Tasks and Sub_Tasks carry a current/display Progress field; the authoritative input and calculated-history tables remain Progress_Observations and Progress_Calculation_History. Consolidated duplicate Backup_Events definitions into one canonical proposed section. These are documentation corrections, not application implementation or test evidence.


## WP-01 synthetic workload model and capacity test plan (2026-12-21)

Created docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md. It defines the workload inputs required for low/expected/peak scenarios; row/cell sizing equations; canonical table inventory; synthetic test stages for baseline performance, data growth, concurrent reads/writes, interrupted multi-step operations, transient/quota failures, retention growth and recovery; measurements and pass/fail gates; strict free-only and synthetic-data safeguards; and a pass/conditional/fail decision rule.

No workload values or numeric performance thresholds were invented. User workload assumptions are not yet supplied; capacity sizing and tests therefore remain unexecuted. AC-32 remains Pending. Google Sheets remains a provisional candidate, not an approved production database.


## WP-01 multi-step operation journal design (2026-12-21)

Added Operation_Journal and append-only Operation_Events to DATABASE_SCHEMA.md and DATA_DICTIONARY.md. The design defines server-verified actor/scope, idempotency keys, allowlisted operation/step codes, controlled status transitions, timestamps, schema version, affected internal record references, safe diagnostic codes and recovery flags. It prohibits secrets, tokens, full request bodies and document content in the journal. A journal makes partial operations detectable and recoverable; it does not make separate Sheets requests transactional. Recovery must be idempotent and must not overwrite newer unrelated changes. Added AC-33; it remains Pending until isolated synthetic interruption/retry/recovery tests pass. The workload plan now includes journal rows/events in sizing and test coverage.


## WP-01 external identity and document delivery feasibility review (2026-12-21)

Created `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md` after reviewing current official Google documentation for GIS ID-token verification, Apps Script Session, web-app execution modes, HTML-service RPC and ContentService.

Key design findings:
- Google requires server-side ID-token signature verification with rotating public keys, exact audience, issuer and expiry validation; `sub` is the stable account key. The tokeninfo endpoint is for debugging, not accepted as the production verifier.
- GIS web sign-in documents double-submit-cookie CSRF validation. Apps Script's documented web-app event fields expose request parameters and POST body but do not document a general incoming-header interface. The POC must establish how CSRF is securely enforced; do not assume cookie access or omit protection.
- Owner-executed Apps Script may not expose the visitor email through Session; the effective user is the owner. User-executed mode runs under visitor authority and does not automatically grant safe central data access.
- ContentService serves text. A bounded Base64 response via authenticated `google.script.run` is a small-file experiment only; it is not yet proven safe or scalable. RPC calls are asynchronous and binary Blob values are not supported as direct return values.
- A short-lived server-side session and bounded private-file delivery are POC hypotheses only. Each operation must re-check user status, membership and permission.

No authentication mode, session design or document delivery method is approved. AC-24, AC-25, AC-27 and AC-28 remain Pending. No POC, deployment, production data access or paid service was used.


## DEC-025 — Preferred Web App and database sharing arrangement (2026-12-21)

**Status: User preference recorded; security assessment and production approval pending.**

The user prefers the PPCS Web App to be accessible to anyone who has its link. The user is also willing to configure the Google Sheets database as **Anyone with the link — Editor**, while not intentionally distributing the spreadsheet link to application users. The intended user workflow remains exclusively through the Web App.

Important boundaries and risk:
- Web App link access and spreadsheet sharing are separate settings. Making the Web App accessible does not require making the spreadsheet public or link-editable.
- Anyone who obtains the spreadsheet URL while it is configured as Anyone with the link — Editor can directly edit the database and bypass PPCS validation, permissions, approval workflows and application audit controls.
- Keeping the spreadsheet URL undistributed reduces intended exposure but is not an authorization mechanism or guarantee that the URL cannot be disclosed.
- The Web App must authenticate users and authorize every data operation server-side. A public Web App URL does not itself identify or authorize a user.
- This preference applies to the spreadsheet database only. It does not authorize public sharing of Drive document folders or files; those remain private pending a separate design.
- No actual Google sharing setting has been changed. No production sharing configuration is approved by this entry.

Before production use, the direct-edit risk must be explicitly reviewed and accepted or the database must remain restricted. The isolated POC may assess the consequences using synthetic resources only; do not change sharing on the real database.
## DEC-026 — Apps Script Web App access level distinction (2026-12-21)

**Status: Technical finding recorded; final access option remains open pending user confirmation and non-live feasibility checks.**

Google's Apps Script deployment model distinguishes two access levels that can appear similar in ordinary wording:
- `ANYONE`: any logged-in Google user can open/run the Web App.
- `ANYONE_ANONYMOUS`: any visitor can open/run the Web App, including visitors who are not signed in to Google.

These are platform-level entry gates, not PPCS user authorization. Neither setting proves that a visitor is a registered PPCS user, active, a member of a project, or permitted to view or change a record. PPCS must continue to enforce verified identity and server-side permissions for every protected operation.

Execution identity is a separate setting:
- `USER_DEPLOYING`: script runs with the deployer's authority. This may support access to the owner's central spreadsheet but creates a high-impact server-side security boundary; browser input must never be trusted.
- `USER_ACCESSING`: script runs under the visitor's authority and does not automatically grant access to the owner's private central database.

The user's phrase "anyone with the link" is not yet precise enough to select anonymous access versus any logged-in Google user. Assess both access options in the isolated POC where feasible. Do not create/deploy a test resource until cost and setup requirements are confirmed free; do not touch production resources. Do not infer the final selection from the wording alone.

Official Google references:
- https://developers.google.com/apps-script/guides/web
- https://developers.google.com/apps-script/api/reference/rest/v1/projects.deployments
- https://developers.google.com/apps-script/manifest/web-app-api-executable


## DEC-027 — Every project belongs to exactly one portfolio (2026-12-21)

**Status: Confirmed by user.** Every Project must reference exactly one existing Portfolio. `Projects.Portfolio_ID` is mandatory and non-null. Unassigned and multi-portfolio projects are not supported in the initial design. Portfolio reassignment is controlled, authorized and audited. Reject missing, invalid or cross-organization portfolio references.

## DEC-028 — Calendar versions have explicit schedule-aligned effective periods (2026-12-21)

**Status: Confirmed by user; interpretation recorded.** Calendar versions include inclusive `Effective_From` and `Effective_To`. `Effective_To` may be blank only for the current open-ended version. Effective periods must not overlap. Each schedule calculation and baseline identifies the exact calendar version used; its effective period must cover the schedule dates governed by that version. A new version does not silently re-date existing schedule items or rewrite approved baselines. “Aligned with Project Schedule” is interpreted as the validity period matching the schedule dates governed by each version, not as deriving the end date from an individual task's finish date.

## DEC-029 — Baseline submitter may also approve when authorized (2026-12-21)

**Status: Confirmed by user.** Independent second-person approval is not mandatory. The same user who submitted a baseline may approve it, provided that user has the explicit server-enforced, project-scoped Approve Baseline permission and the baseline is in Submitted state. A Project Lead is not automatically granted approval solely by title. Record submitter, approver, timestamps, decision and baseline version, even when submitter and approver are the same user. This is not automatic approval; the explicit permission and workflow-state checks remain mandatory.


## DEC-030 — Project Code is unique within its portfolio (2026-12-21)

**Status: Confirmed by user.** `Project_Code` must be unique within its assigned Portfolio, not across the entire organization. Different Portfolios may reuse the same Project_Code. Enforce the composite business key (`Portfolio_ID`, `Project_Code`). Since every Project belongs to exactly one Portfolio under DEC-027, the portfolio scope is mandatory. Reject duplicate codes within the same Portfolio; allow the same code in different Portfolios. Portfolio reassignment must revalidate the destination Portfolio's code uniqueness and remain controlled, authorized and audited. Do not treat Project_Code alone as globally unique.


## WP-01 relationship integrity proposals (2026-12-21)

The current data-dictionary/physical-specification review now defines the following proposed enforcement rules, subject to WP-01 design review and user acceptance before implementation:

- Effective dates are inclusive; a blank Effective_To means no scheduled end. For User_Roles, overlapping active periods are prohibited only for the same user + role template + exact scope. Different role templates may overlap and their applicable Allows combine, subject to the existing scope-specific direct Deny and mandatory security precedence.
- User_Permission_Overrides may not have overlapping active periods for the same user + permission + exact scope, regardless of Allow/Deny. Different scopes may overlap and the most-specific applicable scope governs.
- Progress_Method_Assignments may not overlap for the same target. A project default and a more-specific work-item assignment are distinct targets; the more-specific applicable assignment wins.
- WBS sibling ordering is confirmed by DEC-031; implementation and synthetic verification remain pending.
- Dependency duplicate semantics are confirmed by DEC-032: within one project, the directed predecessor type/ID + successor type/ID + Relationship_Type is unique regardless of Lag_Days. Change lag by updating the existing dependency. Reverse direction is distinct, but any edge that creates a cycle is rejected.
- Operation idempotency uses Actor_User_ID + Operation_Type + Idempotency_Key, with a server-computed 64-character SHA-256 Intent_Fingerprint of canonical allowlisted intent. Reusing the same key with a different fingerprint is rejected. Secrets, tokens and sensitive document contents are excluded.

These are design proposals, not proof of implementation or testing. Entity retention periods remain unapproved and no automatic permanent deletion is allowed.


## DEC-031 — WBS sequence numbers are unique among siblings (2026-12-21)

**Status: Confirmed by user.** At each level of the target hierarchy, `Sequence_No` must be unique among records that share the same immediate parent:

- Modules within the same Project: unique by (`Project_ID`, `Sequence_No`).
- Activities within the same Module: unique by (`Module_ID`, `Sequence_No`).
- Tasks within the same Activity: unique by (`Activity_ID`, `Sequence_No`).
- Sub-Tasks within the same Task: unique by (`Task_ID`, `Sequence_No`).

The value remains a non-negative integer. The same sequence number may be reused under a different parent. Reject a duplicate within the same parent on create or update. Reordering is a controlled, server-side operation; it must preserve record IDs, validate uniqueness and retain the audit trail. Approved baseline snapshots are not rewritten by live WBS reordering. This is a design rule; application enforcement and verification remain pending.


## DEC-032 — Dependency duplicate and cycle rules (2026-12-21)

**Status: Confirmed by user.** Within the same project, a dependency is a duplicate when it has the same directed predecessor type/ID, directed successor type/ID and Relationship_Type, regardless of Lag_Days. Lag_Days is not part of the uniqueness key. A lag change must update the existing dependency through an authorized, validated and audited operation; creating a second row with a different lag is rejected.

The reverse direction is a distinct directed dependency, not a duplicate of the forward direction. However, every proposed edge must pass cycle detection; reject any dependency that would create a scheduling cycle. Existing same-project, eligible-endpoint, self-link and ancestor/descendant checks continue to apply. The application must enforce these rules server-side because Google Sheets has no native relational unique or cycle constraints.

Business rule confirmed; application enforcement, concurrency handling and synthetic duplicate/update/reverse-edge/cycle verification remain pending. This decision does not constitute test evidence or close WP-01.

## DEC-033 — Initial scheduling conventions (2026-12-21)

**Status: Confirmed by user.** The following conventions govern the initial PPCS scheduling release:

1. **Whole working-day duration and inclusive counting.** Planned durations use whole working days. Both the start and finish working dates count. A one-working-day item starts and finishes on the same working date.
2. **Non-working planned dates are rejected.** A planned start or finish on a non-working date under the applicable project calendar is invalid. The system must not silently shift dates to another day.
3. **One active project calendar for initial planning.** One active calendar version governs new planning for a Project at a time. Calendar versions remain preserved; existing schedules and approved baselines retain the exact version they used.
4. **Dependency types and lag.** Initial release supports Finish-to-Start (FS), Start-to-Start (SS), Finish-to-Finish (FF) and Start-to-Finish (SF). Lag is zero or a positive whole number of working days. Negative lag/lead is excluded.
5. **No automatic successor date movement.** Adding or changing a dependency must not silently move successor dates. The application must calculate/show the resulting constraint impact and require an authorized, explicit rescheduling confirmation before dates are changed.
6. **Parent schedule summaries.** Parent start and finish dates are derived from their immediate children. Parent duration is the overall working-day span across those dates, counting the applicable project calendar once; it is not the sum of child durations.
7. **Critical path deferred.** Critical-path calculations are excluded from the initial scheduling release and may be introduced only after a separate design and verification of the basic scheduling engine, including calendar, constraints, milestones and actual-progress treatment.

These are approved design requirements, not evidence of implementation. Server-side validation, schedule calculations, impact preview, explicit rescheduling, calendar-version handling and automated verification remain WP-01 implementation/design work. No live testing is authorized before WP-09.


## DEC-034 — Reject external identity-verification service; keep security proportionate (2026-12-21)

**Status: Confirmed by user.** The user explicitly declined Cloudflare Workers Free as a PPCS identity-verification component and instructed that security should not be overcomplicated; basic security will suffice.

Binding consequences:
- Do not create a Cloudflare account, Worker, external verifier, API key, DNS entry or related resource for PPCS.
- Do not use a paid identity provider, paid hosting, billing activation or automatic paid upgrade.
- Remove Cloudflare Workers from the selected PPCS architecture. The previous Cloudflare research remains historical feasibility research only and is rejected as a design choice.
- Keep the security design proportionate and straightforward. Prefer existing Google platform capabilities and simple server-side checks; avoid additional infrastructure unless the user later explicitly approves it.
- Retain minimum protections: verify the signed-in user's identity using a supported platform mechanism; deny unknown, disabled or suspended accounts; enforce Administrator-assigned feature/action permissions and project membership on the server for every protected operation; keep the central database and private documents inaccessible directly to unauthorized users; validate inputs; preserve audit history for important changes; and fail closed when identity or permission cannot be established.
- Do not treat a browser-supplied email, user ID, role, project ID or permission as proof of identity/authority. Do not use plaintext passwords or an unverified token payload as authentication.
- Do not weaken project isolation or expose the central database merely to make sign-in easier.

**Important limitation:** This decision rejects extra identity infrastructure; it does not prove that the current Apps Script + Sheets architecture can securely identify external Google users while keeping the central database private. The simplest viable native Google sign-in and execution model must still be assessed. If the basic platform setup cannot meet the minimum protections above at zero cost, stop and explain the specific limitation and simplest safe alternatives. Do not silently bypass authentication.

This decision does not authorize a deployment, sharing-setting change, production access or live testing. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## DEC-035 — Native Apps Script identity/data-access feasibility hold (2026-12-21)

Status: Technical finding; its original conclusion assumed that the central database would remain private to the deploying owner.

Official Google documentation confirms two Apps Script Web App execution modes:
- Execute as deploying owner: the script runs with the deployer's authority. The accessing user's email may be blank in this context, so this mode is not the preferred route for per-user identity.
- Execute as accessing user: the script runs under the accessing user's Google identity after that user authorizes the required scopes. It can access only files that user is authorized to access; the owner's private central database is not automatically inherited.

The original architecture hold applied while the database was required to remain private. The user has now explicitly accepted that all PPCS users may have direct Editor access to the shared database. That changes the feasibility question: each PPCS user can potentially execute the Web App as themselves and access the shared spreadsheet using their own Google account.

The remaining work is to verify the native execution/access pattern with synthetic accounts and a separate dummy spreadsheet. This technical finding is superseded only to the extent that the private-central-database requirement has been relaxed; identity availability, spreadsheet access, account onboarding, direct-edit consequences and document delivery still require evidence.

Do not treat Web App feature/action permissions as protection against direct spreadsheet edits. Do not assume anonymous or unregistered link-holders are authorized PPCS users. Do not change real sharing settings, create or deploy a test resource, access production data, or activate billing without the applicable explicit approval. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## DEC-036 — Accept direct Editor access to the PPCS database (2026-12-21)

**Status: Confirmed by user.**

The user accepts that all PPCS users may have direct Editor access to the shared Google Sheets database. The application architecture may therefore assess an Apps Script Web App configured to execute as the accessing user, with each user authorizing the required Google scopes and accessing the spreadsheet under their own Google account.

Consequences and limits:
- Every user granted spreadsheet Editor access can directly view and change the workbook, including data outside the features/projects shown in the Web App, unless the data is physically separated into other resources.
- Direct spreadsheet edits bypass Web App feature/action permissions, input validation, workflow transitions, concurrency controls and application audit events. The system must not claim those controls govern direct edits.
- The Web App may still apply Administrator-configured feature/action permissions and project-scoped workflow rules for actions performed through the application. Those controls are application workflow controls, not a barrier to the underlying spreadsheet.
- The database is not private to the application owner. A user-executed Web App may be able to open the shared spreadsheet using SpreadsheetApp after the user authorizes the required scope and the spreadsheet is shared with that user; this must be proven in an isolated synthetic test.
- All PPCS users means registered/intended application users. This decision does not by itself authorize anonymous public editing, sharing with unknown link-holders, or a change to the real spreadsheet's sharing settings. The user subsequently selected the anyone-with-link Editor setting for the database, relying on not distributing its URL; see DEC-038.
- Drive document folders/files are not included in this decision and remain subject to a separate access design.
- No Firebase Authentication, Cloudflare Worker, other external identity verifier, paid service or billing activation is approved.
- No Apps Script project, spreadsheet, deployment, production access or sharing-setting change is authorized by this decision.

Required next evidence: verify in a separate synthetic environment that an external user's own Google identity is available in the accessing-user execution context, that a user with spreadsheet Editor permission can read/write the dummy workbook through the Web App, that a user without spreadsheet permission is denied, and that the consent/revocation behavior and cost remain acceptable. Do not use real user or project data. This is not WP-09 live testing.

The direct-edit risk is accepted as a design trade-off for the shared database. It must be disclosed to PPCS users and reflected in backup, audit and recovery design. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.



## DEC-037 — Native Apps Script OpenID identity-token capability (2026-12-21)

Status: Technical finding; no new user business decision.

Official Apps Script documentation states that ScriptApp.getIdentityToken() returns an OpenID Connect identity token for the effective user when the openid OAuth scope has been granted. The documentation demonstrates decoding the token payload to obtain the user's Google profile ID. Google's OpenID Connect reference identifies sub as a stable, never-reused identifier and explicitly says not to use email as the primary identity key.

This provides a promising native route for the PPCS identity requirement:
- Configure the Web App to execute as the accessing user, not the deployer.
- Request the openid scope and the userinfo.email scope only if the application needs the contact email claim.
- Obtain the identity token inside the server-side Apps Script execution; do not accept a token or identity payload from the browser.
- Extract the sub claim from the token returned directly by ScriptApp.getIdentityToken(). Treat it as the stable external identity key. Email remains contact information only.
- Do not log, store in Sheets, return to the browser, or expose the raw identity token.
- Fail closed if the token is null, malformed, lacks sub, or does not represent the expected execution context.
- Do not use this pattern to accept arbitrary browser-supplied JWTs. The trust premise is specifically that the token is returned by the Apps Script runtime for the effective user.

This is a documentation-based feasibility finding, not a completed authentication proof. The key unresolved point is whether the effective user in the chosen USER_ACCESSING Web App deployment is reliably the accessing external user and whether the token claims can be safely consumed as documented. A synthetic test must verify this along with shared workbook access. No external verifier is required by this candidate.

Official references:
- https://developers.google.com/apps-script/reference/script/script-app#getIdentityToken()
- https://developers.google.com/identity/openid-connect/reference
- https://developers.google.com/apps-script/guides/web

No Apps Script project, OAuth client, spreadsheet, deployment, sharing change, production access or paid resource has been created. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## DEC-038 — Anyone-with-link Editor access for the Sheets database (2026-12-21)

**Status: Confirmed user preference / design direction. No settings changed.**

The user clarified that they intend to set the PPCS database spreadsheet to **Anyone with the link — Editor**, but will not distribute the spreadsheet URL. They intend to distribute only the PPCS Web App URL. The reason is that an Apps Script Web App executing as the accessing user needs the accessing user's Google account to have permission to the spreadsheet; the anyone-with-link Editor setting is the user's preferred way to provide that permission to external users without individually sharing the database URL.

Consequences and boundaries:
- The spreadsheet URL is not intentionally distributed to users, but anyone who obtains or discovers that URL and satisfies Google's access requirements can open and edit the workbook directly.
- Not sharing the URL is a reduction in exposure, not an access-control boundary. The URL may be copied, forwarded, exposed through browser history, screenshots, logs, or another user's device.
- Anyone who can directly edit the workbook can bypass Web App feature/action permissions, project membership checks, validation, workflow transitions, locking and application audit events. This is an explicit accepted design trade-off for the database.
- The Web App URL and spreadsheet URL are separate. The Web App may still require each user to sign in with a Google account, authorize requested scopes, and execute as that user. The exact combination must be confirmed in the synthetic POC.
- This decision applies to the Sheets database only. It does not make Drive document folders/files public or link-editable; Drive document delivery remains separate.
- The decision does not authorize anonymous Web App access, any production sharing-setting change, deployment, production data access, or billing activation. The Web App's access setting remains a separate configuration item.
- Firebase Authentication remains unapproved. Cloudflare and other external identity verifiers remain excluded. Zero-additional-cost policy remains binding.

Required evidence: update the synthetic POC to test the dummy workbook with Anyone with the link — Editor; test from two distinct external Google accounts that have only the Web App URL and verify effective-user identity plus bounded read/write; test a control account denied by the POC's server-side application allowlist (not by the general link-sharing permission); and document direct-link access behavior, including any resource-key requirement. Do not change the real PPCS spreadsheet's sharing setting as part of this work.

This clarification supersedes the earlier DEC-036 wording that anyone-with-link access was not approved. It records the user's intended access model, not evidence that it works in Apps Script. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## DEC-039 — Web App is the controlled application interface (2026-12-21)

**Status: Confirmed user clarification / design direction.**

The user confirmed that the selected database-sharing arrangement works for them because users are expected to make changes through the PPCS Web App, where the application limits users to the features and actions they are permitted to perform. The user does not intend ordinary users to work directly in the Google Sheets database.

This clarifies the intended operating model under DEC-038:

- The Web App is the normal and controlled interface for PPCS users.
- Every protected server-side operation must independently identify the accessing Google account and enforce the user's active account status, assigned feature/action permissions, project membership, record scope and workflow state.
- Hiding or disabling a button in the browser is not sufficient. A user must not be able to bypass a restriction by calling a server function directly or changing browser-supplied values.
- The database's Anyone with the link — Editor permission is separate from PPCS application permissions. A person who obtains the spreadsheet URL can still edit the workbook directly and bypass the Web App. The user accepts this residual risk as part of the chosen arrangement.
- The POC must therefore distinguish Google file access from application authorization. A control account must be denied by a server-side POC allowlist, not expected to be denied by the general link-sharing permission.
- The POC allowlist is only a synthetic demonstration. Production PPCS must use the approved server-side user, role, feature/action, project membership and scope records; it must not use browser-supplied identity or permission claims.
- Drive document folders/files remain separately protected. No real sharing setting, deployment, production data access, billing activation or paid service is authorized by this clarification.

This decision does not claim that the native identity/shared-database arrangement has passed runtime testing. AC-56, AC-57, AC-59 and the new application-authorization check remain subject to synthetic evidence. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## DEC-040 — SetupDatabase automatically configures database link sharing (2026-12-21)

**Status: Confirmed user requirement.**

The user clarified that the approved **Anyone with the link — Editor** arrangement must be applied by `SetupDatabase.gs` as part of database setup. The user should not need to open Google Drive and manually change the spreadsheet sharing setting.

Requirements:

- When `setupDatabase()` creates the PPCS development database, it must set the spreadsheet's general access to `DriveApp.Access.ANYONE_WITH_LINK` and permission to `DriveApp.Permission.EDIT`.
- On a safe rerun, the setup must inspect the stored development workbook and ensure the same target setting is present.
- The initializer must verify the resulting permission and stop with a clear error if Google Drive or an organization policy prevents it. It must not silently continue as if link-editor access had been configured.
- Sharing changes are limited to the spreadsheet named exactly `PPCS Database - Development`, carrying the Drive description marker `PPCS-VRT:DEVELOPMENT-DATABASE:SETUP-OWNED:V1`, and referenced by the initializer's own `PPCS_DATABASE_ID` Script Property. A differently named or unmarked workbook is rejected before schema inspection or sharing is changed. The marker is an accidental-wrong-file guard, not a security boundary.
- Preview remains read-only and reports the intended/current sharing state without changing it.
- The script must request the Google Drive OAuth scope required for `DriveApp.setSharing` when an explicit OAuth manifest is used.
- This applies to the PPCS Sheets development database only. It does not make Drive document folders/files link-editable, deploy the Web App, change anonymous Web App access, or authorize changes to an existing production spreadsheet.

The user has already accepted the direct-edit risk under DEC-038/DEC-039. This decision records the required automation; it does not claim the code has been run or that Google account/administrator policies will permit the setting. Apps Script runtime verification remains pending.


## DEC-041 — Approve scoped progress assignments and formula version pinning (2026-12-21)

**Status: Confirmed user approval.**

The user approved the proposed correction to the progress configuration schema:

- Add `Assignment_Scope` to `Progress_Method_Assignments`, with `LEAF_DEFAULT`, `ROLLUP_DEFAULT` and `ENTITY_OVERRIDE` values.
- Add `Formula_Version` to `Progress_Method_Assignments` so every assignment pins the exact formula version it uses.
- Treat (`Method_Code`, `Formula_Version`) as the unique method-catalogue key. `Method_Code` identifies a stable method family; a formula version is immutable once used by an assignment or calculation history.
- Project defaults use `Target_Type=Project`, blank `Target_ID`, and either LEAF_DEFAULT or ROLLUP_DEFAULT. Item overrides use the exact WBS entity and ENTITY_OVERRIDE; overrides do not cascade to descendants.
- Configuration versions increment within (`Project_ID`, `Target_Type`, `Target_ID`, `Assignment_Scope`). Inclusive active effective-date ranges for the same key must not overlap.
- Resolve an exact item override first, then the appropriate Project default based on the server-resolved WBS shape. Missing, overlapping, inactive or incompatible configuration must fail closed as Not calculable; never guess a method or formula version.

The physical column register and `SetupDatabase.gs` have been updated together. The expected schema is 44 tables and 446 columns. The offline schema consistency harness was updated to check the new ordered headers and total. This is a source-level development change only: no Google workbook was migrated, no spreadsheet was created or modified, and no deployment, production access, paid service or billing activation occurred. A controlled, backup-first migration is still required before applying the new schema to any already-created development workbook. Resolver implementation and synthetic tests remain WP-01 work. WP-01 remains open; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.


## DEC-041 dictionary reconciliation follow-up (2026-12-21)

The core `DATA_DICTIONARY.md` Progress_Method_Assignments definition is aligned to the existing 15-column physical register and SetupDatabase.gs. Added the previously omitted `Assignment_Scope` and `Formula_Version` descriptions and scope-aware integrity rules. This is a documentation correction only; it does not add columns or alter DEC-041.

## DEC-042 — Approve fixed Work Package scope and closure governance (2026-12-21)

**Status: Confirmed by user.**

The user approved the programme-wide Work Package scope and closure framework. This decision applies to WP-01 through WP-09 and is binding for future planning, implementation, reviews and handovers.

### Scope baseline

- Every WP must have a defined purpose, in-scope deliverables, explicit exclusions, dependencies and measurable acceptance criteria.
- The scope boundaries recorded in `docs/work-packages/WORK_PACKAGES.md` are the controlling baseline.
- Once a WP scope baseline is approved, new features or work are not automatically added. A proposed change must record its reason, benefit, impact on cost/schedule/dependencies/other WPs, and approval before inclusion.
- Work that belongs to a later WP is transferred to that WP. Optional enhancements are placed in a backlog and do not block closure.
- Do not repeat completed reviews, audits or validations without new material evidence or a specific failed acceptance criterion.

### Closure standard

A WP may close only when:
1. all mandatory in-scope deliverables are complete;
2. every mandatory acceptance criterion is met with traceable evidence;
3. the WP's required non-live tests/reviews pass (final integrated/live testing remains WP-09);
4. no unresolved critical/high-severity defect prevents the WP from fulfilling its purpose;
5. lower-severity accepted issues, risks and deferred items have an owner, disposition and destination;
6. dependencies, handover and the formal exit audit are complete; and
7. the user accepts the exit audit and authorizes progression.

A WP does not need to be free of every possible improvement. An issue can be carried forward only when its impact is understood, it does not invalidate a mandatory acceptance criterion, and its ownership and destination are recorded.

### Audit and reopening controls

- Each WP receives one planned completion review and one formal exit audit.
- A failed criterion triggers only the targeted correction and evidence recheck; it does not justify restarting the entire audit.
- Conditional status does not close a WP. Only PASS closes it. Any exception or waiver requires explicit recorded approval.
- A closed WP stays closed. Reopening requires new material evidence of a critical defect, security issue, failed accepted requirement, or an approved scope change. Reopen only the affected deliverable/criterion and record the reason.
- WP-01 through WP-08 must pass their exit gates before WP-09 begins. WP-09 remains reserved for final integrated testing, live validation, verification and user acceptance.

This decision does not close WP-01, start WP-02, approve new features, authorize production changes, authorize live testing before WP-09, or permit any paid service. The existing zero-cost, single-`development`-branch and production-authorization controls remain binding.


## DEC-043 — Permit concurrent user sessions and define session revocation (2026-12-21)

**Status: Confirmed by user.**

PPCS permits a user to remain signed in through multiple devices and browsers simultaneously. Each successful login creates a separate application session and its own server-generated session record/token.

- Logging out revokes only the current session.
- An Administrator with explicit session-management permission may revoke one session or all sessions belonging to a user.
- Suspending or disabling a user invalidates all active sessions; every protected request must also check current account status.
- Each session has an absolute eight-hour lifetime initially. No sliding extension or idle timeout is introduced by this decision.
- Store only a SHA-256 hash of the high-entropy opaque application session token in Auth_Sessions; never store raw session tokens, Google identity tokens, OAuth access tokens or passwords.
- Every protected request validates the token hash, session status, expiry and current user status, then performs current feature/action/scope authorization. A session is not itself an authorization grant.
- Session history is retained. Last_Seen_At updates must be throttled to avoid a database write on every request; the exact interval is an implementation detail for WP-02.

The canonical schema adds Auth_Sessions with nine fields. The physical initializer and schema consistency test must remain aligned. Session authentication, lifecycle services, UI and permission enforcement belong to WP-02; this decision does not authorize production deployment, live testing before WP-09, Google resource creation or paid services. WP-01 remains OPEN until its own mandatory gates and user-accepted exit audit are complete.


## DEC-044 — Separate external Client accounts from internal users; permit explicitly approved dual classification (2026-12-21)

**Status: Confirmed by user.**

Clients are external users; all other PPCS roles are internal organizational users. By default, a person must not be treated as both an external Client and an internal user. The same person may hold both classifications under one PPCS account only when an Administrator explicitly allows it. This is an exception requiring an explicit, auditable Administrator authorization; it is not automatic based on matching email addresses, project membership or identity-provider claims.

The account and authorization design must preserve the distinction between external Client access and internal organizational access. Dual classification does not automatically grant internal access to every portfolio/project or remove Client-facing restrictions. Effective access remains subject to explicit role/feature/action permissions, scope, membership and server-side authorization; mandatory security restrictions and explicit Deny take precedence. The system must record who authorized the dual classification, when, and the resulting role/classification change.

This is a design decision only. It does not authorize production changes or deployment. Implementation and verification remain subject to the applicable Work Package gates, zero-additional-cost constraint, single `development` branch and WP-09 final integrated/live testing.

## DEC-045 — Client document access through PPCS Web App only (2026-12-21)

**Correction note (2026-12-21):** The user clarified that an external repository/document link displayed by PPCS is accessible to the Client and may be opened directly after PPCS authorization. This correction supersedes the earlier Web-App-only interpretation above. It does not authorize public/anonymous links or automatic changes to external repository permissions.

**Status: Confirmed by user.**

PPCS may display an external repository/document link to a Client only after the server has authorized that Client to see the specific document/link under current account status, project membership/scope, feature/action permissions, Client visibility and document/version state. Once PPCS has authorized and displayed the link, the Client is allowed to open the external link directly. The destination may be an external repository or document-hosting service; PPCS does not have to stream the document itself.

This does not make every repository link public or anonymous and does not automatically grant or broaden permissions at the external repository. The destination service may still require its own sign-in or file permission. PPCS link visibility does not itself revoke access already granted by the destination service. Where the destination supports independent access controls, those controls and revocation behavior must be documented. No paid service is permitted without separate approval.

This is a binding product/security requirement, not proof of technical feasibility. Apps Script execution-authority and content-transfer constraints remain unresolved. A secure solution must be demonstrated within existing free capabilities. If that cannot be done, defer document access or return the architecture for a user decision; do not use direct Drive sharing or a paid service. Operational implementation belongs WP-02 after WP-01 exit; WP-01 G03 retains the feasibility disposition. No resource creation, deployment, production change or live test is authorized.


## DEC-046 — Initial active-project workload planning assumption (2026-12-21)

**Status: Confirmed for planning by user.**

The user estimates that PPCS will handle fewer than 10 active projects at a time. For conservative capacity planning, represent this as **up to 9 active projects organization-wide** in the expected and peak workload scenarios. The low scenario remains TBD.

This is an initial workload assumption, not a tested system limit, capacity guarantee or performance commitment. It does not determine portfolio count, archived-project retention, internal/external user counts, WBS records per project, history/retention volumes, concurrent users, document volumes or attachment storage. Those inputs remain TBD and must not be invented. A project-count assumption alone is insufficient to calculate row/cell sizing or approve capacity.

The assumption authorizes documentation/planning only. It does not authorize synthetic Google resource creation, capacity testing, deployment, production changes, paid services or billing activation. The existing zero-additional-cost, single-\`development\`-branch, no-production-change-without-explicit-authorization and WP-09 final integrated/live testing controls remain in force. WP-01 remains OPEN.


## DEC-047 — Approved initial workload and backup/recovery planning assumptions (2026-12-21)

**Status: Confirmed by user.**

The user accepted the WP-01 workload and backup/recovery questionnaire:

| Dimension | Approved assumption |
|---|---:|
| Internal user accounts | 20 |
| External Client user accounts | 20 |
| Concurrent users | 20 |
| Portfolios | 5 |
| Active projects organization-wide | 10 |
| Modules per project | 20 |
| Activities per Module | 20 |
| Tasks per Activity | 20 |
| Sub-Tasks per Task | 20 |
| Milestones per project | 30 |
| Dependencies per project | 100 |
| Progress reporting frequency | Weekly |
| Progress history | 5 years |
| Baseline versions per project | 10 |
| Risks per project | 100 |
| Issues per project | 100 |
| Deliverables per project | 100 |
| Change Requests per project | 50 |
| Cost transactions per project/month | 100 |
| Reports per project/year | 52 |
| Documents per project | 200 |
| Versions per document | 15 |
| Document access events per project/month | 200 |
| Maximum attachment size | 15 MB |
| Document/access history | 5 years |
| Backup frequency | Weekly, manual initiation |
| Backup retention | 12 weeks |
| Recovery Point Objective (RPO) | 7 days |
| Recovery Time Objective (RTO) | 2 business days |
| Backup destination | Existing free Google Drive storage only; no additional purchase |

These are user-approved planning assumptions, not proven technical limits, quota approvals, performance guarantees or capacity-test results. WBS values are per-parent planning maxima. Multiplying every maximum through every hierarchy level is a severe upper-bound stress scenario, not a prediction that every project will routinely contain that many records. Do not treat this compounded bound as achievable Google Sheets capacity.

**Supersession:** DEC-047 replaces DEC-046's earlier up-to-9 active-project assumption with 10 active projects. DEC-046 remains for traceability but is no longer controlling.

The 20 internal and 20 external accounts are planning populations; an explicitly approved dual-classified person may be one PPCS account, not two. Do not infer that 40 distinct accounts must exist. Concurrent users are a separate dimension.

Weekly manual backup does not guarantee a recovery point every seven days. If the owner misses a backup, the 7-day RPO may not be met. Retention, RPO and RTO are policy targets, not demonstrated recovery performance. Confirm actual free Drive storage headroom before any backup or restore; stop if storage is insufficient, a purchase is suggested, or cost is unclear.

No storage purchase, paid service, resource creation, capacity test, backup execution, restore, deployment or production change is authorized by this decision. Update the capacity plan, backup/recovery design, WP-01 gate register, user design decisions and session handoff. WP-01 remains OPEN; WP-02 remains gated pending accepted WP-01 exit audit; WP-09 remains final integrated/live testing and acceptance.


## DEC-048 — corrected portfolio workload assumption (2026-12-21)

The user clarified the WP-01 workload model: **1 Portfolio** contains the **10 active Projects** organization-wide. The previously recorded 5-Portfolio planning assumption in DEC-047 is superseded for capacity modelling; the 10-project assumption remains unchanged. The per-parent WBS maxima remain 20 Modules per Project, 20 Activities per Module, 20 Tasks per Activity and 20 Sub-Tasks per Task.

This is a correction to the planning population, not a change to the product rule that every Project belongs to exactly one Portfolio. It does not alter any other DEC-047 workload, history, document, backup or recovery assumption. These values remain planning maxima, not technical limits, quota approvals, forecasts or demonstrated capacity.

Under simultaneous full density, the directly modelled WBS-related tables contain 1,685,511 data rows across Portfolios, Projects, Modules, Activities, Tasks, Sub_Tasks, Milestones and Dependencies. This is four fewer rows than the prior five-Portfolio scenario. The corresponding cell subtotal is 18,516,468 including one header row per table, before the other 37 tables, blank grid allocations and retained history. The conditional complete 10-version baseline snapshot scenario is unchanged because Portfolio rows are not part of the stated snapshot population.

Do not silently reduce any approved WBS maxima or other history requirements. Continue distinguishing this extreme bound from realistic expected density. No capacity test, Google resource creation, deployment, production data access/change, paid service or billing activation is authorized. WP-01/G04 remains OPEN; WP-01 remains OPEN pending its formal accepted exit audit.


## DEC-049 — reduced active-project planning assumption (2026-12-21)

The user further narrowed the WP-01 workload model to **1 Portfolio containing 5 active Projects organization-wide**, replacing DEC-048's 10-project planning assumption and DEC-047's original 5-Portfolio / 10-project assumptions for current capacity modelling. The product rule remains exactly one Portfolio per Project.

The approved per-parent WBS maxima remain unchanged: 20 Modules per Project, 20 Activities per Module, 20 Tasks per Activity and 20 Sub-Tasks per Task. All other DEC-047 workload, user, concurrency, progress-history, baseline-version, document, transaction, backup and recovery assumptions remain unchanged.

Source-only full-density recalculation across Portfolios, Projects, Modules, Activities, Tasks, Sub_Tasks, Milestones and Dependencies: **842,756 data rows and 9,258,268 cells including one header row per table**. This excludes the other 37 tables, blank grid allocations and retained history. The conditional complete 10-version baseline snapshot scenario becomes **8,422,550 Baseline_Items rows and 117,915,711 cells including its header**, assuming every retained baseline captures every entity at full WBS density. This remains an extreme conditional stress case, not a forecast or test result, and still exceeds the 20-million-cell Sheets ceiling.

DEC-049 supersedes only the current portfolio/project planning counts. It does not reduce the per-parent WBS maxima or any other approved history/retention requirements. Do not silently reduce those requirements or infer platform capacity. G04/WP-01 remain OPEN; WP-02 remains gated pending formal user-accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance. No capacity test, Google resource creation, backup/restore, deployment, production data access/change, paid service or billing activation occurred. Only the existing development branch is used.


## DEC-050 — resource-capacity monitoring and Administrator notifications (2026-12-21)

The user approved percentage-based capacity notifications rather than designing normal operations around extreme theoretical maximum workloads. PPCS shall monitor each applicable resource independently and notify the Administrator when measured utilization reaches these thresholds:

| Utilization | Severity | Required response |
|---:|---|---|
| 70% | Early warning | Notify that capacity is increasing. |
| 80% | Warning | Recommend reviewing usage and planning ahead. |
| 90% | High usage | Recommend capacity action. |
| 95% | Critical | Urge prompt action to prevent disruption. |
| 100% | Limit reached | Notify that the applicable limit has been reached; block affected operations where necessary to prevent failure or data loss. |

Monitor, where measurable and applicable: (1) Google Sheets spreadsheet cell usage against its current applicable file limit; (2) Google Drive storage used against available storage; (3) Apps Script quotas/execution resources; and (4) other platform limits that could prevent normal PPCS operation. Each resource has its own numerator, denominator, measurement method, timestamp and percentage; do not combine different resources into one overall capacity percentage.

Each notification must identify the resource, measured usage, applicable limit, percentage consumed, remaining capacity and recommended action. Only report a percentage when both usage and the applicable limit are reliably measurable. If a quota cannot be inspected or calculated reliably, show its status as **Unavailable / Not measured**, never invent an estimate or imply that it is below threshold. Use current published platform limits and account-specific available storage where applicable; do not hard-code a quota that may change.

Generate an alert when a resource first crosses each threshold. Avoid repeated duplicate alerts while it remains in the same threshold band; retain alert history and notify again when it crosses the next higher threshold. A recovery notification may be issued after measured usage falls below a previously crossed threshold. At 100%, DEC-052 supersedes this earlier response: cease all normal application operations under CAPACITY STOP; permit only a minimal static stop/status message and safe read-only Administrator diagnostics/recovery access where possible. Do not silently delete data or change retention to free capacity.

This is an approved design requirement, not implemented or tested behavior. Detailed measurement feasibility, notification channel, monitoring frequency, alert persistence and operation-specific safeguards are implementation design items. Do not introduce paid monitoring, paid quotas, storage purchases or billing activation. If any measurement or implementation path may incur cost or has unclear cost, stop and seek user approval. WP-01/G04 remains OPEN until bounded zero-cost feasibility and monitoring design are documented; implementation is assigned to the appropriate later work package after WP-01 exit acceptance. WP-09 remains final integrated/live testing and acceptance.


## DEC-051 — progress capture, complete baseline snapshots and history retention (2026-12-21)

The user accepted all three recommendations for closing the material WP-01 capacity-model design gaps.

### 1. Progress observation and recalculation policy

- Create a Progress_Observations record when a user submits a progress update for a Module, Activity, Task or Sub_Task. Do not create a no-change observation automatically for every work item each week.
- Weekly remains the reporting cadence; it does not force a weekly record where no update was submitted.
- Each correction or supersession creates a traceable new observation; do not overwrite the prior submitted observation.
- A relevant submitted progress update or changed progress input triggers recalculation of the affected item and all affected ancestors in the hierarchy (Task → Activity → Module → Project as applicable). Respect the existing progress-method assignment, formula-version, scope and roll-up rules; do not double-count descendants.
- Append a Progress_Calculation_History record for each calculation result produced by that recalculation, preserving its formula/configuration version and reproducible input/child snapshot. Do not rewrite earlier calculation results. The exact treatment of rejected/draft observations and failed/not-calculable calculation events remains subject to the existing workflow contract; do not create extra records by assumption.

### 2. Complete immutable baseline snapshot

- Each baseline version captures every in-scope Project, Module, Activity, Task, Sub_Task and Milestone entity at the baseline capture point, including entities whose planned dates, duration, weight or cost fields are blank/not applicable. Baseline_Items is a complete scope snapshot, not a selection of only populated items.
- Capture every active in-scope dependency in a separate immutable Baseline_Dependencies table, including source dependency ID for traceability, typed predecessor/successor IDs, relationship type, lag and capture timestamp. A baseline's dependency snapshot must remain unchanged when live dependencies are later edited, removed or archived.
- Baseline_Dependencies is a new physical table with 10 ordered columns: Baseline_Dependency_ID, Baseline_ID, Source_Dependency_ID, Predecessor_Type, Predecessor_ID, Successor_Type, Successor_ID, Relationship_Type, Lag_Days, Snapshot_At. Each row belongs to one baseline; its baseline and both endpoints must resolve to the same project. Snapshot rows are immutable.
- The approved baseline count remains 10 versions per project and 5 active projects. Under the maximum-density WBS assumptions, Baseline_Items remains 8,422,550 rows across all 50 versions; up to 5,000 Baseline_Dependencies rows are implied by 100 dependencies/project × 5 projects × 10 versions. These are conditional maximum-density calculations, not expected usage or capacity proof.
- This decision adds the new table to the logical/physical design. It does not authorize running SetupDatabase against an existing workbook or production database. Any existing workbook migration must be separately planned, backed up and explicitly authorized.

### 3. History retention and archival

- Retain five years of Security_Audit, Access_Audit, Operation_Journal, Operation_Events, Cost_Transactions and Project_Reports in the active history horizon. Document_Access_Events and Progress_Observations/Progress_Calculation_History retain their already-approved five-year history horizon.
- Retain Auth_Sessions history indefinitely; do not physically delete session records.
- For records older than the applicable five-year active horizon, prepare an archive copy in existing free Google Drive storage only when actual available storage is measured and sufficient. Verify archive integrity and retrievability before any source cleanup is considered.
- Do not automatically delete records. Retain source records until an explicitly authorized, controlled archival/cleanup process defines and approves whether and when an archived copy may replace the active-workbook copy. If free storage is insufficient or cannot be measured, stop archival and preserve the source records; notify the Administrator. No paid storage, billing activation or shortened retention is permitted.
- The 12-week backup-copy retention remains separate from application-record retention. This decision does not assign numeric retention to User_Status_History, Baseline_Approvals, Deliverable_Reviews, User_Permission_Overrides or other unlisted history categories; preserve existing append-only/archival protections and do not infer a period.

### Capacity and implementation disposition

The 45-table/455-column physical inventory becomes 46 tables/465 columns after adding Baseline_Dependencies. The full-density Baseline_Items scenario remains far above the Google Sheets 20-million-cell file limit; the new dependency snapshot table does not change that conclusion. The approved thresholds in DEC-050 remain unchanged. WP-01/G04 must now use these rules for its expected-density model and bounded zero-cost feasibility assessment. This is a design decision, not implementation or test evidence. No Google resource, live test, deployment, production change, paid service or billing activation is authorized.


### DEC-051 capacity consequence

Applying the accepted complete-snapshot rule to maximum-density WBS records produces 127,223,992 cells across the eight directly modelled live tables, Baseline_Items and Baseline_Dependencies for ten baseline versions. Even one complete baseline per project at maximum WBS density produces 21,054,862 cells before the remaining tables, blank grid allocation and history. Google Sheets is no-go for simultaneous maximum-density WBS plus even one complete baseline per project under these assumptions. This is not a typical-use forecast; expected density remains unquantified. Capacity notifications do not remove the structural limit. No functional scope/history reduction or paid service is authorized.


### DEC-051 capacity arithmetic correction — 2026-12-21

A review of the baseline cell arithmetic found that the earlier calculation counted only one header cell rather than a complete header row. A Baseline_Items header contains 14 cells; a Baseline_Dependencies header contains 10 cells. Corrected totals are 117,915,714 cells for 8,422,550 Baseline_Items rows, 50,010 cells for 5,000 Baseline_Dependencies rows, and **127,223,992 cells** across those tables plus the eight live tables. With one complete baseline per project at maximum WBS density, the corrected ten-table subtotal is **21,054,862 cells**. The prior values were understated by 3 cells (ten-baseline case) and 13 cells (one-baseline case); the no-go conclusion is unchanged.

A sensitivity table for uniform WBS occupancy factors (10%, 25%, 50%, 75%, 100%) is recorded in the capacity plan. It is explicitly illustrative and covers only the eight live tables plus one complete baseline per project, not the remaining 36 tables, retained history or allocated sheet grids. It does not establish an expected-use profile. No scope/history reduction or paid platform is authorized.


## DEC-052 — fixed Google platform stack and capacity-stop operation (2026-12-21)

The user reaffirmed that the MASTER PROMPT is controlling and explicitly directed PPCS to remain on the Google-native stack only. This decision supersedes the exploratory alternative-platform screening recorded in the WP-01 capacity plan section 27, platform feasibility assessment section 11, and cost register section 17.

### 1. Fixed technology boundary

- Google Apps Script is the application backend and server-side execution environment.
- Google Sheets is the PPCS application database.
- Google Drive is the document and backup storage location, within existing available account storage.
- GitHub Free is used for source control; clasp and free development tools may be used where suitable.
- Do not evaluate, recommend, introduce, integrate, migrate to or build around another database, hosting platform, cloud provider, external storage service or alternative application platform.
- No paid service, subscription, billing activation, paid quota, storage purchase or usage-based charge is permitted. If a required capability cannot be delivered within the existing free Google capabilities, stop and explain the limitation; do not switch platforms.

### 2. Operate within actual available Google capacity

PPCS must operate only within the applicable Google Sheets, Drive and Apps Script limits and the actual free storage/quota available to the owner's account. The published maximum is a hard ceiling, not a PPCS capacity promise. The previously calculated maximum-density WBS/baseline combinations exceed the Sheets ceiling; this is handled by the capacity guard and operating stop rule, not by selecting another platform or silently reducing approved functional scope/history.

### 3. Warning and stop behaviour

Keep DEC-050's independent 70%, 80%, 90%, 95% and 100% resource alert thresholds. At 70%–95%, notify the Administrator with measured resource, usage, limit, percentage, remaining capacity and recommended action, only when those values can be reliably measured. Do not invent a percentage for an unmeasurable quota.

When any applicable hard operating limit is reached, PPCS must enter **CAPACITY STOP**:
- Cease all normal application operations and reject new business transactions and state-changing actions, including writes, uploads, baseline capture, progress submission, history-generating operations and background processing.
- Fail closed with a clear capacity-stop notification. Do not keep retrying or continue partial multi-step operations after a quota/limit-exceeded response.
- Preserve only a minimal static stop/status message and, where technically safe and possible without using the exhausted resource, read-only Administrator diagnostics or recovery access. These exceptions must not permit ordinary work to continue.
- Resume normal operations only after the relevant resource is verified to be below its safe operating threshold and the capacity-stop condition is cleared through an authorized process.
- Never delete data, shorten retention, omit baseline snapshot records or alter approved workload rules automatically to make room.

Where Google does not expose a reliable preflight measurement, use the last reliable measurement and fail closed immediately when the service reports a quota/limit error. A notification at the 95% critical threshold is intended to provide advance warning; a hard-limit stop must not depend on successfully writing an alert into a resource that is already full. No paid monitoring or external alert service may be introduced.

### 4. Scope and status

This is a binding architecture and operational policy decision. It does not claim the capacity monitor or stop mode is implemented or tested. Implementation design and evidence remain within WP-01/WP-02 sequencing; no WP-02 start before WP-01 exit acceptance, and WP-09 remains final integrated live testing and acceptance. No Google resource, deployment, production change, test, migration or billing setup is authorized by this decision.


### DEC-052 implementation-design clarification — Google-native capacity telemetry boundary (2026-12-21)

The implementation-ready design is recorded in docs/architecture/WP-01_GOOGLE_NATIVE_CAPACITY_STOP_DESIGN.md. It preserves the approved 70/80/90/95/100 thresholds where usage and limits are reliably measurable, and explicitly marks opaque Apps Script quotas UNAVAILABLE rather than inventing percentages. DriveApp exposes getStorageUsed() and getStorageLimit() for the current user's Drive; these values may only represent PPCS owner storage after the executing identity/storage ownership is verified. Otherwise owner Drive headroom is UNAVAILABLE and storage-consuming operations require owner-side confirmation.

Every server-side entry point must pass a fail-closed capacity gate. The gate checks the stop state, applicable telemetry and projected resource growth before mutation. STOPPED blocks ordinary business reads/writes and background work; quota/limit errors do not trigger blind retries or continuation of multi-step operations. Recovery requires Administrator authorization and fresh evidence. ScriptProperties is only a candidate stop-state store and is not an infallible control plane.

A Google-level Apps Script execution/quota block may prevent PPCS code from persisting its stop marker, sending a notification or rendering a custom status page. This limitation must be disclosed; no guaranteed custom messaging during platform-level unavailability is claimed. This clarification does not change DEC-052's fixed stack or authorize implementation, live resources, deployment, production changes or tests.


## DEC-047 / DEC-052 storage-measurement clarification (2026-12-21)

The approved backup policy remains weekly manual initiation, 12-week retention, RPO 7 days, RTO 2 business days and existing free Google Drive storage only. A current official-documentation review narrows the storage-measurement method:

- Apps Script DriveApp.getStorageUsed() reports the current user's Drive usage; it is not the total Google Account usage across Drive, Gmail and Photos.
- Google Drive API v3 about.get exposes storageQuota.usage (total across services), usageInDrive, usageInDriveTrash and limit. It may be used only in the designated backup-owner context and only if the Apps Script Advanced Drive Service is available and authorized without cost.
- Apps Script File.getSize() returns 0 for Google Workspace application files, so it cannot be used to estimate the size of a native Sheets backup copy. Google Account storage guidance confirms that collaborative Google files created/edited after 1 June 2021 count toward storage.
- If aggregate storage cannot be measured reliably, total account headroom is UNAVAILABLE and the designated owner must manually confirm sufficient free account storage before a backup. If headroom is insufficient or uncertain, stop the backup operation.
- No automatic backup deletion is authorized. At 12 weeks, packages are flagged for owner review; manual deletion requires a newer verified backup and explicit confirmation of exact package(s).

This is a technical clarification of the existing zero-cost backup decision, not a change to DEC-047 or DEC-052. No API was enabled, no account storage was measured, and no backup/restore was run.


## DEC-052 implementation evidence disposition — user reaffirmation (2026-12-21)

The user reaffirmed that the MASTER PROMPT controls: PPCS must use only Google Apps Script, Google Sheets, existing Google Drive capacity and GitHub Free. No alternative platform, paid service, storage/quota purchase, billing activation, retention reduction or scope reduction is permitted. The application must notify at the approved thresholds where resource usage is reliably measurable and cease normal operations at the applicable hard limit through CAPACITY STOP.

The WP-01 capacity evidence is closed as a bounded documentary feasibility finding, not as a capacity guarantee. The approved maximum-density WBS plus one complete baseline per project exceeds the 20-million-cell Sheets ceiling before the remaining tables/history/grid are counted. This is a conditional upper-bound NO-GO, not a typical-use forecast. No typical density or unsupported performance threshold is invented. Actual operations must preflight measured and projected capacity; opaque Apps Script quotas remain UNAVAILABLE and stop on authoritative quota errors. The earlier unapproved proposal to require recovery below 95% is withdrawn; recovery requires fresh evidence that the applicable hard-limit condition has cleared and the next projected operation fits.

This disposition does not authorize source implementation, account inspection, resource creation, backup/restore, deployment, production data access/change, billing or paid services. WP01-G04 is PASS for bounded documentary feasibility/design only; runtime performance/concurrency and final integrated/live validation remain in the authorized sequence/WP-09. The designated backup-owner's actual total Google Account storage remains unverified pending owner-provided evidence under BACKUP_AND_RECOVERY_DESIGN.md section 16; WP01-G05 remains OPEN.


## DEC-053 — User-driven backups to the user's existing free Google Drive (2026-12-21)

**Status: Confirmed by user.** The user will use their own existing free Google Drive storage. All PPCS backups must be explicitly initiated by the user. No automatic or scheduled backups, time-driven Apps Script triggers, background backup jobs, automatic copies or automatic retention cleanup are permitted.

The user is the designated backup owner; the backup destination is a private folder in the user's own existing free Google Drive. The authenticated account initiating the backup must be the account that owns the destination and resulting copy. The server must enforce the authorized Administrator-only action and verify effective identity/Drive authority; client-supplied identity is not sufficient.

The existing DEC-047 weekly manual initiation remains a manual target/reminder only, not a scheduled job. The 12-week retention, 7-day RPO and 2-business-day RTO remain targets and are not guarantees. The user controls when to initiate each backup and may choose not to create one; missing the manual target may breach the RPO. No automatic deletion is permitted. Any deletion must be separately user-initiated, identify exact packages and require a newer independently verified backup.

Immediately before a user-requested backup, check aggregate Google Account storage in the executing user's context using an approved no-cost Google-native method if available. DriveApp.getStorageUsed() is Drive-only and must not be represented as total account capacity. If aggregate measurement is unavailable, request the user's confirmation of sufficient free storage at that time. If storage is insufficient or uncertain, reject the requested backup before copying. Do not require storage screenshots/figures before design closure; do not purchase storage, delete older backups automatically, activate billing or use another platform.

**Dependency disposition:** the user has identified their own free Google Drive as the destination and is the designated owner; the prior separate-owner identity dependency is resolved at the design level. Actual available capacity remains unmeasured until a user-requested backup and is a point-of-action preflight, not a prerequisite to further design. Manual backup implementation and a separately authorized synthetic restore rehearsal remain outstanding; WP01-G05 remains OPEN for those evidence items. No account was accessed and no backup/restore was performed by this decision.



## DEC-054 — Transfer executable backup/recovery implementation out of WP-01 (2026-12-21)

**Status: Approved by user.** The user approved Option B: WP-01-G05 is closed only for its bounded design/contract and dependency-disposition scope. The executable user-initiated backup service and the synthetic restore rehearsal are transferred to the first bounded application-security/integration work package after WP-01, using the trusted server-side identity/session and permission foundation established there.

This decision resolves the sequencing circularity without weakening the backup controls or claiming that backup/recovery is implemented or tested. WP-01 may assess G05 as **PASS — design/contract and transfer complete**, provided the formal WP-01 Exit Audit verifies the documented controls and transfer. It must not claim a working backup service, verified backup package, restore capability, or successful recovery rehearsal. The transferred implementation/rehearsal remains an explicit WP-02 deliverable and must be completed before any operational reliance on backup/recovery; its acceptance evidence must be recorded in the relevant WP-02 Exit Audit.

All DEC-053 constraints remain binding: user-initiated only; user's existing free Google Drive; private backup destination; verified trusted effective identity, owner and server-side Administrator permission; point-of-action storage preflight; reject uncertain/insufficient capacity before copying; independently verify the package; no automatic/scheduled/background backup, automatic retry or automatic retention deletion; and synthetic-only restore unless separately authorized otherwise. No paid service, billing activation, alternative platform, live Google resource or production change is authorized.

The synthetic restore rehearsal is transferred as a planned WP-02 non-production activity; this decision does not itself authorize creation of the test spreadsheet or execution of the rehearsal. The user must separately authorize the exact no-cost test resource before it is created. Production restore remains prohibited without separate explicit authorization.

WP-01 remains OPEN until its remaining gates and formal Exit Audit are completed and accepted. WP-02 remains gated by the accepted WP-01 Exit Audit. WP-09 remains reserved for final integrated/live testing, verification and acceptance.


## DEC-055 — Administrator-controlled Client identity and sign-in methods (2026-12-22)

**Status: Confirmed by user.** An external Client does not have to use a Google account. The Administrator determines which sign-in identity is registered for each Client and assigns the Client role and applicable permissions to the corresponding PPCS user account.

Two identity/sign-in methods are required as supported design options:
1. **PPCS username and password** — a PPCS-managed account whose username/password credential is administered through the PPCS account lifecycle. The Administrator links/identifies that PPCS account as the Client and assigns its Client role and permitted access.
2. **Google account** — a Google identity linked to the PPCS user account by a server-verified Google identity process. The Administrator assigns the Client role and permitted access to that PPCS account.

The Administrator's action is the authoritative role/permission assignment. Neither possession of a Gmail address nor creation of a username/password account automatically grants Client access. No automatic role assignment, account merge or identity linking based solely on matching email addresses is permitted. A user must be authenticated by the registered method and resolve to the exact active PPCS User_ID before authorization. Role, project membership, feature/action permission, scope and account status remain separately enforced server-side on every protected request.

Credential and identity safeguards:
- Never store plaintext passwords, password hints, raw ID tokens, access/refresh tokens or private credentials in Sheets or source code.
- Username/password implementation must use a vetted password-storage approach with unique salts and a deliberately expensive password-hashing/KDF design; a fast unsalted digest or reversible encryption is not acceptable. Reset, lockout/rate-limit, session expiry, logout, revocation and audit requirements must be designed before implementation.
- Google identity must be verified from trusted server-side/runtime evidence; browser-supplied email or role is not proof. Email matching alone must not link accounts.
- A PPCS account may have one or more explicitly linked sign-in identities only through a verified, authorized and audited process. The two methods do not create duplicate user profiles or implicit privileges.
- The Web App deployment/access boundary and Apps Script execution identity must be proven compatible with both methods. The existing Google-account POC only demonstrates signed-in Google-account access under its tested configuration; it does not prove username/password-only access or anonymous Web App entry.

This decision confirms the required product behavior and supported identity choices; it does not claim either method is implemented or production-ready. WP-01 G03 must reassess zero-cost Google-native feasibility for both paths, particularly whether username/password-only Clients can reach the Web App and how server-side access to Sheets is safely performed without relying on the accessing user's Google identity. Do not silently drop either option. If a required path cannot be supported within the fixed zero-cost Google Apps Script/Sheets boundary, record a precise technical no-go and return the trade-off to the user; do not introduce another platform or incur cost.

No code, Google resource, account, workbook, deployment, production data, billing or paid service was changed or used by this decision. WP-01 remains OPEN; WP-02 remains gated by accepted WP-01 Exit Audit; WP-09 remains final integrated/live testing and acceptance.


## DEC-055 evidence addendum — working reference authentication program (2026-12-22)

The user confirmed from direct use of the previously supplied working Google Apps Script program that its Web App can be opened without signing into a Google account and that a person can sign in with a username/password when that account's credential information has been registered in the program's database. This is user-confirmed working-reference evidence, not a PPCS deployment or production test.

Source inspection of the supplied `Security.gs` and `index.html` confirms the reference implementation includes:
- a database-backed credential record associated with a PPCS-reusable user key (`User_ID`), with a username, per-account salt and password hash; plaintext passwords are not written to the credential row;
- a custom PBKDF2-style HMAC-SHA-256 derivation configured for 120,000 iterations, which requires independent security review before reuse and is not hereby approved as PPCS's final password-storage algorithm;
- failed-attempt counting and a temporary lock after five failed attempts, which require concurrency/rate-limit review;
- random bearer sessions, storing only a SHA-256 token digest, an eight-hour expiry, revocation and login audit events;
- a central API dispatcher and server-side authentication/authorization wrappers; and
- a Google Identity Services sign-in path that validates a Google ID token server-side.

The reference code is reusable evidence and a starting point, not a drop-in PPCS security implementation. Required adaptations remain: PPCS canonical `User_ID` and explicit identity-link records; Administrator-controlled Client classification and permissions; PPCS feature/action/project-scope enforcement; integration with the canonical PPCS database initializer and schema; and review of the browser-held `sessionStorage` bearer token, XSS exposure, password derivation, login throttling under concurrent requests, session lifecycle and Google identity verification. The reference Google path resolves the account by email; PPCS must not use email matching alone to link an identity and must use the approved verified identity-link process.

Google's official Apps Script deployment configuration supports `ANYONE_ANONYMOUS` access and `USER_DEPLOYING` execution. The user's successful no-Google-sign-in experience demonstrates the required access pattern in the reference program. For PPCS, this is the viable zero-cost deployment design to validate during WP-02 implementation; under deployer execution, the application must rely on its own database-backed session and authorization context, not assume the accessing person's Google email is available.

**WP01-G03 disposition: PASS — bounded zero-cost feasibility only.** The signed-in Google-account path is supported by the existing user-run synthetic POC. The username/password-only path is supported by the user's direct confirmation of the working reference program and source inspection. This closes the WP-01 feasibility question; it does not certify PPCS implementation, production security, live Google deployment, or end-to-end authorization. Transfer authentication/session implementation and security verification to WP-02. Preserve the original DEC-055 product requirement and all security safeguards. WP-01 remains OPEN pending its other gates and formal Exit Audit/user acceptance; WP-02 remains gated; WP-09 remains final integrated/live testing and acceptance.

No PPCS application code, Google resource, account, workbook, deployment, production data, billing or paid service was changed or used. No tests were run in this session. No cost incurred.


## DEC-056 — User acceptance of WP-01 Exit Audit and authorization to proceed (2026-12-22)

**Status: Accepted by user.** The user explicitly accepted the consolidated WP-01 Exit Audit submitted in section 70 of `docs/work-packages/WP-01_EXIT_AUDIT_TEMPLATE.md`. This acceptance closes WP-01 for its approved bounded architecture/database foundation, source/schema reconciliation, foundational integrity, zero-cost feasibility/design and dependency-transfer scope. WP-01 is CLOSED; WP-02 is authorized to start within its existing approved scope.

This acceptance is limited to the Exit Audit scope and evidence boundaries. It does not certify PPCS production security, application implementation, live Google deployment, runtime performance/concurrency, operational backup/restore, private Drive delivery, or final integrated behavior. The recorded risks and WP-02 carry-forwards remain binding. In particular, the Anyone-with-link Editor direct-Sheet-access risk remains accepted and must not be misrepresented as a security boundary; the Restricted-workbook RPC POC failure remains unresolved; and the synthetic backup/restore resource still requires separate explicit no-cost authorization before creation or rehearsal.

WP-02 begins with the bounded security/identity foundation and adaptation of the user's supplied working reference, not a rebuild. Its scope includes trusted PPCS identity/session handling, explicit verified Google identity links, username/password credential safeguards, Administrator-controlled Client roles and feature/action/project-scope authorization, protected external-link display, and the transferred manual backup/restore work after the trusted security foundation. Do not silently expand scope or repeat completed WP-01 audits. WP-09 remains reserved for final integrated/live testing, verification and acceptance.

All standing controls remain in force: Google Apps Script + Google Sheets + existing free Google Drive + GitHub Free only; zero additional cost; one programme branch (`development`); `main` untouched; no production deployment/data changes, Google resource/account/sharing changes, backup or restore without the applicable separate explicit authorization. No application code, Google resource or production data was changed by this acceptance record. No tests were run and no cost incurred.
