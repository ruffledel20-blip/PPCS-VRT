'use strict';

/**
 * PPCS progress-configuration orchestration service.
 *
 * This is an adapter-driven application service, not a Google Sheets adapter.
 * It performs no I/O unless explicitly supplied through ports. Missing identity,
 * authorization, lock, repository, audit, clock or ID adapters fail closed.
 *
 * The service must be loaded with ProgressConfigurationWriteRules.gs,
 * ProgressConfigurationRecoveryRules.gs and ProgressConfigurationRules.gs.
 */

var PPCS_PROGRESS_CONFIG_SERVICE_VERSION = '0.1.0';

function _ppcsProgressServiceResult_(status, explanation, extra) {
  return Object.assign({ status: status, explanation: explanation }, extra || {});
}

function _ppcsProgressServiceRequireFunction_(object, name) {
  return !!object && typeof object[name] === 'function';
}

function _ppcsProgressServiceDefaultPorts_() {
  function unavailable() {
    throw new Error('No production adapter is configured. The operation is disabled.');
  }
  return {
    identity: { authenticate: unavailable },
    authorization: { authorize: unavailable },
    lock: { acquire: function() { return false; }, release: function() {} },
    repository: {
      readAssignments: unavailable,
      readCatalogue: unavailable,
      readAuditEvents: unavailable,
      readAuditEventsForKey: unavailable,
      appendAssignment: unavailable,
      updateAssignment: unavailable,
      appendAuditEvent: unavailable
    },
    clock: { now: unavailable },
    ids: { newAssignmentId: unavailable, newEventId: unavailable }
  };
}

function _ppcsProgressServiceValidatePorts_(ports) {
  var required = [
    [ports && ports.identity, 'authenticate'],
    [ports && ports.authorization, 'authorize'],
    [ports && ports.lock, 'acquire'],
    [ports && ports.lock, 'release'],
    [ports && ports.repository, 'readAssignments'],
    [ports && ports.repository, 'readCatalogue'],
    [ports && ports.repository, 'readAuditEvents'],
    [ports && ports.repository, 'readAuditEventsForKey'],
    [ports && ports.repository, 'appendAssignment'],
    [ports && ports.repository, 'updateAssignment'],
    [ports && ports.repository, 'appendAuditEvent'],
    [ports && ports.clock, 'now'],
    [ports && ports.ids, 'newAssignmentId'],
    [ports && ports.ids, 'newEventId']
  ];
  for (var i = 0; i < required.length; i++) {
    if (!_ppcsProgressServiceRequireFunction_(required[i][0], required[i][1])) {
      return 'A required service adapter is missing: ' + required[i][1] + '.';
    }
  }
  return '';
}

function _ppcsProgressServiceNormalizeRequest_(request) {
  if (!request || typeof request !== 'object') return null;
  var keys = [
    'Project_ID', 'Target_Type', 'Target_ID', 'Assignment_Scope',
    'Method_Code', 'Formula_Version', 'Weight_Basis',
    'Effective_From', 'Effective_To', 'Close_Assignment_ID', 'Change_Reason'
  ];
  var normalized = {};
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    var value = request[key];
    normalized[key] = value === null || value === undefined ? '' : value;
  }
  if (typeof normalized.Project_ID !== 'string' || !normalized.Project_ID.trim() ||
      typeof normalized.Target_Type !== 'string' || !normalized.Target_Type.trim() ||
      typeof normalized.Method_Code !== 'string' || !normalized.Method_Code.trim() ||
      typeof normalized.Formula_Version !== 'string' || !normalized.Formula_Version.trim() ||
      typeof normalized.Effective_From !== 'string' || !normalized.Effective_From.trim()) {
    return null;
  }
  return normalized;
}

function _ppcsProgressServiceDescriptor_(normalized) {
  // Fixed key order above makes this deterministic without a crypto dependency.
  return JSON.stringify(normalized);
}

function _ppcsProgressServiceAudit_(ports, context) {
  var allowedResults = ['Success', 'Denied', 'Failed'];
  if (!context || allowedResults.indexOf(context.result) < 0) {
    throw new Error('Security_Audit.Result must be Success, Denied or Failed.');
  }
  return {
    Event_ID: ports.ids.newEventId(),
    Actor_User_ID: context.actorUserId,
    Event_Type: context.eventType,
    Event_At: ports.clock.now(),
    Resource_Type: 'Progress_Method_Assignment',
    Resource_ID: context.assignmentId,
    Result: context.result,
    Correlation_ID: context.correlationId,
    Safe_Details: JSON.stringify(context.safeDetails || {})
  };
}


