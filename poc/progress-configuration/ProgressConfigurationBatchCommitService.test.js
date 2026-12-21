var passed = 0;
var failed = 0;
var failures = [];
function assert(condition, message) { if (!condition) throw new Error(message || 'Assertion failed'); }
function testCase(name, fn) {
  try { fn(); passed++; } catch (e) { failed++; failures.push({ name: name, error: String(e) }); }
}
function newAssignment() {
  return {
    Assignment_ID: 'ASG-NEW', Project_ID: 'P1', Target_Type: 'Activity',
    Target_ID: 'ACT-1', Assignment_Scope: 'ENTITY_OVERRIDE',
    Method_Code: 'DURATION', Formula_Version: '1.0', Weight_Basis: '',
    Effective_From: '2026-07-01', Effective_To: '',
    Configuration_Version: 2, Status: 'Active', Configured_By: 'U1',
    Configured_At: '2026-12-21T10:00:00.000Z', Change_Reason: 'Replacement'
  };
}
function oldAssignment() {
  return {
    Assignment_ID: 'ASG-OLD', Project_ID: 'P1', Target_Type: 'Activity',
    Target_ID: 'ACT-1', Assignment_Scope: 'ENTITY_OVERRIDE',
    Method_Code: 'DURATION', Formula_Version: '1.0', Weight_Basis: '',
    Effective_From: '2026-01-01', Effective_To: '',
    Configuration_Version: 1, Status: 'Active', Configured_By: 'U1',
    Configured_At: '2026-01-01T00:00:00.000Z', Change_Reason: ''
  };
}
function transaction() {
  return {
    Correlation_ID: 'REQ-ATOMIC-1', Actor_User_ID: 'U1',
    New_Assignment: newAssignment(),
    Prior_Assignment_ID: 'ASG-OLD',
    Expected_Prior_Effective_To: '',
    Prior_Close_Effective_To: '2026-06-30'
  };
}
function preparedEvent(tx) {
  return {
    Event_ID: 'EV-PREP', Actor_User_ID: 'U1',
    Event_Type: 'PROGRESS_CONFIG_WRITE_PREPARED',
    Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'ASG-NEW',
    Result: 'Success', Event_At: '2026-12-21T09:59:59.000Z',
    Correlation_ID: 'REQ-ATOMIC-1',
    Safe_Details: JSON.stringify({
      Request_Descriptor: 'descriptor-1', Transaction: tx, Stage: 'PREPARED'
    })
  };
}
function input(overrides) {
  var tx = transaction();
  return Object.assign({
    spreadsheetId: 'DB-DEV', assignmentSheetId: 10, auditSheetId: 11, actorUserId: 'U1',
    correlationId: 'REQ-ATOMIC-1', requestDescriptor: 'descriptor-1',
    transaction: tx, preparedEvent: preparedEvent(tx),
    priorMapping: {
      record: oldAssignment(),
      expectedEffectiveTo: '', newEffectiveTo: '2026-06-30'
    }
  }, overrides || {});
}
function decodeRow(cells, headers) {
  var row = {};
  for (var i = 0; i < headers.length; i++) {
    var v = cells[i] && cells[i].userEnteredValue;
    row[headers[i]] = !v ? '' :
      (v.stringValue !== undefined ? v.stringValue : v.numberValue);
  }
  return row;
}
function fakeRepository(options) {
  options = options || {};
  var state = {
    assignments: options.assignments || [oldAssignment()],
    audit: options.audit || [preparedEvent(transaction())],
    batchCalls: 0,
    recoveryAppends: 0,
    reads: 0
  };
  var repo = {
    batchUpdate: function(body) {
      state.batchCalls++;
      if (options.failBeforeBatch) throw new Error('simulated batch rejection');
      var nextAssignments = state.assignments.map(function(x) { return Object.assign({}, x); });
      var nextAudit = state.audit.map(function(x) { return Object.assign({}, x); });
      body.requests.forEach(function(request) {
        if (request.updateCells) {
          var start = request.updateCells.start;
          var index = start.rowIndex - 1;
          if (start.sheetId !== 10 || !nextAssignments[index]) throw new Error('invalid fake row mapping');
          nextAssignments[index].Effective_To =
            request.updateCells.rows[0].values[0].userEnteredValue.stringValue;
        } else if (request.appendCells) {
          var append = request.appendCells;
          var target = append.sheetId === 10 ? nextAssignments :
            (append.sheetId === 11 ? nextAudit : null);
          if (!target) throw new Error('unknown fake sheet');
          var headers = append.sheetId === 10
            ? PPCS_PROGRESS_BATCH_ASSIGNMENT_HEADERS_
            : PPCS_PROGRESS_BATCH_AUDIT_HEADERS_;
          append.rows.forEach(function(r) { target.push(decodeRow(r.values, headers)); });
        } else {
          throw new Error('unsupported fake batch request');
        }
      });
      state.assignments = nextAssignments;
      state.audit = nextAudit;
      if (options.throwAfterBatch) throw new Error('simulated lost response after apply');
      return { updated: true };
    },
    readAssignments: function() {
      state.reads++;
      if (options.incompleteAssignmentRead && state.batchCalls > 0) return { complete: false, source: 'AUTHORITATIVE', rows: [] };
      if (options.mutatePriorOnRead && state.batchCalls > 0) {
        var prior = state.assignments.filter(function(x) { return x.Assignment_ID === 'ASG-OLD'; })[0];
        if (prior) prior.Effective_To = '2026-06-29';
      }
      var readId = 'AR-' + state.reads;
      var rows = state.assignments.map(function(x) { return Object.assign({}, x); });
      return {
        rows: rows,
        complete: true, source: 'AUTHORITATIVE', readId: readId,
        readAt: '2026-12-21T10:00:03.000Z',
        spreadsheetId: 'DB-DEV', sheetId: 10,
        headerRowIndex: 0, dataStartRowIndex: 1,
        headers: PPCS_PROGRESS_BATCH_ASSIGNMENT_HEADERS_.slice(),
        physicalRows: options.invalidPhysicalMapping ? [] : rows.map(function(x, index) {
          return { recordId: x.Assignment_ID, rowIndex: index + 1, readId: readId };
        })
      };
    },
    readAuditEvents: function(correlationId) {
      state.reads++;
      if (options.incompleteAuditRead && state.batchCalls > 0) return { complete: false, source: 'AUTHORITATIVE', rows: [] };
      return { rows: state.audit.filter(function(x) { return x.Correlation_ID === correlationId; })
        .map(function(x) { return Object.assign({}, x); }),
        complete: true, source: 'AUTHORITATIVE', readId: 'ER-' + state.reads,
        readAt: '2026-12-21T10:00:04.000Z',
        spreadsheetId: 'DB-DEV', sheetId: 11, headerRowIndex: 0,
        headers: PPCS_PROGRESS_BATCH_AUDIT_HEADERS_.slice() };
    },
    appendAuditEvent: function(event) {
      state.recoveryAppends++;
      state.audit.push(Object.assign({}, event));
    }
  };
  return { repository: repo, state: state };
}
function ports(fake) {
  var id = 0;
  return {
    repository: fake.repository,
    clock: { now: function() { return '2026-12-21T10:00:02.000Z'; } },
    ids: { newEventId: function() { id++; return 'EV-GEN-' + id; } }
  };
}
testCase('replacement uses one atomic batch and verifies committed result', function() {
  var f = fakeRepository();
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'COMMITTED', 'expected confirmed commit');
  assert(f.state.batchCalls === 1, 'exactly one batch request expected');
  assert(f.state.assignments.length === 2, 'one new assignment expected');
  assert(f.state.assignments[0].Effective_To === '2026-06-30', 'prior period should close');
  assert(f.state.assignments[1].Status === 'Active', 'new assignment should be Active');
  assert(f.state.audit.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; }), 'commit audit must be in batch');
});
testCase('lost batch response after atomic apply is recognized as committed', function() {
  var f = fakeRepository({ throwAfterBatch: true });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'COMMITTED', 'read-back should prove the batch committed');
  assert(f.state.batchCalls === 1, 'must not replay after lost response');
  assert(f.state.assignments.length === 2, 'must not duplicate assignment');
});
testCase('batch rejection before apply records recovery and never retries', function() {
  var f = fakeRepository({ failBeforeBatch: true });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'no-op requires incomplete status');
  assert(f.state.batchCalls === 1, 'one batch attempt only');
  assert(f.state.assignments.length === 1, 'no assignment should be added');
  assert(f.state.recoveryAppends === 1, 'recovery marker should be recorded');
  assert(r.recovery.action === 'NOT_APPLIED' && r.recovery.retryAllowed === false, 'no automatic retry');
});
testCase('first assignment uses one batch with two append requests', function() {
  var f = fakeRepository({ assignments: [], audit: [preparedEvent(transaction())] });
  var noPrior = input({ priorMapping: null });
  var r = executePpcsProgressConfigurationAtomicCommit(noPrior, ports(f));
  assert(r.status === 'COMMITTED', 'first assignment should commit');
  assert(f.state.batchCalls === 1 && f.state.assignments.length === 1, 'one assignment append expected');
});
testCase('tampered prepared actor is rejected before batch', function() {
  var f = fakeRepository();
  var bad = input();
  bad.preparedEvent = Object.assign({}, bad.preparedEvent, { Actor_User_ID: 'U2' });
  var r = executePpcsProgressConfigurationAtomicCommit(bad, ports(f));
  assert(r.status === 'REJECTED' && f.state.batchCalls === 0, 'invalid prepare must not write');
});
testCase('changed transaction values cannot reuse an earlier PREPARED event', function() {
  var f = fakeRepository();
  var bad = input();
  bad.transaction.New_Assignment.Method_Code = 'QUANTITY';
  var r = executePpcsProgressConfigurationAtomicCommit(bad, ports(f));
  assert(r.status === 'REJECTED' && f.state.batchCalls === 0, 'prepared snapshot must match every assignment field');
});
testCase('partial state remains MANUAL_REVIEW even when batch call throws', function() {
  var f = fakeRepository({ throwAfterBatch: true, mutatePriorOnRead: true });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'MANUAL_REVIEW', 'batch transport error must not hide contradictory state');
  assert(f.state.batchCalls === 1, 'must not retry or repair');
});
testCase('incomplete read-back returns incomplete and does not replay', function() {
  var f = fakeRepository({ throwAfterBatch: true, incompleteAssignmentRead: true });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'incomplete read must not claim commit');
  assert(f.state.batchCalls === 1 && f.state.assignments.length === 2, 'no replay after uncertain read');
  assert(r.recoveryRequired === true, 'recovery flag expected');
});
testCase('post-batch assignment read from the wrong sheet cannot confirm commit', function() {
  var f = fakeRepository();
  var original = f.repository.readAssignments;
  f.repository.readAssignments = function(projectId) {
    var read = original(projectId);
    if (f.state.batchCalls > 0) read.sheetId = 99;
    return read;
  };
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'wrong post-batch assignment sheet must not confirm commit');
  assert(f.state.batchCalls === 1, 'batch must not be replayed');
  assert(r.recoveryRequired === true, 'uncertain result must require recovery');
});

