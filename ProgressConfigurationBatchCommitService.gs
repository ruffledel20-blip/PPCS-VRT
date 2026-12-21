'use strict';

/**
 * Candidate final-commit orchestrator for the progress-configuration service.
 * This is deliberately adapter-driven: no Google API or Apps Script service is
 * called here. It is not wired into ProgressConfigurationService.gs.
 *
 * Required repository ports:
 * - batchUpdate(requestBody)
 * - readAssignments(projectId) -> complete authoritative envelope
 * - readAuditEvents(correlationId) -> complete authoritative envelope
 * - appendAuditEvent(event)
 *
 * The caller must already have authenticated/authorized the actor, acquired
 * the script lock, persisted PREPARED, and obtained trusted sheet/row mapping.
 */
function _ppcsAtomicCommitResult_(status, explanation, extra) {
  return Object.assign({ status: status, explanation: explanation }, extra || {});
}

function _ppcsAtomicCommitReadValid_(read) {
  return !!read && typeof read === 'object' && !Array.isArray(read) &&
    read.complete === true && read.source === 'AUTHORITATIVE' &&
    typeof read.readId === 'string' && !!read.readId.trim() &&
    typeof read.readAt === 'string' && Number.isFinite(Date.parse(read.readAt)) &&
    Array.isArray(read.rows);
}

function _ppcsAtomicCommitSheetReadValid_(read, input, expectedSheetId, expectedHeaders, requirePhysicalRows) {
  if (!_ppcsAtomicCommitReadValid_(read) ||
      read.spreadsheetId !== input.spreadsheetId ||
      read.sheetId !== expectedSheetId ||
      read.headerRowIndex !== 0 ||
      !Array.isArray(read.headers) ||
      read.headers.length !== expectedHeaders.length ||
      !read.headers.every(function(header, index) { return header === expectedHeaders[index]; })) {
    return false;
  }
  if (!requirePhysicalRows) return true;
  if (read.dataStartRowIndex !== 1 ||
      !Array.isArray(read.physicalRows) ||
      read.physicalRows.length !== read.rows.length) return false;

  var recordIds = Object.create(null);
  var rowIndexes = Object.create(null);
  for (var i = 0; i < read.physicalRows.length; i++) {
    var mapping = read.physicalRows[i];
    if (!mapping || typeof mapping.recordId !== 'string' || !mapping.recordId.trim() ||
        !Number.isInteger(mapping.rowIndex) || mapping.rowIndex < 1 ||
        mapping.readId !== read.readId ||
        recordIds[mapping.recordId] || rowIndexes[mapping.rowIndex]) return false;
    recordIds[mapping.recordId] = true;
    rowIndexes[mapping.rowIndex] = true;
  }
  var rowRecordIds = Object.create(null);
  for (var j = 0; j < read.rows.length; j++) {
    var record = read.rows[j];
    if (!record || typeof record.Assignment_ID !== 'string' ||
        !record.Assignment_ID.trim() || !recordIds[record.Assignment_ID] ||
        rowRecordIds[record.Assignment_ID]) return false;
    rowRecordIds[record.Assignment_ID] = true;
  }
  var mappedIds = Object.keys(recordIds);
  for (var k = 0; k < mappedIds.length; k++) {
    if (!rowRecordIds[mappedIds[k]]) return false;
  }
  return true;
}

function _ppcsAtomicCommitMakeAudit_(ports, input, eventType, result, stage) {
  return {
    Event_ID: ports.ids.newEventId(),
    Actor_User_ID: input.actorUserId,
    Event_Type: eventType,
    Event_At: ports.clock.now(),
    Resource_Type: 'Progress_Method_Assignment',
    Resource_ID: input.transaction.New_Assignment.Assignment_ID,
    Result: result,
    Correlation_ID: input.correlationId,
    Safe_Details: JSON.stringify({
      Request_Descriptor: input.requestDescriptor,
      Transaction: input.transaction,
      Stage: stage
    })
  };
}

