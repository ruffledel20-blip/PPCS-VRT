'use strict';

/**
 * PPCS progress configuration resolver — WP-01 pure source component.
 *
 * This helper accepts only normalized, trusted server-loaded assignment and
 * catalogue rows. The caller must derive hasChildren from the authoritative WBS
 * records and normalize all sheet dates to YYYY-MM-DD in the project time zone.
 *
 * It does not read/write Sheets, authorize users, create assignments, enforce
 * concurrent-write locks, calculate progress, or persist audit/history records.
 */

var PPCS_PROGRESS_CONFIG_RULES_VERSION = '0.1.0';

var PPCS_PROGRESS_CONFIG_SCOPES = Object.freeze({
  LEAF_DEFAULT: 'LEAF_DEFAULT',
  ROLLUP_DEFAULT: 'ROLLUP_DEFAULT',
  ENTITY_OVERRIDE: 'ENTITY_OVERRIDE'
});

function _ppcsProgressConfigNotResolved_(reason) {
  return {
    status: 'NOT_CALCULABLE',
    assignment: null,
    explanation: reason
  };
}

function _ppcsProgressConfigIsDate_(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  var parts = value.split('-');
  var year = Number(parts[0]);
  var month = Number(parts[1]);
  var day = Number(parts[2]);
  var date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
}

function _ppcsProgressConfigIsWithinPeriod_(row, reportingDate) {
  if (!_ppcsProgressConfigIsDate_(row.Effective_From)) return false;
  if (row.Effective_To !== '' && row.Effective_To !== null &&
      row.Effective_To !== undefined && !_ppcsProgressConfigIsDate_(row.Effective_To)) return false;
  if (row.Effective_To && row.Effective_To < row.Effective_From) return false;
  return row.Effective_From <= reportingDate &&
    (!row.Effective_To || reportingDate <= row.Effective_To);
}

function _ppcsProgressConfigExpectedCategory_(methodCode) {
  var code = String(methodCode || '').trim().toUpperCase();
  if (code === 'DURATION' || code === 'QUANTITY' || code === 'MANUAL_PERCENTAGE') return 'LEAF';
  if (code === 'MANUAL_WEIGHTED' || code === 'AUTOMATIC_WEIGHTED') return 'ROLLUP';
  return null;
}

function _ppcsProgressConfigValidateMethod_(assignment, catalogue, requiredScope) {
  if (!Array.isArray(catalogue)) return 'The method catalogue is unavailable.';
  var matches = [];
  for (var i = 0; i < catalogue.length; i++) {
    var method = catalogue[i] || {};
    if (method.Method_Code === assignment.Method_Code &&
        method.Formula_Version === assignment.Formula_Version) matches.push(method);
  }
  if (matches.length === 0) return 'The assigned method/formula version does not exist in the method catalogue.';
  if (matches.length > 1) return 'The method catalogue contains a duplicate method/formula version key.';

  var methodCategory = String(matches[0].Method_Category || '').trim().toUpperCase();
  var expectedCategory = _ppcsProgressConfigExpectedCategory_(assignment.Method_Code);
  if (!expectedCategory) return 'The assigned method is not supported.';
  if (methodCategory !== expectedCategory) {
    return 'The method catalogue category does not match the method family.';
  }
  if (expectedCategory !== requiredScope) {
    return 'The assigned method category is incompatible with the selected work-item shape.';
  }

  var basis = assignment.Weight_Basis === null || assignment.Weight_Basis === undefined
    ? '' : String(assignment.Weight_Basis).trim();
  var code = String(assignment.Method_Code).trim().toUpperCase();
  if (code === 'MANUAL_WEIGHTED' && basis !== 'Manual') {
    return 'Manual weighted roll-up requires Weight_Basis=Manual.';
  }
  if (code === 'AUTOMATIC_WEIGHTED' &&
      ['Duration', 'Quantity', 'Baseline_Budget', 'Explicit_Equal'].indexOf(basis) < 0) {
    return 'Automatic weighted roll-up requires an explicitly supported Weight_Basis.';
  }
  if (expectedCategory === 'LEAF' && basis) {
    return 'Leaf progress methods must not contain a roll-up Weight_Basis.';
  }
  return null;
}

/**
 * Resolves the effective progress method for a project or WBS item.
 *
 * input:
 *   projectId, entityType, entityId, reportingDate (YYYY-MM-DD),
 *   hasChildren (required for WBS items), assignments[], catalogue[].
 *
 * Project results use ROLLUP_DEFAULT. WBS items first use an exact
 * ENTITY_OVERRIDE, otherwise their server-derived leaf/roll-up default.
 *
 * @param {Object} input Trusted, normalized server-side records and shape.
 * @return {Object} RESOLVED assignment snapshot or NOT_CALCULABLE.
 */
