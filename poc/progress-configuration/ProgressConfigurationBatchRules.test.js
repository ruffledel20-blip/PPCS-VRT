var passed = 0;
var failed = 0;
var failures = [];

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}
function testCase(name, fn) {
  try { fn(); passed++; }
  catch (e) { failed++; failures.push({ name: name, error: String(e) }); }
}
function assignment(overrides) {
  return Object.assign({
    Assignment_ID: 'ASG-2', Project_ID: 'P1', Target_Type: 'Activity',
    Target_ID: 'ACT-1', Assignment_Scope: 'ENTITY_OVERRIDE',
    Method_Code: 'DURATION', Formula_Version: '1.0', Weight_Basis: '',
    Effective_From: '2026-07-01', Effective_To: '',
    Configuration_Version: 2, Status: 'Active', Configured_By: 'U1',
    Configured_At: '2026-12-21T10:00:00.000Z', Change_Reason: 'New rule'
  }, overrides || {});
}
function committed(overrides) {
  return Object.assign({
    Event_ID: 'EV-2', Actor_User_ID: 'U1',
    Event_Type: 'PROGRESS_CONFIG_WRITE_COMMITTED',
    Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'ASG-2',
    Result: 'Success', Event_At: '2026-12-21T10:00:01.000Z',
    Correlation_ID: 'REQ-2', Safe_Details: JSON.stringify({ State: 'COMMITTED', Transaction: { Correlation_ID: 'REQ-2', Actor_User_ID: 'U1', New_Assignment: assignment() } })
  }, overrides || {});
}
function base(overrides) {
  return Object.assign({
    assignmentSheetId: 10, auditSheetId: 20, correlationId: 'REQ-2',
    actorUserId: 'U1', newAssignment: assignment(),
    committedEvent: committed()
  }, overrides || {});
}
function prior(overrides) {
  return Object.assign({
    rowIndex: 4,
    record: assignment({
      Assignment_ID: 'ASG-1', Effective_From: '2026-01-01',
      Effective_To: '', Configuration_Version: 1, Status: 'Active'
    }),
    expectedEffectiveTo: '',
    newEffectiveTo: '2026-06-30'
  }, overrides || {});
}

