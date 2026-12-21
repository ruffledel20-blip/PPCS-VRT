/**
 * Pure classifier for the outcome of one candidate atomic Sheets batch.
 *
 * It never retries or repairs. It distinguishes a fully observed commit,
 * a fully observed no-op, and every mixed/ambiguous state requiring review.
 * Read envelopes are adapter assertions, not proof of source freshness.
 */

function _ppcsBatchRecoveryManual_(reason) {
  return { action: 'MANUAL_REVIEW', retryAllowed: false, reason: reason };
}

function _ppcsBatchRecoveryRead_(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      value.complete !== true || value.source !== 'AUTHORITATIVE' ||
      typeof value.readId !== 'string' || !value.readId.trim() ||
      typeof value.readAt !== 'string' || !Number.isFinite(Date.parse(value.readAt)) ||
      !Array.isArray(value.rows)) {
    return { error: label + ' read is not explicitly complete and authoritative.' };
  }
  return { rows: value.rows };
}

function _ppcsBatchRecoveryDetails_(event) {
  try {
    return typeof event.Safe_Details === 'string'
      ? JSON.parse(event.Safe_Details) : null;
  } catch (ignore) { return null; }
}

function _ppcsBatchRecoveryAssignmentMatches_(actual, expected) {
  if (!actual || !expected) return false;
  var fields = [
    'Assignment_ID', 'Project_ID', 'Target_Type', 'Target_ID',
    'Assignment_Scope', 'Method_Code', 'Formula_Version', 'Weight_Basis',
    'Effective_From', 'Effective_To', 'Configuration_Version', 'Status',
    'Configured_By', 'Configured_At', 'Change_Reason'
  ];
  for (var i = 0; i < fields.length; i++) {
    var key = fields[i];
    var a = actual[key] === null || actual[key] === undefined ? '' : actual[key];
    var e = expected[key] === null || expected[key] === undefined ? '' : expected[key];
    if (a !== e) return false;
  }
  return true;
}

function _ppcsBatchRecoveryDatesOverlap_(a, b) {
  var aStart = a && a.Effective_From;
  var bStart = b && b.Effective_From;
  var aEnd = a && a.Effective_To ? a.Effective_To : '9999-12-31';
  var bEnd = b && b.Effective_To ? b.Effective_To : '9999-12-31';
  if (typeof aStart !== 'string' || typeof bStart !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(aStart) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(bStart) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(aEnd) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(bEnd)) return null;
  return aStart <= bEnd && bStart <= aEnd;
}

function _ppcsBatchRecoveryPriorMatches_(actual, expected, effectiveTo) {
  var adjusted = Object.assign({}, expected, { Effective_To: effectiveTo });
  return _ppcsBatchRecoveryAssignmentMatches_(actual, adjusted);
}

function _ppcsBatchRecoverySameKey_(a, b) {
  return !!a && !!b && a.Project_ID === b.Project_ID &&
    a.Target_Type === b.Target_Type &&
    (a.Target_ID || '') === (b.Target_ID || '') &&
    a.Assignment_Scope === b.Assignment_Scope;
}

function _ppcsBatchRecoveryPreparedValid_(event, tx) {
  if (!event || event.Event_Type !== 'PROGRESS_CONFIG_WRITE_PREPARED' ||
      event.Result !== 'Success' ||
      event.Resource_Type !== 'Progress_Method_Assignment' ||
      event.Resource_ID !== tx.newAssignment.Assignment_ID ||
      event.Actor_User_ID !== tx.actorUserId) return false;
  var details = _ppcsBatchRecoveryDetails_(event);
  var saved = details && details.Transaction;
  return !!details && details.Stage === 'PREPARED' && !!saved &&
    saved.Correlation_ID === tx.correlationId &&
    saved.Actor_User_ID === tx.actorUserId &&
    saved.New_Assignment &&
    saved.New_Assignment.Assignment_ID === tx.newAssignment.Assignment_ID &&
    _ppcsBatchRecoverySameKey_(saved.New_Assignment, tx.newAssignment);
}

