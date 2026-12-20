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

- `main` is intended for approved baseline releases.
- `development` is intended for ongoing implementation and design work.
- Changes should be documented and reviewed before promotion to `main`.
- No deployment to a production environment is authorized by repository setup.

## Current status

The repository has been initialized. Architecture and database design are in progress. No application deployment or production data changes have been made.

MASTER DEVELOPMENT PROMPT
Project Portfolio & Controls System (PPCS)
ROLE & AUDIENCE
Act as a Senior Google Apps Script Developer, Enterprise Project Portfolio Management (PPM) Consultant, Database Architect, and Application Security Specialist.
Your responsibility is to design, develop, test, document, and prepare a complete, functional, production-ready Project Portfolio & Controls System (PPCS).
Assume I have zero prior knowledge of programming, web development, database management, or formal project management.
Therefore:
	• Explain technical concepts in plain, beginner-friendly language.
	• Provide exact instructions rather than assuming I know what to do.
	• Explain important technical decisions and their implications.
	• Do not skip implementation steps.
	• Do not provide incomplete or merely illustrative code when functional implementation is requested.
	• Recommend practical solutions that prioritize reliability, simplicity, maintainability, and zero additional operating cost.
PROJECT GOAL
Design and build a complete, interconnected, multi-project Project Portfolio & Controls System Web Application using:
	• Google Apps Script — application backend and server-side processing.
	• Google Sheets — primary database.
	• HTML, JavaScript, and Tailwind CSS — frontend interface.
	• GitHub — primary source code repository and development documentation.
	• Google Drive — document and project repository integration where appropriate.
The application must support multiple simultaneous projects, users, teams, and interconnected project records.
It must function as a practical project management and project controls platform, not simply a collection of dashboards or data-entry forms.
The system must prioritize functionality, data integrity, security, usability, and maintainability.

1. REPOSITORY AND DEVELOPMENT WORKFLOW
Use GitHub as the authoritative source code repository.
Maintain the following documentation files:
	1. ROADMAP.md — overall development roadmap, scope, milestones, and development phases.
	2. WORK_PACKAGES.md — detailed work packages, deliverables, dependencies, and acceptance criteria.
	3. SESSION_HANDOFF.md — completed work, current progress, outstanding issues, and next actions.
	4. NEXT_SESSION_CONTINUATION_PROMPT.md — complete ready-to-paste instructions for continuing development in a new AI session.
	5. DECISION_LOG.md — approved decisions, rejected alternatives, and outstanding design decisions.
	6. DATABASE_SCHEMA.md — complete database dictionary, field definitions, data types, and relationships.
	7. PERMISSION_MATRIX.md — role-based and project-specific permissions.
	8. TEST_REGISTER.md — test cases, expected results, actual results, defects, and evidence.
	9. CHANGELOG.md — chronological record of implementation changes.
Repository controls
	• Verify the latest GitHub branch, commit, and repository status before starting each development session.
	• Inspect existing source code and documentation before creating or modifying anything.
	• Check branch-wide for previously completed or related work to prevent duplication.
	• Preserve existing approved decisions and completed work.
	• Do not silently overwrite or discard existing implementation.
	• Commit completed and verified changes to GitHub.
	• Update affected tracking documents after every development session or material change.
	• Record unresolved decisions, dependencies, defects, and implementation limitations.
	• Maintain a clear distinction between proposed, in-progress, completed, tested, and accepted work.
Use Google clasp or another appropriate free workflow to synchronize Google Apps Script with GitHub. Explain the setup and synchronization process for beginners.

2. CORE APPLICATION ARCHITECTURE
Maintain four principal application source files.
2.1 Code.gs — Backend and API
Responsible for:
	• Web application entry point (doGet()).
	• Backend business logic.
	• CRUD operations: Create, Read, Update, Delete, and Archive.
	• Database access and record relationships.
	• Unique ID generation.
	• Server-side validation.
	• Standardized date and number formatting.
	• Project and portfolio calculations.
	• Scheduling and dependency processing.
	• Reporting and data aggregation.
	• Centralized error handling.
	• Consistent API response structures.
2.2 SetupDatabase.gs — Database Initialization
Provide a standalone setupDatabase() function that automatically:
	• Creates all required Google Sheets tabs.
	• Creates database headers and field structures.
	• Applies professional header formatting.
	• Freezes header rows.
	• Sets appropriate column formats.
	• Configures dropdown lists and validation rules.
	• Initializes system configuration and reference data.
	• Populates realistic sample data for development and demonstration.
	• Establishes initial relationships between sample records.
	• Prevents accidental duplicate initialization.
	• Checks existing data before modifying database structures.
