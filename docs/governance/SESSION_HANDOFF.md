# PPCS Session Handoff

**Last updated:** 2026-12-21  
**Only programme branch:** development  
**Current work package:** WP-01 — Architecture and Database Foundation  
**Overall status:** Design in progress; no exit approval

## 1. Repository state

Repository: https://github.com/ruffledel20-blip/PPCS-VRT

- `development`: the only branch to be used for all programme documents and source-code work.
- `main`: existing inactive branch; do not use it for programme work or create parallel branches.
- Application deployment: none.
- Production data access or changes: none.
- Paid services activated: none.

## 2. Design documents added

- Architecture baseline.
- Logical database schema.
- Core data dictionary.
- Project controls and finance data dictionary.
- External Google sign-in security proof-of-concept plan.
- Zero-cost and resource constraint register.
- Backup and recovery design.
- WP-01 Exit Audit template.
- Updated work package control register.

## 3. Confirmed requirements

- Support internal and external Clients using their own Google accounts.
- Target hierarchy: Project → Module → Activity → Task → Sub-Task.
- Strict zero-additional-cost policy.
- No production deployment or data changes without explicit user authorization.
- Preserve stable IDs and historical records.
- Document a Work Package Exit Audit before advancing to the next WP.
- Live testing and validation take place only at the end in WP-09, after WP-01 through WP-08 have passed their exit gates. Earlier isolated non-live checks are permitted.
- Use only the `development` branch; do not create or use parallel branches.

## 4. WP-01 outstanding work

1. Finalize portfolio/project ownership and cardinality rules.
2. Complete remaining schema details and baseline snapshot/approval history.
3. Prove external Google identity verification and server-side project authorization with synthetic accounts.
4. Validate Apps Script quotas, Sheets capacity and concurrent writes.
5. Test the proposed backup and restore process in a separate non-production location.
6. Define and review WP-01 acceptance evidence.
7. Complete and obtain acceptance of the formal WP-01 Exit Audit.

## 5. Security and implementation caution

The external Google sign-in approach remains unproven. Do not implement a production authentication flow based only on an assumed Apps Script active-user email value. Do not trust browser-supplied email, role or project access. Do not store passwords or identity tokens in Sheets or repository files.

## 6. Next recommended activity

Continue WP-01 by resolving the remaining schema and baseline rules, then validate the technology, security and recovery design. Do not start WP-02 before the WP-01 exit audit is completed and accepted. Do not conduct live testing or final validation before WP-09.

## 7. Source code delivery

No application source files have been generated yet. Begin source-code work when the foundational schema and security design are sufficiently stable. Deliver complete functional files with plain-language setup instructions and synthetic test data.
