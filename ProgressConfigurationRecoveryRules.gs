'use strict';

/**
 * Pure recovery decision helper for the staged progress-configuration write.
 * It does not read/write Sheets, append audit rows, acquire locks or mutate input.
 * The caller must pass a prepared transaction reconstructed from trusted server
 * audit data, and freshly re-read assignment/audit rows while holding the lock.
 */

var PPCS_PROGRESS_CONFIG_RECOVERY_RULES_VERSION = '0.1.0';

function _ppcsRecoveryReject_(reason) {
  return { status: 'MANUAL_REVIEW', nextAction: null, explanation: reason };
}

function _ppcsRecoverySameKey_(a, b) {
  return a.Project_ID === b.Project_ID &&
    a.Target_Type === b.Target_Type &&
    (a.Target_ID || '') === (b.Target_ID || '') &&
    a.Assignment_Scope === b.Assignment_Scope;
}

function _ppcsRecoveryDateValid_(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  var p = v.split('-').map(Number);
  var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 &&
    d.getUTCDate() === p[2];
}

function _ppcsRecoveryOverlaps_(a, b) {
  var aEnd = a.Effective_To || '9999-12-31';
  var bEnd = b.Effective_To || '9999-12-31';
  return a.Effective_From <= bEnd && b.Effective_From <= aEnd;
}

function _ppcsRecoveryFieldsMatch_(actual, expected) {
  var fields = ['Assignment_ID', 'Project_ID', 'Target_Type', 'Target_ID',
    'Assignment_Scope', 'Method_Code', 'Formula_Version', 'Weight_Basis',
    'Effective_From', 'Effective_To', 'Configuration_Version',
    'Configured_By', 'Configured_At', 'Change_Reason'];
  for (var i = 0; i < fields.length; i++) {
    var k = fields[i];
    var a = actual[k] === null || actual[k] === undefined ? '' : actual[k];
    var e = expected[k] === null || expected[k] === undefined ? '' : expected[k];
    if (a !== e) return false;
  }
  return true;
}

/**
 * Input:
 * {
 *   transaction: {
 *     Correlation_ID, Actor_User_ID, New_Assignment: complete intended Active row,
 *     Prior_Assignment_ID?: string, Expected_Prior_Effective_To?: string,
 *     Prior_Close_Effective_To?: string
 *   },
 *   currentAssignments: freshly re-read authoritative assignment rows,
 *   auditEvents: freshly re-read Security_Audit rows
 * }
 *
 * Returns one safe next action: RECORD_FAILED, CLOSE_PRIOR, ACTIVATE_NEW,
 * APPEND_COMMIT, ALREADY_COMMITTED, ALREADY_FAILED or MANUAL_REVIEW.
 */
