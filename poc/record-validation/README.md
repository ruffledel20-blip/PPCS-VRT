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
