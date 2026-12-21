# Project Portfolio & Controls System (PPCS)

A project portfolio and project controls web application designed to support practical project management, monitoring, reporting, and client visibility.

## Development principles

- **Zero additional cost:** use free tools and services only. Do not introduce paid subscriptions, paid hosting, paid APIs, or chargeable services.
- **No production changes without authorization:** development and testing must remain separate from production.
- **Security first:** verify user identity and enforce permissions on the server, not only in the user interface.
- **Preserve records:** retain stable record identifiers and historical information; never silently alter or guess source data.
- **Simple and usable:** implement practical project-management controls without unnecessary complexity.
- **Controlled delivery:** complete and document each Work Package Exit Audit before advancing to the next work package.

## Target work breakdown hierarchy

**Project → Module → Activity → Task → Sub-Task**

This is the target application hierarchy. Legacy terminology, if encountered in source material, is migration context only.

## Proposed technology

- Google Apps Script — application backend
- HTML, CSS and JavaScript — user interface
- Google Sheets — initial data store, subject to capacity and concurrency validation
- Google Drive — project document storage, subject to access-control validation
- GitHub — source control and development documentation

Technology choices remain subject to security, quota, feasibility, and zero-cost validation.

## Key design specifications

- `docs/architecture/PROGRESS_CALCULATION_FRAMEWORK.md` — selectable duration, quantity, manual-percentage, manually weighted and automatically weighted progress methods.
- `docs/architecture/WP-01_PROGRESS_CALCULATION_VERIFICATION_CASES.md` — synthetic expected results and edge cases for progress calculations (design-level, not application test evidence).
- `docs/security/ADMINISTRATOR_PERMISSION_MODEL.md` — Administrator-configurable feature visibility and action permissions per user, with role templates and server-side enforcement.
- `docs/database/DATA_DICTIONARY.md` and `docs/database/DATABASE_SCHEMA.md` — logical data structures for progress calculations and access control.

## Work package sequence

- WP-01 — Architecture and database foundation
- WP-02 — Security and user permissions
- WP-03 — Portfolio and project management
- WP-04 — WBS and scheduling
- WP-05 — Gantt, progress and milestones
- WP-06 — Project controls
- WP-07 — Administration and finance
- WP-08 — Governance and reporting
- WP-09 — Final integrated testing, verification and acceptance

Component-level development checks may occur during earlier work packages. WP-09 is reserved for final integrated testing and acceptance.

## Repository control

- Use only the existing `development` branch for all programme documentation and source-code work.
- The existing `main` branch is inactive and must not be used for programme work. Do not create, use, merge into, rename or delete branches unless the user explicitly changes this instruction.
- No deployment to a production environment is authorized by repository setup.

## Confirmed design direction

- One organization may contain multiple portfolios; portfolios may contain multiple projects.
- Support selectable progress methods, including duration-based, quantity-based, manually entered percentage, manually assigned weighting and automatic weighted roll-up. Formula details and mixed-method rules are being finalized in WP-01.
- Include practical financial controls: approved budgets/baselines, actual expenditure, commitments, forecast final expenditure and valid cost variance/performance indicators.
- Clients are view-only and can see only tabs/features and records explicitly selected by the Administrator. Feature visibility must be backed by server-side authorization.
- The intended application owner is a personal Google account, subject to security, recovery, isolation and zero-cost feasibility checks.
- Project Leads manage assigned projects within granted authority; Management has global read-only view by default; Team Members can log/submit and edit records before approval; Administrators configure role and user-level access.
- Project calendars support configurable working days and holidays, with historical versions retained for approved baselines.
- The user initiates backup and recovery manually; restoration is first verified in a separate test location.

See `docs/governance/USER_DESIGN_DECISIONS_2026-12-21.md` for the full decision record and safeguards.

## Current status

The repository contains the reconciled 46-table / 465-column database foundation and source-only setup initializer. **WP-01 is closed following the user's accepted Exit Audit (2026-12-22). WP-02 is in progress and currently paused at the end of the 2026-12-22 session**, after repository-wide inventory, bounded scope definition and initial security-method research. Production session lifecycle and full permission enforcement remain WP-02 work. No PPCS production deployment or production data changes have been made. Resume from `docs/governance/SESSION_HANDOFF.md` section 74 and `docs/security/WP-02_SECURITY_IMPLEMENTATION_PLAN.md`.


## Calendar and scheduling design

`docs/architecture/PROJECT_CALENDAR_AND_SCHEDULING_DESIGN.md` records the proposed project calendar, working-day date calculations, dependency rules, calendar versioning and baseline preservation. WP-01's accepted closure does not itself approve every later scheduling behavior for implementation; detailed WBS/scheduling rules remain within the bounded WP-04 scope and must pass that package's review and Exit Audit. Its synthetic examples are design checks, not executed application tests.



## External identity and platform feasibility

The Google-native stack is fixed by DEC-052. The user-run synthetic native identity/shared-database POC supports the bounded Apps Script identity and Anyone-with-link Editor access path for the tested accounts. The Restricted-workbook rerun failed at the RPC layer and is not a pass. This does not prove production session lifecycle, permission enforcement or secure central Drive document delivery; those remain separately gated. See docs/security/WP-01_IDENTITY_AND_DOCUMENT_DELIVERY_FEASIBILITY.md and docs/security/WP-01_PLATFORM_AND_IDENTITY_FEASIBILITY.md. No production deployment or production identity implementation has been performed.


