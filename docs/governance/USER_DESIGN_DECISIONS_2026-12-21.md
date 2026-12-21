# User Design Decisions and Recommendations — 2026-12-21

**Work package:** WP-01 — Architecture and Database Foundation  
**Status:** User requirements recorded; implementation details remain subject to WP-01 feasibility and WP-02 permission design.  
**Branch:** development only

## 1. User-confirmed requirements

1. **Organization and portfolio structure:** One organization will manage multiple portfolios, and each portfolio may contain multiple projects. The current design assumes each project belongs to one portfolio.
2. **Progress calculation flexibility:** The application must support multiple progress calculation methods and let an authorized user choose the method appropriate to a project or work item. Required methods include:
   - Duration-based progress (elapsed working duration compared with planned duration, with clear handling of actual dates and status);
   - Quantity-based progress (completed quantity divided by total planned quantity, with unit and quantity validation);
   - Manually entered percentage;
   - Manually assigned weighted percentage for Activities, Tasks or Sub-Tasks, as applicable;
   - Automatically calculated weighted percentage from child items;
   - Other methods only when their formula, inputs, applicability and limitations are documented and approved.
   
   The design must not force one method onto every project. It must record the selected method and calculation inputs so historical results are explainable. Avoid double-counting parent and child work. A method must not silently substitute missing inputs or weights.
3. **Financial controls:** The user delegated the initial scope recommendation. Recommended core scope is approved budget/baseline, actual expenditure, committed expenditure, forecast final expenditure, and cost variance/performance indicators where sufficient data exists. Show these as distinct measures; never mix commitments or forecasts into actual expenditure. Advanced financial functions should be added only when justified and feasible at zero additional cost.
4. **Client access:** Clients have view-only access. The Administrator can select which tabs/features are visible to the Client role and can configure access at both role and individual-user level. Client access is limited to explicitly selected information; no create, edit, submit, approve or delete permissions are implied.
5. **Application ownership:** The intended owner is the user's personal Google account. This is subject to proving secure external Google identity, ownership continuity, account recovery, Drive/Sheets isolation and zero-additional-cost feasibility. No credentials or tokens may be stored in the repository or Sheets.
6. **Roles and permissions:**
   - Project Team Lead: manages assigned project(s), including creating, adding, editing, deleting, archiving, reviewing and approving project records within explicitly assigned authority.
   - Management: global view across portfolios and projects; read-only by default unless a separately approved permission is assigned.
   - Project Team Members: can log and submit permitted project updates and can edit their own submitted records while those records have not yet been approved. After approval, changes require a controlled correction/revision workflow.
   - Administrator: configures roles, features/tabs and user-level access. Administrator permissions must still be enforced server-side and audited.
   - Client: view-only access to Administrator-selected features/tabs and explicitly authorized records.
   
   Users may hold more than one role if the permission model can resolve conflicts safely. Effective access is the intersection of role permissions, individual-user settings, project membership and record-level rules, with explicit deny taking precedence. The UI visibility setting is not a substitute for server-side authorization.
7. **Project calendar:** Support configurable working weekdays, working hours and project holidays. Preserve calendar versions used by approved baselines; later changes must not rewrite historical calculations.
8. **Progress weights:** Adopt the documented recommendation: no silent equal-weight assumptions. If a selected weighted method requires a weight and it is missing, zero or invalid, report the result as Not calculable and explain what must be corrected.
9. **Actual-cost adjustments:** Project Leads and Administrators may approve eligible actual-cost adjustments, subject to server-verified permission, audit history and separation from the original transaction. This replaces the earlier proposal that assigned approval to Management. A submitter must not approve their own adjustment unless a later explicit policy authorizes it.
10. **Backup and recovery:** The user will initiate backups and recovery manually. The application should provide a clear manual backup/restore process and confirmation checks. No automatic scheduled backup is required by this decision. Restore must first be performed in a separate test location; production restoration still requires explicit user authorization.

## 2. Recommended financial scope

Include:
- Approved project budget and approved baseline budget;
- Actual expenditure, with approved linked adjustments separately traceable;
- Committed expenditure shown separately from actuals;
- Forecast final expenditure, identifying whether it is user-entered or formula-derived;
- Budget variance and, where valid inputs exist, earned-value indicators such as PV, EV, AC, SV, CV, SPI and CPI.

Do not display a ratio as meaningful where its denominator is zero or required source data is missing. Currency must be explicit and calculations must not combine unlike currencies without an approved conversion rule. The initial financial design should remain practical and understandable.

## 3. Important implementation safeguards