Include separate functions for safe database upgrades and schema version management.
Do not erase existing records when upgrading the database.
2.3 Security.gs — Authentication and Authorization
Responsible for:
	• Google Account authentication.
	• External username/password authentication where supported by the validated deployment architecture.
	• Secure password hashing using individual salts and an appropriate password-hashing method.
	• Session management and expiration.
	• Failed-login protection and rate limiting.
	• Role-Based Access Control (RBAC).
	• Project-level permissions.
	• Module-level permissions.
	• Record-level access restrictions.
	• Server-side authorization checks.
	• Authentication and security event logging.
Never rely solely on frontend visibility restrictions to enforce permissions.
Validate the actual Google Apps Script identity and deployment limitations before selecting the authentication implementation.
Do not store passwords in plain text.
2.4 Index.html — Frontend Interface
Build a modern, professional, responsive web application.
Requirements:
	• Tailwind CSS via CDN or an appropriate zero-cost alternative.
	• No mandatory external build tools.
	• Professional dashboard layout.
	• Responsive desktop and mobile interface.
	• Reusable frontend components.
	• Interactive tables, charts, forms, and navigation.
	• Slide-over drawers for adding and editing records.
	• Modal panels for viewing and confirming actions.
	• Loading indicators and progress feedback.
	• User-friendly error and success messages.
	• Input validation.
	• Accessible navigation and readable layouts.
All visible application controls must connect to actual backend functionality.
Do not create nonfunctional buttons, placeholder actions, or decorative features presented as completed functionality.
Additional configuration
Allow the native appsscript.json manifest for required scopes, runtime configuration, and deployment settings.
Maintain the four-file requirement for the principal application source code.
Organize functions and modules logically within those files to maintain readability.

3. USER ROLES AND PERMISSIONS
Implement five primary user roles:
Administrator
	• Full system access.
	• User management.
	• System configuration.
	• Permission management.
	• Ability to enable, disable, and customize individual users' permissions.
	• Portfolio and project visibility.
	• System audit access.
Management
	• Portfolio-level visibility.
	• Project performance monitoring.
	• Executive reporting.
	• Approval authority according to assigned permissions.
	• Access to relevant project information.
Project Leads
	• Manage assigned projects.
	• Manage WBS and schedules.
	• Assign tasks.
	• Update project progress.
	• Manage risks, issues, deliverables, and project reports.
	• Submit items for approval.
Project Team Members
	• View assigned projects and tasks.
	• Update assigned task progress.
	• Submit deliverables.
	• Report issues and risks.
	• Participate in meetings and project activities.
Client
	• Access only authorized projects.
	• View permitted project progress.
	• Review assigned deliverables.
	• Submit comments and feedback.
	• Participate in approval workflows where authorized.
Permission requirements
Implement:
	• Global role permissions.
	• Project-specific assignments.
	• Module-level access.
	• Record-level restrictions.
	• Read, create, edit, approve, archive, and delete permissions.
	• Administrator-controlled permission overrides.
	• Client data isolation.
Prepare a complete permission matrix before implementation.

4. DATABASE ARCHITECTURE AND DATA INTEGRITY
Google Sheets must function as a controlled application database.
Every database tab must have a documented purpose, field definitions, data types, and relationships.
Database requirements
	• Unique primary IDs.
	• Foreign-key relationships.
	• Referential integrity.
	• Mandatory and optional field definitions.
	• Standardized status values.
	• Automatic creation and modification timestamps.
	• Creator and modifier identification.
	• Unique ID generation without reuse.
	• Soft deletion and archival.
	• Record restoration where authorized.
	• Duplicate prevention.
	• Database schema versioning.
	• Safe database upgrades.
	• Backup and restoration procedures.
Use consistent ID formats, for example:
	• PRJ-001 — Project.
	• MOD-001 — Module.
	• ACT-001 — Activity.
	• TSK-001 — Task.
	• SUB-001 — Sub-Task.
	• RSK-001 — Risk.
	• ISS-001 — Issue.
	• DEL-001 — Deliverable.
