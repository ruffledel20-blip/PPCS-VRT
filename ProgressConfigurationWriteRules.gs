'use strict';

/**
 * PPCS progress configuration write planner — WP-01 pure source component.
 *
 * Accepts proposed values and trusted, freshly loaded rows. It returns a
 * deterministic write plan only; it never writes Sheets or authorizes users.
 * The future service must authorize, acquire a lock, re-read all relevant rows
 * while locked, call this planner, persist the close + insert atomically as far
 * as the storage adapter permits, and append an audit event.
 */

var PPCS_PROGRESS_CONFIG_WRITE_RULES_VERSION = '0.1.0';

function _ppcsConfigWriteFailure_(reason) {
  return { status: 'REJECTED', plan: null, explanation: reason };
}

function _ppcsConfigWriteDate_(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  var p = value.split('-');
  var y = Number(p[0]), m = Number(p[1]), d = Number(p[2]);
  var date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d;
}

function _ppcsConfigWriteDayBefore_(dateText) {
  var p = dateText.split('-').map(Number);
  var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] - 1));
  return d.getUTCFullYear() + '-' +
    String(d.getUTCMonth() + 1).padStart(2, '0') + '-' +
    String(d.getUTCDate()).padStart(2, '0');
}

function _ppcsConfigWriteSameKey_(a, b) {
  return a.Project_ID === b.Project_ID &&
    a.Target_Type === b.Target_Type &&
    (a.Target_ID || '') === (b.Target_ID || '') &&
    a.Assignment_Scope === b.Assignment_Scope;
}

function _ppcsConfigWriteOverlap_(a, b) {
  var aEnd = a.Effective_To || '9999-12-31';
  var bEnd = b.Effective_To || '9999-12-31';
  return a.Effective_From <= bEnd && b.Effective_From <= aEnd;
}

/**
 * Plans a new progress configuration assignment.
 *
 * input.proposed must contain Assignment_ID, Project_ID, Target_Type,
 * Target_ID, Assignment_Scope, Method_Code, Formula_Version, Weight_Basis,
 * Effective_From, Effective_To, Configured_By, Configured_At and Change_Reason.
 * input.existingAssignments and input.catalogue are trusted server-loaded rows.
 * For ENTITY_OVERRIDE, input.targetHasChildren must be server-derived.
 * If replacing an overlapping active assignment, input.closeAssignmentId must
 * explicitly identify the one prior row to close.
 */
