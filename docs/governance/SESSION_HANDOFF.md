# PPCS Session Handoff

**Last updated:** 2026-12-21  
**Only programme branch:** development  
**Current work package:** WP-01 — Architecture and Database Foundation  
**Overall status:** Design in progress; no exit approval

## 1. Repository state

Repository: https://github.com/ruffledel20-blip/PPCS-VRT

- `development`: the only branch to be used for all programme documents and source-code work.
- `main`: existing inactive branch; do not use it for programme work or create parallel branches.
- Latest verified development commit at this handoff update: see the latest commit on the development branch.
- Application deployment: none.
- Production data access or changes: none.
- Paid services activated: none.

## 2. Design documents added or refined

- Architecture baseline.
- Logical database schema, now including Baseline_Items and Baseline_Approvals.
- Core data dictionary, now defining the baseline snapshot and approval fields.
- Project controls and finance data dictionary.
- External Google sign-in security proof-of-concept plan.
- Zero-cost and resource constraint register.
- Backup and recovery design.
- WP-01 Exit Audit template, updated to include baseline snapshot acceptance.
- Work package control register and decision log.

## 3. Confirmed requirements

- Support internal and external Clients using their own Google accounts.
- Target hierarchy: Project → Module → Activity → Task → Sub-Task.
- Strict zero-additional-cost policy.
- No production deployment or data changes without explicit user authorization.
- Preserve stable IDs and historical records.
- Document a Work Package Exit Audit before advancing to the next WP.
- Live testing and validation take place only at the end in WP-09, after WP-01 through WP-08 have passed their exit gates. Earlier isolated non-live checks are permitted.
- Use only the `development` branch; do not create or use parallel branches.

## 4. WP-01 progress and outstanding work

### Completed in this session

1. Rechecked the repository branch and tree before making changes.
2. Added a baseline snapshot model: Project_Baselines identifies each version; Baseline_Items preserves the planned values of individual work items.
3. Added Baseline_Approvals to retain submission, approval, rejection and withdrawal events.
4. Added rules that approved snapshots are not silently overwritten and that changes to an approved plan require a new version.
5. Updated the WP-01 exit audit checklist to cover baseline snapshot and approval-history requirements.

### Still outstanding

1. Finalize portfolio/project ownership and cardinality rules.
2. Confirm baseline approval roles, permitted status transitions and any correction process.
3. Define the time-phasing method for Planned Value and its relationship to cost baseline data.
4. Prove external Google identity verification and server-side project authorization with synthetic accounts.
5. Validate Apps Script quotas, Sheets capacity and concurrent writes through non-live feasibility checks.
6. Resolve Drive document access isolation for external Clients.
7. Confirm backup frequency, retention and recovery objectives; prepare safe recovery evidence.
8. Complete and obtain acceptance of the formal WP-01 Exit Audit.

## 5. Security and implementation caution

The external Google sign-in approach remains unproven. Do not implement a production authentication flow based only on an assumed Apps Script active-user email value. Do not trust browser-supplied email, role or project access. Do not store passwords or identity tokens in Sheets or repository files.

## 6. Next recommended activity

Continue WP-01 by defining baseline approval transitions and the Planned Value time-phasing method, while keeping the design simple. Do not start WP-02 before the WP-01 exit audit is completed and accepted. Do not conduct live testing or final validation before WP-09.

## 7. Source code delivery

No application source files have been generated yet. Begin source-code work when the foundational schema and security design are sufficiently stable. Deliver complete functional files with plain-language setup instructions and synthetic test data.
