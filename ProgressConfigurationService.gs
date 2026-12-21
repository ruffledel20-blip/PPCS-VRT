'use strict';

/**
 * PPCS progress-configuration orchestration service.
 *
 * This is an adapter-driven application service, not a Google Sheets adapter.
 * It performs no I/O unless explicitly supplied through ports. The trusted server
 * may select STAGED (legacy candidate) or ATOMIC_BATCH; atomic mode requires the
 * batch finalizer and trusted sheet configuration and never falls back to staged writes.
 * Missing identity,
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
  var atomicMode = !!ports && ports.commitStrategy === 'ATOMIC_BATCH';
  if (ports && ports.commitStrategy &&
      ports.commitStrategy !== 'ATOMIC_BATCH' && ports.commitStrategy !== 'STAGED') {
    return 'The configured commit strategy is not supported.';
  }
  var required = [
    [ports && ports.identity, 'authenticate'],
    [ports && ports.authorization, 'authorize'],
    [ports && ports.lock, 'acquire'],
    [ports && ports.lock, 'release'],
    [ports && ports.repository, 'readAssignments'],
    [ports && ports.repository, 'readCatalogue'],
    [ports && ports.repository, 'readAuditEvents'],
    [ports && ports.repository, 'readAuditEventsForKey'],
    [ports && ports.repository, 'appendAuditEvent'],
    [ports && ports.clock, 'now'],
    [ports && ports.ids, 'newAssignmentId'],
    [ports && ports.ids, 'newEventId']
  ];
  if (atomicMode) {
    if (!ports.atomicCommit ||
        typeof ports.atomicCommit.spreadsheetId !== 'string' ||
        !ports.atomicCommit.spreadsheetId.trim() ||
        !Number.isInteger(ports.atomicCommit.assignmentSheetId) ||
        !Number.isInteger(ports.atomicCommit.auditSheetId)) {
      return 'The trusted atomic-commit database and sheet configuration is missing.';
    }
    required.push([ports && ports.repository, 'batchUpdate']);
  } else {
    required.push([ports && ports.repository, 'appendAssignment']);
    required.push([ports && ports.repository, 'updateAssignment']);
  }
  for (var i = 0; i < required.length; i++) {
    if (!_ppcsProgressServiceRequireFunction_(required[i][0], required[i][1])) {
      return 'A required service adapter is missing: ' + required[i][1] + '.';
    }
  }
  if (atomicMode && typeof executePpcsProgressConfigurationAtomicCommit !== 'function') {
    return 'The atomic finalizer is not loaded; no staged fallback is permitted.';
  }
  return '';
}



/**
 * Require an explicit complete authoritative repository read envelope.
 * A plain array is insufficient: it cannot distinguish an empty result from
 * a truncated, filtered, cached or otherwise incomplete repository response.
 */