testCase('new key emits two append operations in one batch', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base());
  assert(r.ok && r.operationCount === 2);
  assert(r.requestBody.requests[0].appendCells.sheetId === 10);
  assert(r.requestBody.requests[1].appendCells.sheetId === 20);
});
testCase('replacement emits close plus two appends in one batch', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ prior: prior() }));
  assert(r.ok && r.operationCount === 3);
  assert(r.requestBody.requests[0].updateCells.start.rowIndex === 4);
  assert(r.requestBody.requests[0].updateCells.start.columnIndex === 9);
  assert(r.requestBody.requests[1].appendCells.sheetId === 10);
  assert(r.requestBody.requests[2].appendCells.sheetId === 20);
});
testCase('assignment append contains exactly 15 cells', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base());
  assert(r.ok);
  assert(r.requestBody.requests[0].appendCells.rows[0].values.length === 15);
});
testCase('audit append contains exactly 9 cells', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base());
  assert(r.ok);
  assert(r.requestBody.requests[1].appendCells.rows[0].values.length === 9);
});
testCase('configuration version is written as a number', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base());
  assert(r.ok);
  assert(r.requestBody.requests[0].appendCells.rows[0].values[10].userEnteredValue.numberValue === 2);
});
testCase('empty assignment cells remain blank', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base());
  assert(r.ok);
  assert(Object.keys(r.requestBody.requests[0].appendCells.rows[0].values[7]).length === 0);
});
testCase('mismatched committed correlation is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ committedEvent: committed({ Correlation_ID: 'OTHER' }) }));
  assert(!r.ok);
});
testCase('mismatched committed assignment ID is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ committedEvent: committed({ Resource_ID: 'OTHER' }) }));
  assert(!r.ok);
});
testCase('wrong actor is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ actorUserId: 'U2' }));
  assert(!r.ok);
});
testCase('invalid sheet IDs are rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ auditSheetId: -1 }));
  assert(!r.ok);
});
testCase('same sheet ID for both tables is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ auditSheetId: 10 }));
  assert(!r.ok);
});
testCase('prior row zero (header) is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ prior: prior({ rowIndex: 0 }) }));
  assert(!r.ok);
});
testCase('prior record with wrong ID is rejected', function() {
  var p = prior();
  p.record = Object.assign({}, p.record, { Assignment_ID: 'ASG-2' });
  var r = planPpcsProgressConfigurationFinalBatch(base({ prior: p }));
  assert(!r.ok);
});
testCase('prior record with different configuration key is rejected', function() {
  var p = prior();
  p.record = Object.assign({}, p.record, { Target_ID: 'ACT-OTHER' });
  var r = planPpcsProgressConfigurationFinalBatch(base({ prior: p }));
  assert(!r.ok);
});
testCase('prior record with stale expected Effective_To is rejected', function() {
  var p = prior({ expectedEffectiveTo: '2026-05-01' });
  var r = planPpcsProgressConfigurationFinalBatch(base({ prior: p }));
  assert(!r.ok);
});
testCase('prior record with non-Active status is rejected', function() {
  var p = prior();
  p.record = Object.assign({}, p.record, { Status: 'Draft' });
  var r = planPpcsProgressConfigurationFinalBatch(base({ prior: p }));
  assert(!r.ok);
});
testCase('close date must precede new effective date', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ prior: prior({ newEffectiveTo: '2026-07-01' }) }));
  assert(!r.ok);
});
testCase('Project assignment requires blank Target_ID', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({
    newAssignment: assignment({ Target_Type: 'Project', Target_ID: 'P1', Assignment_Scope: 'ROLLUP_DEFAULT' }),
    committedEvent: committed()
  }));
  assert(!r.ok);
});
testCase('WBS assignment requires Target_ID', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({
    newAssignment: assignment({ Target_ID: '' })
  }));
  assert(!r.ok);
});
testCase('unknown assignment fields are rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({
    newAssignment: assignment({ Browser_Approved: true })
  }));
  assert(!r.ok);
});
testCase('non-numeric configuration version is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({
    newAssignment: assignment({ Configuration_Version: '2' })
  }));
  assert(!r.ok);
});
testCase('committed event must have Success result', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({
    committedEvent: committed({ Result: 'Failed' })
  }));
  assert(!r.ok);
});
testCase('committed event must have exact event type', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({
    committedEvent: committed({ Event_Type: 'PROGRESS_CONFIG_WRITE_PREPARED' })
  }));
  assert(!r.ok);
});
testCase('Project assignment with blank target is allowed', function() {
  var projectAssignment = assignment({ Target_Type: 'Project', Target_ID: '', Assignment_Scope: 'ROLLUP_DEFAULT' });
  var details = { State: 'COMMITTED', Transaction: {
    Correlation_ID: 'REQ-2', Actor_User_ID: 'U1', New_Assignment: projectAssignment
  }};
  var r = planPpcsProgressConfigurationFinalBatch(base({
    newAssignment: projectAssignment,
    committedEvent: committed({ Safe_Details: JSON.stringify(details) })
  }));
  assert(r.ok);
});
testCase('no prior row produces no close operation', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base());
  assert(r.ok && r.requestBody.requests.every(function(x) { return !x.updateCells; }));
});
testCase('planner does not mutate supplied records', function() {
  var a = assignment(), e = committed(), p = prior();
  var before = JSON.stringify({ a: a, e: e, p: p });
  planPpcsProgressConfigurationFinalBatch(base({ newAssignment: a, committedEvent: e, prior: p }));
  assert(JSON.stringify({ a: a, e: e, p: p }) === before);
});

testCase('invalid calendar date in new assignment is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ newAssignment: assignment({ Effective_From: '2026-02-30' }) }));
  assert(!r.ok);
});
testCase('invalid timestamp in committed event is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ committedEvent: committed({ Event_At: 'not-a-timestamp' }) }));
  assert(!r.ok);
});
testCase('malformed committed transaction snapshot is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ committedEvent: committed({ Safe_Details: '{"State":"COMMITTED","Transaction":{}}' }) }));
  assert(!r.ok);
});
testCase('committed transaction actor mismatch is rejected', function() {
  var details = JSON.parse(committed().Safe_Details); details.Transaction.Actor_User_ID = 'U2';
  var r = planPpcsProgressConfigurationFinalBatch(base({ committedEvent: committed({ Safe_Details: JSON.stringify(details) }) }));
  assert(!r.ok);
});
testCase('invalid prior close calendar date is rejected', function() {
  var r = planPpcsProgressConfigurationFinalBatch(base({ prior: prior({ newEffectiveTo: '2026-02-30' }) }));
  assert(!r.ok);
});

if (failed) throw new Error(JSON.stringify({ passed: passed, failed: failed, failures: failures }));
({ passed: passed, failed: failed });
