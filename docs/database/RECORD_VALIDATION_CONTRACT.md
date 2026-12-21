# Server-Side Record Validation Contract

**Status:** WP-01 foundational helper implemented; integration and table specifications pending.  
**Date:** 2026-12-21  
**Source:** `RecordValidationRules.gs`  
**Synthetic harness:** `poc/record-validation/RecordValidationRules.test.js`

## 1. Purpose

Provide one reusable, deterministic server-side helper for validating the shape and basic scalar types of a candidate record against a field specification owned by trusted server code.

The helper reduces repeated field-checking logic. It does not turn the data dictionary into executable table schemas, and it does not enforce the full integrity requirements of any PPCS table.

## 2. Call contract

`PPCS_validateRecordShape_(record, fieldRules)` returns one of:

- `{ valid: true, code: 'RECORD_VALID', errors: [] }`
- `{ valid: false, code: 'RECORD_INVALID', errors: [...] }`
- `{ valid: false, code: 'INVALID_RECORD' | 'INVALID_SCHEMA', errors: [...] }`

Each field error contains `field`, stable `code`, and plain-language `message`.

The record and field specification must be plain objects. The field specification must be non-empty, server-owned, and explicitly set `required: true|false` for every field. Unsupported rule properties, invalid type options and malformed enum definitions fail closed as `INVALID_SCHEMA`.

## 3. Supported field types

| Type | Accepted value | Available rule options |
|---|---|---|
| `string` | String | `required`, `nullable`, `allowBlank`, `minLength`, `maxLength` |
| `id` | Non-blank string | Same text options; blank IDs remain rejected |
| `number` | Finite JavaScript number | `required`, `nullable`, `min`, `max`, `integer` |
| `boolean` | Boolean only | `required`, `nullable` |
| `enum` | Exact string in explicit values list | `required`, `nullable`, `values` |
| `date` | Valid Date object or exact `YYYY-MM-DD` date | `required`, `nullable` |
| `timestamp` | Valid Date object or ISO 8601 timestamp with explicit zone | `required`, `nullable` |
| `array` | Array | `required`, `nullable` |
| `object` | Plain object | `required`, `nullable` |

No values are coerced or normalized. A supplied blank string is rejected by default for text, ID and enum fields. A nullable field accepts explicit `null` only when `nullable: true`. A required nullable field must still be present, but its value may be null.

Date validation checks Gregorian calendar dates, including century leap-year rules. Timestamp validation requires a timezone, valid calendar date/time fields and a UTC offset no greater than ±14:00.

Unknown candidate fields are rejected. This is a mass-assignment safeguard, not authorization.

## 4. Required server usage

- Keep field specifications in server-side source, not browser input, Sheet cells, or client-selected configuration.
- Define operation-specific allowlists. Create and update operations may accept different fields. Do not include server-managed fields in a browser-writable specification.
- Load authoritative existing rows and derive Project_ID, Portfolio_ID, parent and scope context on the server.
- Authenticate and authorize the actor independently.
- Acquire the shared lock, re-read authoritative rows, and repeat cross-record validation while locked.
- Use this helper for shape/scalar checks only; then run the relevant table, foreign-key, composite uniqueness, effective-period and workflow validators.
- Persist through the approved operation/recovery boundary, append audit history and verify the result.
- Never treat a successful helper result as proof that a record is authorized or safe to write.

## 5. Explicit exclusions

This helper does **not**:

- load or write Google Sheets or Drive;
- authenticate or authorize a user;
- validate foreign keys, polymorphic references, project/portfolio membership or ownership;
- validate cross-row uniqueness, effective-date overlap, dependency cycles or referential delete rules;
- enforce status transitions, approvals, separation of duties or record immutability;
- generate IDs or timestamps;
- trim, normalize or otherwise silently change values;
- validate nested contents of arrays/objects;
- define table-specific maximum text lengths, numeric precision, enums or required/conditional rules;
- acquire locks, handle concurrency, provide idempotency, recover partial writes or append audit events.

These rules must be implemented in the relevant trusted service and its table-specific specification. Do not infer unspecified field limits or enum values.

## 6. Synthetic verification

The committed synthetic harness contains 39 cases covering valid/invalid records, required and optional fields, unknown fields, null and blank handling, scalar types, numeric boundaries, enum membership, ISO dates, Gregorian leap years, timestamp timezone/offset rules, malformed schemas and unsupported rule properties.

**Recorded result:** 39/39 synthetic cases passed when the exact committed helper and harness were executed in an isolated JavaScript V8 runtime with minimal Node built-in shims. This is pure source-level execution only. It is not an Apps Script execution, Google Sheets adapter test, concurrency test or live integration test.

## 7. Next implementation boundary

The next step is to define and test the Users and Project_Members field/reference lifecycle rules. Then connect these pure validators to an authorized server-side service only after trusted data-loading, lock/re-read, persistence and audit contracts are defined.

