# PPCS Work Package Control Register

**Last updated:** 2026-12-21

| WP | Scope | Current status | Exit condition |
|---|---|---|---|
| WP-01 | Architecture and database foundation | In progress — design documents drafted; validation evidence outstanding | Architecture, schema, feasibility evidence and formal exit audit accepted |
| WP-02 | Security and user permissions | Not started | Identity, roles, project access and security controls accepted |
| WP-03 | Portfolio and project management | Not started | Portfolio/project functions and acceptance evidence complete |
| WP-04 | WBS and scheduling | Not started | Project → Module → Activity → Task → Sub-Task and schedule rules accepted |
| WP-05 | Gantt, progress and milestones | Not started | Visualization, progress calculations and milestone controls accepted |
| WP-06 | Project controls | Not started | Risks, issues, deliverables and change controls accepted |
| WP-07 | Administration and finance | Not started | Documents, reports, budgets and cost controls accepted |
| WP-08 | Governance and reporting | Not started | Audit, dashboards, exports and governance functions accepted |
| WP-09 | Final integrated testing, live validation and acceptance | Reserved — final stage only | End-to-end live testing, validation, verification and user acceptance completed |

## Work package control rules

1. Do not start the next WP until the current WP exit audit is documented and accepted, unless an exception is explicitly recorded.
2. Every WP must have scope, deliverables, acceptance criteria, dependencies, test evidence and known defects/risks.
3. Design reviews, code reviews and isolated non-live checks may be carried out during earlier WPs; these do not constitute live testing or final validation.
4. **Live testing and validation must happen at the end, in WP-09 only**, after WP-01 through WP-08 have been completed and their exit audits accepted. WP-09 is reserved for final integrated/live testing, verification and user acceptance.
5. **Use only one programme branch: `development`.** All programme documents and source-code work must be made on this branch. Do not create, use or maintain parallel branches. The existing `main` branch is inactive and must not be used for programme work.
6. Do not deploy to production or modify production data without explicit user authorization.
7. Do not introduce costs. If cost is unclear, pause and ask.

## WP-01 deliverables

- Architecture baseline draft: `docs/architecture/WP-01_ARCHITECTURE_BASELINE.md`.
- Logical database schema draft: `docs/database/DATABASE_SCHEMA.md`.
- Core data dictionary: `docs/database/DATA_DICTIONARY.md`.
- Project controls and finance data dictionary: `docs/database/PROJECT_CONTROLS_DATA_DICTIONARY.md`.
- External Google sign-in proof-of-concept plan: `docs/security/SECURITY_POC_PLAN.md`.
- Zero-cost and resource register: `docs/governance/COST_AND_RESOURCE_REGISTER.md`.
- Backup and recovery design: `docs/governance/BACKUP_AND_RECOVERY_DESIGN.md`.
- Formal WP-01 Exit Audit template: `docs/work-packages/WP-01_EXIT_AUDIT_TEMPLATE.md`.

## WP-01 outstanding work

- External Google account identity verification must be proven with the selected Apps Script deployment model.
- Document access isolation for external Clients must be designed and tested.
- Expected data volume and concurrency need to be established before finalizing Google Sheets suitability.
- Portfolio/project cardinality and ownership rules require approval.
- Baseline approval roles and the proposed separation of duties require a final permission design and user approval.
- The proposed straight-line working-day Planned Value method and project-calendar boundary rules must be confirmed as suitable for the intended project types.
- Leaf-only progress entry, weighted immediate-child roll-ups, missing-weight handling and cancelled-scope treatment require approval; illustrative non-live calculation examples are now documented, but have not been independently verified.
- Actual Cost adjustment rules (signed, linked, approved adjustments; commitments excluded) and the authorized approver permission require approval; an illustrative non-live arithmetic example is documented.
- Backup frequency, retention and recovery objectives require confirmation and safe test evidence.
- Final WP-01 exit audit and user acceptance remain outstanding.

**Gate:** WP-01 remains open. WP-02 must not be marked started until the WP-01 Exit Audit is completed and accepted, except for explicitly documented preparatory analysis that does not bypass the gate.