testCase('post-batch audit read with non-canonical headers cannot confirm commit', function() {
  var f = fakeRepository();
  var original = f.repository.readAuditEvents;
  f.repository.readAuditEvents = function(correlationId) {
    var read = original(correlationId);
    if (f.state.batchCalls > 0) read.headers[0] = 'Wrong_Header';
    return read;
  };
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'wrong post-batch audit headers must not confirm commit');
  assert(f.state.batchCalls === 1, 'batch must not be replayed');
  assert(r.recoveryRequired === true, 'uncertain result must require recovery');
});

testCase('cached preflight assignment snapshot cannot confirm a batch', function() {
  var f = fakeRepository();
  var original = f.repository.readAssignments;
  var firstRead;
  f.repository.readAssignments = function(projectId) {
    var read = original(projectId);
    if (!firstRead) firstRead = read;
    else if (f.state.batchCalls > 0) read.readId = firstRead.readId;
    return read;
  };
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'reused assignment read ID must not confirm commit');
  assert(f.state.batchCalls === 1, 'cached read must not trigger replay');
});

testCase('cached preflight audit snapshot cannot confirm a batch', function() {
  var f = fakeRepository();
  var original = f.repository.readAuditEvents;
  var firstRead;
  f.repository.readAuditEvents = function(correlationId) {
    var read = original(correlationId);
    if (!firstRead) firstRead = read;
    else if (f.state.batchCalls > 0) read.readId = firstRead.readId;
    return read;
  };
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'reused audit read ID must not confirm commit');
  assert(f.state.batchCalls === 1, 'cached read must not trigger replay');
});

