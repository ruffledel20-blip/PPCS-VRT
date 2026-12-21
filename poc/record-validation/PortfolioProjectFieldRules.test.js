'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '../..');
const genericPath = path.join(root, 'RecordValidationRules.gs');
const tablePath = path.join(root, 'PortfolioProjectFieldRules.gs');
vm.runInThisContext(fs.readFileSync(genericPath, 'utf8'), { filename: genericPath });
vm.runInThisContext(fs.readFileSync(tablePath, 'utf8'), { filename: tablePath });

let passed = 0;
let failed = 0;
function testCase(name, fn) {
  try {
    fn();
    passed++;
    process.stdout.write('PASS ' + name + '\n');
  } catch (error) {
    failed++;
    process.stderr.write('FAIL ' + name + ': ' + error.message + '\n');
  }
}
function valid(result) {
  assert.strictEqual(result.valid, true, JSON.stringify(result.errors));
}
function invalid(result, code) {
  assert.strictEqual(result.valid, false, JSON.stringify(result));
  assert.strictEqual(result.code, code);
}

testCase('accepts a Portfolio matching the dictionary', () => valid(PPCS_validatePortfolioFieldShape_({
  Portfolio_ID: 'PORT-1',
  Portfolio_Name: 'Infrastructure',
  Owner_User_ID: 'USR-1',
  Status: 'Active'
})));
testCase('rejects missing Portfolio owner', () => invalid(PPCS_validatePortfolioFieldShape_({
  Portfolio_ID: 'PORT-1', Portfolio_Name: 'Infrastructure', Status: 'Active'
}), 'RECORD_INVALID'));
testCase('rejects blank Portfolio name', () => invalid(PPCS_validatePortfolioFieldShape_({
  Portfolio_ID: 'PORT-1', Portfolio_Name: '  ', Owner_User_ID: 'USR-1', Status: 'Active'
}), 'RECORD_INVALID'));
testCase('rejects an unapproved Portfolio status', () => invalid(PPCS_validatePortfolioFieldShape_({
  Portfolio_ID: 'PORT-1', Portfolio_Name: 'Infrastructure', Owner_User_ID: 'USR-1', Status: 'Open'
}), 'RECORD_INVALID'));
testCase('rejects an unexpected Portfolio field', () => invalid(PPCS_validatePortfolioFieldShape_({
  Portfolio_ID: 'PORT-1', Portfolio_Name: 'Infrastructure', Owner_User_ID: 'USR-1', Status: 'Active', Is_Admin: true
}), 'RECORD_INVALID'));
testCase('accepts a Project with required fields and no optional fields', () => valid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge', Status: 'Proposed'
})));
testCase('accepts all documented Project optional fields', () => valid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge',
  Client_Reference: 'CLIENT-7', Start_Date: '2026-01-01', Finish_Date: '2026-12-31',
  Status: 'Active', Project_Manager_User_ID: 'USR-1', Description: 'Bridge replacement'
})));
testCase('rejects missing mandatory Portfolio_ID', () => invalid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Project_Code: 'A-01', Project_Name: 'Bridge', Status: 'Proposed'
}), 'RECORD_INVALID'));
testCase('rejects blank Project_Code', () => invalid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: ' ', Project_Name: 'Bridge', Status: 'Proposed'
}), 'RECORD_INVALID'));
testCase('rejects invalid Project status', () => invalid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge', Status: 'Open'
}), 'RECORD_INVALID'));
testCase('accepts Start_Date equal to Finish_Date', () => valid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge',
  Start_Date: '2026-03-01', Finish_Date: '2026-03-01', Status: 'Proposed'
})));
testCase('rejects Start_Date after Finish_Date', () => invalid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge',
  Start_Date: '2026-04-01', Finish_Date: '2026-03-31', Status: 'Proposed'
}), 'PROJECT_DATE_ORDER_INVALID'));
testCase('accepts ordered Date objects', () => valid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge',
  Start_Date: new Date('2026-03-01T00:00:00Z'), Finish_Date: new Date('2026-03-02T00:00:00Z'), Status: 'Proposed'
})));
testCase('rejects reversed Date objects', () => invalid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge',
  Start_Date: new Date('2026-03-02T00:00:00Z'), Finish_Date: new Date('2026-03-01T00:00:00Z'), Status: 'Proposed'
}), 'PROJECT_DATE_ORDER_INVALID'));
testCase('treats Date objects on the same calendar day as an equal date range', () => valid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge',
  Start_Date: new Date('2026-03-01T08:00:00Z'), Finish_Date: new Date('2026-03-01T18:00:00Z'), Status: 'Proposed'
})));
testCase('rejects mixed string and Date date representations', () => invalid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge',
  Start_Date: '2026-03-01', Finish_Date: new Date('2026-03-02T00:00:00Z'), Status: 'Proposed'
}), 'PROJECT_DATE_REPRESENTATION_MISMATCH'));
testCase('rejects invalid Project date before date ordering', () => invalid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge',
  Start_Date: '2026-02-30', Finish_Date: '2026-03-02', Status: 'Proposed'
}), 'RECORD_INVALID'));
testCase('rejects unexpected Project fields', () => invalid(PPCS_validateProjectFieldShape_({
  Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01', Project_Name: 'Bridge', Status: 'Proposed',
  Organization_ID: 'ORG-1'
}), 'RECORD_INVALID'));

process.stdout.write('\n' + passed + '/' + (passed + failed) + ' Portfolio/Project field-rule tests passed.\n');
if (failed) process.exitCode = 1;
