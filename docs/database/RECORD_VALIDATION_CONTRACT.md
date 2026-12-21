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

The next step is to define approved operation-specific field specifications for foundational tables, starting with Portfolios and Projects, then user profiles and project membership. Add FK/scope validators separately and connect them only after their server-side data-loading and authorization contracts are defined.

WP-01 remains OPEN. WP-02 remains gated. WP-09 remains reserved for final integrated/live testing and acceptance.