testCase('unexpected direct-editor prior-row change requires manual review', function() {
  var f = fakeRepository({ mutatePriorOnRead: true });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'MANUAL_REVIEW', 'unexpected prior row value must not commit');
  assert(f.state.batchCalls === 1, 'no retry or repair');
});
testCase('incomplete physical row mapping is rejected before batch', function() {
  var f = fakeRepository({ invalidPhysicalMapping: true });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE' || r.status === 'MANUAL_REVIEW', 'invalid physical row mapping must stop');
  assert(f.state.batchCalls === 0, 'invalid physical row mapping must not be submitted');
});


testCase('missing persisted PREPARED event is rejected before batch', function() {
  var f = fakeRepository({ audit: [] });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'MANUAL_REVIEW', 'caller-supplied PREPARED must not substitute for persisted audit evidence');
  assert(f.state.batchCalls === 0, 'no batch may run without persisted PREPARED');
});

testCase('duplicate persisted PREPARED events are rejected before batch', function() {
  var tx = transaction();
  var duplicate = Object.assign({}, preparedEvent(tx), { Event_ID: 'EV-PREP-DUP' });
  var f = fakeRepository({ audit: [preparedEvent(tx), duplicate] });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'MANUAL_REVIEW', 'duplicate PREPARED history must stop');
  assert(f.state.batchCalls === 0, 'no batch may run');
});

