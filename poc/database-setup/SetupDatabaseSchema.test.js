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

assert.strictEqual(setupNames.length, 44, 'Expected 44 physical tables');
assert.strictEqual(setupColumnCount, 444, 'Expected 444 physical columns');
assert.strictEqual(registerColumnCount, 444, 'Register should contain 444 columns');

process.stdout.write(
  'PASS: ' + setupNames.length + ' tables and ' +
  setupColumnCount + ' ordered headers match the physical column register.\n'
);
