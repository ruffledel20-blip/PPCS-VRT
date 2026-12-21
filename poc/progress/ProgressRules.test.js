'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.resolve(__dirname, '../../ProgressRules.gs'), 'utf8');

const api = new Function(source + '\nreturn {' +
  'duration: calculatePpcsDurationProgress,' +
  'quantity: calculatePpcsQuantityProgress,' +
  'manual: calculatePpcsManualPercentage,' +
  'manualWeighted: calculatePpcsManualWeightedProgress,' +
  'deriveWeights: derivePpcsAutomaticProgressWeights,' +
  'automaticWeighted: calculatePpcsAutomaticWeightedProgress' +
  '};')();

let passed = 0;
const failures = [];
function test(name, fn) {
  try {
    fn();
    passed += 1;
    process.stdout.write('PASS ' + name + '\n');
  } catch (error) {
    failures.push({ name, message: error.message });
    process.stderr.write('FAIL ' + name + ': ' + error.message + '\n');
  }
}
function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, 'expected ' + expected + ', got ' + actual);
}
function notCalculable(result) {
  assert.strictEqual(result.status, 'NOT_CALCULABLE');
  assert.strictEqual(result.percentage, null);
}

test('duration progress 5 of 10 whole working days is 50%', () => {
  close(api.duration({ plannedWorkingDays: 10, elapsedWorkingDays: 5 }).percentage, 50);
});
test('duration progress caps display at 100 and preserves overrun', () => {
  const r = api.duration({ plannedWorkingDays: 10, elapsedWorkingDays: 12 });
  close(r.percentage, 100);
  close(r.rawPercentage, 120);
  assert.strictEqual(r.overrunWorkingDays, 2);
  assert.strictEqual(r.isCapped, true);
});
test('duration rejects zero planned duration', () => notCalculable(api.duration({ plannedWorkingDays: 0, elapsedWorkingDays: 0 })));
test('duration rejects fractional working-day input', () => notCalculable(api.duration({ plannedWorkingDays: 2.5, elapsedWorkingDays: 1 })));
test('duration rejects negative elapsed days', () => notCalculable(api.duration({ plannedWorkingDays: 2, elapsedWorkingDays: -1 })));
test('quantity progress 36 accepted of 60 is 60%', () => {
  close(api.quantity({ plannedQuantity: 60, acceptedCompletedQuantity: 36, plannedUnit: 'm', completedUnit: 'm' }).percentage, 60);
});
test('quantity overrun is capped but retained', () => {
  const r = api.quantity({ plannedQuantity: 60, acceptedCompletedQuantity: 72, plannedUnit: 'units', completedUnit: 'units' });
  close(r.percentage, 100);
  close(r.rawPercentage, 120);
  close(r.overrunQuantity, 12);
});
test('quantity rejects zero planned amount', () => notCalculable(api.quantity({ plannedQuantity: 0, acceptedCompletedQuantity: 0, plannedUnit: 'm', completedUnit: 'm' })));
test('quantity rejects negative completed amount', () => notCalculable(api.quantity({ plannedQuantity: 5, acceptedCompletedQuantity: -1, plannedUnit: 'm', completedUnit: 'm' })));
test('quantity rejects mismatched units', () => notCalculable(api.quantity({ plannedQuantity: 5, acceptedCompletedQuantity: 2, plannedUnit: 'm', completedUnit: 'pieces' })));
test('manual percentage accepts zero', () => close(api.manual(0).percentage, 0));
test('manual percentage accepts 100', () => close(api.manual(100).percentage, 100));
test('manual percentage rejects below zero', () => notCalculable(api.manual(-0.01)));
test('manual percentage rejects above 100', () => notCalculable(api.manual(100.01)));
test('manual percentage rejects numeric strings', () => notCalculable(api.manual('42')));
test('manual weighted roll-up computes normalized sibling weights', () => {
  const r = api.manualWeighted([{ id: 'A', percentage: 50, weight: 60 }, { id: 'B', percentage: 25, weight: 40 }]);
  close(r.percentage, 40);
});
test('manual weighted roll-up rejects missing child result', () => notCalculable(api.manualWeighted([{ id: 'A', percentage: 50, weight: 1 }, { id: 'B', percentage: null, weight: 1 }])));
test('manual weighted roll-up rejects zero weight', () => notCalculable(api.manualWeighted([{ id: 'A', percentage: 50, weight: 0 }])));
test('manual weighted roll-up rejects duplicate child IDs', () => notCalculable(api.manualWeighted([{ id: 'A', percentage: 50, weight: 1 }, { id: 'A', percentage: 20, weight: 1 }])));
test('automatic duration weights use planned days', () => {
  const r = api.deriveWeights([{ id: 'A', plannedWorkingDays: 6 }, { id: 'B', plannedWorkingDays: 4 }], 'Duration');
  close(r.weights[0].weight, 60);
  close(r.weights[1].weight, 40);
});
test('automatic duration weighted progress is 40%', () => {
  const r = api.automaticWeighted([
    { id: 'A', plannedWorkingDays: 6, percentage: 50 },
    { id: 'B', plannedWorkingDays: 4, percentage: 25 }
  ], 'Duration');
  close(r.percentage, 40);
});
test('automatic quantity weights require common units', () => notCalculable(api.deriveWeights([
  { id: 'A', plannedQuantity: 10, quantityUnit: 'm' },
  { id: 'B', plannedQuantity: 10, quantityUnit: 'pcs' }
], 'Quantity')));
test('automatic budget weights require common currency', () => notCalculable(api.deriveWeights([
  { id: 'A', approvedBaselineBudget: 100, currency: 'PHP' },
  { id: 'B', approvedBaselineBudget: 100, currency: 'USD' }
], 'Baseline_Budget')));
test('automatic budget weights use approved positive values', () => {
  const r = api.deriveWeights([
    { id: 'A', approvedBaselineBudget: 300, currency: 'PHP' },
    { id: 'B', approvedBaselineBudget: 100, currency: 'PHP' }
  ], 'Baseline_Budget');
  close(r.weights[0].weight, 75);
  close(r.weights[1].weight, 25);
});
test('equal weighting works only when explicitly selected', () => {
  const r = api.deriveWeights([{ id: 'A' }, { id: 'B' }], 'Explicit_Equal');
  close(r.weights[0].weight, 50);
  close(r.weights[1].weight, 50);
});
test('unknown automatic basis is rejected, never guessed', () => notCalculable(api.deriveWeights([{ id: 'A' }], '')));
test('automatic roll-up rejects missing child progress', () => notCalculable(api.automaticWeighted([
  { id: 'A', plannedWorkingDays: 1, percentage: 50 },
  { id: 'B', plannedWorkingDays: 1, percentage: null }
], 'Duration')));
test('automatic roll-up rejects duplicate child IDs', () => notCalculable(api.automaticWeighted([
  { id: 'A', plannedWorkingDays: 1, percentage: 50 },
  { id: 'A', plannedWorkingDays: 1, percentage: 60 }
], 'Duration')));

process.stdout.write('\n' + passed + '/28 progress rule tests passed.\n');
if (failures.length) process.exitCode = 1;
