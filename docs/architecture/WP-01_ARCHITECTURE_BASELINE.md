# WP-01 — Architecture and Database Foundation

**Status:** Draft for design validation  
**Work package:** WP-01  
**Repository branch:** development  
**Production authorization:** Not granted

## 1. Purpose

Define a secure, maintainable and practical foundation for the Project Portfolio & Controls System (PPCS). The application should support project portfolio oversight, project delivery controls and controlled client visibility without unnecessary complexity.

## 2. Binding design principles

1. Zero additional operating cost. Use only services and tools confirmed to be usable without additional charges. Pause for user approval if a proposed service or action may incur a cost or its cost is unclear.
2. Do not deploy to production or change production data without the user's explicit authorization.
3. Preserve existing historical information and stable identifiers when importing or changing data. Do not silently correct or guess mappings.
4. Enforce identity and authorization on the server. Hiding a button or page is not security.
5. Keep development, testing and production data separate.
6. Keep the system understandable and avoid features that do not support the agreed project-management scope.
7. Record material decisions, changes, evidence and outstanding risks in the repository.
8. Complete a documented Work Package Exit Audit before advancing to the next work package.

## 3. Target work breakdown structure

The target hierarchy is:

**Project → Module → Activity → Task → Sub-Task**

Every child record must belong to its correct parent. Legacy naming encountered in any future source material is migration context only and must not redefine the target hierarchy.

## 4. Proposed application architecture

| Layer | Proposed technology | Responsibility |
|---|---|---|
| User interface | HTML, CSS and JavaScript | Pages, forms, tables, dashboards and visual feedback |
| Application services | Google Apps Script | Business rules, validation, authorization and calculations |
| Data access | Google Apps Script services | Controlled reading and writing of application records |
| Initial data store | Google Sheets | Structured records and reference data |
| Document storage | Google Drive | Project files, subject to separately validated access controls |
| Source control | GitHub | Versioned source code, design records and change history |

This is a proposed architecture, not a completed security or capacity validation.

## 5. Authentication and access model

The user has confirmed that internal and external Clients may use their own Google accounts.

Proposed access flow:

1. A user signs in using a Google identity flow.
2. The server verifies the identity credential using Google's documented verification requirements.
3. PPCS resolves the verified account to an active user record.
4. PPCS checks the user's role and project-specific membership.
5. Each server operation checks permission for the requested action and record.
6. Denied access is logged where appropriate without exposing protected data.

### Mandatory security proof-of-concept

Before accepting this architecture, demonstrate that the chosen Apps Script deployment arrangement can securely identify external Google-account users and enforce project-specific authorization.

Do not assume that Apps Script's active-user email is available in every deployment arrangement. Do not trust a user-supplied email address as identity proof. Do not create a homemade password system or store plaintext passwords.

If the proof-of-concept cannot meet the requirements using a verified zero-additional-cost approach, stop and present alternatives before implementation.

## 6. User-confirmed roles and access direction

- **Administrator:** configures roles, feature/tab availability and user-level access. All permissions remain subject to server-side checks and audit history.
- **Management:** global view across portfolios and projects; read-only by default.
- **Project Team Lead:** manages assigned projects and may create, add, edit, delete, archive, review and approve records within explicitly granted authority.
- **Project Team Member:** may log and submit permitted updates and edit submitted records only while they remain unapproved. Approved records require a controlled correction/revision process.
- **Client:** view-only access to features/tabs and records explicitly selected by the Administrator.

Users may hold multiple roles if conflict handling is safe. Effective access must account for role permissions, individual-user settings, project membership and record-level restrictions. Explicit denial takes precedence. Hiding a tab is never sufficient security; every server operation must enforce authorization. Project Lead authority is limited to assigned projects, not global by default.

## 7. Core application capabilities

The first implementation should focus on:

- Portfolio and project registers
- Project setup and project membership
- WBS hierarchy and task ownership
- Schedule dates, dependencies and milestones
- Progress updates and history
- Baselines and schedule variance
- Risks, issues and actions
- Deliverables and review status
- Budget and actual-cost tracking, where enabled
- Project reporting and dashboards
- Document references and controlled client visibility
- Audit history and role-based access

Detailed scope and acceptance criteria are to be baselined in the relevant work package records.

## 8. Calculations and controls

The system must support selectable progress calculation methods rather than force one method on every project. Required candidates include duration-based, quantity-based, manually entered percentage, manually assigned weighted percentage and automatically weighted roll-up. Each method must define its inputs, formula, applicability, rounding, missing-data handling and history. Mixed methods across hierarchy levels require an explicit roll-up rule. Parent/child work must never be double-counted; missing required weights must result in Not calculable, not assumed equal weights.