function planPpcsProgressConfigurationRecovery(input) {
  if (!input || !input.transaction || !Array.isArray(input.currentAssignments) ||
      !Array.isArray(input.auditEvents)) {
    return _ppcsRecoveryReject_('A prepared transaction and fresh assignment/audit rows are required.');
  }
  var tx = input.transaction;
  var expected = tx.New_Assignment;
  if (!tx.Correlation_ID || !tx.Actor_User_ID || !expected ||
      !expected.Assignment_ID || !expected.Project_ID ||
      !expected.Target_Type || !expected.Assignment_Scope) {
    return _ppcsRecoveryReject_('The prepared transaction is missing its trusted correlation, actor or assignment identity.');
  }
  if (!_ppcsRecoveryDateValid_(expected.Effective_From) ||
      (expected.Effective_To && !_ppcsRecoveryDateValid_(expected.Effective_To)) ||
      (expected.Effective_To && expected.Effective_To < expected.Effective_From)) {
    return _ppcsRecoveryReject_('The prepared assignment has an invalid effective date range.');
  }
  if (tx.Prior_Assignment_ID &&
      (!_ppcsRecoveryDateValid_(tx.Prior_Close_Effective_To) ||
       tx.Prior_Close_Effective_To >= expected.Effective_From)) {
    return _ppcsRecoveryReject_('The prepared prior-period closure date is invalid.');
  }

  var related = input.auditEvents.filter(function(e) {
    return e && e.Correlation_ID === tx.Correlation_ID;
  });
  if (related.some(function(e) { return e.Actor_User_ID !== tx.Actor_User_ID; })) {
    return _ppcsRecoveryReject_('The correlation ID is associated with a different actor.');
  }
  if (related.some(function(e) { return e.Resource_ID && e.Resource_ID !== expected.Assignment_ID; })) {
    return _ppcsRecoveryReject_('The correlation ID is associated with a different assignment resource.');
  }
  if (related.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_COMMITTED' && e.Result === 'Success' && e.Resource_Type === 'Progress_Method_Assignment' && e.Resource_ID === expected.Assignment_ID; })) {
    return { status: 'TERMINAL', nextAction: 'ALREADY_COMMITTED', explanation: 'A matching committed event already exists.' };
  }
  if (related.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_FAILED' && e.Result === 'Failed' && e.Resource_Type === 'Progress_Method_Assignment' && e.Resource_ID === expected.Assignment_ID; })) {
    return { status: 'TERMINAL', nextAction: 'ALREADY_FAILED', explanation: 'A matching failed event already exists; do not resume automatically.' };
  }
  if (related.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_RECOVERY_REQUIRED'; })) {
    return _ppcsRecoveryReject_('A prior recovery-required event exists; manual reconciliation is required.');
  }
  if (!related.some(function(e) { return e.Event_Type === 'PROGRESS_CONFIG_WRITE_PREPARED' && e.Result === 'Success' && e.Actor_User_ID === tx.Actor_User_ID && e.Resource_Type === 'Progress_Method_Assignment' && e.Resource_ID === expected.Assignment_ID; })) {
    return _ppcsRecoveryReject_('No matching successful prepare event exists for this transaction.');
  }

  var allNew = input.currentAssignments.filter(function(a) {
    return a && a.Assignment_ID === expected.Assignment_ID;
  });
  if (allNew.length > 1) return _ppcsRecoveryReject_('Duplicate rows exist for the new Assignment_ID.');
  var newRow = allNew[0] || null;
  if (!newRow) {
    if (!tx.Prior_Assignment_ID) {
      return { status: 'RECOVERABLE', nextAction: 'RECORD_FAILED', explanation: 'No assignment row was written; no prior assignment needs changing.' };
    }
    var oldRowsMissingNew = input.currentAssignments.filter(function(a) {
      return a && a.Assignment_ID === tx.Prior_Assignment_ID;
    });
    if (oldRowsMissingNew.length !== 1) return _ppcsRecoveryReject_('The prior assignment is missing or duplicated.');
    var untouchedPrior = oldRowsMissingNew[0];
    if (untouchedPrior.Status !== 'Active' ||
        (untouchedPrior.Effective_To || '') !== (tx.Expected_Prior_Effective_To || '')) {
      return _ppcsRecoveryReject_('The prior assignment changed unexpectedly even though the new row is absent.');
    }
    return { status: 'RECOVERABLE', nextAction: 'RECORD_FAILED', explanation: 'No new row exists and the prior assignment is unchanged.' };
  }

  if (!_ppcsRecoveryFieldsMatch_(newRow, expected)) {
    return _ppcsRecoveryReject_('The persisted new assignment does not match the prepared values.');
  }
  if (newRow.Status !== 'Draft' && newRow.Status !== 'Active') {
    return _ppcsRecoveryReject_('The new assignment has an unexpected status.');
  }

  var sameKeyRows = input.currentAssignments.filter(function(a) {
    return a && _ppcsRecoverySameKey_(a, expected) &&
      a.Assignment_ID !== expected.Assignment_ID && a.Assignment_ID !== tx.Prior_Assignment_ID && a.Status === 'Active';
  });
  var prior = null;
  if (tx.Prior_Assignment_ID) {
    var priorRows = input.currentAssignments.filter(function(a) {
      return a && a.Assignment_ID === tx.Prior_Assignment_ID;
    });
    if (priorRows.length !== 1) return _ppcsRecoveryReject_('The prior assignment is missing or duplicated.');
    prior = priorRows[0];
    if (!_ppcsRecoverySameKey_(prior, expected) || prior.Status !== 'Active') {
      return _ppcsRecoveryReject_('The prior assignment no longer matches the expected key or Active status.');
    }
    var priorEnd = prior.Effective_To || '';
    var oldEnd = tx.Expected_Prior_Effective_To || '';
    var closedEnd = tx.Prior_Close_Effective_To;
    if (priorEnd !== oldEnd && priorEnd !== closedEnd) {
      return _ppcsRecoveryReject_('The prior assignment end date differs from both the prepared and intended values.');
    }
    if (newRow.Status === 'Draft' && priorEnd === oldEnd) {
      if (sameKeyRows.some(function(a) { return _ppcsRecoveryOverlaps_(a, expected); })) {
        return _ppcsRecoveryReject_('Another active assignment overlaps the proposed period.');
      }
      return { status: 'RECOVERABLE', nextAction: 'CLOSE_PRIOR', explanation: 'The new row is Draft and the prior row is unchanged; close only the identified prior period.' };
    }
    if (priorEnd !== closedEnd) {
      return _ppcsRecoveryReject_('The prior period has not been closed before the new assignment became Active.');
    }
    if (newRow.Status === 'Draft') {
      return { status: 'RECOVERABLE', nextAction: 'ACTIVATE_NEW', explanation: 'The prior period is correctly closed and the matching new row remains Draft.' };
    }
    if (sameKeyRows.some(function(a) { return _ppcsRecoveryOverlaps_(a, expected); })) {
      return _ppcsRecoveryReject_('An unexpected active assignment overlaps the committed candidate period.');
    }
    return { status: 'RECOVERABLE', nextAction: 'APPEND_COMMIT', explanation: 'The prior period is closed and the matching new row is Active; append the missing commit event.' };
  }

  if (sameKeyRows.some(function(a) { return _ppcsRecoveryOverlaps_(a, expected); })) {
    return _ppcsRecoveryReject_('Another active assignment overlaps the new assignment period.');
  }
  if (newRow.Status === 'Draft') {
    return { status: 'RECOVERABLE', nextAction: 'ACTIVATE_NEW', explanation: 'The new assignment is Draft and no prior close is required.' };
  }
  return { status: 'RECOVERABLE', nextAction: 'APPEND_COMMIT', explanation: 'The new assignment is Active; append the missing commit event.' };
}
