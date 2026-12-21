'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '../..');
const sourcePath = path.join(root, 'PortfolioProjectReferenceRules.gs');
vm.runInThisContext(fs.readFileSync(sourcePath, 'utf8'), { filename: sourcePath });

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
function valid(result, code) {
  assert.strictEqual(result.valid, true, JSON.stringify(result));
  if (code) assert.strictEqual(result.code, code);
}
function invalid(result, code) {
  assert.strictEqual(result.valid, false, JSON.stringify(result));
  assert.strictEqual(result.code, code);
}
const users = [
  { User_ID: 'U-1', Account_Status: 'Active' },
  { User_ID: 'U-2', Account_Status: 'Suspended' },
  { User_ID: 'U-3', Account_Status: 'Pending' },
  { User_ID: 'U-4', Account_Status: 'Active' }
];
const members = [
  { Project_Member_ID: 'PM-1', Project_ID: 'P-1', User_ID: 'U-1', Membership_Status: 'Active' },
  { Project_Member_ID: 'PM-2', Project_ID: 'P-1', User_ID: 'U-2', Membership_Status: 'Suspended' },
  { Project_Member_ID: 'PM-3', Project_ID: 'P-2', User_ID: 'U-1', Membership_Status: 'Active' }
];

testCase('accepts an active Portfolio owner', () => valid(PPCS_validatePortfolioOwnerReference_({ Owner_User_ID: 'U-1' }, users), 'PORTFOLIO_OWNER_REFERENCE_VALID'));
testCase('rejects missing Portfolio owner ID', () => invalid(PPCS_validatePortfolioOwnerReference_({}, users), 'INVALID_PORTFOLIO_OWNER_CONTEXT'));
testCase('rejects missing authoritative Users rows', () => invalid(PPCS_validatePortfolioOwnerReference_({ Owner_User_ID: 'U-1' }, null), 'INVALID_PORTFOLIO_OWNER_CONTEXT'));
testCase('rejects unknown Portfolio owner', () => invalid(PPCS_validatePortfolioOwnerReference_({ Owner_User_ID: 'U-X' }, users), 'PORTFOLIO_OWNER_NOT_FOUND'));
testCase('rejects inactive Portfolio owner', () => invalid(PPCS_validatePortfolioOwnerReference_({ Owner_User_ID: 'U-2' }, users), 'PORTFOLIO_OWNER_NOT_ACTIVE'));
testCase('rejects malformed authoritative user rows', () => invalid(PPCS_validatePortfolioOwnerReference_({ Owner_User_ID: 'U-1' }, [...users, { User_ID: 'U-4', Account_Status: 'Unknown' }]), 'INVALID_USER_REFERENCE_DATA'));
testCase('rejects duplicate User_ID values', () => invalid(PPCS_validatePortfolioOwnerReference_({ Owner_User_ID: 'U-1' }, [...users, { User_ID: 'U-1', Account_Status: 'Active' }]), 'DUPLICATE_USER_ID'));
testCase('accepts a Project without an assigned manager', () => valid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1' }, null, null), 'PROJECT_MANAGER_NOT_ASSIGNED'));
testCase('accepts an active manager with active membership in same project', () => {
  const result = PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-1' }, users, members);
  valid(result, 'PROJECT_MANAGER_MEMBERSHIP_VALID');
  assert.strictEqual(result.authorizationRequired, true);
});
testCase('rejects missing Project_ID', () => invalid(PPCS_validateProjectManagerMembership_({ Project_Manager_User_ID: 'U-1' }, users, members), 'INVALID_PROJECT_MANAGER_CONTEXT'));
testCase('rejects assigned manager without authoritative arrays', () => invalid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-1' }, null, null), 'INVALID_PROJECT_MANAGER_CONTEXT'));
testCase('rejects unknown manager', () => invalid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-X' }, users, members), 'PROJECT_MANAGER_NOT_FOUND'));
testCase('rejects inactive manager', () => invalid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-2' }, users, members), 'PROJECT_MANAGER_NOT_ACTIVE'));
testCase('rejects active manager without active membership', () => invalid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-4' }, users, members), 'PROJECT_MANAGER_NOT_ACTIVE_MEMBER'));
testCase('rejects membership in a different project', () => invalid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-3', Project_Manager_User_ID: 'U-1' }, users, members), 'PROJECT_MANAGER_NOT_ACTIVE_MEMBER'));
testCase('rejects duplicate active membership for same project/user', () => invalid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-1' }, users, [...members, { Project_Member_ID: 'PM-4', Project_ID: 'P-1', User_ID: 'U-1', Membership_Status: 'Active' }]), 'DUPLICATE_ACTIVE_PROJECT_MEMBERSHIP'));
testCase('rejects duplicate Project_Member_ID in authoritative rows', () => invalid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-1' }, users, [...members, { Project_Member_ID: 'PM-1', Project_ID: 'P-1', User_ID: 'U-1', Membership_Status: 'Active' }]), 'DUPLICATE_PROJECT_MEMBER_ID'));
testCase('rejects malformed Project_Members rows', () => invalid(PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-1' }, users, [...members, { Project_Member_ID: '', Project_ID: 'P-1', User_ID: 'U-1', Membership_Status: 'Active' }]), 'INVALID_PROJECT_MEMBERSHIP_DATA'));
testCase('does not treat active membership as permission grant', () => {
  const result = PPCS_validateProjectManagerMembership_({ Project_ID: 'P-1', Project_Manager_User_ID: 'U-1' }, users, members);
  valid(result);
  assert.strictEqual(result.authorizationRequired, true);
});

process.stdout.write('\n' + passed + '/' + (passed + failed) + ' Portfolio/Project reference tests passed.\n');
if (failed) process.exitCode = 1;