Core financial controls should distinguish approved budget/baseline, actual expenditure, committed expenditure and forecast final expenditure. Show cost variance and performance indicators only when the necessary inputs are valid. PV, EV, AC, SV, CV, SPI and CPI remain candidates subject to confirmation of method suitability. Currency must be consistent and explicit. No calculated value silently replaces an approved baseline or source value.

## 9. Technical constraints to validate

- Apps Script execution quotas and execution-time limits.
- Spreadsheet size, concurrent access, locking and performance.
- Identity verification for external Google accounts.
- OAuth consent and authorization requirements.
- Document access isolation for external Clients.
- Backup and recovery procedures.
- Browser compatibility and accessibility.
- Whether every dependency and service can be used without additional cost.

Avoid loading a large third-party library from a public CDN as a mandatory runtime dependency unless availability, security and zero-cost use are confirmed. Prefer a small, maintainable interface and locally controlled dependencies where feasible.

## 10. Work package sequence

WP-01 Architecture and database foundation  
WP-02 Security and user permissions  
WP-03 Portfolio and project management  
WP-04 WBS and scheduling  
WP-05 Gantt, progress and milestones  
WP-06 Project controls  
WP-07 Administration and finance  
WP-08 Governance and reporting  
WP-09 Final integrated testing, verification and acceptance

Component-level checks may occur during development. Final integrated testing and acceptance remain in WP-09.

## 11. WP-01 exit requirements

WP-01 cannot be closed until the following are evidenced and audited:

- Architecture and technology decisions documented.
- Database schema and relationship rules documented.
- Identity and authorization approach proven feasible for external Google accounts.
- Zero-cost feasibility and quota constraints reviewed.
- Data integrity, backup and recovery approach documented.
- WP-01 deliverables and acceptance criteria reviewed.
- Defects, risks and dependencies recorded with dispositions.
- User approval recorded where required.
- Formal WP-01 Exit Audit documented.

## 12. Current open risks

| ID | Risk | Required response |
|---|---|---|
| R-01 | External Google identity may not be available through the selected Apps Script execution mode | Complete a security proof-of-concept before finalizing the authentication design |
| R-02 | Google Sheets may become a performance or concurrency bottleneck | Define expected data volume and test access patterns before production use |
| R-03 | Drive file permissions may expose documents beyond the intended project audience | Design and test document access separately from spreadsheet permissions |
| R-04 | Quotas or third-party dependencies may constrain features | Maintain a zero-cost and quota register; avoid unverified dependencies |
| R-05 | Public repository visibility exposes source code and documentation publicly | Never commit credentials, tokens, private client data or production records |

## 13. Selectable progress methods and configurable permissions

WP-01 now has dedicated design specifications:
- `docs/architecture/PROGRESS_CALCULATION_FRAMEWORK.md` defines duration, quantity, manual percentage, manually weighted and automatically weighted methods, mixed-method rules, method versioning and calculation history.
- `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md` defines Administrator-configurable feature/action access per user, reusable role templates, scoped overrides, deny precedence and mandatory server-side safeguards.

The design direction is to let Administrators configure both feature visibility and individual actions for each user. The detailed feature/action catalogue and full permission matrix remain to be finalized and implemented in WP-02.

## 14. Approval state

This document is an initial design baseline for review. It does not authorize production deployment, paid services, or irreversible changes. Open security and feasibility items must be resolved before the relevant design decisions are marked approved.


## 16. Calendar and scheduling design extension (proposed)

The detailed project calendar and scheduling specification is in `PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md`. It defines explicit project calendars, version retention, time-zone/date-only conventions, whole working-day durations, FS/SS/FF/SF dependency constraints, non-negative working-day lag, cycle prevention, derived parent dates, controlled rescheduling after calendar changes, and baseline snapshots. Under DEC-032, within a project the directed predecessor type/ID + successor type/ID + Relationship_Type is unique regardless of Lag_Days; lag changes update the existing dependency, reverse direction is distinct, and cycle-producing edges are rejected. Application enforcement and synthetic verification remain pending. Critical-path calculation and advanced scheduling are deferred until separately designed and verified. Other unapproved scheduling conventions remain proposed.



## 17. Platform and identity feasibility gate (research update)

See docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md. Official Google documentation confirms that owner-executed web apps may not expose active-user email and accessing-user execution operates under the visitor's authority. Google ID tokens require server-side signature, issuer, audience and expiry verification, and the stable sub claim is the account key. Therefore the proposed Apps Script execution mode and external-user authentication remain unapproved. Do not use tokeninfo as a production shortcut or share the central spreadsheet/Drive folder with Clients. A synthetic isolated proof is required before architecture approval.


## 18. Document access isolation (proposed; feasibility not proven)

The document-access design is recorded in `docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md`. Google Sheets is proposed to hold document metadata, immutable version references and append-only access events; Google Drive holds file contents. A Drive file ID is only an internal locator and must never grant access by itself.

