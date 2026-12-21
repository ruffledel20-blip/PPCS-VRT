var passed = 0;
var failed = 0;
var failures = [];
function assert(condition, message) { if (!condition) throw new Error(message || 'Assertion failed'); }
function testCase(name, fn) {
  try { fn(); passed++; } catch (e) { failed++; failures.push({ name: name, error: String(e) }); }
}
function envelope(rows, label) {
  return { rows: rows, complete: true, source: 'AUTHORITATIVE',
    readId: 'READ-' + label, readAt: '2026-12-21T10:00:00.000Z' };
}
function newAssignment() {
  return {
    Assignment_ID: 'ASG-2', Project_ID: 'P1', Target_Type: 'Activity',
    Target_ID: 'ACT-1', Assignment_Scope: 'ENTITY_OVERRIDE',
    Method_Code: 'DURATION', Formula_Version: '1.0', Weight_Basis: '',
    Effective_From: '2026-07-01', Effective_To: '',
    Configuration_Version: 2, Status: 'Active', Configured_By: 'U1',
    Configured_At: '2026-12-21T10:00:00.000Z', Change_Reason: 'New rule'
  };
}
function priorAssignment() {
  return {
    Assignment_ID: 'ASG-1', Project_ID: 'P1', Target_Type: 'Activity',
    Target_ID: 'ACT-1', Assignment_Scope: 'ENTITY_OVERRIDE',
    Method_Code: 'DURATION', Formula_Version: '1.0', Weight_Basis: '',
    Effective_From: '2026-01-01', Effective_To: '',
    Configuration_Version: 1, Status: 'Active', Configured_By: 'U1',
    Configured_At: '2026-01-01T00:00:00.000Z', Change_Reason: ''
  };
}
function txDetails(state) {
  return JSON.stringify({ Stage: state, Transaction: {
    Correlation_ID: 'REQ-2', Actor_User_ID: 'U1', New_Assignment: newAssignment()
  }});
}
function preparedEvent() {
  return { Event_ID: 'EV-1', Actor_User_ID: 'U1', Event_Type: 'PROGRESS_CONFIG_WRITE_PREPARED',
    Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'ASG-2',
    Result: 'Success', Event_At: '2026-12-21T09:59:59.000Z',
    Correlation_ID: 'REQ-2', Safe_Details: txDetails('PREPARED') };
}
function committedEvent() {
  return { Event_ID: 'EV-2', Actor_User_ID: 'U1', Event_Type: 'PROGRESS_CONFIG_WRITE_COMMITTED',
    Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'ASG-2',
    Result: 'Success', Event_At: '2026-12-21T10:00:01.000Z',
    Correlation_ID: 'REQ-2', Safe_Details: txDetails('COMMITTED') };
}
function recoveryEvent(overrides) {
  return Object.assign({ Event_ID: 'EV-3', Actor_User_ID: 'U1',
    Event_Type: 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED',
    Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'ASG-2',
    Result: 'Failed', Event_At: '2026-12-21T10:00:02.000Z',
    Correlation_ID: 'REQ-2', Safe_Details: txDetails('RECOVERY_REQUIRED') }, overrides || {});
}
function priorDescriptor() {
  return { record: priorAssignment(), expectedEffectiveTo: '', newEffectiveTo: '2026-06-30' };
}
function input(overrides) {
  return Object.assign({
    correlationId: 'REQ-2', actorUserId: 'U1', newAssignment: newAssignment(),
    assignmentsRead: envelope([priorAssignment()], 'A'),
    auditRead: envelope([preparedEvent()], 'E'),
    prior: priorDescriptor()
  }, overrides || {});
}
testCase('all batch writes visible with commit event classify ALREADY_COMMITTED', function() {
  var p = priorAssignment(); p.Effective_To = '2026-06-30';
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([p, newAssignment()], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'ALREADY_COMMITTED' && !r.retryAllowed);
});
testCase('no batch writes visible classifies NOT_APPLIED without retry permission', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input());
  assert(r.action === 'NOT_APPLIED' && r.retryAllowed === false);
});
testCase('first assignment committed without prior row is recognized', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    prior: null,
    assignmentsRead: envelope([newAssignment()], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'ALREADY_COMMITTED');
});
testCase('first assignment not applied is recognized without retry permission', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({ prior: null }));
  assert(r.action === 'NOT_APPLIED' && !r.retryAllowed);
});
testCase('new row without commit event is manual review', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([priorAssignment(), newAssignment()], 'A')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('commit event without new row is manual review', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: envelope([preparedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('new row with unexpected values is manual review', function() {
  var changed = Object.assign({}, newAssignment(), { Method_Code: 'QUANTITY' });
  var p = priorAssignment(); p.Effective_To = '2026-06-30';
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([p, changed], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('prior row not closed is manual review', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([priorAssignment(), newAssignment()], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('duplicate new assignment IDs are manual review', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([newAssignment(), newAssignment()], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('duplicate prepared events are manual review', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: envelope([preparedEvent(), preparedEvent()], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('duplicate committed events are manual review', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: envelope([preparedEvent(), committedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('valid recovery marker with no visible batch writes classifies NOT_APPLIED', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: envelope([preparedEvent(), recoveryEvent()], 'E')
  }));
  assert(r.action === 'NOT_APPLIED' && r.retryAllowed === false);
});
testCase('valid recovery marker may coexist with an atomically committed batch', function() {
  var p = priorAssignment(); p.Effective_To = '2026-06-30';
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([p, newAssignment()], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent(), recoveryEvent()], 'E')
  }));
  assert(r.action === 'ALREADY_COMMITTED' && r.retryAllowed === false);
});
testCase('mismatched recovery marker is manual review', function() {
  var marker = recoveryEvent({ Actor_User_ID: 'U2' });
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: envelope([preparedEvent(), marker], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('duplicate recovery markers are manual review', function() {
  var marker = recoveryEvent();
  var duplicate = recoveryEvent({ Event_ID: 'EV-4' });
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: envelope([preparedEvent(), marker, duplicate], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('malformed audit read envelope is manual review', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: { rows: [preparedEvent()], complete: false, source: 'AUTHORITATIVE',
      readId: 'R', readAt: '2026-12-21T10:00:00.000Z' }
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('bare array assignment read is manual review', function() {
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({ assignmentsRead: [] }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('prior row changed while new row absent is manual review', function() {
  var p = priorAssignment(); p.Effective_To = '2026-06-29';
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([p], 'A')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('mismatched prepared actor is manual review', function() {
  var p = Object.assign({}, preparedEvent(), { Actor_User_ID: 'U2' });
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: envelope([p], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('malformed prepared details are manual review', function() {
  var p = Object.assign({}, preparedEvent(), { Safe_Details: 'not json' });
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    auditRead: envelope([p], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('unrelated correlation events do not change this transaction', function() {
  var other = Object.assign({}, committedEvent(), { Correlation_ID: 'OTHER', Event_ID: 'EV-X' });
  var p = priorAssignment(); p.Effective_To = '2026-06-30';
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([p, newAssignment()], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent(), other], 'E')
  }));
  assert(r.action === 'ALREADY_COMMITTED');
});
testCase('input records are not mutated', function() {
  var a = newAssignment(), p = priorAssignment(), e = [preparedEvent()];
  var before = JSON.stringify({ a: a, p: p, e: e });
  classifyPpcsProgressConfigurationBatchOutcome(input({
    newAssignment: a, prior: { record: p, expectedEffectiveTo: '', newEffectiveTo: '2026-06-30' },
    auditRead: envelope(e, 'E')
  }));
  assert(JSON.stringify({ a: a, p: p, e: e }) === before);
});
testCase('committed batch with another overlapping Active assignment is manual review', function() {
  var p = priorAssignment(); p.Effective_To = '2026-12-31';
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([p, newAssignment()], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});
testCase('committed batch with unexpected prior-row field change is manual review', function() {
  var p = priorAssignment(); p.Effective_To = '2026-06-30'; p.Method_Code = 'QUANTITY';
  var r = classifyPpcsProgressConfigurationBatchOutcome(input({
    assignmentsRead: envelope([p, newAssignment()], 'A'),
    auditRead: envelope([preparedEvent(), committedEvent()], 'E')
  }));
  assert(r.action === 'MANUAL_REVIEW');
});

if (failed) throw new Error(JSON.stringify({ passed: passed, failed: failed, failures: failures }));
({ passed: passed, failed: failed });