function _ppcsAtomicCommitPreparedValid_(input) {
  var event = input.preparedEvent;
  if (!event || event.Event_Type !== 'PROGRESS_CONFIG_WRITE_PREPARED' ||
      event.Result !== 'Success' ||
      event.Actor_User_ID !== input.actorUserId ||
      event.Resource_Type !== 'Progress_Method_Assignment' ||
      event.Resource_ID !== input.transaction.New_Assignment.Assignment_ID ||
      event.Correlation_ID !== input.correlationId) return false;
  try {
    var details = JSON.parse(event.Safe_Details);
    var saved = details && details.Transaction;
    if (!details || details.Stage !== 'PREPARED' ||
        details.Request_Descriptor !== input.requestDescriptor || !saved ||
        saved.Correlation_ID !== input.correlationId ||
        saved.Actor_User_ID !== input.actorUserId ||
        !saved.New_Assignment || !input.transaction.New_Assignment ||
        !_ppcsBatchRecoveryAssignmentMatches_(saved.New_Assignment, input.transaction.New_Assignment)) {
      return false;
    }
    var priorFields = [
      'Prior_Assignment_ID',
      'Expected_Prior_Effective_To',
      'Prior_Close_Effective_To'
    ];
    for (var i = 0; i < priorFields.length; i++) {
      var key = priorFields[i];
      var savedValue = saved[key] === null || saved[key] === undefined ? '' : saved[key];
      var suppliedValue = input.transaction[key] === null || input.transaction[key] === undefined ? '' : input.transaction[key];
      if (savedValue !== suppliedValue) return false;
    }
    return true;
  } catch (ignore) { return false; }
}

/**
 * Re-read and validate the persisted PREPARED event and current assignment state
 * immediately before the batch. This is a preflight, not compare-and-swap:
 * direct spreadsheet Editors can still change rows after this read.
 */
function _ppcsAtomicCommitPreflight_(input, repository) {
  var assignmentRead;
  var auditRead;
  try {
    assignmentRead = repository.readAssignments(input.transaction.New_Assignment.Project_ID);
    auditRead = repository.readAuditEvents(input.correlationId);
  } catch (error) {
    return { status: 'INCOMPLETE', explanation: 'The pre-batch authoritative reads could not be completed.' };
  }
  if (!_ppcsAtomicCommitSheetReadValid_(
        assignmentRead, input, input.assignmentSheetId,
        PPCS_PROGRESS_BATCH_ASSIGNMENT_HEADERS_, true
      ) ||
      !_ppcsAtomicCommitSheetReadValid_(
        auditRead, input, input.auditSheetId,
        PPCS_PROGRESS_BATCH_AUDIT_HEADERS_, false
      )) {
    return { status: 'INCOMPLETE', explanation: 'The pre-batch reads were not confirmed complete and authoritative.' };
  }

  var assignment = input.transaction.New_Assignment;
  if (assignmentRead.rows.some(function(row) {
    return !row || row.Project_ID !== assignment.Project_ID;
  })) {
    return { status: 'MANUAL_REVIEW', explanation: 'The assignment read contains a row outside the requested project or a malformed row.' };
  }
  if (auditRead.rows.some(function(event) {
    return !event || event.Correlation_ID !== input.correlationId;
  })) {
    return { status: 'MANUAL_REVIEW', explanation: 'The correlated audit read contains an unscoped or malformed event.' };
  }

  var prepared = auditRead.rows.filter(function(event) {
    return event.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED';
  });
  if (prepared.length !== 1) {
    return { status: 'MANUAL_REVIEW', explanation: 'Exactly one persisted PREPARED event is required before the final batch.' };
  }
  var persistedInput = Object.assign({}, input, { preparedEvent: prepared[0] });
  if (!_ppcsAtomicCommitPreparedValid_(persistedInput) ||
      !input.preparedEvent ||
      input.preparedEvent.Event_ID !== prepared[0].Event_ID ||
      input.preparedEvent.Safe_Details !== prepared[0].Safe_Details ||
      input.preparedEvent.Event_At !== prepared[0].Event_At) {
    return { status: 'MANUAL_REVIEW', explanation: 'The persisted PREPARED event does not exactly match the caller snapshot.' };
  }

  var terminal = auditRead.rows.filter(function(event) {
    return event.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED' ||
      event.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED' ||
      event.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED';
  });
  if (terminal.length) {
    return { status: 'MANUAL_REVIEW', explanation: 'A terminal or recovery event already exists before the final batch.' };
  }

  var assignmentIdRows = assignmentRead.rows.filter(function(row) {
    return row.Assignment_ID === assignment.Assignment_ID;
  });
  if (assignmentIdRows.length) {
    return { status: 'MANUAL_REVIEW', explanation: 'The new assignment ID already exists before the final batch.' };
  }

  var priorInput = input.priorMapping || null;
  var prior = null;
  if (priorInput) {
    if (!priorInput.record ||
        typeof priorInput.record.Assignment_ID !== 'string' ||
        typeof priorInput.expectedEffectiveTo !== 'string' ||
        typeof priorInput.newEffectiveTo !== 'string') {
      return { status: 'REJECTED', explanation: 'The prior assignment descriptor is incomplete or invalid.' };
    }
    var matches = assignmentRead.rows.filter(function(row) {
      return row.Assignment_ID === priorInput.record.Assignment_ID;
    });
    if (matches.length !== 1 ||
        !_ppcsBatchRecoveryAssignmentMatches_(matches[0], priorInput.record)) {
      return { status: 'MANUAL_REVIEW', explanation: 'The prior assignment changed or is not uniquely present in the pre-batch read.' };
    }
    var physicalMatches = assignmentRead.physicalRows.filter(function(mapping) {
      return mapping.recordId === priorInput.record.Assignment_ID &&
        mapping.readId === assignmentRead.readId;
    });
    if (physicalMatches.length !== 1) {
      return { status: 'MANUAL_REVIEW', explanation: 'The prior assignment has no unique physical row mapping from the same authoritative read.' };
    }
    prior = {
      rowIndex: physicalMatches[0].rowIndex,
      record: priorInput.record,
      expectedEffectiveTo: priorInput.expectedEffectiveTo,
      newEffectiveTo: priorInput.newEffectiveTo
    };
  }

  for (var i = 0; i < assignmentRead.rows.length; i++) {
    var row = assignmentRead.rows[i];
    if (row.Status !== 'Active' ||
        (prior && row.Assignment_ID === prior.record.Assignment_ID) ||
        !_ppcsBatchRecoverySameKey_(row, assignment)) continue;
    var overlap = _ppcsBatchRecoveryDatesOverlap_(row, assignment);
    if (overlap === null || overlap) {
      return { status: 'MANUAL_REVIEW', explanation: 'Another Active assignment overlaps the proposed configuration period or has invalid dates.' };
    }
  }

  return {
    status: 'READY',
    assignmentsRead: assignmentRead,
    auditRead: auditRead,
    preparedEvent: prepared[0],
    priorMapping: prior
  };
}

