'use strict';

/**
 * Synthetic tests for ProgressConfigurationService.gs.
 * No Google APIs, spreadsheet, account, deployment or external service is used.
 * In Node.js, run from the repository root:
 * node poc/progress-configuration/ProgressConfigurationService.test.js
 */

function _ppcsServiceTestAssert_(condition, message) {
  if (!condition) throw new Error('FAIL: ' + message);
}

var _ppcsServiceTestReadSequence_ = 0;

function _ppcsServiceTestRead_(rows, name) {
  _ppcsServiceTestReadSequence_ += 1;
  return { rows: rows, complete: true, source: 'AUTHORITATIVE',
    readId: 'SYNTHETIC-' + name + '-' + String(_ppcsServiceTestReadSequence_),
    readAt: '2026-12-21T10:00:00.000Z' };
}

function _ppcsServiceTestPorts_(options) {
  options = options || {};
  var state = { assignments: (options.assignments || []).map(function(x) { return Object.assign({}, x); }), events: [], readAssignmentsCalls: 0 };
  var sequence = 0;
  var identity = options.identity || { verified: true, active: true, actorUserId: 'USER-A' };
  var ports = {
    identity: { authenticate: function() { return identity; } },
    authorization: { authorize: function(identityValue, request) {
      if (options.deny) return { allowed: false };
      return {
        allowed: true,
        Project_ID: request.Project_ID,
        Target_Type: request.Target_Type,
        Target_ID: request.Target_ID || '',
        targetHasChildren: options.targetHasChildren === true,
        permissionId: 'PERM-PROGRESS-CONFIGURE'
      };
    } },
    lock: {
      acquire: function() { return options.lockAvailable !== false; },
      release: function() { state.released = true; }
    },
    repository: {
      readAssignments: function() {
        state.readAssignmentsCalls += 1;
        if (options.failReadAssignmentsAtCall === state.readAssignmentsCalls) {
          throw new Error('Synthetic assignment read failure at call ' + state.readAssignmentsCalls);
        }
        var rows = state.assignments.map(function(x) { return Object.assign({}, x); });
        var read = _ppcsServiceTestRead_(rows, 'assignments');
        if (!options.atomicBatch) return read;
        read.spreadsheetId = 'DB-DEV';
        read.sheetId = 10;
        read.headerRowIndex = 0;
        read.dataStartRowIndex = 1;
        read.headers = PPCS_PROGRESS_BATCH_ASSIGNMENT_HEADERS_.slice();
        read.physicalRows = options.invalidAtomicPhysicalMap ? [] : rows.map(function(row, index) {
          return { recordId: row.Assignment_ID, rowIndex: index + 1, readId: read.readId };
        });
        return read;
      },
      readCatalogue: function() {
        if (options.failReadCatalogue) throw new Error('Synthetic catalogue read failure');
        return _ppcsServiceTestRead_((options.catalogue || [{
        Method_Code: 'AUTOMATIC_WEIGHTED',
        Formula_Version: '1.0',
        Method_Category: 'ROLLUP',
        Is_Active: true
      }]).map(function(x) { return Object.assign({}, x); }), 'catalogue');
      },
      readAuditEvents: function(correlationId) {
        if (options.failReadAuditEvents) throw new Error('Synthetic correlated audit read failure');
        var read = _ppcsServiceTestRead_(state.events.filter(function(x) { return x.Correlation_ID === correlationId; })
          .map(function(x) { return Object.assign({}, x); }), 'correlation-audit');
        if (options.atomicBatch) {
          read.spreadsheetId = 'DB-DEV';
          read.sheetId = 11;
          read.headerRowIndex = 0;
          read.headers = PPCS_PROGRESS_BATCH_AUDIT_HEADERS_.slice();
        }
        return read;
      },
      readAuditEventsForKey: function(projectId, targetType, targetId, scope) {
        if (options.failReadAuditEventsForKey) throw new Error('Synthetic key audit read failure');
        var correlations = state.events.filter(function(event) {
          if (event.Event_Type !== 'PROGRESS_CONFIG_WRITE_PREPARED') return false;
          var details;
          try { details = JSON.parse(event.Safe_Details || '{}'); }
          catch (ignore) { return true; }
          var row = details.Transaction && details.Transaction.New_Assignment;
          // An unclassifiable PREPARED record must reach the service validator;
          // silently filtering it could permit a conflicting new write.
          if (!row) return true;
          return row.Project_ID === projectId && row.Target_Type === targetType &&
            (row.Target_ID || '') === (targetId || '') && row.Assignment_Scope === scope;
        }).map(function(event) { return event.Correlation_ID; });
        return _ppcsServiceTestRead_(state.events.filter(function(event) {
          return correlations.indexOf(event.Correlation_ID) >= 0;
        }).map(function(x) { return Object.assign({}, x); }), 'key-audit');
      },
      appendAssignment: function(row) {
        state.appendAssignmentCalls = (state.appendAssignmentCalls || 0) + 1;
        state.assignments.push(Object.assign({}, row));
        if (options.throwAfterAppendAssignment) throw new Error('Synthetic appendAssignment persisted then threw');
      },
      updateAssignment: function(id, patch, expected) {
        state.updateAssignmentCalls = (state.updateAssignmentCalls || 0) + 1;
        if (options.failActivate && patch.Status === 'Active') throw new Error('Synthetic activation failure');
        var matches = state.assignments.filter(function(x) { return x.Assignment_ID === id; });
        if (matches.length !== 1) throw new Error('Synthetic update ID mismatch');
        Object.keys(expected || {}).forEach(function(k) {
          if ((matches[0][k] || '') !== (expected[k] || '')) throw new Error('Synthetic expected-value mismatch');
        });
        Object.assign(matches[0], patch);
        if (patch.Effective_To !== undefined && options.throwAfterClose) {
          throw new Error('Synthetic prior-period update persisted then threw');
        }
        if (patch.Status === 'Active' && options.throwAfterActivate) {
          throw new Error('Synthetic activation persisted then threw');
        }
      },

      batchUpdate: function(body) {
        state.batchCalls = (state.batchCalls || 0) + 1;
        if (options.failAtomicBatchBeforeApply) throw new Error('Synthetic atomic batch rejected');
        function decode(cells, headers) {
          var row = {};
          headers.forEach(function(header, index) {
            var value = cells[index] && cells[index].userEnteredValue;
            row[header] = !value ? '' :
              (value.stringValue !== undefined ? value.stringValue : value.numberValue);
          });
          return row;
        }
        var nextAssignments = state.assignments.map(function(x) { return Object.assign({}, x); });
        var nextEvents = state.events.map(function(x) { return Object.assign({}, x); });
        body.requests.forEach(function(request) {
          if (request.updateCells) {
            var start = request.updateCells.start;
            if (start.sheetId !== 10 || !nextAssignments[start.rowIndex - 1]) {
              throw new Error('Synthetic physical row mapping is invalid');
            }
            nextAssignments[start.rowIndex - 1].Effective_To =
              request.updateCells.rows[0].values[0].userEnteredValue.stringValue;
          } else if (request.appendCells) {
            var target = request.appendCells.sheetId === 10 ? nextAssignments :
              (request.appendCells.sheetId === 11 ? nextEvents : null);
            var headers = request.appendCells.sheetId === 10
              ? PPCS_PROGRESS_BATCH_ASSIGNMENT_HEADERS_ : PPCS_PROGRESS_BATCH_AUDIT_HEADERS_;
            if (!target) throw new Error('Synthetic batch targeted an unknown sheet');
            request.appendCells.rows.forEach(function(row) { target.push(decode(row.values, headers)); });
          } else {
            throw new Error('Synthetic batch request type is unsupported');
          }
        });
        state.assignments = nextAssignments;
        state.events = nextEvents;
        if (options.throwAfterAtomicBatch) throw new Error('Synthetic lost batch response after apply');
        return { updated: true };
      },
      appendAuditEvent: function(event) {
        if (options.failAuditEventType === event.Event_Type) throw new Error('Synthetic audit append failure: ' + event.Event_Type);
        state.events.push(Object.assign({}, event));
        if (options.throwAfterAuditEventType === event.Event_Type) {
          throw new Error('Synthetic audit append persisted then threw: ' + event.Event_Type);
        }
      }
    },
    clock: { now: function() { return '2026-12-21T10:00:00.000Z'; } },
    ids: {
      newAssignmentId: function() { sequence += 1; return 'ASSIGN-' + sequence; },
      newEventId: function() { sequence += 1; return 'EVENT-' + sequence; }
    }
  };
  if (options.atomicBatch) {
    ports.commitStrategy = 'ATOMIC_BATCH';
    ports.atomicCommit = {
      spreadsheetId: 'DB-DEV',
      assignmentSheetId: 10,
      auditSheetId: 11
    };
  }
  return { ports: ports, state: state, setIdentity: function(v) { identity = v; } };
}

