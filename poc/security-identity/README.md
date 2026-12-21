# PPCS Security Feasibility Probe — Synthetic Only

**Status:** Prepared, not deployed or executed  
**Work package:** WP-01

## Safety boundary

- This is a capability probe, not authentication, authorization or a production application.
- It returns only a static shell and limited request-shape diagnostics. It never returns PPCS or spreadsheet data.
- Do not enter, paste or transmit a Google ID token, password, cookie, secret, real user email or production identifier.
- Do not connect a real PPCS spreadsheet, Drive folder or production OAuth client.
- Do not change any real resource's sharing settings.
- Do not enable billing, paid Cloud services, paid quotas or paid third-party services.
- No deployment is authorized by these files. Before creating any Google resource or deployment, confirm the exact setup is free and obtain any required user authorization.
- Keep any later test resource separate and synthetic.

## Files

- `Code.gs`: serves a static shell and a harmless POST request-shape diagnostic.
- `Index.html`: checks whether the page can call a fixed server function.
- `EVIDENCE_LOG_TEMPLATE.md`: records the exact setup and observed results if a future isolated run is authorized.

## What this probe can and cannot establish

It can help establish whether a selected Apps Script deployment access gate permits a visitor to open the shell and call a server function, and what limited request metadata is exposed to `doPost(e)`.

The POST diagnostic reports whether a `postData` object exists, the character length of its contents, whether a content type is available, and whether the event parameter map contains a field named `g_csrf_token`. It does **not** parse or echo the body, and it does not establish whether that field came from the POST body or URL parameters.

It cannot verify a Google ID-token signature, prove GIS double-submit-cookie CSRF protection, create a secure session, authorize a PPCS user, access a private Drive file, or prove project isolation. It does not inspect request headers or cookies. A successful probe is not evidence that authentication is secure.

## Preparation and later execution

1. Review all files in this folder.
2. If a later isolated test is authorized, create a separate Apps Script project and use only these files. Do not connect production database, Drive or OAuth resources.
3. Confirm that the exact Google setup and deployment path is available at no additional cost. If cost is unclear or billing activation is requested, stop and ask.
4. Configure deployment access and execution identity only in that isolated test project. Record exact values. Assess `ANYONE` and `ANYONE_ANONYMOUS` separately where available; assess `USER_DEPLOYING` and `USER_ACCESSING` separately where safe and feasible.
5. Test the static shell/server call. For the POST diagnostic, send only a harmless dummy body such as `probe=synthetic&g_csrf_token=NOT_A_REAL_TOKEN` to the isolated web-app URL. This string is a dummy marker, not a credential and not a valid CSRF token. Never use a real token or cookie.
6. Record the exact request method, content type, body format and observed response in the evidence log. Do not place deployment URLs containing sensitive values, cookies, tokens, email addresses or other secrets in the repository.
7. Do not mark any identity, CSRF, session, authorization or document-access test as passed based on this shell probe.

## Current result

Not run. No Apps Script project, OAuth client, test spreadsheet, Drive folder or deployment has been created. No Google sharing settings have been changed.