/**
 * Finalizes an already-prepared transaction through one atomic batch request.
 *
 * input:
 * {
 *   assignmentSheetId, auditSheetId, actorUserId, correlationId,
 *   requestDescriptor, transaction, preparedEvent,
 *   priorMapping?: {record, expectedEffectiveTo, newEffectiveTo}; physical row index is derived from the authoritative read
 * }
 *
 * ports:
 * {
 *   repository: {batchUpdate, readAssignments, readAuditEvents, appendAuditEvent},
 *   clock: {now}, ids: {newEventId}
 * }
 *
 * This function never retries. ALREADY_COMMITTED is returned only after
 * complete authoritative read-back and exact outcome classification.
 */
function executePpcsProgressConfigurationAtomicCommit(input, ports) {
  var required = [
    [input, 'spreadsheetId'], [input, 'assignmentSheetId'], [input, 'auditSheetId'],
    [input, 'actorUserId'], [input, 'correlationId'],
    [input, 'requestDescriptor'], [input, 'transaction'],
    [input, 'preparedEvent']
  ];
  for (var i = 0; i < required.length; i++) {
    if (!required[i][0] || required[i][0][required[i][1]] === undefined ||
        required[i][0][required[i][1]] === null) {
      return _ppcsAtomicCommitResult_('REJECTED', 'A required prepared-transaction input is missing.');
    }
  }
  if (!ports || !ports.repository ||
      typeof ports.repository.batchUpdate !== 'function' ||
      typeof ports.repository.readAssignments !== 'function' ||
      typeof ports.repository.readAuditEvents !== 'function' ||
      typeof ports.repository.appendAuditEvent !== 'function' ||
      !ports.clock || typeof ports.clock.now !== 'function' ||
      !ports.ids || typeof ports.ids.newEventId !== 'function') {
    return _ppcsAtomicCommitResult_('DENIED', 'The atomic-batch repository, clock or ID port is unavailable.');
  }
  if (typeof planPpcsProgressConfigurationFinalBatch !== 'function' ||
      typeof classifyPpcsProgressConfigurationBatchOutcome !== 'function') {
    return _ppcsAtomicCommitResult_('DENIED', 'The batch planner and outcome classifier must be loaded.');
  }
  var tx = input.transaction;
  if (!tx || tx.Correlation_ID !== input.correlationId ||
      tx.Actor_User_ID !== input.actorUserId || !tx.New_Assignment ||
      tx.New_Assignment.Configured_By !== input.actorUserId ||
      !_ppcsAtomicCommitPreparedValid_(input)) {
    return _ppcsAtomicCommitResult_('REJECTED', 'The persisted PREPARED event does not match the trusted transaction.');
  }

  var preflight = _ppcsAtomicCommitPreflight_(input, ports.repository);
  if (!preflight || preflight.status !== 'READY') {
    return _ppcsAtomicCommitResult_(
      preflight && preflight.status ? preflight.status : 'MANUAL_REVIEW',
      preflight && preflight.explanation ? preflight.explanation : 'The pre-batch state could not be verified.',
      { recoveryRequired: true }
    );
  }

  var committedEvent = _ppcsAtomicCommitMakeAudit_(
    ports, input, 'PROGRESS_CONFIG_WRITE_COMMITTED', 'Success', 'COMMITTED'
  );
  var plan = planPpcsProgressConfigurationFinalBatch({
    assignmentSheetId: input.assignmentSheetId,
    auditSheetId: input.auditSheetId,
    correlationId: input.correlationId,
    actorUserId: input.actorUserId,
    newAssignment: tx.New_Assignment,
    committedEvent: committedEvent,
    prior: preflight.priorMapping || null
  });
  if (!plan || plan.ok !== true || !plan.requestBody) {
    return _ppcsAtomicCommitResult_('REJECTED',
      plan && plan.error ? plan.error : 'The atomic batch could not be planned.');
  }

  var batchError = null;
  try {
    ports.repository.batchUpdate(plan.requestBody);
  } catch (error) {
    batchError = String(error && error.message ? error.message : error);
  }

  var assignmentRead;
  var auditRead;
  try {
    assignmentRead = ports.repository.readAssignments(tx.New_Assignment.Project_ID);
    auditRead = ports.repository.readAuditEvents(input.correlationId);
  } catch (readError) {
    assignmentRead = null;
    auditRead = null;
  }
  // Read-back must prove it came from the same configured workbook and
  // canonical physical tables as preflight. A generic "complete" envelope
  // cannot safely confirm a write to the intended database/sheets.
  if (!_ppcsAtomicCommitSheetReadValid_(
        assignmentRead, input, input.assignmentSheetId,
        PPCS_PROGRESS_BATCH_ASSIGNMENT_HEADERS_, true
      ) ||
      !_ppcsAtomicCommitSheetReadValid_(
        auditRead, input, input.auditSheetId,
        PPCS_PROGRESS_BATCH_AUDIT_HEADERS_, false
      ) ||
      // A repository must not relabel a cached preflight snapshot as a new read.
      assignmentRead.readId === preflight.assignmentsRead.readId ||
      auditRead.readId === preflight.auditRead.readId) {
    // Best-effort marker only; it does not convert incomplete reads into proof.
    try {
      ports.repository.appendAuditEvent(_ppcsAtomicCommitMakeAudit_(
        ports, input, 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED', 'Failed', 'RECOVERY_REQUIRED'
      ));
    } catch (ignoredMarkerError) {}
    return _ppcsAtomicCommitResult_('INCOMPLETE',
      'The batch outcome could not be confirmed by complete authoritative read-back. Do not replay it.',
      { batchError: batchError, recoveryRequired: true });
  }

  var outcome = classifyPpcsProgressConfigurationBatchOutcome({
    correlationId: input.correlationId,
    actorUserId: input.actorUserId,
    newAssignment: tx.New_Assignment,
    assignmentsRead: assignmentRead,
    auditRead: auditRead,
    prior: preflight.priorMapping ? {
      record: preflight.priorMapping.record,
      expectedEffectiveTo: preflight.priorMapping.expectedEffectiveTo,
      newEffectiveTo: preflight.priorMapping.newEffectiveTo
    } : null
  });

  if (outcome.action === 'ALREADY_COMMITTED') {
    return _ppcsAtomicCommitResult_('COMMITTED',
      'The atomic batch is confirmed by complete authoritative read-back.',
      { Assignment_ID: tx.New_Assignment.Assignment_ID, batchError: batchError });
  }

  if (outcome.action === 'MANUAL_REVIEW') {
    return _ppcsAtomicCommitResult_('MANUAL_REVIEW',
      'The authoritative read-back contains conflicting or partial evidence.',
      { batchError: batchError, recovery: outcome });
  }

  if (outcome.action === 'NOT_APPLIED') {
    var existingMarkers = auditRead.rows.filter(function(event) {
      return event && event.Correlation_ID === input.correlationId &&
        event.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED';
    });
    if (!existingMarkers.length) {
      try {
        ports.repository.appendAuditEvent(_ppcsAtomicCommitMakeAudit_(
          ports, input, 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED', 'Failed', 'RECOVERY_REQUIRED'
        ));
      } catch (ignoredAppendError) {}
    }
    return _ppcsAtomicCommitResult_('INCOMPLETE',
      'The batch is not confirmed as committed. No automatic replay is allowed.',
      { batchError: batchError, recovery: outcome });
  }

  return _ppcsAtomicCommitResult_('MANUAL_REVIEW',
    'The authoritative read-back returned an unrecognized outcome.',
    { batchError: batchError, recovery: outcome });
}