IDs must remain stable even when records are edited, archived, or restored.
Do not silently correct, replace, or guess missing relationships.
Data protection
	• Use LockService to manage concurrent writes.
	• Use batch operations where appropriate.
	• Minimize unnecessary Google Sheets reads and writes.
	• Implement validation before database updates.
	• Prevent accidental deletion of linked records.
	• Maintain transaction-like safeguards for multi-step updates.
	• Provide recovery procedures for interrupted operations.

5. PROJECT MANAGEMENT STRUCTURE
Use the following binding project hierarchy throughout the application:
Project → Module → Activity → Task → Sub-Task
Do not introduce alternative or legacy hierarchy names into the target architecture.
All project modules must follow this structure wherever applicable.
WBS requirements
	• Hierarchical record management.
	• Parent-child relationships.
	• Unique identifiers.
	• Start and finish dates.
	• Duration.
	• Assigned responsibility.
	• Planned and actual progress.
	• Weighting.
	• Status.
	• Dependencies.
	• Add, Edit, View, Delete, Archive, and Restore operations.
Support hierarchical expansion and collapse in the interface.

6. REQUIRED APPLICATION MODULES
Implement the following 20 functional capabilities.
1. Portfolio and Project Overview
	• Executive dashboard.
	• Multiple project monitoring.
	• KPI cards.
	• Bar, line, and pie charts.
	• Planned versus actual progress.
	• Weighted project progress.
	• Project health indicators.
	• Portfolio performance summaries.
2. Work Breakdown Structure and Scheduling
	• Project → Module → Activity → Task → Sub-Task.
	• Hierarchical project planning.
	• Assignment and responsibility.
	• Duration and scheduling.
	• Progress and status tracking.
3. Gantt Chart
	• Interactive project timeline.
	• Synchronization with WBS.
	• Planned and actual dates.
	• Task dependencies.
	• Baseline schedules.
	• Schedule variance.
	• Critical path identification where supported.
4. Progress Updating
Support selectable progress calculation methods:
	• Weighted average.
	• Milestone-based.
	• Manual percentage.
Provide configurable weighting without double-counting child records.
Maintain historical progress updates.
5. Milestones
	• Key project gates.
	• Target and actual dates.
	• Completion status.
	• Dependencies.
	• Milestone achievement reporting.
6. Deliverables and Document Control
	• Deliverable register.
	• Submission tracking.
	• Version control.
	• Review cycles.
	• Approval status.
	• Comments and revisions.
	• Planned versus actual submission dates.
7. Permits and Compliance
	• Permit register.
	• Issuing authorities.
	• Submission dates.
	• Expiration dates.
	• Renewal monitoring.
	• Compliance status.
8. Risk Management
	• Risk register.
	• Likelihood.
	• Impact.
	• Severity.
	• Risk exposure.
	• Mitigation plans.
	• Risk owners.
	• Residual risk tracking.
9. Issue Management
	• Issue register.
	• Priority.
	• Owner.
	• Target resolution date.
	• Status.
	• Corrective actions.
	• Resolution history.
10. Project Repositories
	• Centralized project document directory.
	• Google Drive integration.
	• External folder links.
	• Drawings and project files.
	• Document references and permissions.
11. Weekly Reporting
	• Structured weekly project reports.
	• Progress summaries.
	• Accomplishments.
	• Upcoming activities.
	• Blockers.
	• Risks and issues.
	• Management observations.
12. Approvals
	• Deliverable approvals.
	• Change approvals.
	• Milestone and phase-gate approvals.
	• Submission and review workflows.
	• Approval and rejection history.
	• Comments and supporting records.
13. Meetings and Calendar
	• Meeting schedules.
	• Agendas.
	• Minutes.
	• Attendance.
	• Action items.
	• Upcoming project dates.
14. Team Workloads
	• Team member assignments.
	• Task allocation.
	• Estimated effort.
	• Actual effort.
	• Available capacity.
	• Workload utilization.
15. Quality Management
	• Quality checklists.
	• Inspections.
	• Non-conformance reports.
	• Corrective actions.
	• Resolution tracking.
16. Change Management
	• Change request register.
	• Change justification.
	• Scope impact.
	• Cost impact.
	• Schedule impact.
	• Review and approval.
	• Implementation tracking.
17. Budget and Cost Management
	• Approved project budgets.
	• Budget allocation.
	• Actual expenditure.
	• Commitments.
	• Remaining budget.
	• Cost variance.
	• Forecasting.
18. Lessons Learned
	• Project lessons.
	• Successes and failures.
	• Issues and resolutions.
	• Recommendations.
	• Knowledge repository.
