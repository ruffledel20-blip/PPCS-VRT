/**
 * Pure planner for a candidate atomic Google Sheets final-state batch.
 *
 * This does not call Google APIs or Apps Script. The caller must already have
 * authenticated/authorized the actor, acquired the script lock, re-read all
 * authoritative rows and verified the prior row mapping immediately before
 * calling this planner.
 *
 * Important: Sheets batchUpdate has no documented compare-and-swap revision
 * precondition. This planner cannot protect against direct spreadsheet Editors
 * changing/inserting rows after the caller's preflight read.
 */

var PPCS_PROGRESS_BATCH_ASSIGNMENT_HEADERS_ = [
  'Assignment_ID', 'Project_ID', 'Target_Type', 'Target_ID',
  'Assignment_Scope', 'Method_Code', 'Formula_Version', 'Weight_Basis',
  'Effective_From', 'Effective_To', 'Configuration_Version', 'Status',
  'Configured_By', 'Configured_At', 'Change_Reason'
];

var PPCS_PROGRESS_BATCH_AUDIT_HEADERS_ = [
  'Event_ID', 'Actor_User_ID', 'Event_Type', 'Resource_Type',
  'Resource_ID', 'Result', 'Event_At', 'Correlation_ID', 'Safe_Details'
];

function _ppcsProgressBatchFailure_(message) {
  return { ok: false, error: message, requests: [] };
}

function _ppcsProgressBatchText_(value) {
  return value === null || value === undefined ? '' : String(value);
}

function _ppcsProgressBatchValidId_(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function _ppcsProgressBatchValidDate_(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  var parts = value.split('-').map(Number);
  var date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return date.getUTCFullYear() === parts[0] && date.getUTCMonth() === parts[1] - 1 && date.getUTCDate() === parts[2];
}

function _ppcsProgressBatchValidTimestamp_(value) {
  return typeof value === 'string' && value.trim().length > 0 && Number.isFinite(Date.parse(value));
}

function _ppcsProgressBatchRow_(record, headers, numericFields) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return null;
  var keys = Object.keys(record);
  for (var i = 0; i < keys.length; i++) {
    if (headers.indexOf(keys[i]) < 0) return null;
  }
  var values = [];
  for (var j = 0; j < headers.length; j++) {
    var name = headers[j];
    var value = record[name];
    if (value === null || value === undefined || value === '') {
      values.push({});
    } else if (numericFields.indexOf(name) >= 0) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return null;
      values.push({ userEnteredValue: { numberValue: value } });
    } else {
      if (typeof value !== 'string') return null;
      values.push({ userEnteredValue: { stringValue: value } });
    }
  }
  return values;
}

function _ppcsProgressBatchSameKey_(a, b) {
  return !!a && !!b &&
    a.Project_ID === b.Project_ID &&
    a.Target_Type === b.Target_Type &&
    _ppcsProgressBatchText_(a.Target_ID) === _ppcsProgressBatchText_(b.Target_ID) &&
    a.Assignment_Scope === b.Assignment_Scope;
}

function _ppcsProgressBatchValidSheetId_(value) {
  return Number.isInteger(value) && value >= 0;
}

/**
 * input:
 * {
 *   assignmentSheetId: integer,
 *   auditSheetId: integer,
 *   correlationId: string,
 *   actorUserId: string,
 *   newAssignment: full Active assignment record,
 *   committedEvent: matching successful COMMITTED audit record,
 *   prior?: {
 *     rowIndex: zero-based data row index (header is row 0),
 *     record: authoritative prior assignment,
 *     expectedEffectiveTo: exact value seen in preflight read,
 *     newEffectiveTo: inclusive close date
 *   }
 * }
 *
 * Returns a Sheets API spreadsheets.batchUpdate request body. Dates/timestamps
 * must already be normalized ISO strings. Configuration_Version is numeric.
 */
