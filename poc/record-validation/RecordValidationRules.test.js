'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '../..');
const sourcePath = path.join(root, 'RecordValidationRules.gs');
const source = fs.readFileSync(sourcePath, 'utf8');
vm.runInThisContext(source, { filename: sourcePath });

let passed = 0;
let failed = 0;
function testCase(name, fn) {
  try {
    fn();
    passed++;
    process.stdout.write('PASS ' + name + '\\n');
  } catch (error) {
    failed++;
    process.stderr.write('FAIL ' + name + ': ' + error.message + '\\n');
  }
}
function valid(record, schema) {
  const result = PPCS_validateRecordShape_(record, schema);
  assert.strictEqual(result.valid, true, JSON.stringify(result.errors));
  assert.strictEqual(result.code, 'RECORD_VALID');
  assert.deepStrictEqual(result.errors, []);
}
function invalid(record, schema, field, code) {
  const result = PPCS_validateRecordShape_(record, schema);
  assert.strictEqual(result.valid, false);
  const found = result.errors.find((item) => item.field === field && item.code === code);
  assert.ok(found, JSON.stringify(result.errors));
}
const basic = {
  Record_ID: { type: 'id', required: true },
  Name: { type: 'string', required: true, minLength: 2, maxLength: 8 },
  Count: { type: 'number', required: false, min: 0, max: 10, integer: true },
  Active: { type: 'boolean', required: true }
};