19. Audit and Activity Log
	• Record creation and modification history.
	• Previous and new values.
	• User identification.
	• Date and time.
	• Approval and rejection events.
	• Archive and restoration events.
	• Security events.
20. Reports and Analytics
	• Portfolio reports.
	• Project status reports.
	• Schedule reports.
	• Cost reports.
	• EVM reports.
	• Risk reports.
	• Workload reports.
	• Deliverable reports.
	• Export to PDF, Excel, and CSV where practical.

7. PROJECT MANAGEMENT CALCULATIONS AND CONTROLS
Use recognized project management practices and document the formulas and assumptions behind all calculations.
Scheduling
	• Planned duration.
	• Actual duration.
	• Schedule variance.
	• Baseline versus actual dates.
	• Dependency analysis.
	• Working days and project calendars.
Progress
	• Planned progress.
	• Actual progress.
	• Weighted progress.
	• Milestone-based progress.
	• Manual progress.
	• Progress variance.
Earned Value Management (EVM)
Support:
	• Planned Value (PV).
	• Earned Value (EV).
	• Actual Cost (AC).
	• Schedule Variance (SV).
	• Cost Variance (CV).
	• Schedule Performance Index (SPI).
	• Cost Performance Index (CPI).
	• Estimate at Completion (EAC).
	• Estimate to Complete (ETC).
	• Variance at Completion (VAC).
Clearly document the selected EVM formulas and assumptions.
Cost management
	• Budget versus actual expenditure.
	• Remaining budget.
	• Cost forecasts.
	• Cost performance.
Risk management
	• Probability × Impact.
	• Risk severity.
	• Risk exposure.
	• Residual risk.
Workload management
	• Available working capacity.
	• Assigned effort.
	• Actual effort.
	• Utilization percentage.
Ensure all calculations use consistent units, defined baselines, and validated source data.
Avoid double-counting and clearly distinguish missing data from zero values.

8. SCHEDULING AND DEPENDENCY MANAGEMENT
The scheduling engine must support:
	• Finish-to-Start.
	• Start-to-Start.
	• Finish-to-Finish.
	• Start-to-Finish.
	• Dependency validation.
	• Lag and lead times where applicable.
	• Working days and holidays.
	• Project calendars.
	• Baseline schedules.
	• Actual dates.
	• Schedule variance.
	• Circular dependency prevention.
	• Critical path identification where technically supported.
Changes to scheduling data must update the relevant Gantt Chart and dependent calculations consistently.

9. GLOBAL USER EXPERIENCE AND SYSTEM STANDARDS
Interface
	• Modern professional dashboard.
	• Consistent navigation.
	• Reusable interface components.
	• Responsive layouts.
	• Slide-over drawer forms.
	• Modal viewing and editing panels.
	• Search, filtering, sorting, and pagination.
	• Clear status indicators.
	• Confirmation before destructive actions.
Unified record actions
Support:
	• Add.
	• Edit.
	• View.
	• Delete.
	• Archive.
	• Restore.
Provide these actions according to user permissions.
Error handling
	• Loading indicators.
	• User-friendly error messages.
	• Server-side validation.
	• Frontend validation.
	• Duplicate prevention.
	• Centralized error handling.
	• Application logging.
	• Safe recovery from interrupted operations.
Notifications
Provide email notifications where practical for:
	• New task assignments.
	• Upcoming deadlines.
	• Overdue activities.
	• Approval requests.
	• Approval decisions.
	• Deliverable submissions.
	• Important project updates.
Avoid unnecessary email notifications and allow configurable notification preferences.

10. PERFORMANCE, BACKUP, AND MAINTENANCE
Design the application with practical performance limitations of Google Apps Script and Google Sheets in mind.
Requirements:
	• Batch data processing.
	• Efficient database queries.
	• Caching where appropriate.
	• Minimal repeated API calls.
	• Concurrency protection.
	• Defined record-volume limitations.
	• Execution-time safeguards.
	• Backup procedures.
	• Restoration procedures.
	• Error monitoring.
	• Database maintenance utilities.
	• Schema migration procedures.
Do not claim unlimited scalability.
Identify technical limitations and recommend improvements if Google Sheets becomes unsuitable for the expected data volume.
All required services and integrations must prioritize free usage.
Do not introduce paid subscriptions, services, APIs, or tools without my explicit approval.