function _ppcsProgressServiceAssignmentMatches_(actual, expected) {
  if (!actual || !expected) return false;
  var fields = ['Assignment_ID', 'Project_ID', 'Target_Type', 'Target_ID',
    'Assignment_Scope', 'Method_Code', 'Formula_Version', 'Weight_Basis',
    'Effective_From', 'Effective_To', 'Configuration_Version', 'Configured_By',
    'Configured_At', 'Change_Reason', 'Status'];
  for (var i = 0; i < fields.length; i++) {
    var key = fields[i];
    var actualValue = actual[key] === null || actual[key] === undefined ? '' : actual[key];
    var expectedValue = expected[key] === null || expected[key] === undefined ? '' : expected[key];
    if (actualValue !== expectedValue) return false;
  }
  return true;
}


function _ppcsProgressServiceParseAuditDetails_(event) {
  try {
    return typeof event.Safe_Details === 'string'
      ? JSON.parse(event.Safe_Details) : (event.Safe_Details || {});
  } catch (ignore) { return null; }
}

function _ppcsProgressServiceFindUnresolvedKeyTransaction_(events, key) {
  if (!Array.isArray(events)) return { error: 'The key-scoped audit query returned invalid data.' };
  var preparedByCorrelation = Object.create(null);
  events.forEach(function(event) {
    if (!event || !event.Correlation_ID) return;
    if (event.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED' && event.Result === 'Success') {
      var details = _ppcsProgressServiceParseAuditDetails_(event);
      var tx = details && details.Transaction;
      var row = tx && tx.New_Assignment;
      if (row && _ppcsProgressServiceSameKey_(row, key)) {
        preparedByCorrelation[event.Correlation_ID] = { event: event, transaction: tx };
      }
    }
  });
  var correlations = Object.keys(preparedByCorrelation);
  for (var i = 0; i < correlations.length; i++) {
    var correlationId = correlations[i];
    var related = events.filter(function(event) { return event && event.Correlation_ID === correlationId; });
    var hasCommit = related.some(function(event) {
      return event.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED' && event.Result === 'Success';
    });
    var hasFailure = related.some(function(event) {
      return event.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED' && event.Result === 'Failed';
    });
    var hasRecoveryFlag = related.some(function(event) {
      return event.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED';
    });
    if (!hasCommit && !hasFailure) {
      return {
        correlationId: correlationId,
        transaction: preparedByCorrelation[correlationId].transaction,
        auditEvents: related,
        recoveryRequired: hasRecoveryFlag
      };
    }
  }
  return null;
}

function _ppcsProgressServiceSameKey_(a, b) {
  return a.Project_ID === b.Project_ID &&
    a.Target_Type === b.Target_Type &&
    (a.Target_ID || '') === (b.Target_ID || '') &&
    a.Assignment_Scope === b.Assignment_Scope;
}

function _ppcsProgressServiceHasOverlap_(rows, candidate) {
  var end = candidate.Effective_To || '9999-12-31';
  return rows.some(function(row) {
    if (!row || row.Status !== 'Active' || !_ppcsProgressServiceSameKey_(row, candidate)) return false;
    var rowEnd = row.Effective_To || '9999-12-31';
    return row.Effective_From <= end && candidate.Effective_From <= rowEnd;
  });
}

function _ppcsProgressServiceAuditDetails_(descriptor, transaction, stage) {
  return {
    Request_Descriptor: descriptor,
    Transaction: transaction,
    Stage: stage
  };
}

/**
 * Execute a single progress configuration create/replacement.
 *
 * Browser input is business intent only. Actor, permission, target shape,
 * catalogue, current assignments, IDs, version, status and timestamps are
 * resolved by trusted server adapters after authentication and under lock.
 *
 * Required request fields: Correlation_ID plus the normalized business fields.
 * Reuse Correlation_ID only when retrying the identical submission.
 */
