# Record validation rules — synthetic tests

Run from the repository root with Node.js:

```sh
node poc/record-validation/RecordValidationRules.test.js
```

The tests load the exact root `RecordValidationRules.gs` source in an isolated JavaScript context. They use only Node built-ins and synthetic in-memory values; they do not access Google services, GitHub APIs, credentials, or live data.

The helper is deliberately limited to record shape and scalar type validation. It does not implement table-specific schemas, foreign keys, authorization, composite uniqueness, workflow transitions, locking, persistence, audit, or a Google Sheets adapter. Passing these tests is not proof of an integrated application service or live database behavior.


Portfolio and Project field-rule tests:

```sh
node poc/record-validation/PortfolioProjectFieldRules.test.js
```

This second harness loads `RecordValidationRules.gs` and `PortfolioProjectFieldRules.gs` and checks the dictionary-derived field rules and Project date ordering. It is also synthetic and does not validate references, permissions, persistence or Google services.


Trusted-reference and composed candidate tests:

```sh
node poc/record-validation/PortfolioProjectReferenceRules.test.js
node poc/record-validation/PortfolioProjectValidationRules.test.js
```

The reference harness checks active Portfolio owners and active same-project Project Manager membership. The composed harness also loads `ProjectRules.gs` and verifies Portfolio existence, portfolio-scoped Project_Code uniqueness, and create/update ID integrity. Membership is not an action permission. All arrays passed to these pure functions must be loaded by the server and re-read under the eventual service lock.


Users and Project_Members field/reference tests:

```sh
node poc/record-validation/UserMembershipRules.test.js
```

This harness checks the dictionary-defined Users and Project_Members field rules, immutable record IDs, Project/User references, membership date order and unique active membership per Project/User. It does not test identity proof, account/membership transition workflows, roles, permissions, authorization, persistence or Google services.