testCase('stale prior assignment snapshot is rejected during preflight', function() {
  var changed = Object.assign({}, oldAssignment(), { Change_Reason: 'Edited outside app' });
  var f = fakeRepository({ assignments: [changed] });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'MANUAL_REVIEW', 'prior snapshot mismatch must stop before batch');
  assert(f.state.batchCalls === 0, 'stale prior mapping must not be written');
});

testCase('existing active overlap without prior mapping is rejected', function() {
  var overlapping = Object.assign({}, oldAssignment(), {
    Assignment_ID: 'ASG-OTHER',
    Effective_From: '2026-06-01',
    Effective_To: ''
  });
  var f = fakeRepository({ assignments: [overlapping] });
  var noPrior = input({ priorMapping: null });
  var r = executePpcsProgressConfigurationAtomicCommit(noPrior, ports(f));
  assert(r.status === 'MANUAL_REVIEW', 'unresolved active overlap must stop');
  assert(f.state.batchCalls === 0, 'no batch may run');
});

testCase('assignment read containing another project is rejected', function() {
  var foreign = Object.assign({}, oldAssignment(), { Project_ID: 'P2' });
  var f = fakeRepository({ assignments: [foreign] });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'MANUAL_REVIEW', 'project-scoped read must not include another project');
  assert(f.state.batchCalls === 0, 'no batch may run');
});


testCase('wrong assignment sheet identity is rejected before batch', function() {
  var f = fakeRepository();
  var original = f.repository.readAssignments;
  f.repository.readAssignments = function(projectId) {
    var read = original(projectId);
    read.sheetId = 99;
    return read;
  };
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'unexpected sheet identity must stop');
  assert(f.state.batchCalls === 0, 'no batch may run');
});

testCase('non-canonical assignment headers are rejected before batch', function() {
  var f = fakeRepository();
  var original = f.repository.readAssignments;
  f.repository.readAssignments = function(projectId) {
    var read = original(projectId);
    read.headers[0] = 'Wrong_Header';
    return read;
  };
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'wrong header map must stop');
  assert(f.state.batchCalls === 0, 'no batch may run');
});


testCase('duplicate logical assignment IDs invalidate the physical row map', function() {
  var duplicate = oldAssignment();
  var f = fakeRepository({ assignments: [oldAssignment(), duplicate] });
  var r = executePpcsProgressConfigurationAtomicCommit(input(), ports(f));
  assert(r.status === 'INCOMPLETE', 'duplicate logical IDs must invalidate the read envelope');
  assert(f.state.batchCalls === 0, 'no batch may run with duplicate logical IDs');
});

if (failed) throw new Error(JSON.stringify({ passed: passed, failed: failed, failures: failures }));
({ passed: passed, failed: failed });