WP-01 remains OPEN. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing and acceptance.


## 8. Initial Portfolio and Project field specifications

Added `PortfolioProjectFieldRules.gs` with server-owned field specifications sourced directly from the canonical data dictionary:

- Portfolio: Portfolio_ID, Portfolio_Name, Owner_User_ID and Status; exact status values Draft, Active, On Hold, Closed, Archived.
- Project: Project_ID, Portfolio_ID, Project_Code, Project_Name, Client_Reference, Start_Date, Finish_Date, Status, Project_Manager_User_ID and Description; exact status values Proposed, Active, On Hold, Completed, Cancelled, Archived.
- Project date order is checked when both dates are present: Start_Date must not be after Finish_Date. String dates are compared as validated ISO calendar dates. Date objects are compared by their runtime-local calendar components; the calling service must normalize Sheet dates consistently. Mixed string/Date representations fail closed.

No maximum text lengths or numeric precision were invented. Optional values should be omitted when absent; the schema does not silently convert blank strings. The field-specification functions themselves validate field shape and the documented date-pair rule only. The separate composition layer described in Section 9 adds active Portfolio owner, Project Portfolio existence, Project_Code uniqueness, active Project Manager membership and create/update ID checks; it still does not grant manager permissions or implement the full server service.

The additional synthetic harness `poc/record-validation/PortfolioProjectFieldRules.test.js` passed 18/18 cases in an isolated JavaScript V8 runtime with minimal Node built-in shims. Combined with the generic 39-case harness, the current pure validation layer has 57/57 synthetic cases passing. No Apps Script or Google Sheets runtime test has been performed.


## 9. Portfolio and Project reference/composition layer

Added `PortfolioProjectReferenceRules.gs` and `PortfolioProjectValidationRules.gs`:

- Portfolio candidate: composes field shape, an active Users-row reference for Owner_User_ID, duplicate existing Portfolio_ID checks, and create/update ID immutability.
- Project candidate: composes field shape/date order, the existing Project-to-Portfolio and Project_Code uniqueness helper, create/update Project_ID checks, and an active Project Manager user with exactly one active membership in the same Project.
- Existing Project validation now fails closed for missing/unknown Portfolio_ID, blank Project_Code and duplicate Project_Code values among unaffected rows within one Portfolio. When updating a row involved in an existing duplicate, the target row is excluded from the old-code scan and its proposed code is checked against every other row, allowing a repair when the new code is unique. Same code in different portfolios remains valid.

For updates, `currentPortfolioId` / `currentProjectId` must be derived from the server's authoritative target record. Do not accept them as proof supplied by the browser. The authoritative Portfolio, Project, Users and Project_Members arrays must be loaded by the server and re-read under the eventual service lock.

A successful Project Manager membership check is **not** an action permission. The result explicitly signals that a separate permission check is still required. Neither composed candidate validator authenticates/authorizes the actor, establishes organization scope, locks, writes, or audits.

**Synthetic evidence:** reference harness 19/19, composed candidate harness 23/23, and ProjectRules harness 28/28. Together with the earlier generic (39) and table-field (18) harnesses, current pure validation evidence is 127/127 isolated V8 cases. This is not Apps Script/Sheets integration or live concurrency proof.


## 10. Users and Project_Members field/reference candidates

Added `UserMembershipFieldRules.gs` and `UserMembershipReferenceRules.gs` with the synthetic harness `poc/record-validation/UserMembershipRules.test.js`.

The Users field specification covers User_ID, conditional Email, Display_Name, Account_Status, Created_At, Created_By, Updated_At and Updated_By. It validates the exact documented account-status values and scalar types. Email is treated only as conditional contact data; no email syntax, normalization algorithm or uniqueness constraint is inferred. Optional actor fields accept omission or explicit null; trusted services remain responsible for populating and validating server-managed actor context.

The Project_Members field specification covers Project_Member_ID, Project_ID, User_ID, Membership_Status, Start_Date and End_Date. It enforces the documented status catalogue and Start_Date ≤ End_Date when both dates are present. The reference candidate helper checks existing Project and Active User references, immutable membership ID, duplicate record IDs and the unique-active-membership rule for each Project_ID + User_ID pair. Non-active historical membership rows remain allowed.

The Users candidate helper checks duplicate User_ID and server-resolved create/update identity semantics. It does not enforce account-status transitions or identity linking. The Project_Members helper does not assign User_Roles, grant permissions or authorize project actions. Membership and permission remain separate.

All authoritative arrays and update IDs must be resolved server-side and re-read under the eventual service lock. The helpers do not authenticate/authorize, lock, persist, audit or connect to Sheets.

**Synthetic evidence:** 39/39 isolated JavaScript V8 cases passed. This is not Node CLI, Apps Script, Sheets integration, concurrency or live testing.
