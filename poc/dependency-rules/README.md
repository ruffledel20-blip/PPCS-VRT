# Dependency rules — offline synthetic checks

This folder contains a Node.js test harness for the pure validation helper in
`DependencyRules.gs`.

## Run locally

1. Install/use an existing Node.js runtime. Do not purchase or subscribe to
   anything for this test.
2. From the repository root, run:

   ```sh
   node poc/dependency-rules/DependencyRules.test.js
   ```

The test uses only Node.js built-in modules (`assert`, `fs`, `path` and
`vm`). It does not call Google Apps Script, Sheets, Drive, a network service,
or any external API. All records are synthetic.

## Scope and limits

The helper validates the candidate dependency's structure, project scope,
eligible endpoints, duplicate key, parent/descendant restriction and cycle
safety against the supplied server-read records. The test harness checks
expected outcomes for those rules.

It does **not** authenticate or authorize users, read or write the database,
serialize concurrent requests, calculate schedule dates, apply calendar lag,
or append audit events. It is not a Web App endpoint and must not be called
directly with browser-supplied endpoint metadata.

Before integration, the application service must:
- construct endpoint metadata and ancestor chains from authoritative server-side
  records;
- perform current user, membership, feature/action and workflow authorization;
- acquire an appropriate server-side lock, re-read dependencies and endpoints
  while holding it, validate, then write;
- record an append-only audit event for successful create/update/removal; and
- preserve the rule that a lag change updates the existing dependency row.

No Google resource, deployment, production record or paid service is required
or used by this offline check.