function _ppcsServiceTestRequest_(overrides) {
  return Object.assign({
    Correlation_ID: 'REQ-001',
    Project_ID: 'PROJECT-1',
    Target_Type: 'Project',
    Target_ID: '',
    Assignment_Scope: 'ROLLUP_DEFAULT',
    Method_Code: 'AUTOMATIC_WEIGHTED',
    Formula_Version: '1.0',
    Weight_Basis: 'Duration',
    Effective_From: '2026-12-01',
    Effective_To: '',
    Close_Assignment_ID: '',
    Change_Reason: 'Initial configuration'
  }, overrides || {});
}

function runPpcsProgressConfigurationServiceTests() {
  var passed = 0;
  function test(name, fn) { fn(); passed += 1; }

  test('plain-array repository responses are rejected as unverifiable', function() {
    var f = _ppcsServiceTestPorts_();
    f.ports.repository.readAuditEvents = function() { return []; };
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ARRAY-READ' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'plain array cannot certify complete audit history');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'no assignment may be written');
  });
  test('repository read explicitly marked incomplete is rejected before writes', function() {
    var f = _ppcsServiceTestPorts_();
    f.ports.repository.readAuditEvents = function() {
      return { rows: [], complete: false, source: 'AUTHORITATIVE', readId: 'R1', readAt: '2026-12-21T10:00:00.000Z' };
    };
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-INCOMPLETE-READ' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'incomplete history must stop processing');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'no assignment may be written');
  });
  test('repository read without read identity or timestamp is rejected', function() {
    var f = _ppcsServiceTestPorts_();
    f.ports.repository.readAuditEvents = function() {
      return { rows: [], complete: true, source: 'AUTHORITATIVE' };
    };
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-UNATTESTED-READ' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'unattested read must stop processing');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'no assignment may be written');
  });

  test('commits a new assignment in staged order', function() {
    var f = _ppcsServiceTestPorts_();
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    _ppcsServiceTestAssert_(r.status === 'COMMITTED', 'new assignment should commit');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Active', 'one Active row expected');
    _ppcsServiceTestAssert_(f.state.assignments[0].Configuration_Version === 1, 'first version should be one');
    _ppcsServiceTestAssert_(f.state.events.length === 2, 'prepare and commit events expected');
    _ppcsServiceTestAssert_(f.state.events[0].Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED' &&
      f.state.events[1].Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED', 'audit stage order expected');
    _ppcsServiceTestAssert_(f.state.released === true, 'lock must be released');
  });
  test('same request ID and same descriptor is idempotent', function() {
    var f = _ppcsServiceTestPorts_();
    executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    _ppcsServiceTestAssert_(r.status === 'ALREADY_COMMITTED', 'retry should return prior commit');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'retry must not duplicate assignment');
  });
  test('same request ID cannot be reused for changed details', function() {
    var f = _ppcsServiceTestPorts_();
    executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Effective_From: '2027-01-01' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'REJECTED', 'changed descriptor must be rejected');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'changed retry must not write');
  });
  test('same request ID cannot be reused by another actor', function() {
    var f = _ppcsServiceTestPorts_();
    executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    f.setIdentity({ verified: true, active: true, actorUserId: 'USER-B' });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    _ppcsServiceTestAssert_(r.status === 'REJECTED', 'different actor must be rejected');
  });
  test('unverified identity is denied before repository reads', function() {
    var f = _ppcsServiceTestPorts_({ identity: { verified: false, active: true, actorUserId: 'USER-A' } });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    _ppcsServiceTestAssert_(r.status === 'DENIED' && f.state.assignments.length === 0, 'unverified identity denied');
  });
  test('inactive account is denied', function() {
    var f = _ppcsServiceTestPorts_({ identity: { verified: true, active: false, actorUserId: 'USER-A' } });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    _ppcsServiceTestAssert_(r.status === 'DENIED', 'inactive account denied');
  });
  test('permission denial creates no assignment', function() {
    var f = _ppcsServiceTestPorts_({ deny: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    _ppcsServiceTestAssert_(r.status === 'DENIED' && f.state.assignments.length === 0, 'unauthorized write denied');
  });
  test('lock contention creates no assignment', function() {
    var f = _ppcsServiceTestPorts_({ lockAvailable: false });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    _ppcsServiceTestAssert_(r.status === 'BUSY' && f.state.assignments.length === 0, 'lock failure stops write');
  });
  test('default adapters fail closed', function() {
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_());
    _ppcsServiceTestAssert_(r.status === 'DENIED', 'default service must not run without identity adapter');
  });
  test('missing correlation ID is rejected', function() {
    var f = _ppcsServiceTestPorts_();
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: '' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'REJECTED', 'correlation ID is mandatory');
  });
  test('unknown formula version is rejected before prepare', function() {
    var f = _ppcsServiceTestPorts_();
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Formula_Version: '9.9' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'REJECTED', 'unknown formula version rejected');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0 && f.state.events.length === 0, 'no persistence on planner rejection');
  });
  test('replacement closes only the explicitly identified prior row', function() {
    var old = {
      Assignment_ID: 'OLD-1', Project_ID: 'PROJECT-1', Target_Type: 'Project', Target_ID: '',
      Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '1.0',
      Weight_Basis: 'Duration', Effective_From: '2026-01-01', Effective_To: '',
      Configuration_Version: 1, Configured_By: 'USER-A', Configured_At: '2026-01-01T00:00:00.000Z',
      Change_Reason: 'Original', Status: 'Active'
    };
    var f = _ppcsServiceTestPorts_({ assignments: [old] });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-REPLACE', Effective_From: '2027-01-01',
      Close_Assignment_ID: 'OLD-1', Change_Reason: 'Annual review'
    }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'COMMITTED', 'replacement should commit');
    var oldAfter = f.state.assignments.filter(function(x) { return x.Assignment_ID === 'OLD-1'; })[0];
    _ppcsServiceTestAssert_(oldAfter.Effective_To === '2026-12-31', 'old period ends day before new period');
    _ppcsServiceTestAssert_(oldAfter.Configuration_Version === 1, 'old version is preserved');
    _ppcsServiceTestAssert_(f.state.assignments.length === 2, 'new version appended');
  });
  test('overlap without explicit close target is rejected', function() {
    var old = {
      Assignment_ID: 'OLD-1', Project_ID: 'PROJECT-1', Target_Type: 'Project', Target_ID: '',
      Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '1.0',
      Weight_Basis: 'Duration', Effective_From: '2026-01-01', Effective_To: '',
      Configuration_Version: 1, Configured_By: 'USER-A', Configured_At: '2026-01-01T00:00:00.000Z',
      Change_Reason: 'Original', Status: 'Active'
    };
    var f = _ppcsServiceTestPorts_({ assignments: [old] });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-NOCLOSE', Effective_From: '2027-01-01'
    }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'REJECTED', 'overlap without close target rejected');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'existing row unchanged');
  });
  test('recovery planner classifies a prepared Draft as activatable', function() {
    var row = {
      Assignment_ID: 'NEW-1', Project_ID: 'PROJECT-1', Target_Type: 'Project', Target_ID: '',
      Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '1.0',
      Weight_Basis: 'Duration', Effective_From: '2026-12-01', Effective_To: '',
      Configuration_Version: 1, Configured_By: 'USER-A', Configured_At: '2026-12-21T10:00:00.000Z',
      Change_Reason: 'Initial configuration', Status: 'Active'
    };
    var prepared = {
      Event_ID: 'EV-1', Actor_User_ID: 'USER-A', Event_Type: 'PROGRESS_CONFIG_WRITE_PREPARED',
      Resource_Type: 'Progress_Method_Assignment', Resource_ID: 'NEW-1', Result: 'Success',
      Correlation_ID: 'REQ-RECOVER'
    };
    var r = planPpcsProgressConfigurationRecovery({
      transaction: { Correlation_ID: 'REQ-RECOVER', Actor_User_ID: 'USER-A', New_Assignment: row },
      currentAssignments: [Object.assign({}, row, { Status: 'Draft' })],
      auditEvents: [prepared]
    });
    _ppcsServiceTestAssert_(r.nextAction === 'ACTIVATE_NEW', 'Draft should be classified as activatable');
  });
  test('partial failure is never reported as success and uses the physical audit Result enum', function() {
    var f = _ppcsServiceTestPorts_({ failActivate: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'partial failure must be incomplete');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Draft', 'Draft remains inert');
    var recoveryEvent = f.state.events.filter(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; })[0];
    _ppcsServiceTestAssert_(!!recoveryEvent, 'recovery-required event recorded');
    _ppcsServiceTestAssert_(recoveryEvent.Result === 'Failed', 'recovery-required event must use an allowed physical Result value');
    _ppcsServiceTestAssert_(f.state.events.every(function(e) { return ['Success', 'Denied', 'Failed'].indexOf(e.Result) >= 0; }), 'all audit events must use the physical Result enum');
  });

  test('commit-audit failure records recovery-required and never reports success', function() {
    var f = _ppcsServiceTestPorts_({ failAuditEventType: 'PROGRESS_CONFIG_WRITE_COMMITTED' });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-COMMIT-AUDIT-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'commit audit failure must not report success');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Active', 'assignment may already be active and requires reconciliation');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; }), 'recovery-required event should be attempted and recorded');
    _ppcsServiceTestAssert_(!f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; }), 'no successful commit event may be fabricated');
  });

  test('recovery-audit failure reports manual inspection and leaves prepared evidence', function() {
    var f = _ppcsServiceTestPorts_({
      failActivate: true,
      failAuditEventType: 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'
    });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-RECOVERY-AUDIT-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'recovery audit failure remains incomplete');
    _ppcsServiceTestAssert_(r.explanation.indexOf('manual inspection is required') >= 0, 'caller must be told manual inspection is required');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED'; }), 'prepared event remains as recovery evidence');
    _ppcsServiceTestAssert_(!f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; }), 'no commit event exists');
  });

  test('audit builder rejects values outside the physical Result enum', function() {
    var f = _ppcsServiceTestPorts_();
    var rejected = false;
    try {
      _ppcsProgressServiceAudit_(f.ports, {
        actorUserId: 'USER-A', eventType: 'TEST', assignmentId: 'ASSIGN-X',
        result: 'ManualReview', correlationId: 'REQ-ENUM', safeDetails: {}
      });
    } catch (error) { rejected = true; }
    _ppcsServiceTestAssert_(rejected, 'unsupported Security_Audit.Result must be rejected');
  });

  test('unresolved prepared transaction blocks another request for the same key', function() {
    var f = _ppcsServiceTestPorts_();
    var row = {
      Assignment_ID: 'PENDING-1', Project_ID: 'PROJECT-1', Target_Type: 'Project', Target_ID: '',
      Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '1.0',
      Weight_Basis: 'Duration', Effective_From: '2026-12-01', Effective_To: '',
      Configuration_Version: 1, Configured_By: 'USER-A', Configured_At: '2026-12-21T10:00:00.000Z',
      Change_Reason: 'Pending', Status: 'Active'
    };
    var tx = { Correlation_ID: 'REQ-OLD', Actor_User_ID: 'USER-A', New_Assignment: row };
    f.state.events.push({
      Event_ID: 'EV-PENDING', Actor_User_ID: 'USER-A', Event_Type: 'PROGRESS_CONFIG_WRITE_PREPARED',
      Event_At: '2026-12-21T10:00:00.000Z', Resource_Type: 'Progress_Method_Assignment',
      Resource_ID: 'PENDING-1', Result: 'Success', Correlation_ID: 'REQ-OLD',
      Safe_Details: JSON.stringify({ Request_Descriptor: 'prior', Transaction: tx })
    });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-NEW' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'RECOVERY_REQUIRED', 'unresolved same-key transaction blocks new version');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'no assignment is written while prior transaction is unresolved');
  });


  test('a later distinct request can create the next non-overlapping version', function() {
    var f = _ppcsServiceTestPorts_();
    var first = executePpcsProgressConfiguration(_ppcsServiceTestRequest_(), f.ports);
    var second = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-002', Effective_From: '2027-01-01', Close_Assignment_ID: 'ASSIGN-1', Change_Reason: 'Next period'
    }), f.ports);
    _ppcsServiceTestAssert_(first.status === 'COMMITTED' && second.status === 'COMMITTED', 'both distinct periods should commit');
    _ppcsServiceTestAssert_(f.state.assignments.length === 2, 'two assignment versions expected');
    _ppcsServiceTestAssert_(f.state.assignments[1].Configuration_Version === 2, 'version should increment');
  });


  test('prepared audit append that persists then throws is classified as terminal failure on retry', function() {
    var f = _ppcsServiceTestPorts_({ throwAfterAuditEventType: 'PROGRESS_CONFIG_WRITE_PREPARED' });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-PREPARE-AMBIGUOUS' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(first.status === 'INCOMPLETE', 'ambiguous prepare append must not claim success');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'no assignment write may start after ambiguous prepare append');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED'; }), 'prepared event may have persisted');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED'; }), 'pre-write failure event should be recorded');
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'ALREADY_FAILED', 'retry must classify the terminal pre-write failure');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'retry must not create an assignment');
  });

  test('assignment append that persists then throws leaves a Draft and requires manual review', function() {
    var f = _ppcsServiceTestPorts_({ throwAfterAppendAssignment: true });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ASSIGN-AMBIGUOUS' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(first.status === 'INCOMPLETE', 'ambiguous assignment append must be incomplete');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Draft', 'persisted Draft must remain inert');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; }), 'recovery-required event expected');
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'MANUAL_REVIEW', 'recovery-required request must not be replayed');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'retry must not append a duplicate row');
  });

  test('prior-period closure that persists then throws preserves the closed prior and Draft new row', function() {
    var old = {
      Assignment_ID: 'OLD-CLOSE', Project_ID: 'PROJECT-1', Target_Type: 'Project', Target_ID: '',
      Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '1.0',
      Weight_Basis: 'Duration', Effective_From: '2026-01-01', Effective_To: '',
      Configuration_Version: 1, Configured_By: 'USER-A', Configured_At: '2026-01-01T00:00:00.000Z',
      Change_Reason: 'Original', Status: 'Active'
    };
    var f = _ppcsServiceTestPorts_({ assignments: [old], throwAfterClose: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-CLOSE-AMBIGUOUS', Effective_From: '2027-01-01',
      Close_Assignment_ID: 'OLD-CLOSE', Change_Reason: 'Replacement'
    }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'ambiguous prior closure must be incomplete');
    _ppcsServiceTestAssert_(f.state.assignments.length === 2, 'new Draft and prior row expected');
    _ppcsServiceTestAssert_(f.state.assignments[0].Effective_To === '2026-12-31', 'prior closure may have persisted');
    _ppcsServiceTestAssert_(f.state.assignments[1].Status === 'Draft', 'new row must remain Draft');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; }), 'recovery event expected');
  });

  test('activation that persists then throws never claims commit and blocks replay', function() {
    var f = _ppcsServiceTestPorts_({ throwAfterActivate: true });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ACTIVATE-AMBIGUOUS' });
    var r = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'ambiguous activation must be incomplete');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Active', 'activation may have persisted');
    _ppcsServiceTestAssert_(!f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; }), 'no commit event may be fabricated');
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'MANUAL_REVIEW', 'recovery-required transaction must not be replayed');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'retry must not duplicate assignment');
  });

  test('assignment confirmation read failure after Draft append leaves recoverable evidence', function() {
    var f = _ppcsServiceTestPorts_({ failReadAssignmentsAtCall: 2 });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-READ-DRAFT-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'Draft read-back failure must be incomplete');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Draft', 'Draft may have persisted');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; }), 'recovery event expected');
  });

  test('final assignment confirmation read failure after activation does not claim success', function() {
    var f = _ppcsServiceTestPorts_({ failReadAssignmentsAtCall: 3 });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-READ-ACTIVE-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'final read-back failure must be incomplete');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Active', 'Active row may exist without confirmed commit');
    _ppcsServiceTestAssert_(!f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; }), 'commit event must not be written');
  });

  test('correlated audit read failure occurs before any assignment mutation', function() {
    var f = _ppcsServiceTestPorts_({ failReadAuditEvents: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-AUDIT-READ-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'audit read failure must stop the operation');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'no assignment may be written');
  });

  test('key-scoped audit read failure occurs before any assignment mutation', function() {
    var f = _ppcsServiceTestPorts_({ failReadAuditEventsForKey: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-KEY-AUDIT-READ-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'key audit read failure must stop the operation');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'no assignment may be written');
  });

  test('catalogue read failure occurs before prepare and assignment mutation', function() {
    var f = _ppcsServiceTestPorts_({ failReadCatalogue: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-CATALOGUE-READ-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'catalogue read failure must stop the operation');
    _ppcsServiceTestAssert_(f.state.assignments.length === 0, 'no assignment may be written');
    _ppcsServiceTestAssert_(!f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED'; }), 'prepare must not be recorded');
  });

  test('commit audit append that persists then throws is idempotently recognized as committed', function() {
    var f = _ppcsServiceTestPorts_({ throwAfterAuditEventType: 'PROGRESS_CONFIG_WRITE_COMMITTED' });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-COMMIT-AMBIGUOUS' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(first.status === 'INCOMPLETE', 'ambiguous commit append must not claim immediate success');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Active', 'Active assignment is present');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; }), 'commit event may have persisted');
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'ALREADY_COMMITTED', 'retry should recognize the persisted commit event');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'retry must not duplicate assignment');
  });

  test('recovery-required audit append that persists then throws remains manual review', function() {
    var f = _ppcsServiceTestPorts_({
      failActivate: true,
      throwAfterAuditEventType: 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'
    });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-RECOVERY-AMBIGUOUS' });
    var r = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'ambiguous recovery append remains incomplete');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; }), 'recovery event may have persisted');
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'MANUAL_REVIEW', 'retry must not resume a recovery-required transaction');
  });


  test('conflicting COMMITTED and FAILED events for one request require manual review', function() {
    var f = _ppcsServiceTestPorts_();
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-CONFLICT-TERMINALS' });
    executePpcsProgressConfiguration(request, f.ports);
    var commit = f.state.events.filter(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; })[0];
    f.state.events.push(Object.assign({}, commit, {
      Event_ID: 'EVENT-CONFLICT-FAILED',
      Event_Type: 'PROGRESS_CONFIG_WRITE_FAILED',
      Result: 'Failed'
    }));
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'MANUAL_REVIEW', 'conflicting terminal events must stop');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'conflicting history must not create another assignment');
  });

  test('duplicate COMMITTED events for one request require manual review', function() {
    var f = _ppcsServiceTestPorts_();
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-DUPLICATE-COMMIT' });
    executePpcsProgressConfiguration(request, f.ports);
    var commit = f.state.events.filter(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; })[0];
    f.state.events.push(Object.assign({}, commit, { Event_ID: 'EVENT-DUPLICATE-COMMIT' }));
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'MANUAL_REVIEW', 'duplicate commits must stop');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'duplicate history must not create another assignment');
  });

  test('malformed prepared event in key-scoped history blocks a different request', function() {
    var f = _ppcsServiceTestPorts_();
    var first = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-MALFORMED-KEY-PREPARED' });
    executePpcsProgressConfiguration(first, f.ports);
    f.state.events = f.state.events.filter(function(e) { return e.Event_Type !== 'PROGRESS_CONFIG_WRITE_COMMITTED'; });
    var prepared = f.state.events.filter(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED'; })[0];
    prepared.Safe_Details = JSON.stringify({ Request_Descriptor: 'corrupt-without-transaction' });
    var second = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-AFTER-MALFORMED-PREPARED',
      Effective_From: '2027-01-01'
    }), f.ports);
    _ppcsServiceTestAssert_(second.status === 'MANUAL_REVIEW', 'malformed prepared history must block new write');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'no new assignment may be created');
  });

  test('conflicting COMMITTED and FAILED events in key history block a different request', function() {
    var f = _ppcsServiceTestPorts_();
    var first = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-KEY-CONFLICT' });
    executePpcsProgressConfiguration(first, f.ports);
    var commit = f.state.events.filter(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; })[0];
    f.state.events.push(Object.assign({}, commit, {
      Event_ID: 'EVENT-KEY-CONFLICT-FAILED',
      Event_Type: 'PROGRESS_CONFIG_WRITE_FAILED',
      Result: 'Failed'
    }));
    var second = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-KEY-CONFLICT-NEXT',
      Effective_From: '2027-01-01'
    }), f.ports);
    _ppcsServiceTestAssert_(second.status === 'MANUAL_REVIEW', 'conflicting key audit history must block');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'conflicting history must not allow another assignment');
  });


  test('malformed audit details for the same request require manual review', function() {
    var f = _ppcsServiceTestPorts_();
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-MALFORMED-CORRELATED-AUDIT' });
    executePpcsProgressConfiguration(request, f.ports);
    f.state.events[0].Safe_Details = '{malformed';
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'MANUAL_REVIEW', 'malformed request audit details must not be treated as a user descriptor mismatch');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1, 'malformed audit details must not permit another write');
  });


  test('atomic strategy integrates identity, authorization, lock, PREPARED, batch and read-back', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-SERVICE' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'COMMITTED', 'atomic end-to-end service flow should commit');
    _ppcsServiceTestAssert_(f.state.assignments.length === 1 && f.state.assignments[0].Status === 'Active', 'one Active assignment should exist');
    _ppcsServiceTestAssert_(f.state.batchCalls === 1, 'exactly one atomic batch should be used');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'staged write methods must never be called');
    _ppcsServiceTestAssert_(f.state.events.filter(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED'; }).length === 1, 'one PREPARED event should be persisted');
    _ppcsServiceTestAssert_(f.state.events.filter(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; }).length === 1, 'one COMMITTED event should be in the batch');
    _ppcsServiceTestAssert_(f.state.released === true, 'the outer service must release its lock');
  });

  test('atomic strategy replaces a prior assignment in one batch without staged writes', function() {
    var old = {
      Assignment_ID: 'OLD-ATOMIC', Project_ID: 'PROJECT-1', Target_Type: 'Project', Target_ID: '',
      Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '1.0',
      Weight_Basis: 'Duration', Effective_From: '2026-01-01', Effective_To: '',
      Configuration_Version: 1, Configured_By: 'USER-A', Configured_At: '2026-01-01T00:00:00.000Z',
      Change_Reason: 'Original', Status: 'Active'
    };
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, assignments: [old] });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-ATOMIC-REPLACE', Effective_From: '2027-01-01',
      Close_Assignment_ID: 'OLD-ATOMIC', Change_Reason: 'Replacement'
    }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'COMMITTED', 'atomic replacement should commit');
    _ppcsServiceTestAssert_(f.state.assignments.length === 2, 'new version should be appended');
    _ppcsServiceTestAssert_(f.state.assignments[0].Effective_To === '2026-12-31', 'prior version should close');
    _ppcsServiceTestAssert_(f.state.assignments[1].Status === 'Active', 'new version should be Active');
    _ppcsServiceTestAssert_(f.state.batchCalls === 1, 'replacement must use one batch');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged write fallback');
  });

  test('atomic lost response is confirmed by read-back and never replayed', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, throwAfterAtomicBatch: true });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-LOST' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(first.status === 'COMMITTED', 'complete read-back should prove commit');
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(retry.status === 'ALREADY_COMMITTED', 'retry should recognize the persisted commit');
    _ppcsServiceTestAssert_(f.state.batchCalls === 1 && f.state.assignments.length === 1, 'no duplicate batch or assignment');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged writes');
  });

  test('atomic rejection is incomplete and never falls back to staged writes', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, failAtomicBatchBeforeApply: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-REJECT' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'unapplied batch must not claim success');
    _ppcsServiceTestAssert_(f.state.batchCalls === 1 && f.state.assignments.length === 0, 'one failed attempt, no assignment');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'staged fallback is forbidden');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; }), 'recovery marker should exist');
    _ppcsServiceTestAssert_(f.state.released === true, 'lock must be released on incomplete result');
  });

  test('atomic authorization denial happens before PREPARED or batch', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, deny: true });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-DENIED' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'DENIED', 'permission denial must stop');
    _ppcsServiceTestAssert_(!f.state.events.length && !f.state.batchCalls, 'no prepare or batch after denial');
    _ppcsServiceTestAssert_(f.state.released === true, 'lock must release');
  });

  test('atomic lock contention stops before authorization or writes', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, lockAvailable: false });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-BUSY' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'BUSY', 'lock contention should report busy');
    _ppcsServiceTestAssert_(!f.state.events.length && !f.state.batchCalls, 'no writes while lock is unavailable');
    _ppcsServiceTestAssert_(!f.state.released, 'a lock not acquired must not be released');
  });

  test('atomic mode rejects missing atomic adapter without staged fallback', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true });
    delete f.ports.repository.batchUpdate;
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-NO-ADAPTER' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'DENIED', 'missing atomic adapter must fail closed');
    _ppcsServiceTestAssert_(!f.state.events.length && !f.state.assignments.length, 'no writes may occur');
  });

  test('atomic physical mapping failure stops before batch and preserves PREPARED evidence', function() {
    var old = {
      Assignment_ID: 'OLD-MAP-FAIL', Project_ID: 'PROJECT-1', Target_Type: 'Project', Target_ID: '',
      Assignment_Scope: 'ROLLUP_DEFAULT', Method_Code: 'AUTOMATIC_WEIGHTED', Formula_Version: '1.0',
      Weight_Basis: 'Duration', Effective_From: '2026-01-01', Effective_To: '',
      Configuration_Version: 1, Configured_By: 'USER-A', Configured_At: '2026-01-01T00:00:00.000Z',
      Change_Reason: 'Original', Status: 'Active'
    };
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, invalidAtomicPhysicalMap: true, assignments: [old] });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-ATOMIC-MAP-FAIL', Effective_From: '2027-01-01',
      Close_Assignment_ID: 'OLD-MAP-FAIL'
    }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'unverified row mapping must stop');
    _ppcsServiceTestAssert_(!f.state.batchCalls && f.state.assignments.length === 1, 'batch must not be submitted and prior must remain unchanged');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED'; }), 'prepared event remains');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged fallback');
  });


  test('atomic strategy preserves request idempotency and rejects changed descriptor', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-IDEMPOTENT' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    var same = executePpcsProgressConfiguration(request, f.ports);
    var changed = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({
      Correlation_ID: 'REQ-ATOMIC-IDEMPOTENT',
      Effective_From: '2027-01-01'
    }), f.ports);
    _ppcsServiceTestAssert_(first.status === 'COMMITTED', 'first atomic request should commit');
    _ppcsServiceTestAssert_(same.status === 'ALREADY_COMMITTED', 'identical retry should return prior commit');
    _ppcsServiceTestAssert_(changed.status === 'REJECTED', 'changed descriptor cannot reuse correlation ID');
    _ppcsServiceTestAssert_(f.state.batchCalls === 1 && f.state.assignments.length === 1, 'idempotency must prevent duplicate batch or assignment');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged writes');
  });

  test('atomic strategy rejects unverified identity before acquiring lock', function() {
    var f = _ppcsServiceTestPorts_({
      atomicBatch: true,
      identity: { verified: false, active: true, actorUserId: 'USER-A' }
    });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-IDENTITY' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'DENIED', 'unverified identity must be denied');
    _ppcsServiceTestAssert_(!f.state.released && !f.state.events.length && !f.state.batchCalls, 'no lock release or writes before authentication');
  });


  test('atomic PREPARED append failure stops before batch and never stages', function() {
    var f = _ppcsServiceTestPorts_({
      atomicBatch: true,
      failAuditEventType: 'PROGRESS_CONFIG_WRITE_PREPARED'
    });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-PREPARE-FAIL' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'failed PREPARED append must remain incomplete');
    _ppcsServiceTestAssert_(!f.state.batchCalls && !f.state.assignments.length, 'no batch or assignment mutation');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged fallback');
    _ppcsServiceTestAssert_(f.state.released === true, 'lock must be released');
  });

  test('atomic ambiguous PREPARED append is terminal and cannot start batch', function() {
    var f = _ppcsServiceTestPorts_({
      atomicBatch: true,
      throwAfterAuditEventType: 'PROGRESS_CONFIG_WRITE_PREPARED'
    });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-PREPARE-AMBIGUOUS' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(first.status === 'INCOMPLETE', 'ambiguous PREPARED append must not continue');
    _ppcsServiceTestAssert_(retry.status === 'ALREADY_FAILED', 'persisted failure audit must prevent replay');
    _ppcsServiceTestAssert_(!f.state.batchCalls && !f.state.assignments.length, 'no batch or assignment mutation');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged fallback');
  });

  test('atomic preflight read failure preserves PREPARED and stops before batch', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, failReadAssignmentsAtCall: 2 });
    var r = executePpcsProgressConfiguration(_ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-PREFLIGHT-READ' }), f.ports);
    _ppcsServiceTestAssert_(r.status === 'INCOMPLETE', 'preflight read failure must be incomplete');
    _ppcsServiceTestAssert_(!f.state.batchCalls && !f.state.assignments.length, 'no batch may be submitted');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED'; }), 'PREPARED evidence remains');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged fallback');
  });

  test('atomic post-batch read-back failure never claims commit or replays', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, failReadAssignmentsAtCall: 3 });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-READBACK-FAIL' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(first.status === 'INCOMPLETE', 'read-back failure must not claim commit');
    _ppcsServiceTestAssert_(retry.status === 'ALREADY_COMMITTED', 'a fresh complete read-back may confirm the exact committed assignment');
    _ppcsServiceTestAssert_(f.state.readAssignmentsCalls === 4, 'retry must perform a fresh assignment verification');
    _ppcsServiceTestAssert_(f.state.batchCalls === 1 && f.state.assignments.length === 1, 'one batch only; no replay');
    _ppcsServiceTestAssert_(f.state.events.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED'; }), 'the atomic batch may have committed both assignment and audit before read-back failed');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged fallback');
  });

  test('atomic recovery-marker append failure leaves PREPARED evidence and blocks retry', function() {
    var f = _ppcsServiceTestPorts_({
      atomicBatch: true,
      failAtomicBatchBeforeApply: true,
      failAuditEventType: 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'
    });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-MARKER-FAIL' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(first.status === 'INCOMPLETE', 'failed marker append must remain incomplete');
    _ppcsServiceTestAssert_(retry.status === 'RECOVERY_REQUIRED', 'unresolved PREPARED must block another attempt');
    _ppcsServiceTestAssert_(f.state.batchCalls === 1 && !f.state.assignments.length, 'no batch replay or assignment');
    _ppcsServiceTestAssert_(!f.state.appendAssignmentCalls && !f.state.updateAssignmentCalls, 'no staged fallback');
  });


  test('atomic retry refuses COMMITTED audit when the current assignment no longer matches', function() {
    var f = _ppcsServiceTestPorts_({ atomicBatch: true, throwAfterAtomicBatch: true });
    var request = _ppcsServiceTestRequest_({ Correlation_ID: 'REQ-ATOMIC-COMMIT-MISMATCH' });
    var first = executePpcsProgressConfiguration(request, f.ports);
    f.state.assignments[0].Method_Code = 'QUANTITY';
    var retry = executePpcsProgressConfiguration(request, f.ports);
    _ppcsServiceTestAssert_(first.status === 'COMMITTED', 'first batch is confirmed before later external mutation');
    _ppcsServiceTestAssert_(retry.status === 'MANUAL_REVIEW', 'audit COMMITTED alone cannot override a mismatching current assignment');
    _ppcsServiceTestAssert_(f.state.batchCalls === 1 && f.state.assignments.length === 1, 'no replay or duplicate');
  });

  return { passed: passed, failed: 0 };
}

if (typeof module !== 'undefined' && module.exports && typeof require === 'function') {
  var fs = require('fs');
  var vm = require('vm');
  [
    '../../ProgressConfigurationRules.gs',
    '../../ProgressConfigurationWriteRules.gs',
    '../../ProgressConfigurationRecoveryRules.gs',
    '../../ProgressConfigurationBatchRules.gs',
    '../../ProgressConfigurationBatchRecoveryRules.gs',
    '../../ProgressConfigurationBatchCommitService.gs',
    '../../ProgressConfigurationService.gs'
  ].forEach(function(path) {
    vm.runInThisContext(fs.readFileSync(require('path').join(__dirname, path), 'utf8'));
  });
  var summary = runPpcsProgressConfigurationServiceTests();
  console.log('ProgressConfigurationService: ' + summary.passed + ' synthetic cases passed.');
}