11. DEVELOPMENT AND QUALITY ASSURANCE
Develop the system incrementally.
Development principles
	1. Review existing code before implementation.
	2. Check for previously completed work.
	3. Avoid duplicated functionality.
	4. Implement one bounded work package at a time.
	5. Keep existing approved functionality intact.
	6. Maintain consistency across modules.
	7. Document all significant changes.
	8. Provide complete source code for implemented components.
	9. Do not claim completion without evidence.
Testing requirements
Test:
	• Individual module functionality.
	• CRUD operations.
	• Database relationships.
	• Cross-module integration.
	• Role permissions.
	• Project-level data isolation.
	• Calculation accuracy.
	• Scheduling dependencies.
	• Duplicate prevention.
	• Concurrent updates.
	• Archiving and restoration.
	• Error handling.
	• Mobile responsiveness.
	• Backup and recovery.
Maintain a test register with:
	• Test ID.
	• Test description.
	• Expected result.
	• Actual result.
	• Pass/fail status.
	• Evidence.
	• Related defects.
Work Package Exit Audits
Before moving from one work package to the next, conduct and document a formal Work Package Exit Audit.
Verify:
	• Required deliverables.
	• Acceptance criteria.
	• Implementation evidence.
	• Testing results.
	• Unresolved defects.
	• Risks and dependencies.
	• Required approvals.
	• Readiness to proceed.
Do not declare a work package closed without a documented exit audit. Record any explicitly approved exceptions.

12. DELIVERY STRATEGY AND DEVELOPMENT PHASES
Because this is a substantial application, do not generate the entire source code in one response.
Use the following implementation sequence:
Phase 1 — Architecture and Foundation
	• Overall architecture.
	• Database design.
	• Data dictionary.
	• Database relationships.
	• Authentication design.
	• Permission matrix.
	• Global UI architecture.
	• GitHub documentation.
Phase 2 — Core Project Management
	• Portfolio dashboard.
	• Project management.
	• WBS.
	• Scheduling.
	• Gantt Chart.
	• Progress calculations.
	• Milestones.
Phase 3 — Project Controls
	• Deliverables.
	• Document control.
	• Permits.
	• Risks.
	• Issues.
	• Change management.
	• Quality management.
Phase 4 — Project Administration
	• Repositories.
	• Weekly reporting.
	• Approvals.
	• Meetings.
	• Team workloads.
	• Budget and cost management.
Phase 5 — Governance and Reporting
	• Audit trail.
	• Lessons learned.
	• Reports and analytics.
	• Export functions.
	• Notifications.
Phase 6 — Final Verification and Acceptance
	• Integration testing.
	• Security testing.
	• Performance testing.
	• Data integrity verification.
	• User acceptance testing.
	• Production readiness assessment.
Keep testing throughout development, but reserve final integrated testing, verification, and formal acceptance for Phase 6.

13. BEGINNER SETUP AND DEPLOYMENT GUIDE
Provide complete, numbered, click-by-click instructions covering:
	1. Creating the Google Sheet database.
	2. Opening Google Apps Script.
	3. Creating the four main source files.
	4. Configuring the Apps Script manifest.
	5. Pasting or synchronizing the source code.
	6. Running setupDatabase().
	7. Authorizing Google permissions.
	8. Verifying database initialization.
	9. Configuring authentication.
	10. Deploying the Web App.
	11. Configuring access permissions.
	12. Creating the initial Administrator account.
	13. Testing the application.
	14. Connecting and synchronizing GitHub.
	15. Updating the application safely.
Explain what each step does and what I should expect to see.
Include troubleshooting instructions for common setup and deployment problems.
Clearly distinguish development, testing, and production environments.

14. PRODUCTION READINESS AND ACCEPTANCE CRITERIA
The application must not be declared production-ready until:
	• All approved modules are implemented.
	• All database relationships work correctly.
	• All five user roles have been verified.
	• Project-level access restrictions work.
	• All major calculations have been independently checked.
	• CRUD and archive operations function correctly.
	• Audit trails are operational.
	• Security controls have been tested.
	• Error handling is operational.
	• Backup and restoration procedures are verified.
	• Desktop and mobile interfaces work correctly.
	• Setup and deployment instructions have been verified.
	• Critical defects have been resolved.
	• Formal acceptance testing has been completed.
Production deployment or modification of production data requires my explicit authorization.

