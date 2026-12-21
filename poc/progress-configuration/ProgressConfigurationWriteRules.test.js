'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.resolve(__dirname, '../../ProgressConfigurationRules.gs'), 'utf8') +
  '\n' + fs.readFileSync(path.resolve(__dirname, '../../ProgressConfigurationWriteRules.gs'), 'utf8');
const planner = new Function(source + '\nreturn planPpcsProgressConfigurationWrite;')();

const catalogue = [
  { Method_Code: 'DURATION', Formula_Version: '1.0', Method_Category: 'Leaf', Is_Active: true },
  { Method_Code: 'QUANTITY', Formula_Version: '1.0', Method_Category: 'Leaf', Is_Active: true },
  { Method_Code: 'MANUAL_WEIGHTED', Formula_Version: '1.0', Method_Category: 'Rollup', Is_Active: true },
  { Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '2.0', Method_Category: 'Rollup', Is_Active: true },
  { Method_Code: 'DURATION', Formula_Version: '0.9', Method_Category: 'Leaf', Is_Active: false },
  { Method_Code: 'DURATION', Formula_Version: '1.1', Method_Category: 'Leaf', Is_Active: true }
];
function assignment(overrides) {
  return Object.assign({
    Assignment_ID: 'NEW-1', Project_ID: 'P1', Target_Type: 'Project', Target_ID: '',
    Assignment_Scope: 'LEAF_DEFAULT', Method_Code: 'DURATION', Formula_Version: '1.0',
    Weight_Basis: '', Effective_From: '2026-07-01', Effective_To: '',
    Configured_By: 'U1', Configured_At: '2026-06-21T10:00:00Z', Change_Reason: ''
  }, overrides || {});
}
function prior(overrides) {
  return Object.assign({
    Assignment_ID: 'OLD-1', Project_ID: 'P1', Target_Type: 'Project', Target_ID: '',
    Assignment_Scope: 'LEAF_DEFAULT', Method_Code: 'DURATION', Formula_Version: '1.0',
    Weight_Basis: '', Effective_From: '2026-01-01', Effective_To: '',
    Configuration_Version: 1, Status: 'Active'
  }, overrides || {});
}
function run(proposed, existing, extra) {
  return planner(Object.assign({
    proposed: proposed || assignment(),
    existingAssignments: existing || [],
    catalogue
  }, extra || {}));
}
function accepted(result, version) {
  assert.strictEqual(result.status, 'PLANNED', result.explanation);
  assert.strictEqual(result.plan.assignmentToInsert.Configuration_Version, version);
}
function rejected(result) {
  assert.strictEqual(result.status, 'REJECTED');
  assert.strictEqual(result.plan, null);
}
let passed = 0;
function test(name, fn) { fn(); passed++; process.stdout.write('PASS ' + name + '\n'); }

