# PPCS Work Package Control Register

**Last updated:** 2026-12-21

| WP | Scope | Current status | Exit condition |
|---|---|---|---|
| WP-01 | Architecture and database foundation | In progress | Architecture, schema, feasibility evidence and formal exit audit accepted |
| WP-02 | Security and user permissions | Not started | Identity, roles, project access and security controls accepted |
| WP-03 | Portfolio and project management | Not started | Portfolio/project functions and acceptance evidence complete |
| WP-04 | WBS and scheduling | Not started | Project → Module → Activity → Task → Sub-Task and schedule rules accepted |
| WP-05 | Gantt, progress and milestones | Not started | Visualization, progress calculations and milestone controls accepted |
| WP-06 | Project controls | Not started | Risks, issues, deliverables and change controls accepted |
| WP-07 | Administration and finance | Not started | Documents, reports, budgets and cost controls accepted |
| WP-08 | Governance and reporting | Not started | Audit, dashboards, exports and governance functions accepted |
| WP-09 | Final integrated testing, verification and acceptance | Reserved | End-to-end testing and user acceptance completed |

## Work package control rules

1. Do not start the next WP until the current WP exit audit is documented and accepted, unless an exception is explicitly recorded.
2. Every WP must have scope, deliverables, acceptance criteria, dependencies, test evidence and known defects/risks.
3. Component-level checks may be carried out during implementation.
4. WP-09 remains the final integrated testing, verification and acceptance stage.
5. Do not deploy to production or modify production data without explicit user authorization.
6. Do not introduce costs. If cost is unclear, pause and ask.

## WP-01 immediate deliverables

- Architecture baseline draft.
- Logical database schema draft.
- Technology, identity, capacity and zero-cost feasibility assessment.
- Security proof-of-concept plan and evidence.
- Formal WP-01 Exit Audit.

## Current blockers and dependencies

- External Google account identity verification must be proven with the selected Apps Script deployment model.
- Document access isolation for external Clients must be designed and tested.
- Expected data volume and concurrency need to be established before finalizing Google Sheets suitability.
- The database schema remains a draft pending workflow and access-control decisions.
