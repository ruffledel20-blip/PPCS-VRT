# PPCS Security Feasibility Probe — Synthetic Only

**Status:** Prepared, not deployed or executed  
**Work package:** WP-01  
**Purpose:** Safely inspect the Apps Script web-app request/response surface before attempting any identity integration.

## Safety boundary

- This is a capability probe, not authentication, authorization or a production application.
- It returns only a static shell and limited request-shape diagnostics. It never returns PPCS or spreadsheet data.
- Do not enter, paste or transmit a Google ID token, password, cookie, secret, real user email or production identifier.
- Do not connect a real PPCS spreadsheet, Drive folder or production OAuth client.
- Do not change any real resource's sharing settings.
- Do not enable billing, paid Cloud services, paid quotas or paid third-party services.
- No deployment is authorized by this code or its presence in the repository. Before creating any Google resource or deployment, confirm that the exact setup is free and obtain any required user authorization.
- Keep any later test resource separate and synthetic.

## Files

- `Code.gs`: serves a static shell and a diagnostic POST endpoint. It records no request data and returns no request values.
- `Index.html`: minimal user interface for confirming that the shell and server function can communicate.

## What this probe can and cannot establish

It can help establish whether the selected Apps Script deployment access gate permits a visitor to open the shell and call a server function, and whether Apps Script exposes the documented POST-body parameter information to `doPost(e)`.

It cannot verify a Google ID-token signature, prove GIS double-submit-cookie CSRF protection, create a secure session, authorize a PPCS user, access a private Drive file, or prove project isolation. In particular, it does not inspect incoming HTTP headers or cookies. A successful probe is not evidence that authentication is secure.

## Preparation and later execution

1. Review the code in this folder before use.
2. If a later isolated test is authorized, create a separate Apps Script project and use only this folder's files. Do not connect the production database or Drive.
3. Confirm that the exact Google setup and deployment path is available at no additional cost. If cost is unclear or billing activation is requested, stop and ask.
4. Configure the deployment access level and execution identity only in that isolated test project. Record the exact values. Assess `ANYONE` and `ANYONE_ANONYMOUS` separately where available; assess `USER_DEPLOYING` and `USER_ACCESSING` separately where safe and feasible.
5. Test only the static shell and the harmless diagnostic endpoint. Do not transmit an identity token.
6. Record the actual results, access prompts, errors and limitations in the POC evidence log. Do not mark any identity or security test as passed based on this shell probe.

## Current result

Not run. No Apps Script project, OAuth client, test spreadsheet, Drive folder or deployment has been created. No Google sharing settings have been changed.