Every document operation must be authorized on the server against verified user status, project membership, Administrator-configured feature/action permissions, confidentiality class, explicit Client_Visible setting and document lifecycle. Clients remain view-only and must have active membership in the exact project. Drive files and folders must not be public or broadly shared with Clients. The browser must not receive reusable owner credentials or unrestricted Drive URLs.

**Blocking limitation:** Secure external identity and authenticated server-mediated file delivery have not been proven for the proposed Apps Script deployment model. Do not assume that owner-executed Apps Script can both access private central Drive files and reliably identify external visitors. Do not assume that accessing-user execution can safely access owner-controlled central files. A synthetic isolated POC is required. If secure delivery cannot be proven at zero additional cost, stop and present alternatives; do not weaken the access boundary.

DOC-SEC-01 through DOC-SEC-15 are design-level scenarios only, not executed tests. WP-01 remains open; WP-09 remains the final integrated/live validation stage.

## 19. User account and permission data boundary (proposed)

The logical user data model separates the PPCS profile (Users), verified external sign-in identity (User_Identities), account lifecycle history (User_Status_History), project membership (Project_Members), role assignment (User_Roles) and individual permission overrides (User_Permission_Overrides). Project_Members must not contain Role_ID. A user may belong to a project while awaiting explicit role/permission configuration, but no applicable permission means access is denied. Email is contact information and is not a permanent identity key or proof of authentication. Account linking by matching email alone is prohibited. No password, raw identity token, access token, refresh token or secret is stored in Sheets. The data model is proposed; secure identity and session revocation remain unproven and AC-28 is Pending.


## 20. Canonical database schema reconciliation (proposed)

The database inventory and supporting dictionaries are being reconciled before implementation. Canonical document storage uses Project_Documents, Document_Versions and Document_Access_Events; the older compact Project_Documents definition is superseded. Canonical progress inputs/results use Progress_Observations and Progress_Calculation_History; the compact Progress_History table is superseded. Project_Calendars is versioned and includes time zone/effective/status fields. Dependencies use non-negative whole working-day Lag_Days. User roles, feature/action catalogues, permission catalogues and user-level overrides are explicit logical entities. See DATABASE_SCHEMA.md and DATA_DICTIONARY.md. AC-30 remains Pending until the full field-level reconciliation is reviewed.


## 21. Project-controls schema alignment (proposed)

The canonical schema inventory now aligns its key fields for Risks, Issues, Deliverables, Deliverable_Reviews, Change_Requests, Budgets, Cost_Transactions and Project_Reports with the project-controls data dictionary. Milestones and Backup_Events have explicit field-level dictionary definitions. These are logical design specifications only. Baseline approval authority remains an open governance decision; no role is granted approval authority solely by role name or Administrator status.


## 14. Sheets capacity and concurrency gate

Google Sheets remains a candidate data store only. Its current 20-million-cell spreadsheet ceiling is a hard limit, not an approved PPCS operating target. The Sheets API has per-minute quotas and payload/timeout constraints; Apps Script has execution and simultaneous-run limits. The system must use bounded batch operations, server-side pagination, short critical-section locks, idempotent journaled multi-sheet operations and recovery handling. Direct user edits to underlying sheets are prohibited because they bypass application controls. No maximum user/project/record count is approved. The platform is not accepted until isolated synthetic capacity and interrupted-write recovery evidence exists. See docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md and docs/governance/COST_AND_RESOURCE_REGISTER.md.


## 15. Workload sizing and synthetic capacity evidence

The workload model and test sequence are defined in docs/architecture/WP-01_SYNTHETIC_WORKLOAD_AND_CAPACITY_TEST_PLAN.md. Low, expected and peak workload values must be explicitly supplied or approved; do not infer supported user/project/record limits from Google's published product ceilings. Row/cell estimates must use the canonical schema and include retained history, audit, approval, backup, document-version and operation-recovery records. Capacity evidence must be collected in a separate synthetic Apps Script project, spreadsheet and Drive folder. No such test has yet been run. AC-32 remains Pending.


## 16. Multi-step operation journal

The proposed Operation_Journal and append-only Operation_Events tables support idempotency, detection of partial multi-sheet operations and controlled recovery. They do not provide database transaction atomicity. Every operation must use server-allowlisted operation and step codes, server-verified actor/scope, unique idempotency keys, post-write validation and explicit recovery states. A completed operation must not be applied again; conflicting intent under the same key is rejected. Recovery must be idempotent and must not overwrite newer unrelated changes. See DATABASE_SCHEMA.md and DATA_DICTIONARY.md. AC-33 remains Pending until isolated synthetic interruption/retry/recovery evidence exists.


## 17. Identity and document-delivery gate — current feasibility position