function _ppcsProgressServiceReadRows_(result, label) {
  if (!result || typeof result !== 'object' || Array.isArray(result) ||
      result.complete !== true || result.source !== 'AUTHORITATIVE' ||
      typeof result.readId !== 'string' || !result.readId.trim() ||
      typeof result.readAt !== 'string' || !result.readAt.trim() ||
      !Number.isFinite(Date.parse(result.readAt)) ||
      !Array.isArray(result.rows)) {
    throw new Error((label || 'Repository') + ' read was not explicitly confirmed complete and authoritative.');
  }
  return result.rows;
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
  for (var i = 0; i < events.length; i++) {
    var event = events[i];
    if (!event || typeof event !== 'object' ||
        typeof event.Correlation_ID !== 'string' || !event.Correlation_ID.trim()) {
      return { error: 'The key-scoped audit query contains a malformed event or missing correlation ID.' };
    }
    if (event.Event_Type !== 'PROGRESS_CONFIG_WRITE_PREPARED') continue;
    if (event.Result !== 'Success' ||
        event.Resource_Type !== 'Progress_Method_Assignment' ||
        typeof event.Resource_ID !== 'string' || !event.Resource_ID) {
      return { error: 'A prepared audit event has an invalid result or resource identity.' };
    }
    var details = _ppcsProgressServiceParseAuditDetails_(event);
    var tx = details && details.Transaction;
    var row = tx && tx.New_Assignment;
    if (!tx || tx.Correlation_ID !== event.Correlation_ID ||
        tx.Actor_User_ID !== event.Actor_User_ID || !row ||
        row.Assignment_ID !== event.Resource_ID ||
        !_ppcsProgressServiceSameKey_(row, key)) {
      return { error: 'A prepared audit event does not contain a complete matching transaction for this configuration key.' };
    }
    if (preparedByCorrelation[event.Correlation_ID]) {
      return { error: 'Multiple prepared events exist for one correlation ID.' };
    }
    preparedByCorrelation[event.Correlation_ID] = { event: event, transaction: tx };
  }

  var correlations = Object.keys(preparedByCorrelation);
  for (var j = 0; j < correlations.length; j++) {
    var correlationId = correlations[j];
    var prepared = preparedByCorrelation[correlationId];
    var related = events.filter(function(item) { return item.Correlation_ID === correlationId; });
    var commits = [];
    var failures = [];
    var recoveryFlags = [];
    for (var k = 0; k < related.length; k++) {
      var relatedEvent = related[k];
      if (relatedEvent.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED' ||
          relatedEvent.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED' ||
          relatedEvent.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED') {
        if (relatedEvent.Resource_Type !== 'Progress_Method_Assignment' ||
            relatedEvent.Resource_ID !== prepared.event.Resource_ID) {
          return { error: 'A terminal or recovery event has a conflicting assignment resource identity.' };
        }
      }
      if (relatedEvent.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED') {
        if (relatedEvent.Result !== 'Success') return { error: 'A commit event has an invalid result.' };
        commits.push(relatedEvent);
      } else if (relatedEvent.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED') {
        if (relatedEvent.Result !== 'Failed') return { error: 'A failure event has an invalid result.' };
        failures.push(relatedEvent);
      } else if (relatedEvent.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED') {
        if (relatedEvent.Result !== 'Failed') return { error: 'A recovery-required event has an invalid result.' };
        recoveryFlags.push(relatedEvent);
      }
    }
    if (commits.length > 1 || failures.length > 1 || (commits.length && failures.length)) {
      return { error: 'Conflicting or duplicate terminal audit events exist for one transaction.' };
    }
    if (!commits.length && !failures.length) {
      return {
        correlationId: correlationId,
        transaction: prepared.transaction,
        auditEvents: related,
        recoveryRequired: recoveryFlags.length > 0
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

    var priorAudit = _ppcsProgressServiceReadRows_(
      ports.repository.readAuditEvents(request.Correlation_ID), 'Correlated audit'
    );
    var correlated = priorAudit.filter(function(event) {
      return event && event.Correlation_ID === request.Correlation_ID;
    });
    if (correlated.length) {
      if (correlated.some(function(event) { return event.Actor_User_ID !== identity.actorUserId; })) {
        return _ppcsProgressServiceResult_('REJECTED', 'This request ID is already associated with a different user.');
      }
      var descriptorInvalid = false;
      var descriptorMismatch = false;
      correlated.forEach(function(event) {
        try {
          var details = typeof event.Safe_Details === 'string' ? JSON.parse(event.Safe_Details) : event.Safe_Details;
          if (!details || typeof details.Request_Descriptor !== 'string') {
            descriptorInvalid = true;
          } else if (details.Request_Descriptor !== descriptor) {
            descriptorMismatch = true;
          }
        } catch (ignore) {
          descriptorInvalid = true;
        }
      });
      if (descriptorInvalid) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'The request audit history contains malformed or incomplete request details.');
      }
      if (descriptorMismatch) {
        return _ppcsProgressServiceResult_('REJECTED', 'This request ID was previously used for different configuration details.');
      }
      var committed = correlated.filter(function(event) {
        return event.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED';
      });
      var failed = correlated.filter(function(event) {
        return event.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED';
      });
      var recoveryFlags = correlated.filter(function(event) {
        return event.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED';
      });
      var preparedEvents = correlated.filter(function(event) {
        return event.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED';
      });
      var resourceEvents = committed.concat(failed, recoveryFlags, preparedEvents);
      if (resourceEvents.some(function(event) {
        return event.Resource_Type !== 'Progress_Method_Assignment';
      })) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'The request audit history contains a conflicting resource type.');
      }
      if (committed.some(function(event) { return event.Result !== 'Success' || !event.Resource_ID; }) ||
          failed.some(function(event) { return event.Result !== 'Failed'; }) ||
          recoveryFlags.some(function(event) { return event.Result !== 'Failed' || !event.Resource_ID; }) ||
          preparedEvents.some(function(event) { return event.Result !== 'Success' || !event.Resource_ID; })) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'The request audit history contains an invalid event result or resource ID.');
      }
      if (committed.length > 1 || failed.length > 1 ||
          (committed.length && failed.length)) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'The request audit history contains duplicate or conflicting terminal events.');
      }
      if (preparedEvents.length > 1) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'Multiple prepare events exist for this request ID.');
      }
      if (preparedEvents.length === 1 && resourceEvents.some(function(event) {
        return event.Resource_ID !== preparedEvents[0].Resource_ID;
      })) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'The request audit history contains conflicting assignment IDs.');
      }
      if (committed.length === 1) {
        if (preparedEvents.length !== 1 ||
            committed[0].Resource_ID !== preparedEvents[0].Resource_ID) {
          return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'The commit event has no unique matching prepare event.');
        }
        if (ports.commitStrategy === 'ATOMIC_BATCH') {
          // An atomic COMMITTED event may coexist with a recovery marker when
          // the batch applied but the first read-back was incomplete. Never
          // infer success from audit history alone on an atomic-mode retry.
          var committedDetails = _ppcsProgressServiceParseAuditDetails_(preparedEvents[0]);
          var committedTx = committedDetails && committedDetails.Transaction;
          var committedRows;
          try {
            committedRows = _ppcsProgressServiceReadRows_(
              ports.repository.readAssignments(normalized.Project_ID),
              'Atomic committed retry verification'
            );
          } catch (verificationError) {
            return _ppcsProgressServiceResult_('INCOMPLETE',
              'A prior COMMITTED event exists, but the current assignment state could not be verified. Do not replay the request.',
              { Assignment_ID: committed[0].Resource_ID, recoveryRequired: true });
          }
          if (!committedTx || !committedTx.New_Assignment) {
            return _ppcsProgressServiceResult_('MANUAL_REVIEW',
              'The persisted PREPARED transaction does not contain the assignment needed to verify the commit.');
          }
          var committedAssignmentRows = committedRows.filter(function(row) {
            return row && row.Assignment_ID === committed[0].Resource_ID;
          });
          if (committedAssignmentRows.length !== 1 ||
              !_ppcsProgressServiceAssignmentMatches_(
                committedAssignmentRows[0], committedTx.New_Assignment
              )) {
            return _ppcsProgressServiceResult_('MANUAL_REVIEW',
              'The persisted COMMITTED event does not match exactly one current Active assignment.');
          }
          if (committedTx.Prior_Assignment_ID) {
            var committedPriorRows = committedRows.filter(function(row) {
              return row && row.Assignment_ID === committedTx.Prior_Assignment_ID;
            });
            if (committedPriorRows.length !== 1 ||
                committedPriorRows[0].Status !== 'Active' ||
                (committedPriorRows[0].Effective_To || '') !==
                  (committedTx.Prior_Close_Effective_To || '')) {
              return _ppcsProgressServiceResult_('MANUAL_REVIEW',
                'The prior assignment does not match the recorded closure for this committed replacement.');
            }
          }
          if (_ppcsProgressServiceHasOverlap_(committedRows.filter(function(row) {
            return row && row.Assignment_ID !== committed[0].Resource_ID;
          }), committedTx.New_Assignment)) {
            return _ppcsProgressServiceResult_('MANUAL_REVIEW',
              'Another overlapping Active assignment exists for the committed configuration key.');
          }
        }
        return _ppcsProgressServiceResult_('ALREADY_COMMITTED', 'The matching request was already committed and its current assignment state was verified; no duplicate assignment was created.', {
          Assignment_ID: committed[0].Resource_ID
        });
      }
      if (failed.length === 1) {
        if (recoveryFlags.length) {
          return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'The request is marked both failed and recovery-required.');
        }
        return _ppcsProgressServiceResult_('ALREADY_FAILED', 'The matching request was previously recorded as failed. Use a new request ID for a new intentional attempt.');
      }
      if (recoveryFlags.length) {
        return _ppcsProgressServiceResult_('MANUAL_REVIEW', 'This request is already marked for manual recovery.');
      }
      var preparedEvent = preparedEvents.length === 1
        ? preparedEvents[0] : null;
      if (preparedEvent) {
        var preparedDetails = typeof preparedEvent.Safe_Details === 'string'
          ? JSON.parse(preparedEvent.Safe_Details) : preparedEvent.Safe_Details;
        var savedTx = preparedDetails && preparedDetails.Transaction;
        var freshRows = _ppcsProgressServiceReadRows_(
          ports.repository.readAssignments(normalized.Project_ID), 'Recovery assignment'
        );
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


    var keyAudit = _ppcsProgressServiceReadRows_(ports.repository.readAuditEventsForKey(
      normalized.Project_ID, normalized.Target_Type, normalized.Target_ID,
      normalized.Assignment_Scope
    ), 'Key-scoped audit');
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
      var rowsForRecovery = _ppcsProgressServiceReadRows_(
        ports.repository.readAssignments(normalized.Project_ID), 'Key recovery assignment'
      );
      var recoveryPlan = planPpcsProgressConfigurationRecovery({
        transaction: unresolved.transaction,
        currentAssignments: rowsForRecovery,
        auditEvents: unresolved.auditEvents
      });
      return _ppcsProgressServiceResult_('RECOVERY_REQUIRED',
        'An earlier write for this exact configuration key is unresolved. No new version was started.',
        { recovery: recoveryPlan, Correlation_ID: unresolved.correlationId });
    }

    var existing = _ppcsProgressServiceReadRows_(
      ports.repository.readAssignments(normalized.Project_ID), 'Assignment'
    );
    var catalogue = _ppcsProgressServiceReadRows_(
      ports.repository.readCatalogue(), 'Method catalogue'
    );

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

    var preparedEvent = _ppcsProgressServiceAudit_(ports, {
      actorUserId: identity.actorUserId,
      eventType: 'PROGRESS_CONFIG_WRITE_PREPARED',
      assignmentId: assignmentId,
      result: 'Success',
      correlationId: request.Correlation_ID,
      safeDetails: _ppcsProgressServiceAuditDetails_(descriptor, transaction, 'PREPARED')
    });
    ports.repository.appendAuditEvent(preparedEvent);
    prepared = true;

    if (ports.commitStrategy === 'ATOMIC_BATCH') {
      // The strategy and database/sheet identifiers are trusted server configuration,
      // never values copied from the browser request. There is deliberately no fallback.
      var atomicResult = executePpcsProgressConfigurationAtomicCommit({
        spreadsheetId: ports.atomicCommit.spreadsheetId,
        assignmentSheetId: ports.atomicCommit.assignmentSheetId,
        auditSheetId: ports.atomicCommit.auditSheetId,
        actorUserId: identity.actorUserId,
        correlationId: request.Correlation_ID,
        requestDescriptor: descriptor,
        transaction: transaction,
        preparedEvent: preparedEvent,
        priorMapping: priorClosure ? {
          record: priorRow,
          expectedEffectiveTo: priorClosure.expectedPreviousEffective_To,
          newEffectiveTo: priorClosure.newEffective_To
        } : null
      }, {
        repository: ports.repository,
        clock: ports.clock,
        ids: ports.ids
      });

      if (atomicResult && atomicResult.status === 'COMMITTED') {
        return _ppcsProgressServiceResult_('COMMITTED',
          'The progress configuration was saved through one atomic batch and verified by read-back.', {
            Assignment_ID: assignmentId,
            Configuration_Version: finalRow.Configuration_Version,
            batchError: atomicResult.batchError || null
          });
      }
      if (atomicResult && atomicResult.status === 'INCOMPLETE') {
        return _ppcsProgressServiceResult_('INCOMPLETE',
          atomicResult.explanation || 'The atomic batch outcome is not confirmed. Do not replay it.', {
            Assignment_ID: assignmentId,
            recoveryRequired: true,
            recovery: atomicResult.recovery || null
          });
      }
      return _ppcsProgressServiceResult_('MANUAL_REVIEW',
        atomicResult && atomicResult.explanation
          ? atomicResult.explanation
          : 'The atomic finalizer did not return a recognized safe outcome. No staged fallback was attempted.', {
          Assignment_ID: assignmentId,
          recovery: atomicResult && atomicResult.recovery ? atomicResult.recovery : null
        });
    }

    var draft = Object.assign({}, finalRow, { Status: 'Draft' });
    ports.repository.appendAssignment(draft);
    var afterInsert = _ppcsProgressServiceReadRows_(
      ports.repository.readAssignments(normalized.Project_ID), 'Draft read-back'
    );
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
      var afterClose = _ppcsProgressServiceReadRows_(
        ports.repository.readAssignments(normalized.Project_ID), 'Prior-close read-back'
      );
      var closedRows = afterClose.filter(function(row) { return row && row.Assignment_ID === priorClosure.Assignment_ID; });
      if (closedRows.length !== 1 || closedRows[0].Status !== 'Active' ||
          closedRows[0].Effective_To !== priorClosure.newEffective_To) {
        throw new Error('The prior assignment period closure did not verify exactly.');
      }
    }

    ports.repository.updateAssignment(assignmentId, { Status: 'Active' }, { Status: 'Draft' });
    var finalRows = _ppcsProgressServiceReadRows_(
      ports.repository.readAssignments(normalized.Project_ID), 'Activation read-back'
    );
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
