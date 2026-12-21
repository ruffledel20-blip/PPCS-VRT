'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.resolve(__dirname, '../../ProgressConfigurationRules.gs'), 'utf8');
const resolve = new Function(source + '\nreturn resolvePpcsProgressConfiguration;')();

const catalog = [
  { Method_Code: 'DURATION', Formula_Version: '1.0', Method_Category: 'Leaf' },
  { Method_Code: 'QUANTITY', Formula_Version: '1.0', Method_Category: 'Leaf' },
  { Method_Code: 'MANUAL_PERCENTAGE', Formula_Version: '1.0', Method_Category: 'Leaf' },
  { Method_Code: 'MANUAL_WEIGHTED', Formula_Version: '1.0', Method_Category: 'Rollup' },
  { Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '2.0', Method_Category: 'Rollup' }
];

function row(overrides) {
  return Object.assign({
    Assignment_ID: 'A1',
    Project_ID: 'P1',
    Target_Type: 'Project',
    Target_ID: '',
    Assignment_Scope: 'LEAF_DEFAULT',
    Method_Code: 'DURATION',
    Formula_Version: '1.0',
    Weight_Basis: '',
    Effective_From: '2026-01-01',
    Effective_To: '',
    Configuration_Version: 1,
    Status: 'Active'
  }, overrides || {});
}
function input(overrides) {
  return Object.assign({
    projectId: 'P1',
    entityType: 'Task',
    entityId: 'T1',
    reportingDate: '2026-06-01',
    hasChildren: false,
    assignments: [row()],
    catalogue: catalog
  }, overrides || {});
}
function resolved(result, code, scope) {
  assert.strictEqual(result.status, 'RESOLVED', result.explanation);
  assert.strictEqual(result.assignment.methodCode, code);
  assert.strictEqual(result.assignment.assignmentScope, scope);
}
function notResolved(result) {
  assert.strictEqual(result.status, 'NOT_CALCULABLE');
  assert.strictEqual(result.assignment, null);
}
let passed = 0;
function test(name, fn) { fn(); passed += 1; process.stdout.write('PASS ' + name + '\n'); }

