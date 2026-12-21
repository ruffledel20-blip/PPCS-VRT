# PPCS development database migration plan

**Status:** Design only — no workbook has been inspected, copied, migrated or modified.

## 1. Purpose and boundary

The approved progress-configuration schema increased the expected initializer from the earlier 444-column layout to 446 columns. The two added assignment fields are `Assignment_Scope` and `Formula_Version`. The method catalogue already contains `Formula_Version`; its identity is now the composite pair (`Method_Code`, `Formula_Version`).

This plan applies only if a separately identified **development** workbook is found to use the older assignment layout. It does not authorize any production access, sharing change, deployment, migration execution or Google resource creation.

The original workbook must remain unchanged throughout preparation and candidate migration. Never run the revised initializer directly against an older workbook: its intentional schema-mismatch stop must remain in place.

## 2. Required preflight — read-only

Before preparing a candidate, a future migration tool must:

1. Resolve the exact development spreadsheet ID from the development script's `PPCS_DATABASE_ID` property.
2. Verify the exact title `PPCS Database - Development` and the expected setup-owned development marker. If the ID, title or marker does not match, stop.
3. Read all worksheet names, ordered headers, row counts, values, formulas and key identifiers without writing.
4. Classify the workbook as one of:
   - current 446-column schema — no migration required;
   - recognized older 444-column schema — eligible for mapping preflight;
   - unknown, partial, mixed or otherwise mismatched schema — stop for manual review.
5. Produce a dry-run report showing every proposed mapping, every validation failure, row counts and duplicate/reference checks. No automatic repair or guessed mapping is allowed.

The preflight must not change sharing permissions, script properties, worksheet contents, formulas, formatting or deployment settings.

## 3. Deterministic mapping from the earlier assignment layout

The older `Progress_Method_Assignments` table contains `Assignment_ID`, `Project_ID`, `Target_Type`, `Target_ID`, `Method_Code`, `Weight_Basis`, effective dates, `Configuration_Version`, status and configuration audit fields. It does not contain the two newly approved fields.

For every existing assignment, the candidate mapper may derive the new fields only when all checks below succeed:

### 3.1 Formula_Version

- Find catalogue rows for the exact `Method_Code`.
- Require exactly one matching catalogue row and a nonblank `Formula_Version`.
- Copy that version literally into the candidate assignment.
- If there are zero or multiple matches, stop that row and the migration; do not select the newest, active-looking or most common version.

### 3.2 Assignment_Scope

- If `Target_Type=Project` and `Target_ID` is blank, inspect the unique referenced catalogue row:
  - `Method_Category=Leaf` maps to `LEAF_DEFAULT`.
  - `Method_Category=Rollup` maps to `ROLLUP_DEFAULT`.
  - Any other or missing category blocks migration.
- If `Target_Type` is Module, Activity, Task or Sub_Task and `Target_ID` is nonblank, map to `ENTITY_OVERRIDE` only after verifying that the exact target exists under the same `Project_ID` and that the catalogue method category matches the target's current immediate-child shape.
- Any Project row with a nonblank target ID, or WBS row with a blank/unknown target, blocks migration.

This mapping preserves the method's declared category; it does not invent a missing Project default. If an older project has only one of the two Project defaults, the other remains unconfigured and the resolver will report Not Calculable until an Administrator deliberately configures it.

### 3.3 Versions and effective periods

- Preserve every existing `Configuration_Version`; never renumber history.
- Validate positive whole-number versions and uniqueness within the new exact key (`Project_ID`, `Target_Type`, `Target_ID`, `Assignment_Scope`). A duplicate or malformed version blocks migration.
- Validate every date and inclusive range. Any overlap between active rows for the same new key blocks migration. Do not auto-close old rows during migration.
- Preserve statuses, IDs, actor, timestamp, reason and all other existing values unchanged.
- Gaps in historical version numbers are retained. The next new assignment uses the highest existing version plus one for that exact key.

## 4. Candidate-first migration — never modify the original

If preflight reports no blocking issue and the user separately authorizes the work:

1. Create a separate development migration candidate from the identified development workbook. The original remains untouched and is the rollback source.
2. Verify the candidate identity and record its ID. Do not assume the source workbook's sharing permissions were copied; inspect and report them. Do not change sharing unless the user has explicitly authorized that exact operation.
3. Apply only the two approved new assignment columns to the candidate, preserving the specified physical column order. Map rows by header name, not by fixed column position.
4. Preserve all existing IDs, values, row order, formulas and non-target worksheet content. Do not clear, truncate, recreate or silently normalize existing data.
5. Do not rewrite method catalogue versions, approved progress observations, calculation history or unrelated tables.
6. Run a complete comparison against the original plus the approved mapping: all non-target sheets unchanged; all row counts retained; all IDs retained; all assignment mappings explained; all references valid; all dates and versions valid; no duplicate active periods; no formula/value loss.
7. Run the current 44-table / 446-ordered-header schema verification against the candidate. A failed check means the candidate is rejected; the original remains untouched.
8. Report candidate ID, mapping report, verification evidence, warnings and rollback instructions. Do not switch `PPCS_DATABASE_ID`, deploy, or use the candidate in an application until the user separately approves the next step.

## 5. Stop conditions

Stop without modifying the original or proceeding with the candidate if any of the following occurs:

- wrong or unverified workbook ID, title or setup marker;
- unknown or mixed schema;
- duplicate/missing method catalogue match or formula version;
- unresolvable target, project mismatch or method-category/target-shape mismatch;
- invalid/duplicate configuration versions or overlapping active periods;
- formulas, IDs, row counts or unrelated data cannot be preserved and reconciled;
- Google policy, Drive quota or cost is unclear, or any step would require billing activation or a paid service.

No automatic paid upgrade is permitted. If free storage or execution capacity is unavailable, stop and ask the user.

## 6. Rollback and acceptance

The source development workbook remains the untouched rollback reference. A candidate is not accepted merely because the new headers exist. Acceptance requires the full comparison report and explicit user approval before any script-property pointer change or further use. Any production migration would require a separate design and explicit authorization; this development plan cannot be reused as production authorization.

## 7. Current evidence boundary

This is a documented migration design only. No Google workbook has been inspected or copied; no migration code has been written or run; no sharing setting or script property has changed; no deployment, production access, paid service or billing activation has occurred. Apps Script/Sheets migration verification remains pending and live testing remains reserved for WP-09.