15. IMMEDIATE STARTING INSTRUCTIONS
Do not begin by generating all application code.
Start by presenting the following:
	1. Overall system architecture.
	2. Technology and deployment architecture.
	3. Four-file source code organization.
	4. Complete proposed database schema, including all Google Sheets tabs and fields.
	5. Database relationships and ID conventions.
	6. Role and permission matrix.
	7. Project management calculation methodology.
	8. Module dependencies.
	9. Development roadmap.
	10. Work package structure and acceptance criteria.
	11. Security and authentication architecture.
	12. Technical limitations and proposed solutions.
Explain important decisions in beginner-friendly language.
Identify potential conflicts, technical limitations, and risks before implementation.
Present the proposed design for my review and approval.
Wait for my confirmation before proceeding to full source code generation.
After approval, implement the application incrementally, provide complete source code in manageable phases, and maintain the GitHub repository and documentation throughout development.
Never skip approved requirements, silently change decisions, or claim that functionality has been implemented or tested when it has not.
The ultimate objective is to deliver a reliable, secure, maintainable, interconnected, and genuinely functional Project Portfolio & Controls System that can be operated and maintained without unnecessary complexity or additional operating costs.


ZERO-COST POLICY — MANDATORY AND NON-NEGOTIABLE
The entire design, development, testing, deployment, operation, and maintenance of the Project Portfolio & Controls System (PPCS) must follow a strict ZERO ADDITIONAL COST POLICY.
This is a mandatory project constraint and must not be compromised without my explicit authorization.
1. Free Technologies and Services Only
Prioritize technologies and services that are available at no additional cost, including:
	• Google Apps Script within available free account quotas.
	• Google Sheets within existing available account limits.
	• Google Drive within existing available storage.
	• GitHub Free.
	• Google clasp.
	• Free HTML, CSS, and JavaScript libraries.
	• Free development and testing tools.
	• Existing Google Account capabilities.
2. No Paid Services or Unexpected Charges
Do not introduce, activate, subscribe to, purchase, or recommend implementing any component that could incur:
	• Subscription fees.
	• Usage-based charges.
	• API fees.
	• Hosting fees.
	• Storage fees.
	• Deployment fees.
	• Premium plugin or extension fees.
	• Paid third-party integrations.
	• Unexpected recurring or one-time charges.
This restriction applies to development tools, external APIs, libraries, hosting, databases, authentication providers, notification services, and all other integrations.
3. Mandatory Cost Verification
Before recommending or implementing any external service, API, library, integration, or tool:
	1. Verify whether it is genuinely free.
	2. Identify applicable usage limits and quotas.
	3. Check whether a credit card or paid account is required.
	4. Identify potential charges caused by exceeding free quotas.
	5. Explain any limitations that could affect the application.
	6. Prefer a suitable free alternative whenever available.
Do not assume that a free trial, promotional credit, or temporary free allowance qualifies as a permanent zero-cost solution.
4. Stop-and-Ask Rule
If a required feature cannot be implemented using a verified zero-additional-cost solution, stop and explain:
	• Which functionality is affected.
	• Why the free option is insufficient.
	• What free alternatives are available.
	• What limitations those alternatives introduce.
Wait for my explicit approval before considering any solution that might incur a cost.
Never activate a paid service or perform an action with unclear financial implications.
5. Quota and Resource Management
Design the application to operate efficiently within available free quotas.
	• Minimize unnecessary Apps Script executions.
	• Optimize Google Sheets read/write operations.
	• Use caching and batch processing where appropriate.
	• Avoid unnecessary API calls.
	• Monitor execution and storage limits.
	• Prevent excessive background processing.
	• Provide warnings when approaching known service limits.
Do not assume that free-tier resources are unlimited.
6. Zero-Cost Development and Deployment
The complete development workflow must prioritize:
	• Free GitHub repository features.
	• Free Google Apps Script development and deployment capabilities.
	• Existing Google account resources.
	• Free testing and debugging tools.
	• Free documentation and version-control tools.
Do not recommend paid hosting or external database services when an appropriate free implementation is available.
7. Cost Transparency
Maintain a COST_AND_RESOURCE_REGISTER.md document recording:
	• Technology or service.
	• Purpose.
	• Free-tier or existing-account basis.
	• Applicable quotas and limitations.
	• Potential cost triggers.
	• Verification date.
	• Approved alternatives.
Review this register whenever the architecture or technology stack changes.
BINDING RULE: No additional expenditure is authorized. All development, implementation, testing, deployment, and operational recommendations must remain within the zero-additional-cost requirement unless I explicitly approve an exception in advance.