function _ppcsBatchRecoveryCommittedValid_(event, tx) {
  if (!event || event.Event_Type !== 'PROGRESS_CONFIG_WRITE_COMMITTED' ||
      event.Result !== 'Success' ||
      event.Resource_Type !== 'Progress_Method_Assignment' ||
      event.Resource_ID !== tx.newAssignment.Assignment_ID ||
      event.Actor_User_ID !== tx.actorUserId) return false;
  var details = _ppcsBatchRecoveryDetails_(event);
  var saved = details && details.Transaction;
  return !!details && details.Stage === 'COMMITTED' && !!saved &&
    saved.Correlation_ID === tx.correlationId &&
    saved.Actor_User_ID === tx.actorUserId &&
    saved.New_Assignment &&
    saved.New_Assignment.Assignment_ID === tx.newAssignment.Assignment_ID &&
    _ppcsBatchRecoverySameKey_(saved.New_Assignment, tx.newAssignment);
}


function _ppcsBatchRecoveryMarkerValid_(event, tx) {
  if (!event || event.Event_Type !== 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED' ||
      event.Result !== 'Failed' ||
      event.Resource_Type !== 'Progress_Method_Assignment' ||
      event.Resource_ID !== tx.newAssignment.Assignment_ID ||
      event.Actor_User_ID !== tx.actorUserId ||
      event.Correlation_ID !== tx.correlationId) return false;
  var details = _ppcsBatchRecoveryDetails_(event);
  var saved = details && details.Transaction;
  return !!details && details.Stage === 'RECOVERY_REQUIRED' && !!saved &&
    saved.Correlation_ID === tx.correlationId &&
    saved.Actor_User_ID === tx.actorUserId &&
    saved.New_Assignment &&
    saved.New_Assignment.Assignment_ID === tx.newAssignment.Assignment_ID &&
    _ppcsBatchRecoverySameKey_(saved.New_Assignment, tx.newAssignment);
}

/**
 * input:
 * {
 *  correlationId, actorUserId, newAssignment,
 *  assignmentsRead: {rows, complete, source, readId, readAt},
 *  auditRead: {rows, complete, source, readId, readAt},
 *  prior?: {record, expectedEffectiveTo, newEffectiveTo}
 * }
 *
 * Returns ALREADY_COMMITTED, NOT_APPLIED or MANUAL_REVIEW.
 * NOT_APPLIED is not authorization to replay; a fresh locked preflight is
 * required before any separately approved retry.
 */
