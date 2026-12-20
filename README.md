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
