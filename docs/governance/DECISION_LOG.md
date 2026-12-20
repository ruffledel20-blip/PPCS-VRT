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
| DEC-006 | Use Google Apps Script, HTML/CSS/JavaScript and Google Sheets as the proposed initial stack | Proposed | Subject to security, quota, capacity and cost validation |
| DEC-007 | Use five initial roles: Administrator, Management, Project Lead, Team Member and Client | Proposed | Detailed permissions require WP-02 |
| DEC-008 | Reserve WP-09 for final integrated testing, live validation, verification and acceptance | Confirmed | Live testing and validation occur at the end only, after WP-01 through WP-08; earlier isolated non-live checks are permitted |
| DEC-009 | Complete a documented Work Package Exit Audit before advancing | Confirmed | Exceptions must be explicitly recorded |
| DEC-010 | Use only the `development` branch for all programme work | Confirmed | No parallel branches are to be created or used. The existing `main` branch is inactive and is not to be used for programme work. |
| DEC-011 | Use the proposed baseline approval transitions and separation of duties | Proposed | Draft: Project Lead submits; designated Management approver approves/rejects; submitter cannot approve own submission. Final authorization matrix requires WP-02 and user approval. |
| DEC-012 | Use straight-line working-day time-phasing for initial Planned Value, with leaf-level cost accounts | Proposed | PV is spread across inclusive baseline working days; EV is baseline cost × validated leaf physical progress; AC includes Actual transactions and approved linked signed adjustments. Subject to user/design approval and project suitability. |\n| DEC-013 | Use weighted progress entered at leaf work items and rolled up through immediate children only | Proposed | Positive sibling weights are required; missing/invalid weights produce Not calculable rather than an assumed equal weighting. Completed work is 100%; blocked work retains progress; approved cancellations are excluded from active roll-up. |\n| DEC-014 | Include only approved, linked signed adjustments in Actual Cost | Proposed | Adjustment must link to an Actual transaction in the same project/currency. Commitments and unapproved/rejected adjustments are excluded from AC. Finance approval permission remains to be defined. |

## Open decisions

- Final external Google identity verification and Apps Script execution model.
- Project and document access isolation for external Clients.
- Final project-to-portfolio cardinality and project lifecycle rules.
- Detailed role and project permission matrix, including baseline approver assignments.
- Whether straight-line PV time-phasing is acceptable for the initial version or projects require non-linear cost profiles.\n- Approval of leaf-entered weighted progress rules, including treatment of cancelled scope.\n- Approval of signed actual-cost adjustment workflow and the authorized approver.
- Expected user, project and record volumes.
- Final database columns, validation rules and backup approach.

Decisions marked Proposed must not be treated as approved implementation requirements until validated and accepted.