testCase('accepts a valid record and leaves values unchanged', () => {
  const row = { Record_ID: 'R-1', Name: 'PPCS', Count: 3, Active: true };
  const before = JSON.stringify(row);
  valid(row, basic);
  assert.strictEqual(JSON.stringify(row), before);
});
testCase('allows an optional field to be absent', () => valid({ Record_ID: 'R-1', Name: 'App', Active: false }, basic));
testCase('rejects a missing required field', () => invalid({ Name: 'App', Active: true }, basic, 'Record_ID', 'REQUIRED_FIELD_MISSING'));
testCase('rejects unknown fields to prevent mass assignment', () => invalid({ Record_ID: 'R-1', Name: 'App', Active: true, Admin: true }, basic, 'Admin', 'UNKNOWN_FIELD'));
testCase('rejects null unless nullable is explicitly enabled', () => invalid({ Record_ID: 'R-1', Name: null, Active: true }, basic, 'Name', 'NULL_NOT_ALLOWED'));
testCase('accepts null for an explicitly nullable field', () => valid({ Record_ID: 'R-1', Name: 'App', Count: null, Active: true }, {
  Record_ID: basic.Record_ID, Name: basic.Name,
  Count: { type: 'number', required: false, nullable: true }, Active: basic.Active
}));
testCase('rejects blank text by default', () => invalid({ Record_ID: 'R-1', Name: '   ', Active: true }, basic, 'Name', 'BLANK_NOT_ALLOWED'));
testCase('accepts blank text only when explicitly allowed', () => valid({ Record_ID: 'R-1', Name: '', Active: true }, {
  Record_ID: basic.Record_ID, Name: { type: 'string', required: true, allowBlank: true }, Active: basic.Active
}));
testCase('rejects non-text for string fields', () => invalid({ Record_ID: 'R-1', Name: 123, Active: true }, basic, 'Name', 'INVALID_TYPE'));
testCase('rejects numeric strings without coercion', () => invalid({ Record_ID: 'R-1', Name: 'App', Count: '3', Active: true }, basic, 'Count', 'INVALID_TYPE'));
testCase('rejects non-finite numbers', () => invalid({ Record_ID: 'R-1', Name: 'App', Count: Infinity, Active: true }, basic, 'Count', 'INVALID_TYPE'));
testCase('rejects numbers below configured minimum', () => invalid({ Record_ID: 'R-1', Name: 'App', Count: -1, Active: true }, basic, 'Count', 'BELOW_MINIMUM'));
testCase('rejects numbers above configured maximum', () => invalid({ Record_ID: 'R-1', Name: 'App', Count: 11, Active: true }, basic, 'Count', 'ABOVE_MAXIMUM'));
testCase('rejects fractional numbers when integer is required', () => invalid({ Record_ID: 'R-1', Name: 'App', Count: 1.5, Active: true }, basic, 'Count', 'INTEGER_REQUIRED'));
testCase('rejects overlong text', () => invalid({ Record_ID: 'R-1', Name: 'TooLongName', Active: true }, basic, 'Name', 'TEXT_TOO_LONG'));
testCase('rejects text shorter than configured minimum', () => invalid({ Record_ID: 'R-1', Name: 'A', Active: true }, basic, 'Name', 'TEXT_TOO_SHORT'));
testCase('requires exact boolean values', () => invalid({ Record_ID: 'R-1', Name: 'App', Active: 'TRUE' }, basic, 'Active', 'INVALID_TYPE'));
testCase('accepts an approved enum value', () => valid({ Status: 'Active' }, {
  Status: { type: 'enum', required: true, values: ['Active', 'Inactive'] }
}));
testCase('rejects an unapproved enum value', () => invalid({ Status: 'Pending' }, {
  Status: { type: 'enum', required: true, values: ['Active', 'Inactive'] }
}, 'Status', 'INVALID_ENUM_VALUE'));
testCase('accepts a real ISO calendar date', () => valid({ Date: '2024-02-29' }, {
  Date: { type: 'date', required: true }
}));
testCase('rejects an impossible ISO calendar date', () => invalid({ Date: '2025-02-29' }, {
  Date: { type: 'date', required: true }
}, 'Date', 'INVALID_DATE'));
testCase('applies Gregorian leap-year rules to century years', () => {
  valid({ Date: '2000-02-29' }, { Date: { type: 'date', required: true } });
  invalid({ Date: '1900-02-29' }, { Date: { type: 'date', required: true } }, 'Date', 'INVALID_DATE');
});
testCase('rejects a non-ISO date string', () => invalid({ Date: '02/29/2024' }, {
  Date: { type: 'date', required: true }
}, 'Date', 'INVALID_DATE'));
testCase('accepts a valid Date object for a date field', () => valid({ Date: new Date('2024-02-29T00:00:00Z') }, {
  Date: { type: 'date', required: true }
}));
testCase('accepts an ISO timestamp with explicit UTC zone', () => valid({ At: '2026-12-21T10:20:30Z' }, {
  At: { type: 'timestamp', required: true }
}));
testCase('accepts an ISO timestamp with explicit numeric offset', () => valid({ At: '2026-12-21T10:20:30+08:00' }, {
  At: { type: 'timestamp', required: true }
}));
testCase('rejects a timestamp without explicit timezone', () => invalid({ At: '2026-12-21T10:20:30' }, {
  At: { type: 'timestamp', required: true }
}, 'At', 'INVALID_TIMESTAMP'));
testCase('rejects an invalid timestamp date', () => invalid({ At: '2026-02-30T10:20:30Z' }, {
  At: { type: 'timestamp', required: true }
}, 'At', 'INVALID_TIMESTAMP'));
testCase('rejects an invalid timestamp clock or UTC offset', () => {
  invalid({ At: '2026-12-21T25:20:30Z' }, { At: { type: 'timestamp', required: true } }, 'At', 'INVALID_TIMESTAMP');
  invalid({ At: '2026-12-21T10:20:30+14:01' }, { At: { type: 'timestamp', required: true } }, 'At', 'INVALID_TIMESTAMP');
});
testCase('accepts arrays and plain objects only for matching types', () => valid({
  Items: [1, 2], Metadata: { source: 'test' }
}, {
  Items: { type: 'array', required: true },
  Metadata: { type: 'object', required: true }
}));
testCase('rejects an array for an object field', () => invalid({ Metadata: [] }, {
  Metadata: { type: 'object', required: true }
}, 'Metadata', 'INVALID_TYPE'));
testCase('rejects a malformed field specification without required flag', () => {
  const result = PPCS_validateRecordShape_({ Name: 'A' }, { Name: { type: 'string' } });
  assert.strictEqual(result.code, 'INVALID_SCHEMA');
});
testCase('rejects an unsupported field type', () => {
  const result = PPCS_validateRecordShape_({ Name: 'A' }, { Name: { type: 'currency', required: true } });
  assert.strictEqual(result.code, 'INVALID_SCHEMA');
});
testCase('rejects enum schema without values', () => {
  const result = PPCS_validateRecordShape_({ Status: 'Active' }, { Status: { type: 'enum', required: true } });
  assert.strictEqual(result.code, 'INVALID_SCHEMA');
});
testCase('rejects duplicate enum schema values', () => {
  const result = PPCS_validateRecordShape_({ Status: 'Active' }, { Status: { type: 'enum', required: true, values: ['Active', 'Active'] } });
  assert.strictEqual(result.code, 'INVALID_SCHEMA');
});
testCase('rejects inconsistent text length limits in schema', () => {
  const result = PPCS_validateRecordShape_({ Name: 'A' }, { Name: { type: 'string', required: true, minLength: 5, maxLength: 2 } });
  assert.strictEqual(result.code, 'INVALID_SCHEMA');
});
testCase('rejects numeric limits on a text field in schema', () => {
  const result = PPCS_validateRecordShape_({ Name: 'A' }, { Name: { type: 'string', required: true, min: 0 } });
  assert.strictEqual(result.code, 'INVALID_SCHEMA');
});
testCase('rejects malformed record and empty schema', () => {
  assert.strictEqual(PPCS_validateRecordShape_(null, basic).code, 'INVALID_RECORD');
  assert.strictEqual(PPCS_validateRecordShape_([], basic).code, 'INVALID_RECORD');
  assert.strictEqual(PPCS_validateRecordShape_({ Name: 'A' }, {}).code, 'INVALID_SCHEMA');
});
testCase('rejects unknown rule properties instead of silently ignoring them', () => {
  const result = PPCS_validateRecordShape_({ Name: 'A' }, { Name: { type: 'string', required: true, regex: '.*' } });
  assert.strictEqual(result.code, 'INVALID_SCHEMA');
});

process.stdout.write('\\n' + passed + '/' + (passed + failed) + ' record-shape tests passed.\\n');
if (failed) process.exitCode = 1;