## Document access isolation design

`docs/security/WP-01_DOCUMENT_ACCESS_ISOLATION_DESIGN.md` defines the document metadata and revision model, explicit Client visibility, server-side authorization for every document operation, private Drive storage and synthetic security scenarios. WP-01's bounded architecture/design exit has since been accepted; secure external identity and authenticated file delivery remain unproven and are WP-02 carry-forwards. This design does not establish that the controls are implemented or tested.

## User and permission database

The proposed database separates PPCS user profiles, verified external identity links, account status history, project membership, role assignments and per-user feature/action overrides. Email is contact information, not the permanent identity key. Project membership is separate from role assignment. The detailed model is documented in `docs/database/DATABASE_SCHEMA.md` and `docs/database/DATA_DICTIONARY.md`; secure external identity and session revocation remain unproven.


## Database design reconciliation

The WP-01 database schema and data dictionary reconciliation was completed as part of the accepted WP-01 foundation. Duplicate document and progress-history definitions were retired in favor of versioned document records and progress observation/calculation history. Calendar versions, whole-working-day dependency lag and Administrator-configurable permission entities are recorded in the design baseline. See `docs/database/DATABASE_SCHEMA.md` and `docs/database/DATA_DICTIONARY.md`. The approved design baseline does not imply that the database has been initialized in Google Sheets or that application workflows are implemented.


## Initial source code — database foundation

`SetupDatabase.gs` provides `previewDatabaseSetup()`, `setupDatabase()` and `verifyDatabaseSchema()` for the current 46-table / 465-column development database layout. The initializer creates a separate development spreadsheet only when the user manually runs it, stores its ID in Script Properties, preserves existing rows and unexpected tabs, and stops on header mismatches. In accordance with DEC-040, it is designed to configure and verify **Anyone with the link — Editor** on the specifically marked development spreadsheet only. It does not deploy the Web App, add sample data, change Drive document/folder sharing or access production records.

**Status:** source prepared in the `development` branch; not executed in Apps Script. No Google spreadsheet or other Google resource has been created by this repository change. An older 444-column workbook must not be passed to the revised initializer until the approved backup-first migration is completed. The schema is the accepted WP-01 development design baseline, not a production database or evidence of live initialization.


## Progress configuration source components

The repository now contains pure progress calculation/configuration helpers and a source-only orchestration service:
- `ProgressRules.gs`, `ProgressConfigurationRules.gs`, `ProgressConfigurationWriteRules.gs` and `ProgressConfigurationRecoveryRules.gs` contain calculation, configuration resolution, write planning and recovery classification rules.
- `ProgressConfigurationService.gs` coordinates a protected write through injected identity, authorization, lock, repository, audit, clock and ID interfaces. It has no Google API adapter and fails closed when trusted adapters are absent.
- Synthetic harnesses are under `poc/progress` and `poc/progress-configuration`. The service's 17 synthetic cases passed in an isolated JavaScript runtime; Node CLI and Apps Script/Sheets integration remain untested.

The service is not ready for real data or protected writes. Native external-user identity/data-access feasibility and actual authorization, lock and repository adapters remain unresolved. No Google resource or deployment has been created.


## Generic record validation foundation

`RecordValidationRules.gs` provides a pure reusable record-shape/type validator for future server-side table services. Its server-owned field specifications can define required/optional fields, scalar types, numeric/text bounds, enum values and date/timestamp formats. It rejects unknown fields and does not coerce or normalize values. It is not a complete database integrity service: foreign keys, authorization, composite uniqueness, workflow, locking, persistence and audit remain separate work. See `docs/database/RECORD_VALIDATION_CONTRACT.md`. Its 39 synthetic cases passed in an isolated JavaScript V8 run; Apps Script/Sheets integration remains untested.


## Portfolio and Project field rules

`PortfolioProjectFieldRules.gs` defines the initial server-owned field specifications for Portfolio and Project records and validates the documented Project date order. It composes the generic `RecordValidationRules.gs` helper. It does not yet perform trusted foreign-key lookups, active-user/member checks, uniqueness checks, authorization or database writes. Its 18 synthetic cases passed in isolated JavaScript V8 execution; Apps Script/Sheets integration remains untested.


## Portfolio and Project candidate integrity

`PortfolioProjectReferenceRules.gs` validates active Portfolio owners and active same-project Project Manager membership. `PortfolioProjectValidationRules.gs` composes these checks with field rules, Project-to-Portfolio existence, portfolio-scoped Project_Code uniqueness and create/update ID integrity. Project Manager membership is not a permission grant; the calling service must separately authorize actions. These helpers are pure and do not read/write Sheets, lock, or audit. Their synthetic cases are documented in `docs/database/RECORD_VALIDATION_CONTRACT.md`.


## Session pause — 2026-12-22

The programme is paused at the user's request after WP-01 acceptance and the initial WP-02 repository/design assessment. WP-01 is closed; WP-02 remains in progress but no authentication implementation or schema change has been made. The next session should resume from the WP-02 handoff and resolve the remaining KDF, Google identity verification and minimal schema design questions before writing security code. See `docs/governance/SESSION_HANDOFF.md` section 74. All zero-cost, single-`development`-branch and no-production-change controls remain binding.