test('first assignment starts at version 1', () => accepted(run(), 1));
test('next version is max existing version plus one', () => accepted(run(assignment(), [prior({ Configuration_Version: 4, Status: 'Inactive' })]), 5));
test('versions are scoped independently by exact target and scope', () => accepted(run(assignment({ Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'MANUAL_WEIGHTED', Weight_Basis: 'Manual' }), [prior({ Configuration_Version: 7 })]), 1));
test('blank Project target ID is normalized', () => {
  const r = run(assignment({ Target_ID: null }));
  accepted(r, 1); assert.strictEqual(r.plan.assignmentToInsert.Target_ID, '');
});
test('Project defaults reject a target ID', () => rejected(run(assignment({ Target_ID: 'P1' }))));
test('Project defaults reject ENTITY_OVERRIDE', () => rejected(run(assignment({ Assignment_Scope: 'ENTITY_OVERRIDE' }))));
test('WBS override requires exact target and server child shape', () => rejected(run(assignment({ Target_Type: 'Task', Target_ID: 'T1', Assignment_Scope: 'ENTITY_OVERRIDE' }))));
test('WBS leaf override is accepted with trusted shape', () => accepted(run(assignment({ Target_Type: 'Task', Target_ID: 'T1', Assignment_Scope: 'ENTITY_OVERRIDE' }), [], { targetHasChildren: false }), 1));
test('WBS parent override requires roll-up method', () => rejected(run(assignment({ Target_Type: 'Task', Target_ID: 'T1', Assignment_Scope: 'ENTITY_OVERRIDE', Method_Code: 'DURATION' }), [], { targetHasChildren: true })));
test('WBS parent override accepts roll-up method', () => accepted(run(assignment({ Target_Type: 'Task', Target_ID: 'T1', Assignment_Scope: 'ENTITY_OVERRIDE', Method_Code: 'MANUAL_WEIGHTED', Weight_Basis: 'Manual' }), [], { targetHasChildren: true }), 1));
test('Sub-Task cannot have children', () => rejected(run(assignment({ Target_Type: 'Sub_Task', Target_ID: 'S1', Assignment_Scope: 'ENTITY_OVERRIDE' }), [], { targetHasChildren: true })));
test('new assignment must use an active catalogue version', () => rejected(run(assignment({ Formula_Version: '0.9' }))));
test('duplicate catalogue version key is rejected', () => rejected(run(assignment(), [], { catalogue: catalogue.concat([catalogue[0]]) })));
test('invalid inclusive date range is rejected', () => rejected(run(assignment({ Effective_From: '2026-02-30' }))));
test('end date before start date is rejected', () => rejected(run(assignment({ Effective_To: '2026-06-30' }))));
test('overlap without explicit close instruction is rejected', () => rejected(run(assignment(), [prior()])));
test('explicit close closes prior day before new start', () => {
  const r = run(assignment(), [prior()], { closeAssignmentId: 'OLD-1' });
  accepted(r, 2);
  assert.deepStrictEqual(r.plan.assignmentsToClose, [{
    Assignment_ID: 'OLD-1', expectedPreviousEffective_To: '', newEffective_To: '2026-06-30'
  }]);
});
test('planner does not mutate prior source row', () => {
  const old = prior(); run(assignment(), [old], { closeAssignmentId: 'OLD-1' });
  assert.strictEqual(old.Effective_To, '');
});
test('wrong close target is rejected', () => rejected(run(assignment(), [prior()], { closeAssignmentId: 'OTHER' })));
test('retroactive replacement is rejected', () => rejected(run(assignment({ Effective_From: '2025-12-31' }), [prior()], { closeAssignmentId: 'OLD-1' })));
test('overlap with multiple active rows is rejected', () => rejected(run(assignment(), [prior(), prior({ Assignment_ID: 'OLD-2', Configuration_Version: 2 })], { closeAssignmentId: 'OLD-1' })));
test('expired active period does not overlap new period', () => accepted(run(assignment(), [prior({ Effective_To: '2026-06-30' })]), 2));
test('method change requires a reason', () => rejected(run(assignment({ Method_Code: 'QUANTITY' }), [prior()], { closeAssignmentId: 'OLD-1' })));
test('method change with reason is accepted', () => accepted(run(assignment({ Method_Code: 'QUANTITY', Change_Reason: 'Change measurement basis' }), [prior()], { closeAssignmentId: 'OLD-1' }), 2));
test('formula version change requires a reason', () => rejected(run(assignment({ Formula_Version: '1.1' }), [prior()], { closeAssignmentId: 'OLD-1' })));
test('duplicate assignment ID is rejected', () => rejected(run(assignment({ Assignment_ID: 'OLD-1' }), [prior()])));
test('duplicate existing IDs are rejected', () => rejected(run(assignment(), [prior(), prior()])));
test('duplicate existing configuration versions for key are rejected', () => rejected(run(assignment(), [prior(), prior({ Assignment_ID: 'OLD-2' })])));
test('invalid existing configuration version is rejected', () => rejected(run(assignment(), [prior({ Configuration_Version: 0 })])));
test('non-overlap can be scheduled without closing prior row', () => {
  const r = run(assignment({ Effective_From: '2027-01-01' }), [prior({ Effective_To: '2026-12-31' })]);
  accepted(r, 2); assert.strictEqual(r.plan.assignmentsToClose.length, 0);
});
test('leaf method cannot be assigned to Project roll-up default', () => rejected(run(assignment({ Assignment_Scope: 'ROLLUP_DEFAULT' }))));
test('automatic roll-up requires explicit supported weight basis', () => rejected(run(assignment({ Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'AUTOMATIC_WEIGHTED', Weight_Basis: '' }))));
test('manual weighted roll-up requires Manual basis', () => rejected(run(assignment({ Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'MANUAL_WEIGHTED', Weight_Basis: 'Duration' }))));
test('Change_Reason not required when method settings are unchanged', () => accepted(run(assignment(), [prior()], { closeAssignmentId: 'OLD-1' }), 2));
process.stdout.write('\n' + passed + '/33 progress configuration write tests passed.\n');
