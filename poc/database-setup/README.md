# PPCS database setup — sharing helper checks

This small offline test checks the sharing helper in the root `SetupDatabase.gs`.

## Run

From the repository root, with Node.js installed:

```bash
node poc/database-setup/SetupDatabaseSharing.test.js
node poc/database-setup/SetupDatabaseSchema.test.js
```

The test loads the actual `SetupDatabase.gs` source and supplies a mock Google Drive file. It does not connect to Google, create a spreadsheet, change sharing, deploy the Web App, or access production data.

## Checks

The sharing test:

1. Applies `ANYONE_WITH_LINK` plus `EDIT` to the marked development workbook.
2. Does not repeat the change when the setting is already correct.
3. Inspects sharing without changing it.
4. Rejects a workbook with a different name.
5. Rejects a same-named workbook without the PPCS development marker.
6. Reports a clear failure if Google Drive or an administrator blocks link sharing.
7. Verifies the final sharing state and fails if Google does not apply the requested permission.

The schema test compares the exact table names and ordered column headers in SetupDatabase.gs against docs/database/PHYSICAL_COLUMN_REGISTER.md. It checks 44 tables, 444 columns, duplicate headers and sequential column order.

These are offline source-level tests only. They do not prove Apps Script runtime behavior, Google account authorization, external-user access through the Web App, or actual spreadsheet sharing. Those remain separate synthetic feasibility tests and must not be confused with WP-09 final live testing.