- Project Lead authority is limited to assigned projects and explicitly granted actions; it is not global by default.
- Management global view is read-only by default.
- Team Member edits stop once an item is approved; approved records are not silently overwritten.
- Administrator feature/tab toggles are presentation controls backed by matching server-side permissions.
- User-specific permissions must not accidentally broaden access beyond the user's project membership or the Client's view-only boundary.
- Deletion should normally be implemented as controlled archival/soft deletion so history, IDs, approvals and audit records are preserved. Permanent erasure is a separately governed operation.
- A personal-account ownership model creates continuity and recovery risks. Document account recovery and future ownership transfer options without requiring a paid service.
- Any security or identity limitation that cannot be solved with a verified zero-cost approach is a stop condition.

## 4. Still open for WP-01/WP-02

- Prove external Google sign-in and server-side authorization for the personal-account deployment model.
- Prove that Google Sheets and Drive can isolate Client-visible and internal information.
- Finalize the exact permission matrix, approval scope, multi-role conflict handling and user-level override rules.
- Define the precise formula and inputs for each supported progress method, including mixed-method roll-ups and how method changes are versioned.
- Confirm whether each project must belong to exactly one portfolio (current recommendation: yes).
- Establish expected user, project and record volumes and validate free-tier quotas/capacity.
- Define manual backup file format, location, verification steps and restore safeguards; the user chooses when to run it.
- Confirm the straight-line PV method remains suitable for projects using different progress methods and cost profiles.

## 5. Status

These requirements have been recorded from the user's direction on 2026-12-21. The financial scope and technical safeguards above are recommendations, not claims of completed implementation or successful security validation. WP-01 remains open; WP-02 must not begin until the WP-01 exit audit is completed and accepted. Final integrated/live testing remains reserved for WP-09.


## 6A. Client and internal user classification clarification (DEC-044)

Clients are external users. All other PPCS roles are internal organizational users. A person is not both by default. The same person may hold both classifications under one PPCS account only if an Administrator explicitly authorizes it. The exception must be auditable and must not automatically broaden access: portfolio/project scope, membership, feature/action permissions, Client-facing restrictions and server-side authorization continue to apply. Email matching or identity-provider claims alone do not authorize dual classification.

This is a confirmed design decision, not an implemented or tested control.

## 7. Client document access boundary (DEC-045)

PPCS may display an external repository/document link to a Client only after server-side authorization for that specific link/document, using current account/session status, project membership/scope, feature/action permission, Client visibility and document/version state. Once authorized and displayed, the Client may open the external link directly; the file need not be streamed through PPCS.

This does not make the destination public or anonymous and does not automatically grant or broaden external repository permissions. The destination may require its own sign-in or file-level permission. PPCS link visibility does not itself revoke access already granted by the destination. The destination's access and revocation behavior must be assessed.

This is a confirmed product/security requirement. Technical feasibility within existing free Apps Script/Google capabilities remains unproven; if it cannot be achieved securely at no additional cost, defer document access or return the architecture for a decision rather than weakening the requirement. DEC-045 does not authorize resource creation, deployment, production changes or live testing.


**Correction to DEC-045 (2026-12-21):** An external repository/document link may be opened directly by a Client once PPCS has authorized and displayed it. The destination may still require separate authentication or file permission; PPCS does not automatically grant those rights or revoke rights already granted by the destination.

## 8. Initial active-project workload assumption (DEC-046)

The user estimates that PPCS will handle fewer than 10 active projects at a time. For conservative capacity planning, represent this as up to 9 active projects organization-wide in the expected and peak scenarios; the low scenario remains TBD. This is an initial planning assumption only, not a tested capacity limit or performance guarantee. Other workload dimensions—including user counts, portfolio counts, WBS records per project, retained history, concurrent users, document volumes and attachment storage—remain TBD and must not be inferred from the project count. No capacity test or Google resource creation is authorized by this planning input.


## 9. Approved workload and backup/recovery assumptions (DEC-047)

The user accepted: 20 internal accounts; 20 external Client accounts; 20 concurrent users; 5 portfolios; 10 active projects; 20 Modules/project; 20 Activities/Module; 20 Tasks/Activity; 20 Sub-Tasks/Task; 30 milestones/project; 100 dependencies/project; weekly progress reporting; 5-year progress history; 10 baseline versions/project; 100 risks and 100 issues/project; 100 deliverables/project; 50 change requests/project; 100 cost transactions/project/month; 52 reports/project/year; 200 documents/project; 15 versions/document; 200 document access events/project/month; 15 MB maximum attachment size; and 5-year document/access history.

Backup policy: weekly manual initiation, 12-week retention, RPO 7 days, RTO 2 business days, existing free Google Drive storage only, no additional purchase.

These are planning assumptions, not proven technical limits or performance guarantees. The compounded WBS maximum is an extreme upper-bound stress case and must be distinguished from realistic expected workload. The approved 10 active projects supersedes DEC-046's earlier up-to-9 value. Dual classification does not necessarily mean two separate PPCS accounts.

Weekly manual backup does not guarantee a backup exists every seven days; missed backups can breach the 7-day RPO. Confirm actual free Drive storage headroom before any backup/restore activity. No storage purchase, paid service, resource creation, capacity test, backup/restore execution, deployment or production change is authorized.


