/**
 * Offline synthetic unit tests for DependencyRules.gs.
 *
 * Run with Node.js:
 *   node poc/dependency-rules/DependencyRules.test.js
 *
 * Uses only Node built-ins. No Google services, network, credentials or data.
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const sourcePath = path.join(__dirname, '..', '..', 'DependencyRules.gs');
const source = fs.readFileSync(sourcePath, 'utf8');
vm.runInThisContext(source, { filename: sourcePath });

function endpoint(type, id, projectId, ancestors = []) {
  return {
    Entity_Type: type,
    Entity_ID: id,
    Project_ID: projectId,
    Ancestors: ancestors
  };
}

const endpoints = [
  endpoint('Activity', 'A-1', 'P-1'),
  endpoint('Activity', 'A-2', 'P-1'),
  endpoint('Task', 'T-1', 'P-1', [{ Entity_Type: 'Activity', Entity_ID: 'A-1' }]),
  endpoint('Task', 'T-2', 'P-1', [{ Entity_Type: 'Activity', Entity_ID: 'A-2' }]),
  endpoint('Task', 'T-3', 'P-1', [{ Entity_Type: 'Activity', Entity_ID: 'A-2' }]),
  endpoint('Sub_Task', 'ST-1', 'P-1', [
    { Entity_Type: 'Task', Entity_ID: 'T-1' },
    { Entity_Type: 'Activity', Entity_ID: 'A-1' }
  ]),
  endpoint('Milestone', 'M-1', 'P-1'),
  endpoint('Task', 'T-X', 'P-2'),
  endpoint('Task', 'T-Y', 'P-2')
];

function dep(id, predType, predId, succType, succId, relationship = 'FS', lag = 0, projectId = 'P-1') {
  return {
    Dependency_ID: id,
    Project_ID: projectId,
    Predecessor_Type: predType,
    Predecessor_ID: predId,
    Successor_Type: succType,
    Successor_ID: succId,
    Relationship_Type: relationship,
    Lag_Days: lag,
    Status: 'Active'
  };
}

function candidate(predType, predId, succType, succId, relationship = 'FS', lag = 0, extra = {}) {
  return Object.assign({
    Project_ID: 'P-1',
    Predecessor_Type: predType,
    Predecessor_ID: predId,
    Successor_Type: succType,
    Successor_ID: succId,
    Relationship_Type: relationship,
    Lag_Days: lag,
    Status: 'Active'
  }, extra);
}

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

test('allows a valid dependency', () => {
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-2'), [], endpoints);
  assert.strictEqual(result.valid, true);
});

test('rejects a duplicate with the same lag', () => {
  const existing = [dep('D-1', 'Task', 'T-1', 'Task', 'T-2', 'FS', 0)];
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-2'), existing, endpoints);
  assert.strictEqual(result.code, 'DUPLICATE_DEPENDENCY');
});

test('rejects a duplicate even when lag differs', () => {
  const existing = [dep('D-1', 'Task', 'T-1', 'Task', 'T-2', 'FS', 1)];
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-2', 'FS', 5), existing, endpoints);
  assert.strictEqual(result.code, 'DUPLICATE_DEPENDENCY');
});

test('allows lag update to the same dependency record', () => {
  const existing = [dep('D-1', 'Task', 'T-1', 'Task', 'T-2', 'FS', 1)];
  const result = PPCS_validateDependencyCandidate_(
    candidate('Task', 'T-1', 'Task', 'T-2', 'FS', 5, { Dependency_ID: 'D-1' }),
    existing,
    endpoints
  );
  assert.strictEqual(result.valid, true);
});

test('rejects update when the target dependency does not exist', () => {
  const result = PPCS_validateDependencyCandidate_(
    candidate('Task', 'T-1', 'Task', 'T-2', 'FS', 5, { Dependency_ID: 'D-MISSING' }),
    [],
    endpoints
  );
  assert.strictEqual(result.code, 'DEPENDENCY_TO_UPDATE_NOT_FOUND');
});

test('treats reverse direction as distinct when no cycle exists', () => {
  const existing = [dep('D-1', 'Task', 'T-2', 'Task', 'T-3')];
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-2'), existing, endpoints);
  assert.strictEqual(result.valid, true);
});

test('rejects reverse direction when it creates a cycle', () => {
  const existing = [dep('D-1', 'Task', 'T-1', 'Task', 'T-2')];
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-2', 'Task', 'T-1'), existing, endpoints);
  assert.strictEqual(result.code, 'DEPENDENCY_CYCLE');
});

test('rejects an edge that closes a multi-edge cycle', () => {
  const existing = [
    dep('D-1', 'Task', 'T-1', 'Task', 'T-2'),
    dep('D-2', 'Task', 'T-2', 'Task', 'T-3')
  ];
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-3', 'Task', 'T-1'), existing, endpoints);
  assert.strictEqual(result.code, 'DEPENDENCY_CYCLE');
});

test('allows the same endpoints with a different relationship type', () => {
  const existing = [dep('D-1', 'Task', 'T-1', 'Task', 'T-2', 'FS')];
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-2', 'SS'), existing, endpoints);
  assert.strictEqual(result.valid, true);
});

test('ignores removed dependency rows for duplicate and cycle checks', () => {
  const removed = Object.assign(dep('D-1', 'Task', 'T-1', 'Task', 'T-2'), { Status: 'Removed' });
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-2'), [removed], endpoints);
  assert.strictEqual(result.valid, true);
});

test('rejects self-dependency', () => {
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-1'), [], endpoints);
  assert.strictEqual(result.code, 'SELF_DEPENDENCY');
});

test('rejects a cross-project endpoint', () => {
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-X'), [], endpoints);
  assert.strictEqual(result.code, 'PROJECT_SCOPE_MISMATCH');
});

test('rejects a missing endpoint', () => {
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-MISSING', 'Task', 'T-2'), [], endpoints);
  assert.strictEqual(result.code, 'ENDPOINT_NOT_FOUND');
});

test('rejects unsupported endpoint type', () => {
  const result = PPCS_validateDependencyCandidate_(candidate('Module', 'MOD-1', 'Task', 'T-2'), [], endpoints);
  assert.strictEqual(result.code, 'INVALID_PREDECESSOR_TYPE');
});

test('rejects a negative or fractional lag', () => {
  assert.strictEqual(PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-2', 'FS', -1), [], endpoints).code, 'INVALID_LAG');
  assert.strictEqual(PPCS_validateDependencyCandidate_(candidate('Task', 'T-1', 'Task', 'T-2', 'FS', 1.5), [], endpoints).code, 'INVALID_LAG');
});

test('rejects a dependency between a WBS parent and descendant', () => {
  const result = PPCS_validateDependencyCandidate_(candidate('Activity', 'A-1', 'Sub_Task', 'ST-1'), [], endpoints);
  assert.strictEqual(result.code, 'ANCESTOR_DESCENDANT_DEPENDENCY');
});

test('rejects invalid existing graph instead of adding more dependencies', () => {
  const existing = [
    dep('D-1', 'Task', 'T-1', 'Task', 'T-2'),
    dep('D-2', 'Task', 'T-2', 'Task', 'T-1')
  ];
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-2', 'Task', 'T-3'), existing, endpoints);
  assert.strictEqual(result.code, 'EXISTING_GRAPH_CYCLIC');
});


test('rejects an update that attempts to move a dependency to another project', () => {
  const existing = [dep('D-1', 'Task', 'T-1', 'Task', 'T-2', 'FS', 0, 'P-1')];
  const result = PPCS_validateDependencyCandidate_(
    Object.assign(candidate('Task', 'T-X', 'Task', 'T-Y', 'FS', 0, { Dependency_ID: 'D-1' }), { Project_ID: 'P-2' }),
    existing,
    endpoints
  );
  assert.strictEqual(result.code, 'DEPENDENCY_UPDATE_PROJECT_MISMATCH');
});

test('rejects a supplied but blank update ID', () => {
  const result = PPCS_validateDependencyCandidate_(
    candidate('Task', 'T-1', 'Task', 'T-2', 'FS', 0, { Dependency_ID: '   ' }),
    [],
    endpoints
  );
  assert.strictEqual(result.code, 'INVALID_DEPENDENCY_ID');
});

test('handles a long synthetic dependency chain without recursive cycle traversal', () => {
  const longEndpoints = [];
  const longDependencies = [];
  const count = 1500;
  for (let i = 0; i <= count; i++) {
    longEndpoints.push(endpoint('Task', 'LONG-' + i, 'P-1'));
    if (i < count) {
      longDependencies.push(dep('LONG-D-' + i, 'Task', 'LONG-' + i, 'Task', 'LONG-' + (i + 1)));
    }
  }
  const result = PPCS_validateDependencyCandidate_(
    candidate('Task', 'LONG-' + count, 'Task', 'LONG-0'),
    longDependencies,
    longEndpoints
  );
  assert.strictEqual(result.code, 'DEPENDENCY_CYCLE');
});

test('rejects an active existing dependency with no ID', () => {
  const broken = dep('D-1', 'Task', 'T-1', 'Task', 'T-2');
  delete broken.Dependency_ID;
  const result = PPCS_validateDependencyCandidate_(candidate('Task', 'T-2', 'Task', 'T-3'), [broken], endpoints);
  assert.strictEqual(result.code, 'EXISTING_DEPENDENCY_INVALID');
});

let failures = 0;
for (const item of tests) {
  try {
    item.fn();
    process.stdout.write('PASS ' + item.name + '\n');
  } catch (error) {
    failures++;
    process.stderr.write('FAIL ' + item.name + ': ' + error.message + '\n');
  }
}
process.stdout.write('\n' + (tests.length - failures) + '/' + tests.length + ' synthetic tests passed.\n');
if (failures) process.exitCode = 1;
