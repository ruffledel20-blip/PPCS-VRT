'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '../..');
const sourcePaths = [
  'RecordValidationRules.gs',
  'PortfolioProjectFieldRules.gs',
  'PortfolioProjectReferenceRules.gs',
  'ProjectRules.gs',
  'PortfolioProjectValidationRules.gs'
];
sourcePaths.forEach((name) => {
  const fullPath = path.join(root, name);
  vm.runInThisContext(fs.readFileSync(fullPath, 'utf8'), { filename: fullPath });
});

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
  { User_ID: 'U-2', Account_Status: 'Suspended' }
];
const portfolios = [
  { Portfolio_ID: 'PORT-1' },
  { Portfolio_ID: 'PORT-2' }
];
const projects = [
  { Project_ID: 'PRJ-1', Portfolio_ID: 'PORT-1', Project_Code: 'A-01' },
  { Project_ID: 'PRJ-2', Portfolio_ID: 'PORT-2', Project_Code: 'A-01' }
];
const members = [
  { Project_Member_ID: 'PM-1', Project_ID: 'PRJ-1', User_ID: 'U-1', Membership_Status: 'Active' }
];
function portfolio(id, owner='U-1', status='Active') {
  return { Portfolio_ID: id, Portfolio_Name: 'Infrastructure', Owner_User_ID: owner, Status: status };
}
function project(id, portfolioId='PORT-1', code='NEW', extra={}) {
  return Object.assign({
    Project_ID: id, Portfolio_ID: portfolioId, Project_Code: code,
    Project_Name: 'Bridge', Status: 'Proposed'
  }, extra);
}

testCase('accepts valid Portfolio create with active owner', () => valid(PPCS_validatePortfolioCandidate_(portfolio('PORT-3'), users, portfolios), 'PORTFOLIO_CANDIDATE_VALID'));
testCase('rejects Portfolio create with reused ID', () => invalid(PPCS_validatePortfolioCandidate_(portfolio('PORT-1'), users, portfolios), 'PORTFOLIO_ID_CONFLICT'));
testCase('accepts Portfolio update retaining its ID', () => valid(PPCS_validatePortfolioCandidate_(portfolio('PORT-1', 'U-1', 'On Hold'), users, portfolios, 'PORT-1'), 'PORTFOLIO_CANDIDATE_VALID'));
testCase('rejects Portfolio update that changes its ID', () => invalid(PPCS_validatePortfolioCandidate_(portfolio('PORT-2'), users, portfolios, 'PORT-1'), 'PORTFOLIO_ID_IMMUTABLE'));
testCase('rejects Portfolio update when target is missing', () => invalid(PPCS_validatePortfolioCandidate_(portfolio('PORT-3'), users, portfolios, 'PORT-3'), 'PORTFOLIO_TO_UPDATE_NOT_FOUND'));
testCase('rejects Portfolio with inactive owner', () => invalid(PPCS_validatePortfolioCandidate_(portfolio('PORT-3', 'U-2'), users, portfolios), 'PORTFOLIO_OWNER_NOT_ACTIVE'));
testCase('rejects malformed existing Portfolio rows', () => invalid(PPCS_validatePortfolioCandidate_(portfolio('PORT-3'), users, [{ Portfolio_ID: '' }]), 'INVALID_EXISTING_PORTFOLIO'));
testCase('rejects duplicate existing Portfolio IDs', () => invalid(PPCS_validatePortfolioCandidate_(portfolio('PORT-3'), users, [...portfolios, { Portfolio_ID: 'PORT-1' }]), 'DUPLICATE_EXISTING_PORTFOLIO_ID'));
testCase('requires authoritative Portfolio rows', () => invalid(PPCS_validatePortfolioCandidate_(portfolio('PORT-3'), users, null), 'INVALID_PORTFOLIO_CONTEXT'));

testCase('accepts Project create with a valid Portfolio and unused code', () => valid(PPCS_validateProjectCandidate_(project('PRJ-3'), portfolios, projects), 'PROJECT_CANDIDATE_VALID'));
testCase('accepts same Project_Code in another Portfolio', () => valid(PPCS_validateProjectCandidate_(project('PRJ-3', 'PORT-1', 'A-01'), portfolios, projects), 'PROJECT_CANDIDATE_VALID') === undefined);
testCase('rejects duplicate Project_Code in same Portfolio', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-3', 'PORT-1', 'A-01'), portfolios, [...projects, { Project_ID: 'PRJ-4', Portfolio_ID: 'PORT-1', Project_Code: 'A-01' }]), 'PROJECT_CODE_CONFLICT'));
testCase('rejects Project with unknown Portfolio', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-3', 'PORT-X'), portfolios, projects), 'PORTFOLIO_NOT_FOUND'));
testCase('rejects Project create with reused Project_ID', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-1'), portfolios, projects), 'PROJECT_ID_CONFLICT'));
testCase('accepts Project update retaining ID and code', () => valid(PPCS_validateProjectCandidate_(project('PRJ-1', 'PORT-1', 'A-01'), portfolios, projects, null, null, 'PRJ-1'), 'PROJECT_CANDIDATE_VALID'));
testCase('rejects Project update that changes ID', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-3'), portfolios, projects, null, null, 'PRJ-1'), 'PROJECT_ID_IMMUTABLE'));
testCase('rejects Project update with missing target', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-3'), portfolios, projects, null, null, 'PRJ-3'), 'PROJECT_TO_UPDATE_NOT_FOUND'));
testCase('accepts active Project Manager membership but flags separate permission check', () => {
  const result = PPCS_validateProjectCandidate_(project('PRJ-3', 'PORT-1', 'NEW', { Project_Manager_User_ID: 'U-1' }), portfolios, projects, users, [
    ...members,
    { Project_Member_ID: 'PM-3', Project_ID: 'PRJ-3', User_ID: 'U-1', Membership_Status: 'Active' }
  ]);
  valid(result, 'PROJECT_CANDIDATE_VALID');
  assert.strictEqual(result.managerMembershipValidated, true);
  assert.strictEqual(result.managerPermissionMustBeCheckedSeparately, true);
});
testCase('rejects Project Manager without active membership', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-3', 'PORT-1', 'NEW', { Project_Manager_User_ID: 'U-1' }), portfolios, projects, users, members), 'PROJECT_MANAGER_NOT_ACTIVE_MEMBER'));
testCase('rejects Project Manager with inactive account', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-3', 'PORT-1', 'NEW', { Project_Manager_User_ID: 'U-2' }), portfolios, projects, users, members), 'PROJECT_MANAGER_NOT_ACTIVE'));
testCase('accepts Project without manager assignment', () => {
  const result = PPCS_validateProjectCandidate_(project('PRJ-3'), portfolios, projects);
  valid(result, 'PROJECT_CANDIDATE_VALID');
  assert.strictEqual(result.managerMembershipValidated, false);
});
testCase('rejects duplicate IDs in authoritative Project rows', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-3'), portfolios, [...projects, { Project_ID: 'PRJ-1' }]), 'DUPLICATE_PROJECT_ID'));
testCase('requires authoritative Project rows', () => invalid(PPCS_validateProjectCandidate_(project('PRJ-3'), portfolios, null), 'INVALID_PROJECT_CONTEXT'));

process.stdout.write('\n' + passed + '/' + (passed + failed) + ' composed Portfolio/Project validation tests passed.\n');
if (failed) process.exitCode = 1;