## 10. Corrected portfolio workload assumption (DEC-048)

The user clarified that the 10 active Projects are planned within **1 Portfolio**, replacing the earlier 5-Portfolio assumption in DEC-047 for capacity modelling. Retain the existing product rule that every Project belongs to exactly one Portfolio. All other workload assumptions remain unchanged: 20 Modules per Project, 20 Activities per Module, 20 Tasks per Activity and 20 Sub-Tasks per Task, plus all other DEC-047 user counts, history, document, backup and recovery values. These are planning maxima only, not tested capacity limits or performance guarantees.

The revised full-density subtotal across the eight directly modelled tables is 1,685,511 data rows and 18,516,468 cells including one header row per table. This excludes the other 37 tables and retained history. The complete-baseline snapshot stress calculation is unchanged. No capacity test or resource operation is authorized.


## 11. Reduced active-project workload assumption (DEC-049)

The user narrowed the WP-01 planning workload to **1 Portfolio and 5 active Projects organization-wide**, superseding DEC-048's 10-project count for current capacity modelling. The target rule remains exactly one Portfolio per Project. The approved WBS maxima remain 20 Modules per Project, 20 Activities per Module, 20 Tasks per Activity and 20 Sub-Tasks per Task.

All other DEC-047 assumptions remain unchanged: internal/external account populations, concurrency, milestones, dependencies, weekly progress reporting, five-year progress history, 10 baseline versions, risks/issues/deliverables/change requests, cost transactions, reports, documents, versions, access events, attachment size, document/access history and weekly manual backup with its approved retention/RPO/RTO and free-storage-only constraint.

The revised source-only full-density subtotal across the eight directly modelled tables is **842,756 data rows and 9,258,268 cells including one header per table**. The conditional complete 10-version baseline snapshot scenario is **8,422,550 rows / 117,915,711 cells** if every baseline captures every entity at maximum density. This remains a stress scenario, not a forecast or test result; the full snapshot scenario exceeds the 20-million-cell Sheets ceiling. No capacity test or resource operation is authorized.


## 12. Resource-capacity monitoring and notifications (DEC-050)

The user approved separate capacity notifications at 70% (early warning), 80% (warning), 90% (high usage), 95% (critical) and 100% (limit reached). Notify the Administrator with the resource name, actual measured usage, applicable limit, percentage consumed, remaining capacity and recommended action.

Monitor spreadsheet cells, available Google Drive storage, Apps Script quotas/execution resources and other applicable platform limits independently. Never combine unlike resources into one percentage. Only show a percentage when both usage and the applicable limit are reliably measurable; otherwise show **Unavailable / Not measured** rather than guessing.

Alert on first crossing of each threshold, suppress duplicates within the same band, retain alert history and alert again at the next higher threshold. A recovery notice may be issued when utilization falls below a crossed threshold. At 100%, block affected operations where necessary to prevent failure or data loss, while preserving safe reads and recovery/administrative access where possible. Do not delete data or reduce retention automatically.

This is a design decision, not implemented behavior. Use free/no-additional-cost monitoring only; stop and ask if cost is unclear. WP-01/G04 remains OPEN pending bounded zero-cost feasibility and design; implementation follows the approved work-package sequence after WP-01 exit acceptance.


## 13. Progress, baseline snapshot and history retention (DEC-051)

The user accepted all recommendations:

1. **Progress:** Create Progress_Observations only when users submit progress updates; weekly is the reporting cadence, not an automatic no-change observation for every item. Corrections are traceable new observations. Recalculate the affected item and its affected ancestors when relevant inputs change, and append immutable Progress_Calculation_History with formula/configuration and input/child snapshots.
2. **Baselines:** Snapshot every in-scope Project, Module, Activity, Task, Sub_Task and Milestone at every baseline, including items with blank optional planned/cost fields. Snapshot every active dependency in a separate immutable 10-column Baseline_Dependencies table, preserving source dependency ID, typed endpoints, relationship, lag and timestamp. Both endpoints must exist in the same baseline's Baseline_Items.
3. **Retention:** Five years for Security_Audit, Access_Audit, Operation_Journal, Operation_Events, Cost_Transactions and Project_Reports. Existing five-year progress and document-access horizons remain. Auth_Sessions are retained indefinitely. Older records may be copied to existing free Drive storage only after available space is confirmed and archive integrity/retrievability verified. Do not automatically delete records; any source cleanup requires a separate authorized controlled process. If free storage is insufficient or unmeasurable, preserve originals and notify the Administrator. Twelve-week backup retention is separate. Other unlisted history categories remain without a newly assigned numeric retention period.

The schema inventory is now 46 tables / 465 columns at source level. No live workbook migration, resource creation, test, deployment or production change is authorized.