function planPpcsProgressConfigurationFinalBatch(input) {
  if (!input || typeof input !== 'object') {
    return _ppcsProgressBatchFailure_('A batch input is required.');
  }
  if (!_ppcsProgressBatchValidSheetId_(input.assignmentSheetId) ||
      !_ppcsProgressBatchValidSheetId_(input.auditSheetId) ||
      input.assignmentSheetId === input.auditSheetId) {
    return _ppcsProgressBatchFailure_('Distinct valid assignment and audit sheet IDs are required.');
  }
  if (!_ppcsProgressBatchValidId_(input.correlationId) ||
      !_ppcsProgressBatchValidId_(input.actorUserId)) {
    return _ppcsProgressBatchFailure_('A correlation ID and trusted actor ID are required.');
  }

  var assignment = input.newAssignment;
  var event = input.committedEvent;
  if (!assignment || assignment.Status !== 'Active' ||
      !_ppcsProgressBatchValidId_(assignment.Assignment_ID) ||
      !_ppcsProgressBatchValidId_(assignment.Project_ID) ||
      !_ppcsProgressBatchValidId_(assignment.Target_Type) ||
      !_ppcsProgressBatchValidId_(assignment.Assignment_Scope) ||
      !_ppcsProgressBatchValidId_(assignment.Method_Code) ||
      !_ppcsProgressBatchValidId_(assignment.Formula_Version) ||
      (!_ppcsProgressBatchValidDate_(assignment.Effective_From)) ||
      (assignment.Effective_To !== '' && !_ppcsProgressBatchValidDate_(assignment.Effective_To)) ||
      (assignment.Effective_To && assignment.Effective_To < assignment.Effective_From) ||
      !Number.isInteger(assignment.Configuration_Version) ||
      assignment.Configuration_Version < 1 ||
      !_ppcsProgressBatchValidId_(assignment.Configured_By) ||
      assignment.Configured_By !== input.actorUserId ||
      !_ppcsProgressBatchValidTimestamp_(assignment.Configured_At)) {
    return _ppcsProgressBatchFailure_('The new assignment is incomplete, not Active, or has invalid trusted actor/version fields.');
  }
  if (assignment.Target_Type === 'Project' && _ppcsProgressBatchText_(assignment.Target_ID) !== '') {
    return _ppcsProgressBatchFailure_('Project-level assignments must have a blank Target_ID.');
  }
  if (assignment.Target_Type !== 'Project' && !_ppcsProgressBatchValidId_(assignment.Target_ID)) {
    return _ppcsProgressBatchFailure_('WBS assignments require an exact Target_ID.');
  }

  if (!event || !_ppcsProgressBatchValidId_(event.Event_ID) ||
      event.Actor_User_ID !== input.actorUserId ||
      event.Event_Type !== 'PROGRESS_CONFIG_WRITE_COMMITTED' ||
      event.Resource_Type !== 'Progress_Method_Assignment' ||
      event.Resource_ID !== assignment.Assignment_ID ||
      event.Result !== 'Success' ||
      !_ppcsProgressBatchValidTimestamp_(event.Event_At) ||
      event.Correlation_ID !== input.correlationId ||
      typeof event.Safe_Details !== 'string' || !event.Safe_Details.trim()) {
    return _ppcsProgressBatchFailure_('The COMMITTED audit event does not exactly identify the new assignment, actor and request.');
  }

  var safeDetails;
  try { safeDetails = JSON.parse(event.Safe_Details); }
  catch (ignore) { return _ppcsProgressBatchFailure_('The COMMITTED audit details are not valid JSON.'); }
  var savedTransaction = safeDetails && safeDetails.Transaction;
  if (!safeDetails || safeDetails.Stage !== 'COMMITTED' || !savedTransaction ||
      savedTransaction.Correlation_ID !== input.correlationId ||
      savedTransaction.Actor_User_ID !== input.actorUserId ||
      !savedTransaction.New_Assignment ||
      savedTransaction.New_Assignment.Assignment_ID !== assignment.Assignment_ID ||
      !_ppcsProgressBatchSameKey_(savedTransaction.New_Assignment, assignment)) {
    return _ppcsProgressBatchFailure_('The COMMITTED audit details do not contain the matching transaction snapshot.');
  }

  var assignmentCells = _ppcsProgressBatchRow_(
    assignment, PPCS_PROGRESS_BATCH_ASSIGNMENT_HEADERS_, ['Configuration_Version']
  );
  var auditCells = _ppcsProgressBatchRow_(event, PPCS_PROGRESS_BATCH_AUDIT_HEADERS_, []);
  if (!assignmentCells || !auditCells) {
    return _ppcsProgressBatchFailure_('A row contains unknown fields, invalid types or an invalid numeric value.');
  }

  var requests = [];
  var preflight = null;
  if (input.prior !== null && input.prior !== undefined) {
    var prior = input.prior;
    var old = prior.record;
    if (!Number.isInteger(prior.rowIndex) || prior.rowIndex < 1 ||
        !old || old.Status !== 'Active' ||
        !_ppcsProgressBatchValidId_(old.Assignment_ID) ||
        old.Assignment_ID === assignment.Assignment_ID ||
        old.Project_ID !== assignment.Project_ID ||
        !_ppcsProgressBatchSameKey_(old, assignment) ||
        _ppcsProgressBatchText_(old.Effective_To) !== _ppcsProgressBatchText_(prior.expectedEffectiveTo) ||
        !_ppcsProgressBatchValidDate_(prior.newEffectiveTo) ||
        prior.newEffectiveTo >= assignment.Effective_From) {
      return _ppcsProgressBatchFailure_('The prior assignment row mapping, key, status or expected close-date precondition is invalid.');
    }
    requests.push({
      updateCells: {
        start: {
          sheetId: input.assignmentSheetId,
          rowIndex: prior.rowIndex,
          columnIndex: 9
        },
        rows: [{
          values: [{ userEnteredValue: { stringValue: prior.newEffectiveTo } }]
        }],
        fields: 'userEnteredValue'
      }
    });
    preflight = {
      assignmentId: old.Assignment_ID,
      rowIndex: prior.rowIndex,
      expectedStatus: 'Active',
      expectedEffectiveTo: _ppcsProgressBatchText_(prior.expectedEffectiveTo),
      writeEffectiveTo: prior.newEffectiveTo
    };
  }

  requests.push({
    appendCells: {
      sheetId: input.assignmentSheetId,
      rows: [{ values: assignmentCells }],
      fields: 'userEnteredValue'
    }
  });
  requests.push({
    appendCells: {
      sheetId: input.auditSheetId,
      rows: [{ values: auditCells }],
      fields: 'userEnteredValue'
    }
  });

  return {
    ok: true,
    requestBody: { requests: requests },
    operationCount: requests.length,
    preflight: preflight,
    warnings: [
      'All listed subrequests are intended for one atomic Sheets API batch.',
      'The prior-row preflight is not a compare-and-swap guarantee.',
      'A script lock excludes competing executions of this script, not direct spreadsheet Editors.',
      'If the API outcome is ambiguous, re-read complete authoritative state; never blindly replay this batch.'
    ]
  };
}