test('leaf item resolves Project leaf default', () => resolved(resolve(input(),), 'DURATION', 'LEAF_DEFAULT'));
test('parent item resolves Project roll-up default', () => {
  const r = row({ Assignment_ID: 'R1', Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'MANUAL_WEIGHTED', Weight_Basis: 'Manual' });
  resolved(resolve(input({ hasChildren: true, assignments: [r] })), 'MANUAL_WEIGHTED', 'ROLLUP_DEFAULT');
});
test('Task without Sub-Tasks is a leaf', () => resolved(resolve(input({ hasChildren: false })), 'DURATION', 'LEAF_DEFAULT'));
test('Task with Sub-Tasks uses roll-up default', () => {
  const r = row({ Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'MANUAL_WEIGHTED', Weight_Basis: 'Manual' });
  resolved(resolve(input({ hasChildren: true, assignments: [r] })), 'MANUAL_WEIGHTED', 'ROLLUP_DEFAULT');
});
test('exact item override wins over Project default', () => {
  const d = row();
  const o = row({ Assignment_ID: 'O1', Target_Type: 'Task', Target_ID: 'T1', Assignment_Scope: 'ENTITY_OVERRIDE', Method_Code: 'QUANTITY' });
  resolved(resolve(input({ assignments: [d, o] })), 'QUANTITY', 'ENTITY_OVERRIDE');
});
test('override for another item does not cascade', () => {
  const d = row();
  const o = row({ Assignment_ID: 'O1', Target_Type: 'Task', Target_ID: 'T2', Assignment_Scope: 'ENTITY_OVERRIDE', Method_Code: 'QUANTITY' });
  resolved(resolve(input({ assignments: [d, o] })), 'DURATION', 'LEAF_DEFAULT');
});
test('override outside its effective period falls back to Project default', () => {
  const d = row();
  const o = row({ Assignment_ID: 'O1', Target_Type: 'Task', Target_ID: 'T1', Assignment_Scope: 'ENTITY_OVERRIDE', Method_Code: 'QUANTITY', Effective_To: '2026-05-31' });
  resolved(resolve(input({ assignments: [d, o] })), 'DURATION', 'LEAF_DEFAULT');
});
test('inclusive effective start and end dates are honored', () => {
  const d = row({ Effective_From: '2026-06-01', Effective_To: '2026-06-01' });
  resolved(resolve(input({ assignments: [d] })), 'DURATION', 'LEAF_DEFAULT');
});
test('overlapping active defaults fail closed', () => {
  const a = row({ Assignment_ID: 'A1' });
  const b = row({ Assignment_ID: 'A2', Configuration_Version: 2 });
  notResolved(resolve(input({ assignments: [a, b] })));
});
test('overlapping active item overrides fail closed', () => {
  const d = row();
  const a = row({ Assignment_ID: 'O1', Target_Type: 'Task', Target_ID: 'T1', Assignment_Scope: 'ENTITY_OVERRIDE', Method_Code: 'QUANTITY' });
  const b = row({ Assignment_ID: 'O2', Target_Type: 'Task', Target_ID: 'T1', Assignment_Scope: 'ENTITY_OVERRIDE', Method_Code: 'MANUAL_PERCENTAGE', Configuration_Version: 2 });
  notResolved(resolve(input({ assignments: [d, a, b] })));
});
test('missing default fails closed', () => notResolved(resolve(input({ assignments: [] }))));
test('missing formula version fails closed', () => {
  const r = row({ Formula_Version: '9.9' });
  notResolved(resolve(input({ assignments: [r] })));
});
test('duplicate catalogue method-version key fails closed', () => {
  const duplicate = catalog.concat([{ Method_Code: 'DURATION', Formula_Version: '1.0', Method_Category: 'Leaf' }]);
  notResolved(resolve(input({ catalogue: duplicate })));
});
test('formula version is returned and pinned', () => {
  const r = row({ Formula_Version: '2.0', Method_Code: 'AUTOMATIC_WEIGHTED', Assignment_Scope: 'ROLLUP_DEFAULT', Weight_Basis: 'Explicit_Equal' });
  resolved(resolve(input({ hasChildren: true, assignments: [r] })), 'AUTOMATIC_WEIGHTED', 'ROLLUP_DEFAULT');
  assert.strictEqual(resolve(input({ hasChildren: true, assignments: [r] })).assignment.formulaVersion, '2.0');
});
test('incompatible leaf method on parent fails closed', () => {
  const r = row({ Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'DURATION' });
  notResolved(resolve(input({ hasChildren: true, assignments: [r] })));
});
test('Sub-Task cannot be marked as parent', () => notResolved(resolve(input({ entityType: 'Sub_Task', hasChildren: true }))));
test('unsupported entity type fails closed', () => notResolved(resolve(input({ entityType: 'Milestone' }))));
test('invalid reporting date fails closed', () => notResolved(resolve(input({ reportingDate: '2026-02-30' }))));
test('invalid configuration version fails closed', () => {
  const r = row({ Configuration_Version: 0 });
  notResolved(resolve(input({ assignments: [r] })));
});
test('inactive assignments are not selected', () => {
  const r = row({ Status: 'Inactive' });
  notResolved(resolve(input({ assignments: [r] })));
});
test('project result uses Project roll-up default', () => {
  const r = row({ Target_Type: 'Project', Target_ID: '', Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'MANUAL_WEIGHTED', Weight_Basis: 'Manual' });
  resolved(resolve(input({ entityType: 'Project', entityId: 'P1', assignments: [r] })), 'MANUAL_WEIGHTED', 'ROLLUP_DEFAULT');
});
test('item override must use exact WBS target ID', () => {
  const d = row();
  const o = row({ Assignment_ID: 'O1', Target_Type: 'Activity', Target_ID: 'ACT1', Assignment_Scope: 'ENTITY_OVERRIDE', Method_Code: 'QUANTITY' });
  resolved(resolve(input({ assignments: [d, o] })), 'DURATION', 'LEAF_DEFAULT');
});
test('invalid effective date range fails closed', () => {
  const r = row({ Effective_From: '2026-07-01', Effective_To: '2026-06-01' });
  notResolved(resolve(input({ assignments: [r] })));
});
test('method category mismatch fails closed', () => {
  const wrong = [{ Method_Code: 'DURATION', Formula_Version: '1.0', Method_Category: 'Rollup' }];
  notResolved(resolve(input({ catalogue: wrong })));
});

process.stdout.write('\\n' + passed + '/23 progress configuration tests passed.\\n');