function classifyPpcsProgressConfigurationBatchOutcome(input) {
  if (!input || typeof input !== 'object' ||
      typeof input.correlationId !== 'string' || !input.correlationId.trim() ||
      typeof input.actorUserId !== 'string' || !input.actorUserId.trim() ||
      !input.newAssignment || typeof input.newAssignment.Assignment_ID !== 'string') {
    return _ppcsBatchRecoveryManual_('A complete transaction identity is required.');
  }
  var tx = {
    correlationId: input.correlationId,
    actorUserId: input.actorUserId,
    newAssignment: input.newAssignment
  };
  var assignmentRead = _ppcsBatchRecoveryRead_(input.assignmentsRead, 'Assignment');
  var auditRead = _ppcsBatchRecoveryRead_(input.auditRead, 'Audit');
  if (assignmentRead.error || auditRead.error) {
    return _ppcsBatchRecoveryManual_(assignmentRead.error || auditRead.error);
  }

  var correlated = auditRead.rows.filter(function(event) {
    return event && event.Correlation_ID === tx.correlationId;
  });
  var prepared = correlated.filter(function(event) {
    return event.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED';
  });
  var committed = correlated.filter(function(event) {
    return event.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED';
  });
  var failedEvents = correlated.filter(function(event) {
    return event.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED';
  });
  var recoveryMarkers = correlated.filter(function(event) {
    return event.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED';
  });
  if (prepared.length !== 1 || !_ppcsBatchRecoveryPreparedValid_(prepared[0], tx)) {
    return _ppcsBatchRecoveryManual_('Exactly one valid matching PREPARED event is required.');
  }
  if (failedEvents.length || recoveryMarkers.length > 1 || committed.length > 1) {
    return _ppcsBatchRecoveryManual_('Conflicting, duplicate or failed audit events exist for this batch.');
  }
  if (recoveryMarkers.length === 1 && !_ppcsBatchRecoveryMarkerValid_(recoveryMarkers[0], tx)) {
    return _ppcsBatchRecoveryManual_('The recovery-required marker does not match the prepared transaction.');
  }
  if (committed.length === 1 && !_ppcsBatchRecoveryCommittedValid_(committed[0], tx)) {
    return _ppcsBatchRecoveryManual_('The COMMITTED event does not match the prepared transaction.');
  }

  var assignmentRows = assignmentRead.rows;
  var newRows = assignmentRows.filter(function(row) {
    return row && row.Assignment_ID === tx.newAssignment.Assignment_ID;
  });
  if (newRows.length > 1) {
    return _ppcsBatchRecoveryManual_('The new assignment ID appears more than once.');
  }
  var newPresent = newRows.length === 1;
  if (newPresent && !_ppcsBatchRecoveryAssignmentMatches_(newRows[0], tx.newAssignment)) {
    return _ppcsBatchRecoveryManual_('The new assignment exists but does not exactly match the prepared Active row.');
  }

  var prior = input.prior || null;
  var priorRows = [];
  if (prior) {
    if (!prior.record || typeof prior.record.Assignment_ID !== 'string' ||
        prior.record.Assignment_ID === tx.newAssignment.Assignment_ID ||
        !_ppcsBatchRecoverySameKey_(prior.record, tx.newAssignment) ||
        prior.record.Status !== 'Active' ||
        typeof prior.expectedEffectiveTo !== 'string' ||
        typeof prior.newEffectiveTo !== 'string') {
      return _ppcsBatchRecoveryManual_('The prior assignment descriptor is invalid.');
    }
    priorRows = assignmentRows.filter(function(row) {
      return row && row.Assignment_ID === prior.record.Assignment_ID;
    });
    if (priorRows.length !== 1) {
      return _ppcsBatchRecoveryManual_('The prior assignment is missing or duplicated.');
    }
  }

  if (newPresent) {
  var activeOverlaps = assignmentRows.filter(function(row) {
    if (!row || row.Assignment_ID === tx.newAssignment.Assignment_ID ||
        row.Status !== 'Active' || !_ppcsBatchRecoverySameKey_(row, tx.newAssignment)) return false;
    return true;
  });
  for (var overlapIndex = 0; overlapIndex < activeOverlaps.length; overlapIndex++) {
    var overlaps = _ppcsBatchRecoveryDatesOverlap_(activeOverlaps[overlapIndex], tx.newAssignment);
    if (overlaps === null) {
      return _ppcsBatchRecoveryManual_('An active assignment has invalid effective dates.');
    }
    if (overlaps) {
      return _ppcsBatchRecoveryManual_('Another Active assignment overlaps the proposed configuration period.');
    }
  }

    if (prior && !_ppcsBatchRecoveryPriorMatches_(priorRows[0], prior.record, prior.newEffectiveTo)) {
      return _ppcsBatchRecoveryManual_('The new assignment exists but the prior assignment is not closed exactly as expected.');
    }
    if (committed.length !== 1) {
      return _ppcsBatchRecoveryManual_('The assignment batch appears applied but the matching COMMITTED event is absent.');
    }
    return {
      action: 'ALREADY_COMMITTED',
      retryAllowed: false,
      assignmentId: tx.newAssignment.Assignment_ID,
      correlationId: tx.correlationId,
      reason: 'The new Active assignment, prior closure and matching COMMITTED audit event are all present.'
    };
  }

  if (committed.length) {
    return _ppcsBatchRecoveryManual_('A COMMITTED event exists but the new assignment is absent.');
  }
  if (prior && !_ppcsBatchRecoveryPriorMatches_(priorRows[0], prior.record, prior.expectedEffectiveTo)) {
    return _ppcsBatchRecoveryManual_('The new assignment is absent but the prior assignment changed unexpectedly.');
  }
  return {
    action: 'NOT_APPLIED',
    retryAllowed: false,
    correlationId: tx.correlationId,
    reason: 'No assignment mutation or COMMITTED event is visible. Do not replay automatically; acquire a fresh lock and repeat full preflight before considering a new attempt.'
  };
}
