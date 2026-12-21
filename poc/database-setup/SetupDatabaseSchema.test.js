'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '../..');
const source = fs.readFileSync(path.join(root, 'SetupDatabase.gs'), 'utf8');
const register = fs.readFileSync(
  path.join(root, 'docs/database/PHYSICAL_COLUMN_REGISTER.md'),
  'utf8'
);
const dictionary = fs.readFileSync(
  path.join(root, 'docs/database/DATA_DICTIONARY.md'),
  'utf8'
);

const setupHeaders = new Function(source + '\nreturn PPCS_TABLE_HEADERS;')();

function parsePhysicalRegister(markdown) {
  const tables = {};
  let currentTable = null;

  markdown.split(/\r?\n/).forEach((line) => {
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      currentTable = heading[1];
      tables[currentTable] = [];
      return;
    }

    if (!currentTable) return;
    const row = line.match(/^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|/);
    if (row) {
      tables[currentTable].push({
        order: Number(row[1]),
        name: row[2]
      });
    }
  });

  Object.keys(tables).forEach((name) => {
    if (tables[name].length === 0) delete tables[name];
  });
  return tables;
}

const registerTables = parsePhysicalRegister(register);
const setupNames = Object.keys(setupHeaders).sort();
const registerNames = Object.keys(registerTables).sort();

assert.deepStrictEqual(
  setupNames,
  registerNames,
  'SetupDatabase.gs table names must exactly match the physical column register'
);

let setupColumnCount = 0;
let registerColumnCount = 0;

setupNames.forEach((tableName) => {
  const actual = setupHeaders[tableName];
  const expectedRows = registerTables[tableName];
  const expected = expectedRows.map((row) => row.name);

  assert.deepStrictEqual(
    actual,
    expected,
    'Ordered headers differ for table ' + tableName
  );

  assert.strictEqual(
    new Set(actual).size,
    actual.length,
    'Duplicate physical header in table ' + tableName
  );

  expectedRows.forEach((row, index) => {
    assert.strictEqual(
      row.order,
      index + 1,
      'Non-sequential column order in table ' + tableName
    );
  });

  setupColumnCount += actual.length;
  registerColumnCount += expected.length;
});

assert.strictEqual(setupNames.length, 46, 'Expected 46 physical tables');
assert.strictEqual(setupColumnCount, 465, 'Expected 465 physical columns');
assert.strictEqual(registerColumnCount, 465, 'Register should contain 465 columns');

assert.deepStrictEqual(
  setupHeaders.Baseline_Dependencies,
  ['Baseline_Dependency_ID', 'Baseline_ID', 'Source_Dependency_ID', 'Predecessor_Type', 'Predecessor_ID', 'Successor_Type', 'Successor_ID', 'Relationship_Type', 'Lag_Days', 'Snapshot_At'],
  'Baseline_Dependencies must preserve the approved immutable dependency snapshot fields'
);

assert.deepStrictEqual(
  setupHeaders.Auth_Sessions,
  ['Session_ID', 'User_ID', 'Token_Hash', 'Created_At', 'Expires_At', 'Last_Seen_At', 'Revoked_At', 'Revocation_Reason', 'Status'],
  'Auth_Sessions must retain the approved ordered session fields'
);

assert.deepStrictEqual(
  setupHeaders.Progress_Method_Assignments.slice(0, 8),
  ['Assignment_ID', 'Project_ID', 'Target_Type', 'Target_ID', 'Assignment_Scope', 'Method_Code', 'Formula_Version', 'Weight_Basis'],
  'Progress assignments must include scope and pinned formula version before weighting inputs'
);
assert.deepStrictEqual(
  setupHeaders.Progress_Method_Catalog,
  ['Method_Code', 'Method_Name', 'Method_Category', 'Formula_Version', 'Required_Inputs', 'Description', 'Is_Active'],
  'Progress method catalogue must retain the formula version as part of its composite key'
);


const baselineDependencySection = dictionary.match(
  /### Baseline_Dependencies\s+([\s\S]*?)(?=\n### |\n## )/
);
assert.ok(baselineDependencySection, 'Canonical dictionary must define Baseline_Dependencies');
const baselineDependencyFields = [...baselineDependencySection[1].matchAll(/^\|\s*([^|]+?)\s*\|/gm)]
  .map((match) => match[1].trim())
  .filter((field) => field !== 'Field' && field !== '---');
assert.deepStrictEqual(
  baselineDependencyFields,
  setupHeaders.Baseline_Dependencies,
  'Baseline dependency dictionary fields/order must match the physical initializer'
);

const assignmentSection = dictionary.match(
  /### Progress_Method_Assignments\s+([\s\S]*?)(?=\n### |\n## )/
);
assert.ok(assignmentSection, 'Canonical dictionary must define Progress_Method_Assignments');
const dictionaryAssignmentFields = [...assignmentSection[1].matchAll(/^\|\s*([^|]+?)\s*\|/gm)]
  .map((match) => match[1].trim())
  .filter((field) => field !== 'Field' && field !== '---');
assert.deepStrictEqual(
  dictionaryAssignmentFields,
  setupHeaders.Progress_Method_Assignments,
  'Canonical assignment dictionary fields/order must match the physical initializer'
);
assert.ok(
  assignmentSection[1].includes('Assignment_Scope') &&
  assignmentSection[1].includes('Formula_Version'),
  'Assignment scope and formula version must remain documented'
);

process.stdout.write(
  'PASS: ' + setupNames.length + ' tables and ' +
  setupColumnCount + ' ordered headers match the physical column register.\n'
);