function executePpcsProgressConfiguration(request, suppliedPorts) {
  var ports = suppliedPorts || _ppcsProgressServiceDefaultPorts_();
  var portError = _ppcsProgressServiceValidatePorts_(ports);
  if (portError) return _ppcsProgressServiceResult_('DENIED', portError);
  if (typeof planPpcsProgressConfigurationWrite !== 'function' ||
      typeof planPpcsProgressConfigurationRecovery !== 'function') {
    return _ppcsProgressServiceResult_('DENIED', 'The required write and recovery planners are not loaded.');
  }

  if (!request || typeof request.Correlation_ID !== 'string' ||
      !request.Correlation_ID.trim()) {
    return _ppcsProgressServiceResult_('REJECTED', 'A request correlation ID is required for safe retry handling.');
  }
  var normalized = _ppcsProgressServiceNormalizeRequest_(request);
  if (!normalized) return _ppcsProgressServiceResult_('REJECTED', 'The required business inputs are incomplete or invalid.');
  var descriptor = _ppcsProgressServiceDescriptor_(normalized);

  var identity;
  try {
    identity = ports.identity.authenticate();
  } catch (identityError) {
    return _ppcsProgressServiceResult_('DENIED', 'The accessing user could not be verified.');
  }
  if (!identity || identity.verified !== true || identity.active !== true ||
      typeof identity.actorUserId !== 'string' || !identity.actorUserId.trim()) {
    return _ppcsProgressServiceResult_('DENIED', 'Only a verified, active PPCS user may configure progress methods.');
  }

  var locked = false;
  var prepared = false;
  var transaction = null;
  var assignmentId = '';
  try {
    locked = ports.lock.acquire(30000) === true;
    if (!locked) return _ppcsProgressServiceResult_('BUSY', 'The configuration service could not obtain its write lock. Retry using the same request ID.');

    // Permission and project/target scope are resolved server-side while locked.
    var access = ports.authorization.authorize(identity, {
      Feature_Code: 'PROGRESS',
      Action_Code: 'CONFIGURE',
      Project_ID: normalized.Project_ID,
      Target_Type: normalized.Target_Type,
      Target_ID: normalized.Target_ID
    });
    if (!access || access.allowed !== true ||
        access.Project_ID !== normalized.Project_ID ||
        access.Target_Type !== normalized.Target_Type ||
        (access.Target_ID || '') !== (normalized.Target_ID || '') ||
        typeof access.targetHasChildren !== 'boolean' ||
        typeof access.permissionId !== 'string' || !access.permissionId.trim()) {
      return _ppcsProgressServiceResult_('DENIED', 'The user does not have the exact server-verified permission and target scope.');
    }

    var priorAudit = ports.repository.readAuditEvents(request.Correlation_ID);
    if (!Array.isArray(priorAudit)) throw new Error('Audit adapter returned an invalid result.');
    var correlated = priorAudit.filter(function(event) {
      return event && event.Correlation_ID === request.Correlation_ID;
    });
    if (correlated.length) {
      if (correlated.some(function(event) { return event.Actor_User_ID !== identity.actorUserId; })) {
        return _ppcsProgressServiceResult_('REJECTED', 'This request ID is already associated with a different user.');
      }
      var descriptors = correlated.map(function(event) {
        try {
          var details = typeof event.Safe_Details === 'string' ? JSON.parse(event.Safe_Details) : event.Safe_Details;
          return details && details.Request_Descriptor;
        } catch (ignore) { return null; }
      }).filter(function(value) { return value !== undefined && value !== null; });
      if (descriptors.length !== correlated.length ||
          descriptors.some(function(value) { return value !== descriptor; })) {
        return _ppcsProgressServiceResult_('REJECTED', 'This request ID was previously used for different configuration details.');
      }
      var committed = correlated.filter(function(event) {
        return event.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED' &&
          event.Result === 'Success' && event.Resource_Type === 'Progress_Method_Assignment';
      });
      if (committed.length === 1) {
        return _ppcsProgressServiceResult_('ALREADY_COMMITTED', 'The matching request was already committed; no duplicate assignment was created.', {
          Assignment_ID: committed[0].Resource_ID
        });
      }
      if (committed.length > 1) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'Multiple commit events exist for this request ID.');
      }
      if (correlated.some(function(event) { return event.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; })) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'This request is already marked for manual recovery.');
      }
      // A PREPARED append can persist and still report an error. In that
      // specific pre-write path, the catch handler records FAILED because no
      // assignment mutation has started. Classify that terminal event before
      // looking for PREPARED; otherwise a safe failed request is misreported
      // as an unresolved transaction.
      if (correlated.some(function(event) {
        return event.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED' &&
          event.Result === 'Failed' &&
          event.Resource_Type === 'Progress_Method_Assignment';
      })) {
        return _ppcsProgressServiceResult_('ALREADY_FAILED', 'The matching request was previously recorded as failed. Use a new request ID for a new intentional attempt.');
      }
      var preparedEvent = correlated.find(function(event) {
        return event.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED' && event.Result === 'Success';
      });
      if (preparedEvent) {
        var preparedDetails = typeof preparedEvent.Safe_Details === 'string'
          ? JSON.parse(preparedEvent.Safe_Details) : preparedEvent.Safe_Details;
        var savedTx = preparedDetails && preparedDetails.Transaction;
        var freshRows = ports.repository.readAssignments(normalized.Project_ID);
        var recovery = planPpcsProgressConfigurationRecovery({
          transaction: savedTx,
          currentAssignments: freshRows,
          auditEvents: priorAudit
        });
        return _ppcsProgressServiceResult_('RECOVERY_REQUIRED',
          'An earlier attempt stopped partway through. It has not been repeated automatically; inspect the recovery classification before any repair.',
          { recovery: recovery });
      }
      return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'The request ID has audit history that cannot be safely classified.');
    }


    var keyAudit = ports.repository.readAuditEventsForKey(
      normalized.Project_ID, normalized.Target_Type, normalized.Target_ID,
      normalized.Assignment_Scope
    );
    var unresolved = _ppcsProgressServiceFindUnresolvedKeyTransaction_(keyAudit, {
      Project_ID: normalized.Project_ID,
      Target_Type: normalized.Target_Type,
      Target_ID: normalized.Target_ID,
      Assignment_Scope: normalized.Assignment_Scope
    });
    if (unresolved && unresolved.error) {
      return _ppcsProgressServiceResult_('MANUAL_REVIEW', unresolved.error);
    }
    if (unresolved) {
      var rowsForRecovery = ports.repository.readAssignments(normalized.Project_ID);
      var recoveryPlan = planPpcsProgressConfigurationRecovery({
        transaction: unresolved.transaction,
        currentAssignments: rowsForRecovery,
        auditEvents: unresolved.auditEvents
      });
      return _ppcsProgressServiceResult_('RECOVERY_REQUIRED',
        'An earlier write for this exact configuration key is unresolved. No new version was started.',
        { recovery: recoveryPlan, Correlation_ID: unresolved.correlationId });
    }

    var existing = ports.repository.readAssignments(normalized.Project_ID);
    var catalogue = ports.repository.readCatalogue();
    if (!Array.isArray(existing) || !Array.isArray(catalogue)) {
      throw new Error('Repository adapter returned invalid authoritative rows.');
    }

    assignmentId = ports.ids.newAssignmentId();
    var configuredAt = ports.clock.now();
    var proposed = {
      Assignment_ID: assignmentId,
      Project_ID: normalized.Project_ID,
      Target_Type: normalized.Target_Type,
      Target_ID: normalized.Target_ID,
      Assignment_Scope: normalized.Assignment_Scope,
      Method_Code: normalized.Method_Code,
      Formula_Version: normalized.Formula_Version,
      Weight_Basis: normalized.Weight_Basis,
      Effective_From: normalized.Effective_From,
      Effective_To: normalized.Effective_To,
      Configured_By: identity.actorUserId,
      Configured_At: configuredAt,
      Change_Reason: normalized.Change_Reason
    };
    var planned = planPpcsProgressConfigurationWrite({
      proposed: proposed,
      existingAssignments: existing,
      catalogue: catalogue,
      targetHasChildren: access.targetHasChildren,
      closeAssignmentId: normalized.Close_Assignment_ID || ''
    });
    if (!planned || planned.status !== 'PLANNED') {
      return _ppcsProgressServiceResult_('REJECTED',
        planned && planned.explanation ? planned.explanation : 'The configuration could not be planned.');
    }

    var finalRow = planned.plan.assignmentToInsert;
    var priorClosure = planned.plan.assignmentsToClose[0] || null;
    var priorRow = priorClosure ? existing.find(function(row) {
      return row && row.Assignment_ID === priorClosure.Assignment_ID;
    }) : null;
    transaction = {
      Correlation_ID: request.Correlation_ID,
      Actor_User_ID: identity.actorUserId,
      New_Assignment: Object.assign({}, finalRow, { Status: 'Active' }),
      Prior_Assignment_ID: priorClosure ? priorClosure.Assignment_ID : '',
      Expected_Prior_Effective_To: priorClosure ? priorClosure.expectedPreviousEffective_To : '',
      Prior_Close_Effective_To: priorClosure ? priorClosure.newEffective_To : ''
    };

    ports.repository.appendAuditEvent(_ppcsProgressServiceAudit_(ports, {
      actorUserId: identity.actorUserId,
      eventType: 'PROGRESS_CONFIG_WRITE_PREPARED',
      assignmentId: assignmentId,
      result: 'Success',
      correlationId: request.Correlation_ID,
      safeDetails: _ppcsProgressServiceAuditDetails_(descriptor, transaction, 'PREPARED')
    }));
    prepared = true;

    var draft = Object.assign({}, finalRow, { Status: 'Draft' });
    ports.repository.appendAssignment(draft);
    var afterInsert = ports.repository.readAssignments(normalized.Project_ID);
    var draftRows = afterInsert.filter(function(row) { return row && row.Assignment_ID === assignmentId; });
    if (draftRows.length !== 1 || !_ppcsProgressServiceAssignmentMatches_(draftRows[0], draft)) {
      throw new Error('The staged Draft assignment did not verify exactly.');
    }

    if (priorClosure) {
      var priorNow = afterInsert.filter(function(row) { return row && row.Assignment_ID === priorClosure.Assignment_ID; });
      if (priorNow.length !== 1 || priorNow[0].Status !== 'Active' ||
          (priorNow[0].Effective_To || '') !== priorClosure.expectedPreviousEffective_To) {
        throw new Error('The identified prior assignment changed unexpectedly before closure.');
      }
      ports.repository.updateAssignment(priorClosure.Assignment_ID, {
        Effective_To: priorClosure.newEffective_To
      }, { Status: 'Active', Effective_To: priorClosure.expectedPreviousEffective_To });
      var afterClose = ports.repository.readAssignments(normalized.Project_ID);
      var closedRows = afterClose.filter(function(row) { return row && row.Assignment_ID === priorClosure.Assignment_ID; });
      if (closedRows.length !== 1 || closedRows[0].Status !== 'Active' ||
          closedRows[0].Effective_To !== priorClosure.newEffective_To) {
        throw new Error('The prior assignment period closure did not verify exactly.');
      }
    }

    ports.repository.updateAssignment(assignmentId, { Status: 'Active' }, { Status: 'Draft' });
    var finalRows = ports.repository.readAssignments(normalized.Project_ID);
    var activeRows = finalRows.filter(function(row) { return row && row.Assignment_ID === assignmentId; });
    if (activeRows.length !== 1 || !_ppcsProgressServiceAssignmentMatches_(activeRows[0], finalRow)) {
      throw new Error('The new Active assignment did not verify exactly.');
    }
    if (_ppcsProgressServiceHasOverlap_(finalRows.filter(function(row) {
      return row && row.Assignment_ID !== assignmentId;
    }), finalRow)) {
      throw new Error('An overlapping Active assignment remains for the exact configuration key.');
    }

    ports.repository.appendAuditEvent(_ppcsProgressServiceAudit_(ports, {
      actorUserId: identity.actorUserId,
      eventType: 'PROGRESS_CONFIG_WRITE_COMMITTED',
      assignmentId: assignmentId,
      result: 'Success',
      correlationId: request.Correlation_ID,
      safeDetails: _ppcsProgressServiceAuditDetails_(descriptor, transaction, 'COMMITTED')
    }));
    return _ppcsProgressServiceResult_('COMMITTED', 'The progress configuration was saved and verified.', {
      Assignment_ID: assignmentId,
      Configuration_Version: finalRow.Configuration_Version
    });
  } catch (error) {
    var failureMessage = 'The operation stopped safely. No success is claimed; inspect the audit trail before retrying.';
    if (prepared) {
      try {
        ports.repository.appendAuditEvent(_ppcsProgressServiceAudit_(ports, {
          actorUserId: identity.actorUserId,
          eventType: 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED',
          assignmentId: assignmentId,
          result: 'Failed',
          correlationId: request.Correlation_ID,
          safeDetails: _ppcsProgressServiceAuditDetails_(descriptor, transaction, 'RECOVERY_REQUIRED')
        }));
      } catch (auditError) {
        failureMessage = 'The operation stopped and the recovery event could not be recorded. Do not retry with a new request ID; manual inspection is required.';
      }
    } else {
      try {
        ports.repository.appendAuditEvent(_ppcsProgressServiceAudit_(ports, {
          actorUserId: identity.actorUserId,
          eventType: 'PROGRESS_CONFIG_WRITE_FAILED',
          assignmentId: assignmentId,
          result: 'Failed',
          correlationId: request.Correlation_ID,
          safeDetails: { Request_Descriptor: descriptor, Reason: 'Pre-prepare failure' }
        }));
      } catch (ignoredAuditError) {}
    }
    return _ppcsProgressServiceResult_('INCOMPLETE', failureMessage, {
      Assignment_ID: assignmentId || null
    });
  } finally {
    if (locked) {
      try { ports.lock.release(); } catch (releaseError) {}
    }
  }
}
