'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.resolve(__dirname, '../../ProgressConfigurationRecoveryRules.gs'), 'utf8');
const planner = new Function(source + '\nreturn planPpcsProgressConfigurationRecovery;')();

const expected = {
  Assignment_ID: 'NEW-2', Project_ID: 'P1', Target_Type: 'Project', Target_ID: '',
  Assignment_Scope: 'LEAF_DEFAULT', Method_Code: 'DURATION', Formula_Version: '1.0',
  Weight_Basis: '', Effective_From: '2026-07-01', Effective_To: '',
  Configuration_Version: 2, Configured_By: 'U1', Configured_At: '2026-06-21T10:00:00Z',
  Change_Reason: 'Updated approach'
};
const prior = {
  Assignment_ID: 'OLD-1', Project_ID: 'P1', Target_Type: 'Project', Target_ID: '',
  Assignment_Scope: 'LEAF_DEFAULT', Method_Code: 'DURATION', Formula_Version: '1.0',
  Weight_Basis: '', Effective_From: '2026-01-01', Effective_To: '',
  Configuration_Version: 1, Configured_By: 'U1', Configured_At: '2026-01-01T00:00:00Z',
  Change_Reason: '', Status: 'Active'
};
const prepared = { Event_Type: 'PROGRESS_CONFIG_WRITE_PREPARED', Actor_User_ID: 'U1', Result: 'Success', Correlation_ID: 'REQ-1', Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'NEW-2' };
const committed = { Event_Type: 'PROGRESS_CONFIG_WRITE_COMMITTED', Actor_User_ID: 'U1', Result: 'Success', Correlation_ID: 'REQ-1', Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'NEW-2' };
const failed = { Event_Type: 'PROGRESS_CONFIG_WRITE_FAILED', Actor_User_ID: 'U1', Result: 'Failed', Correlation_ID: 'REQ-1', Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'NEW-2' };
function tx(overrides) {
  return Object.assign({
    Correlation_ID: 'REQ-1', Actor_User_ID: 'U1', New_Assignment: expected,
    Prior_Assignment_ID: 'OLD-1', Expected_Prior_Effective_To: '',
    Prior_Close_Effective_To: '2026-06-30'
  }, overrides || {});
}
function run(overrides) {
  return planner(Object.assign({
    transaction: tx(), currentAssignments: [prior, Object.assign({}, expected, { Status: 'Draft' })],
    auditEvents: [prepared]
  }, overrides || {}));
}
function action(result, expectedAction) {
  assert.strictEqual(result.nextAction, expectedAction, result.explanation);
}
function manual(result) { assert.strictEqual(result.status, 'MANUAL_REVIEW'); }
let passed = 0;
function test(name, fn) { fn(); passed++; process.stdout.write('PASS ' + name + '\n'); }

test('Draft + unchanged prior directs close prior', () => action(run(), 'CLOSE_PRIOR'));
test('Draft + already closed prior directs activation', () => {
  const old = Object.assign({}, prior, { Effective_To: '2026-06-30' });
  action(run({ currentAssignments: [old, Object.assign({}, expected, { Status: 'Draft' })] }), 'ACTIVATE_NEW');
});
test('Active + closed prior directs commit audit', () => {
  const old = Object.assign({}, prior, { Effective_To: '2026-06-30' });
  action(run({ currentAssignments: [old, Object.assign({}, expected, { Status: 'Active' })] }), 'APPEND_COMMIT');
});
test('Active new row without prior close is manual review', () => {
  manual(run({ currentAssignments: [prior, Object.assign({}, expected, { Status: 'Active' })] }));
});
test('No new row and unchanged prior records failure', () => action(run({ currentAssignments: [prior] }), 'RECORD_FAILED'));
test('No new row and changed prior is manual review', () => {
  manual(run({ currentAssignments: [Object.assign({}, prior, { Effective_To: '2026-06-30' })] }));
});
test('Missing prior row is manual review', () => manual(run({ currentAssignments: [Object.assign({}, expected, { Status: 'Draft' })] })));
test('Duplicate new assignment IDs are manual review', () => manual(run({ currentAssignments: [prior, Object.assign({}, expected, { Status: 'Draft' }), Object.assign({}, expected, { Status: 'Draft' })] })));
test('Persisted new row with changed method is manual review', () => manual(run({ currentAssignments: [prior, Object.assign({}, expected, { Status: 'Draft', Method_Code: 'QUANTITY' })] })));
test('Persisted new row with unexpected status is manual review', () => manual(run({ currentAssignments: [prior, Object.assign({}, expected, { Status: 'Inactive' })] })));
test('Unexpected prior end date is manual review', () => manual(run({ currentAssignments: [Object.assign({}, prior, { Effective_To: '2026-06-29' }), Object.assign({}, expected, { Status: 'Draft' })] })));
test('Different actor using same correlation ID is manual review', () => manual(run({ auditEvents: [prepared, Object.assign({}, prepared, { Actor_User_ID: 'U2' })] })));
test('Missing prepare event is manual review', () => manual(run({ auditEvents: [] })));
test('Correlation ID tied to another assignment is manual review', () => manual(run({ auditEvents: [Object.assign({}, prepared, { Resource_ID: 'OTHER' })] })));
test('Existing committed event is terminal', () => action(run({ auditEvents: [prepared, committed] }), 'ALREADY_COMMITTED'));
test('Existing failed event is terminal', () => action(run({ auditEvents: [prepared, failed] }), 'ALREADY_FAILED'));
test('Recovery-required event blocks automation', () => manual(run({ auditEvents: [prepared, { Event_Type: 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED', Actor_User_ID: 'U1', Correlation_ID: 'REQ-1' }] })));
test('Unexpected active overlapping row is manual review', () => {
  const extra = Object.assign({}, prior, { Assignment_ID: 'OLD-2', Effective_From: '2026-06-15', Effective_To: '' });
  manual(run({ currentAssignments: [prior, extra, Object.assign({}, expected, { Status: 'Draft' })] }));
});
test('New assignment without prior can activate', () => {
  const result = planner({ transaction: tx({ Prior_Assignment_ID: '', Expected_Prior_Effective_To: '', Prior_Close_Effective_To: '' }), currentAssignments: [Object.assign({}, expected, { Status: 'Draft' })], auditEvents: [prepared] });
  action(result, 'ACTIVATE_NEW');
});
test('New assignment without prior and already Active can commit', () => {
  const result = planner({ transaction: tx({ Prior_Assignment_ID: '', Expected_Prior_Effective_To: '', Prior_Close_Effective_To: '' }), currentAssignments: [Object.assign({}, expected, { Status: 'Active' })], auditEvents: [prepared] });
  action(result, 'APPEND_COMMIT');
});
test('New assignment with no prior row can record failure', () => {
  const result = planner({ transaction: tx({ Prior_Assignment_ID: '', Expected_Prior_Effective_To: '', Prior_Close_Effective_To: '' }), currentAssignments: [], auditEvents: [prepared] });
  action(result, 'RECORD_FAILED');
});
test('Invalid effective date blocks recovery', () => manual(run({ transaction: tx({ New_Assignment: Object.assign({}, expected, { Effective_From: '2026-02-30' }) }) })));
test('Input rows remain unchanged', () => {
  const old = Object.assign({}, prior), draft = Object.assign({}, expected, { Status: 'Draft' });
  run({ currentAssignments: [old, draft] });
  assert.strictEqual(old.Effective_To, '');
  assert.strictEqual(draft.Status, 'Draft');
});
process.stdout.write('\n' + passed + '/22 progress configuration recovery tests passed.\n');