See `docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md`. Google Identity Services requires server-side signature verification with rotating keys, audience, issuer and expiry validation; use `sub`, not email, as the stable identity. GIS also documents CSRF validation. Apps Script's documented web-app request event does not document general incoming-header access, so the standard CSRF flow must be proven in an isolated POC before any authentication design is accepted.

Neither Apps Script execution mode is approved: owner execution may not expose visitor email, while user execution runs under visitor authority and does not itself provide secure central owner-data access. ContentService is text-based; a bounded Base64 string via authenticated `google.script.run` is only a small-file transfer experiment. No document download architecture is approved until authentication, session revocation, server-side authorization, private Drive access and transfer behavior pass synthetic tests. AC-24, AC-25, AC-27 and AC-28 remain Pending.


## Web App availability and database sharing preference (proposed; not approved for production)

The user prefers a Web App that can be opened by anyone with its link and is willing to set the Google Sheets database to **Anyone with the link — Editor**, without intentionally giving the spreadsheet link to application users. This is a distribution preference, not proof of identity or authorization.

The design must distinguish:
1. **Web App availability:** a visitor may open the application URL.
2. **PPCS authentication:** the server must establish the visitor's verified identity before returning protected data.
3. **PPCS authorization:** every read/write must be checked against current user status, project membership, feature/action permission and record scope.
4. **Database sharing:** a link-editable spreadsheet creates a separate direct-access route for anyone who obtains its URL. Such a person can bypass application controls and alter data directly.

The spreadsheet URL must not be intentionally distributed to users or exposed in the UI, client-side source, responses or logs. However, URL secrecy is not a security boundary. The user preference is recorded for assessment; it is not an approval to change actual sharing settings or a production security acceptance. Keep the real database unchanged during WP-01. Any demonstration of the direct-edit consequence must use an isolated synthetic spreadsheet and must not incur cost.

This preference does not apply to Drive project documents. Drive files and folders remain private unless a separate, explicit design and authorization decision is approved.
## Apps Script Web App access level — technical distinction (research update, 2026-12-21)

Google's deployment configuration defines separate access and execution settings. The access setting has two materially different public-facing choices:
- `ANYONE`: any logged-in Google user may open/run the Web App.
- `ANYONE_ANONYMOUS`: any visitor may open/run the Web App, whether signed in to Google or not.

The execution setting is separate:
- `USER_DEPLOYING`: code executes with the deploying user's authority.
- `USER_ACCESSING`: code executes with the visitor's authority.

Neither access choice grants PPCS record permissions. The application must authenticate the visitor using a verified mechanism and authorize every protected operation server-side. In particular, do not use the Apps Script owner's effective identity as the visitor's identity, and do not assume `Session.getActiveUser().getEmail()` is available in an owner-executed external-user web app.

**Open design point:** The user's "anyone with the link" preference does not yet establish whether the desired Web App entry gate is any logged-in Google user or anonymous visitors too. Preserve both as options for isolated feasibility assessment; do not select or deploy one by assumption. Any proof must use synthetic resources and existing free capacity only. No production deployment or sharing change is authorized.

## Initial scheduling conventions — DEC-033 (2026-12-21)

The initial scheduling design is governed by DEC-033: inclusive whole-working-day durations; rejection of planned dates on non-working days without automatic shifting; one active Project calendar version for new planning; FS/SS/FF/SF dependencies with zero or positive whole-working-day lag; dependency changes never silently move successor dates and require an authorized explicit rescheduling confirmation after impact is shown; parent dates derived from immediate children with duration as the overall working-day span; and critical-path calculations deferred until the basic scheduling engine is implemented and verified.

This is a confirmed business-design baseline, not evidence of working software. The application must enforce these rules server-side, retain calendar-version references and audit authorized rescheduling. Schedule-engine implementation and verification remain open; WP-09 remains the final integrated/live testing and acceptance stage.


## Pure schedule helper preparation — DEC-033 (2026-12-21)

`ScheduleRules.gs` provides pure helpers for schedule validation/date calculation, dependency constraint impact assessment and parent schedule roll-up. Its offline Node.js harness passed 31 synthetic cases. It is not connected to Sheets or a Web App and does not authenticate, authorize, persist, lock, audit or move dates. The trusted adapter must resolve the calendar version and derive Project_ID and schedule endpoints from authoritative server records.

Before integration, reconcile the schema gap: Tasks/Sub_Tasks do not persist Planned_Duration; Modules/Activities do not persist planned dates. Do not add columns or persist derived parent values without schema reconciliation and approval. Apps Script compatibility and Google integration remain unverified; WP-09 remains the only live/integrated acceptance stage.


**Schedule persistence recommendation:** Avoid expanding the live schema if possible. Derive Task/Sub_Task duration from the existing planned dates, calculate Module/Activity summaries from immediate children, and use the existing Baseline_Items.Planned_Duration for approved snapshots. No new fields are approved by this helper work; this remains a technical recommendation pending implementation review.
