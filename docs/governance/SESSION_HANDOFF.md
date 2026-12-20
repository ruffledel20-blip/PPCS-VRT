# PPCS Session Handoff

**Last updated:** 2026-12-21  
**Only programme branch:** development  
**Current work package:** WP-01 — Architecture and Database Foundation  
**Overall status:** Design in progress; no exit approval

## 1. Repository state

Repository: https://github.com/ruffledel20-blip/PPCS-VRT

- `development`: the only branch to be used for all programme documents and source-code work.
- `main`: existing inactive branch; do not use it for programme work or create parallel branches.
- The repository still lists both branches; no branch was deleted or renamed.
- Application deployment: none.
- Production data access or changes: none.
- Paid services activated: none.

## 2. Design documents added or refined

- Architecture baseline.
- Logical database schema, including Baseline_Items and Baseline_Approvals, proposed approval transitions and proposed EVM rules.
- Core data dictionary, including baseline snapshot fields and initial PV/EV/AC/SV/CV/SPI/CPI definitions.
- Project controls and finance data dictionary.
- External Google sign-in security proof-of-concept plan.
- Zero-cost and resource constraint register.
- Backup and recovery design.
- WP-01 Exit Audit template, updated with baseline, approval and EVM acceptance criteria.
- Work package control register and decision log.

## 3. Confirmed programme requirements

- Support internal and external Clients using their own Google accounts.
- Target hierarchy: Project → Module → Activity → Task → Sub-Task.
- Strict zero-additional-cost policy.
- No production deployment or data changes without explicit user authorization.
- Preserve stable IDs and historical records.
- Document a Work Package Exit Audit before advancing to the next WP.
- Live testing and validation take place only at the end in WP-09, after WP-01 through WP-08 have passed their exit gates. Earlier isolated non-live checks are permitted.
- Use only the `development` branch; do not create or use parallel branches.

## 4. WP-01 progress in this session

1. Rechecked the repository and confirmed the programme branch head and current branch list.
2. Defined proposed baseline status transitions: Draft → Submitted → Approved/Rejected, with Submitted → Withdrawn; rejected and withdrawn versions are terminal.
3. Proposed separation of duties: Project Lead submits; designated Management approver decides; submitter cannot approve their own baseline. This remains subject to WP-02 permission design and user approval.
4. Defined a proposed straight-line working-day PV allocation method using the approved project calendar.
5. Defined initial EVM formulas: EV = baseline cost × validated physical progress; AC = eligible actual-cost transactions; SV = EV − PV; CV = EV − AC; SPI = EV/PV; CPI = EV/AC, with zero-denominator handling.
6. Added a rule to budget only leaf-level cost accounts, avoiding parent/child double counting.
7. Defined proposed progress entry at leaf work items, weighted roll-ups through immediate children, and explicit handling for missing weights, blocked work and approved cancellations.
8. Clarified proposed project-calendar boundaries for PV, including inclusive working days, same-day activities and rejection of invalid non-working-day dates.
9. Defined proposed actual-cost adjustments as signed, linked to an original Actual transaction, and included in AC only after approval; commitments and unapproved adjustments remain excluded.
10. Added project calendar and holiday data definitions, and documented non-live weighted-progress and Actual Cost adjustment examples.\n11. Updated the decision log, WP-01 exit audit and work package register. Proposed rules remain unapproved.

## 5. Remaining WP-01 work

1. Obtain user/design confirmation of baseline approval authority and transition rules.
2. Confirm whether straight-line PV is appropriate for the intended project types or whether non-linear time-phased profiles are required.
3. Finalize portfolio/project ownership and cardinality.
4. Prove external Google identity verification and server-side project authorization with synthetic accounts.
5. Validate Apps Script quotas, Sheets capacity and concurrent writes through non-live feasibility checks.
6. Resolve Drive document access isolation for external Clients.
7. Confirm backup frequency, retention and recovery objectives; prepare safe recovery evidence.
8. Approve the proposed progress roll-up and actual-cost adjustment rules; define the finance-adjustment approver permission.
9. Complete and obtain acceptance of the formal WP-01 Exit Audit.

## 6. Security and implementation caution

The external Google sign-in approach remains unproven. Do not implement a production authentication flow based only on an assumed Apps Script active-user email value. Do not trust browser-supplied email, role or project access. Do not store passwords or identity tokens in Sheets or repository files.

## 7. Next recommended activity

Continue WP-01 by checking schema consistency, documenting non-live progress/PV/AC examples, and resolving remaining portfolio, identity, capacity, document-isolation and backup questions. Do not start WP-02 before the WP-01 exit audit is completed and accepted. Do not conduct live testing or final validation before WP-09.

## 8. Source code delivery

No application source files have been generated yet. Begin source-code work when the foundational schema and security design are sufficiently stable. Deliver complete functional files with plain-language setup instructions and synthetic test data.