function planPpcsProgressConfigurationWrite(input) {
  if (!input || typeof input !== 'object' || !input.proposed) {
    return _ppcsConfigWriteFailure_('A proposed assignment and trusted context are required.');
  }
  var p = input.proposed;
  var existing = input.existingAssignments;
  var catalogue = input.catalogue;
  if (!Array.isArray(existing) || !Array.isArray(catalogue)) {
    return _ppcsConfigWriteFailure_('Authoritative assignment and method catalogue rows are required.');
  }

  var requiredText = ['Assignment_ID', 'Project_ID', 'Target_Type', 'Method_Code',
    'Formula_Version', 'Effective_From', 'Configured_By', 'Configured_At'];
  for (var r = 0; r < requiredText.length; r++) {
    if (typeof p[requiredText[r]] !== 'string' || !p[requiredText[r]].trim()) {
      return _ppcsConfigWriteFailure_(requiredText[r] + ' is required.');
    }
  }
  if (existing.some(function(row) { return row && row.Assignment_ID === p.Assignment_ID; })) {
    return _ppcsConfigWriteFailure_('Assignment_ID already exists; assignment IDs are immutable and cannot be reused.');
  }
  if (!_ppcsConfigWriteDate_(p.Effective_From) ||
      (p.Effective_To && !_ppcsConfigWriteDate_(p.Effective_To)) ||
      (p.Effective_To && p.Effective_To < p.Effective_From)) {
    return _ppcsConfigWriteFailure_('The inclusive effective date range is invalid.');
  }

  var targetId = p.Target_ID === null || p.Target_ID === undefined ? '' : p.Target_ID;
  var scope = p.Assignment_Scope;
  var projectTarget = p.Target_Type === 'Project';
  var allowedTypes = ['Project', 'Module', 'Activity', 'Task', 'Sub_Task'];
  if (allowedTypes.indexOf(p.Target_Type) < 0) {
    return _ppcsConfigWriteFailure_('Target_Type is not supported.');
  }
  if (projectTarget) {
    if (targetId !== '' || (scope !== 'LEAF_DEFAULT' && scope !== 'ROLLUP_DEFAULT')) {
      return _ppcsConfigWriteFailure_('Project defaults require a blank Target_ID and LEAF_DEFAULT or ROLLUP_DEFAULT scope.');
    }
  } else {
    if (typeof targetId !== 'string' || !targetId.trim() || scope !== 'ENTITY_OVERRIDE') {
      return _ppcsConfigWriteFailure_('WBS assignments require an exact Target_ID and ENTITY_OVERRIDE scope.');
    }
    if (typeof input.targetHasChildren !== 'boolean') {
      return _ppcsConfigWriteFailure_('The server-derived target child shape is required for an item override.');
    }
    if (p.Target_Type === 'Sub_Task' && input.targetHasChildren) {
      return _ppcsConfigWriteFailure_('A Sub-Task cannot be configured as a parent with children.');
    }
  }

  var normalized = Object.assign({}, p, { Target_ID: targetId, Status: 'Active' });
  var expectedCategory = projectTarget
    ? (scope === 'LEAF_DEFAULT' ? 'LEAF' : 'ROLLUP')
    : (input.targetHasChildren ? 'ROLLUP' : 'LEAF');
  if (typeof _ppcsProgressConfigValidateMethod_ !== 'function') {
    return _ppcsConfigWriteFailure_('The progress resolver helper must be loaded with the write planner.');
  }
  var methodError = _ppcsProgressConfigValidateMethod_(normalized, catalogue, expectedCategory);
  if (methodError) return _ppcsConfigWriteFailure_(methodError);

  var methodRows = catalogue.filter(function(row) {
    return row && row.Method_Code === normalized.Method_Code &&
      row.Formula_Version === normalized.Formula_Version;
  });
  if (methodRows.length !== 1 || methodRows[0].Is_Active !== true) {
    return _ppcsConfigWriteFailure_('A new assignment must use one existing active method/formula version.');
  }

  var sameKey = [];
  var versionSet = Object.create(null);
  var maxVersion = 0;
  var ids = Object.create(null);
  for (var i = 0; i < existing.length; i++) {
    var row = existing[i] || {};
    if (row.Assignment_ID) {
      if (ids[row.Assignment_ID]) return _ppcsConfigWriteFailure_('Existing assignment rows contain duplicate Assignment_ID values.');
      ids[row.Assignment_ID] = true;
    }
    if (!_ppcsConfigWriteSameKey_(row, normalized)) continue;
    if (typeof row.Configuration_Version !== 'number' ||
        !isFinite(row.Configuration_Version) || row.Configuration_Version < 1 ||
        Math.floor(row.Configuration_Version) !== row.Configuration_Version) {
      return _ppcsConfigWriteFailure_('An existing configuration version for this key is invalid.');
    }
    if (versionSet[row.Configuration_Version]) {
      return _ppcsConfigWriteFailure_('Existing configuration versions are duplicated for this exact target/scope key.');
    }
    versionSet[row.Configuration_Version] = true;
    maxVersion = Math.max(maxVersion, row.Configuration_Version);
    if (row.Status === 'Active') {
      if (!_ppcsConfigWriteDate_(row.Effective_From) ||
          (row.Effective_To && !_ppcsConfigWriteDate_(row.Effective_To)) ||
          (row.Effective_To && row.Effective_To < row.Effective_From)) {
        return _ppcsConfigWriteFailure_('An existing active assignment has an invalid effective period.');
      }
      sameKey.push(row);
    }
  }

  normalized.Configuration_Version = maxVersion + 1;
  var overlaps = sameKey.filter(function(row) {
    return _ppcsConfigWriteOverlap_(row, normalized);
  });
  var closures = [];
  if (overlaps.length) {
    if (!input.closeAssignmentId) {
      return _ppcsConfigWriteFailure_('The proposed period overlaps an active assignment. Explicitly identify the prior assignment to close.');
    }
    if (overlaps.length !== 1 || overlaps[0].Assignment_ID !== input.closeAssignmentId) {
      return _ppcsConfigWriteFailure_('The explicit close target does not uniquely resolve all overlapping active assignments.');
    }
    var prior = overlaps[0];
    if (normalized.Effective_From <= prior.Effective_From) {
      return _ppcsConfigWriteFailure_('A replacement cannot begin on or before the prior assignment start; retroactive replacement needs a separately approved correction process.');
    }
    var closeDate = _ppcsConfigWriteDayBefore_(normalized.Effective_From);
    if (prior.Effective_To && prior.Effective_To < closeDate) {
      return _ppcsConfigWriteFailure_('The identified prior assignment already ends before the proposed replacement date.');
    }
    closures.push({
      Assignment_ID: prior.Assignment_ID,
      expectedPreviousEffective_To: prior.Effective_To || '',
      newEffective_To: closeDate
    });
  }

  if (input.closeAssignmentId && overlaps.length === 0) {
    return _ppcsConfigWriteFailure_('A close target was supplied, but no active assignment overlaps the proposed period.');
  }

  var latest = null;
  for (var j = 0; j < existing.length; j++) {
    var candidate = existing[j] || {};
    if (_ppcsConfigWriteSameKey_(candidate, normalized) &&
        (!latest || candidate.Configuration_Version > latest.Configuration_Version)) latest = candidate;
  }
  var changed = latest && (
    latest.Method_Code !== normalized.Method_Code ||
    latest.Formula_Version !== normalized.Formula_Version ||
    (latest.Weight_Basis || '') !== (normalized.Weight_Basis || '')
  );
  if (changed && (typeof normalized.Change_Reason !== 'string' || !normalized.Change_Reason.trim())) {
    return _ppcsConfigWriteFailure_('Change_Reason is required when the method, formula version or weighting basis changes.');
  }

  normalized.Target_ID = targetId;
  return {
    status: 'PLANNED',
    plan: {
      assignmentToInsert: normalized,
      assignmentsToClose: closures,
      versionKey: {
        Project_ID: normalized.Project_ID,
        Target_Type: normalized.Target_Type,
        Target_ID: normalized.Target_ID,
        Assignment_Scope: normalized.Assignment_Scope
      },
      nextConfigurationVersion: normalized.Configuration_Version,
      requiresLockAndFreshRead: true,
      requiresAuditEvent: true
    },
    explanation: 'A new immutable assignment version is planned. No data has been written.'
  };
}
