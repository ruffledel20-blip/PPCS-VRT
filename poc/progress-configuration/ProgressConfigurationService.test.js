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

function _ppcsServiceTestPorts_(options) {
  options = options || {};
  var state = { assignments: (options.assignments || []).map(function(x) { return Object.assign({}, x); }), events: [] };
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
      readAssignments: function() { return state.assignments.map(function(x) { return Object.assign({}, x); }); },
      readCatalogue: function() { return (options.catalogue || [{
        Method_Code: 'AUTOMATIC_WEIGHTED',
        Formula_Version: '1.0',
        Method_Category: 'ROLLUP',
        Is_Active: true
      }]).map(function(x) { return Object.assign({}, x); }); },
      readAuditEvents: function(correlationId) {
        return state.events.filter(function(x) { return x.Correlation_ID === correlationId; })
          .map(function(x) { return Object.assign({}, x); });
      },
      readAuditEventsForKey: function(projectId, targetType, targetId, scope) {
        var correlations = state.events.filter(function(event) {
          if (event.Event_Type !== 'PROGRESS_CONFIG_WRITE_PREPARED') return false;
          var details = JSON.parse(event.Safe_Details || '{}');
          var row = details.Transaction && details.Transaction.New_Assignment;
          return row && row.Project_ID === projectId && row.Target_Type === targetType &&
            (row.Target_ID || '') === (targetId || '') && row.Assignment_Scope === scope;
        }).map(function(event) { return event.Correlation_ID; });
        return state.events.filter(function(event) {
          return correlations.indexOf(event.Correlation_ID) >= 0;
        }).map(function(x) { return Object.assign({}, x); });
      },
      appendAssignment: function(row) {
        state.assignments.push(Object.assign({}, row));
      },
      updateAssignment: function(id, patch, expected) {
        if (options.failActivate && patch.Status === 'Active') throw new Error('Synthetic activation failure');
        var matches = state.assignments.filter(function(x) { return x.Assignment_ID === id; });
        if (matches.length !== 1) throw new Error('Synthetic update ID mismatch');
        Object.keys(expected || {}).forEach(function(k) {
          if ((matches[0][k] || '') !== (expected[k] || '')) throw new Error('Synthetic expected-value mismatch');
        });
        Object.assign(matches[0], patch);
      },
      appendAuditEvent: function(event) {
        if (options.failAuditEventType === event.Event_Type) throw new Error('Synthetic audit append failure: ' + event.Event_Type);
        state.events.push(Object.assign({}, event));
      }
    },
    clock: { now: function() { return '2026-12-21T10:00:00.000Z'; } },
    ids: {
      newAssignmentId: function() { sequence += 1; return 'ASSIGN-' + sequence; },
      newEventId: function() { sequence += 1; return 'EVENT-' + sequence; }
    }
  };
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

  return { passed: passed, failed: 0 };
}

if (typeof module !== 'undefined' && module.exports && typeof require === 'function') {
  var fs = require('fs');
  var vm = require('vm');
  [
    '../../ProgressConfigurationRules.gs',
    '../../ProgressConfigurationWriteRules.gs',
    '../../ProgressConfigurationRecoveryRules.gs',
    '../../ProgressConfigurationService.gs'
  ].forEach(function(path) {
    vm.runInThisContext(fs.readFileSync(require('path').join(__dirname, path), 'utf8'));
  });
  var summary = runPpcsProgressConfigurationServiceTests();
  console.log('ProgressConfigurationService: ' + summary.passed + ' synthetic cases passed.');
}
