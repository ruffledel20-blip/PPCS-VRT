/**
 * PPCS DEC-031 WBS sibling sequence rules.
 *
 * Pure validation/planning only. The caller MUST authenticate and authorize
 * first, load authoritative rows, acquire a suitable lock, re-read the rows
 * while locked, call these helpers, and apply the returned updates in one
 * bounded batch write. Append audit history in the same protected operation.
 * Never accept parent IDs, existing rows or sibling lists from the browser.
 *
 * Supported hierarchy: Project -> Module -> Activity -> Task -> Sub-Task.
 */
var PPCS_WBS_SEQUENCE_CONFIG_ = {
  Module: { id: 'Module_ID', parent: 'Project_ID' },
  Activity: { id: 'Activity_ID', parent: 'Module_ID' },
  Task: { id: 'Task_ID', parent: 'Activity_ID' },
  Sub_Task: { id: 'Sub_Task_ID', parent: 'Task_ID' }
};

/** Validate one create/update candidate against authoritative sibling rows. */
function PPCS_validateWbsSequence_(entityType, candidate, existingRows) {
  var cfg = PPCS_WBS_SEQUENCE_CONFIG_[entityType];
  if (!cfg) return PPCS_wbsSequenceFailure_('INVALID_ENTITY_TYPE', 'Entity type must be Module, Activity, Task or Sub_Task.');
  if (!candidate || typeof candidate !== 'object' || !Array.isArray(existingRows)) {
    return PPCS_wbsSequenceFailure_('INVALID_INPUT', 'Candidate and authoritative existing-row array are required.');
  }
  var id = candidate[cfg.id];
  var parentId = candidate[cfg.parent];
  var seq = candidate.Sequence_No;
  if (typeof id !== 'string' || !id.trim()) return PPCS_wbsSequenceFailure_('INVALID_RECORD_ID', cfg.id + ' is required.');
  if (typeof parentId !== 'string' || !parentId.trim()) return PPCS_wbsSequenceFailure_('INVALID_PARENT_ID', cfg.parent + ' is required.');
  if (typeof seq !== 'number' || !isFinite(seq) || Math.floor(seq) !== seq || seq < 0) {
    return PPCS_wbsSequenceFailure_('INVALID_SEQUENCE_NO', 'Sequence_No must be a non-negative whole number.');
  }

  var seenIds = {};
  var seenSeq = {};
  for (var i = 0; i < existingRows.length; i++) {
    var row = existingRows[i];
    if (!row || typeof row !== 'object') return PPCS_wbsSequenceFailure_('INVALID_EXISTING_ROW', 'Existing sibling data contains an invalid row.');
    var existingId = row[cfg.id];
    if (typeof existingId !== 'string' || !existingId.trim()) return PPCS_wbsSequenceFailure_('INVALID_EXISTING_ID', 'Existing row is missing ' + cfg.id + '.');
    if (seenIds[existingId]) return PPCS_wbsSequenceFailure_('DUPLICATE_EXISTING_ID', 'Existing sibling rows contain duplicate record IDs.');
    seenIds[existingId] = true;
    if (row[cfg.parent] !== parentId) continue;
    if (typeof row.Sequence_No !== 'number' || !isFinite(row.Sequence_No) ||
        Math.floor(row.Sequence_No) !== row.Sequence_No || row.Sequence_No < 0) {
      return PPCS_wbsSequenceFailure_('INVALID_EXISTING_SEQUENCE', 'An existing sibling has an invalid Sequence_No; reconcile it before proceeding.');
    }
    if (existingId === id) continue;
    var key = String(row.Sequence_No);
    if (seenSeq[key]) return PPCS_wbsSequenceFailure_('EXISTING_SIBLING_DUPLICATE', 'Existing sibling data already contains duplicate Sequence_No values.');
    seenSeq[key] = true;
    if (row.Sequence_No === seq) return PPCS_wbsSequenceFailure_('SIBLING_SEQUENCE_CONFLICT', 'Another record under this same parent already uses this Sequence_No.');
  }
  return {
    valid: true,
    code: 'WBS_SEQUENCE_VALID',
    Entity_Type: entityType,
    Record_ID: id,
    Parent_ID: parentId,
    Sequence_No: seq
  };
}

/**
 * Plan a complete sibling reorder. The requested ordered IDs must exactly
 * match the authoritative sibling set. New values are 0..n-1. This returns a
 * write plan only; it never writes or changes record IDs/baseline snapshots.
 */
function PPCS_planWbsSiblingReorder_(entityType, parentId, siblingRows, orderedRecordIds) {
  var cfg = PPCS_WBS_SEQUENCE_CONFIG_[entityType];
  if (!cfg) return PPCS_wbsSequenceFailure_('INVALID_ENTITY_TYPE', 'Entity type must be Module, Activity, Task or Sub_Task.');
  if (typeof parentId !== 'string' || !parentId.trim()) return PPCS_wbsSequenceFailure_('INVALID_PARENT_ID', 'A valid parent ID is required.');
  if (!Array.isArray(siblingRows) || !Array.isArray(orderedRecordIds) || !siblingRows.length) {
    return PPCS_wbsSequenceFailure_('INVALID_REORDER_INPUT', 'A non-empty authoritative sibling set and ordered ID list are required.');
  }
  if (siblingRows.length !== orderedRecordIds.length) return PPCS_wbsSequenceFailure_('INCOMPLETE_REORDER', 'The new order must include every existing sibling exactly once.');
  var rowsById = {};
  for (var i = 0; i < siblingRows.length; i++) {
    var row = siblingRows[i];
    if (!row || row[cfg.parent] !== parentId) return PPCS_wbsSequenceFailure_('PARENT_SCOPE_MISMATCH', 'Every row must belong to the selected immediate parent.');
    var id = row[cfg.id];
    if (typeof id !== 'string' || !id.trim() || rowsById[id]) return PPCS_wbsSequenceFailure_('INVALID_OR_DUPLICATE_RECORD_ID', 'Sibling record IDs must be present and unique.');
    if (typeof row.Sequence_No !== 'number' || !isFinite(row.Sequence_No) ||
        Math.floor(row.Sequence_No) !== row.Sequence_No || row.Sequence_No < 0) {
      return PPCS_wbsSequenceFailure_('INVALID_EXISTING_SEQUENCE', 'Existing sibling rows must have valid non-negative whole-number Sequence_No values.');
    }
    rowsById[id] = row;
  }
  var seen = {};
  var updates = [];
  for (var j = 0; j < orderedRecordIds.length; j++) {
    var requestedId = orderedRecordIds[j];
    if (typeof requestedId !== 'string' || !rowsById[requestedId] || seen[requestedId]) {
      return PPCS_wbsSequenceFailure_('ORDER_ID_SET_MISMATCH', 'New order must contain each existing sibling ID exactly once and no others.');
    }
    seen[requestedId] = true;
    updates.push({
      Record_ID: requestedId,
      Sequence_No: j
    });
  }
  return {
    valid: true,
    code: 'WBS_REORDER_PLAN_VALID',
    Entity_Type: entityType,
    Parent_ID: parentId,
    updates: updates,
    preservesRecordIDs: true,
    modifiesApprovedBaselineSnapshots: false,
    requiresServerLockAndBatchWrite: true,
    requiresAuditEvent: true
  };
}

function PPCS_wbsSequenceFailure_(code, message) {
  return { valid: false, code: code, message: message };
}