function resolvePpcsProgressConfiguration(input) {
  if (!input || typeof input !== 'object') {
    return _ppcsProgressConfigNotResolved_('Progress configuration request is missing.');
  }
  if (typeof input.projectId !== 'string' || !input.projectId.trim()) {
    return _ppcsProgressConfigNotResolved_('A server-resolved Project_ID is required.');
  }
  if (!_ppcsProgressConfigIsDate_(input.reportingDate)) {
    return _ppcsProgressConfigNotResolved_('Reporting date must be a valid YYYY-MM-DD date.');
  }
  if (!Array.isArray(input.assignments) || !Array.isArray(input.catalogue)) {
    return _ppcsProgressConfigNotResolved_('Authoritative assignments and method catalogue rows are required.');
  }

  var entityType = String(input.entityType || '').trim();
  var isProject = entityType === 'Project';
  var allowedTypes = ['Module', 'Activity', 'Task', 'Sub_Task'];
  if (!isProject && allowedTypes.indexOf(entityType) < 0) {
    return _ppcsProgressConfigNotResolved_('Entity type is not supported for progress configuration.');
  }
  if (isProject) {
    if (input.entityId !== '' && input.entityId !== null && input.entityId !== undefined &&
        input.entityId !== input.projectId) {
      return _ppcsProgressConfigNotResolved_('Project result target must match its Project_ID.');
    }
  } else {
    if (typeof input.entityId !== 'string' || !input.entityId.trim()) {
      return _ppcsProgressConfigNotResolved_('A server-resolved WBS entity ID is required.');
    }
    if (typeof input.hasChildren !== 'boolean') {
      return _ppcsProgressConfigNotResolved_('The server-resolved immediate-child shape is required.');
    }
    if (entityType === 'Sub_Task' && input.hasChildren) {
      return _ppcsProgressConfigNotResolved_('A Sub-Task cannot be resolved as a parent with children.');
    }
  }

  var requiredScope = isProject ? 'ROLLUP_DEFAULT' :
    (input.hasChildren ? 'ROLLUP_DEFAULT' : 'LEAF_DEFAULT');

  function activeMatches(scope, targetType, targetId) {
    var found = [];
    for (var i = 0; i < input.assignments.length; i++) {
      var row = input.assignments[i] || {};
      if (row.Project_ID !== input.projectId ||
          row.Target_Type !== targetType ||
          (targetId === '' ? !(row.Target_ID === '' || row.Target_ID === null || row.Target_ID === undefined) : row.Target_ID !== targetId) ||
          row.Assignment_Scope !== scope ||
          row.Status !== 'Active') continue;
      if (!_ppcsProgressConfigIsDate_(row.Effective_From) ||
          (row.Effective_To !== '' && row.Effective_To !== null &&
           row.Effective_To !== undefined && !_ppcsProgressConfigIsDate_(row.Effective_To)) ||
          (row.Effective_To && row.Effective_To < row.Effective_From)) {
        return { invalid: true, rows: [] };
      }
      if (_ppcsProgressConfigIsWithinPeriod_(row, input.reportingDate)) found.push(row);
    }
    return { invalid: false, rows: found };
  }

  var selected = null;
  var selectedScope = requiredScope;
  if (!isProject) {
    var override = activeMatches('ENTITY_OVERRIDE', entityType, input.entityId);
    if (override.invalid) return _ppcsProgressConfigNotResolved_('An item override has an invalid effective date range.');
    if (override.rows.length > 1) return _ppcsProgressConfigNotResolved_('More than one active item override applies on the reporting date.');
    if (override.rows.length === 1) {
      selected = override.rows[0];
      selectedScope = 'ENTITY_OVERRIDE';
    }
  }

  if (!selected) {
    var defaults = activeMatches(requiredScope, 'Project', '');
    if (defaults.invalid) return _ppcsProgressConfigNotResolved_('A Project default has an invalid effective date range.');
    if (defaults.rows.length === 0) return _ppcsProgressConfigNotResolved_('No active ' + requiredScope + ' is effective on the reporting date.');
    if (defaults.rows.length > 1) return _ppcsProgressConfigNotResolved_('More than one active ' + requiredScope + ' applies on the reporting date.');
    selected = defaults.rows[0];
  }

  if (typeof selected.Assignment_ID !== 'string' || !selected.Assignment_ID.trim()) {
    return _ppcsProgressConfigNotResolved_('The selected assignment has no Assignment_ID.');
  }
  if (selected.Method_Code === null || selected.Method_Code === undefined ||
      !String(selected.Method_Code).trim() ||
      selected.Formula_Version === null || selected.Formula_Version === undefined ||
      !String(selected.Formula_Version).trim()) {
    return _ppcsProgressConfigNotResolved_('The selected assignment does not pin a method and formula version.');
  }
  if (typeof selected.Configuration_Version !== 'number' ||
      !isFinite(selected.Configuration_Version) ||
      selected.Configuration_Version < 1 ||
      Math.floor(selected.Configuration_Version) !== selected.Configuration_Version) {
    return _ppcsProgressConfigNotResolved_('Configuration_Version must be a positive whole number.');
  }

  var expectedCategory = requiredScope === 'LEAF_DEFAULT' ? 'LEAF' : 'ROLLUP';
  var methodError = _ppcsProgressConfigValidateMethod_(selected, input.catalogue, expectedCategory);
  if (methodError) return _ppcsProgressConfigNotResolved_(methodError);

  return {
    status: 'RESOLVED',
    assignment: {
      assignmentId: selected.Assignment_ID,
      projectId: selected.Project_ID,
      targetType: selected.Target_Type,
      targetId: selected.Target_ID || '',
      assignmentScope: selectedScope,
      methodCode: selected.Method_Code,
      formulaVersion: selected.Formula_Version,
      weightBasis: selected.Weight_Basis || '',
      configurationVersion: selected.Configuration_Version,
      effectiveFrom: selected.Effective_From,
      effectiveTo: selected.Effective_To || ''
    },
    explanation: selectedScope === 'ENTITY_OVERRIDE'
      ? 'Resolved the exact WBS-item override effective on the reporting date.'
      : 'Resolved the applicable Project default effective on the reporting date.'
  };
}
