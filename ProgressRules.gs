'use strict';

/**
 * PPCS progress calculation rules — WP-01 source component.
 *
 * Pure calculation helpers only. They do not read/write Sheets, authorize users,
 * approve observations, select configurations, calculate project-calendar dates,
 * persist snapshots, or append audit history.
 *
 * Inputs must be loaded and validated by a trusted server service. In particular,
 * elapsed working days, approved quantity, comparable units, approved baseline
 * budgets and child results must never be trusted from browser-supplied values.
 *
 * Policy choices that remain unapproved in PROGRESS_CALCULATION_FRAMEWORK.md
 * are deliberately not implemented here (for example parent direct override
 * and quantity review workflow).
 */

var PPCS_PROGRESS_RULES_VERSION = '0.1.0';

var PPCS_PROGRESS_METHODS = Object.freeze({
  DURATION: 'DURATION',
  QUANTITY: 'QUANTITY',
  MANUAL_PERCENTAGE: 'MANUAL_PERCENTAGE',
  MANUAL_WEIGHTED: 'MANUAL_WEIGHTED',
  AUTOMATIC_WEIGHTED: 'AUTOMATIC_WEIGHTED'
});

var PPCS_PROGRESS_WEIGHT_BASES = Object.freeze({
  DURATION: 'Duration',
  QUANTITY: 'Quantity',
  BASELINE_BUDGET: 'Baseline_Budget',
  EXPLICIT_EQUAL: 'Explicit_Equal'
});

/**
 * Creates a consistent Not calculable result.
 * @param {string} reason
 * @return {Object}
 * @private
 */
function _ppcsProgressNotCalculable_(reason) {
  return {
    status: 'NOT_CALCULABLE',
    percentage: null,
    explanation: reason
  };
}

/**
 * Checks that a value is a finite number.
 * @param {*} value
 * @return {boolean}
 * @private
 */
function _ppcsProgressIsFiniteNumber_(value) {
  return typeof value === 'number' && isFinite(value);
}

/**
 * Calculates duration-based progress from trusted working-day counts.
 *
 * Calendar date arithmetic is intentionally handled by the scheduling/calendar
 * service. This function accepts only the resulting elapsed/planned day counts.
 *
 * @param {Object} input
 * @return {Object}
 */
function calculatePpcsDurationProgress(input) {
  if (!input || typeof input !== 'object') {
    return _ppcsProgressNotCalculable_('Duration inputs are missing.');
  }

  var planned = input.plannedWorkingDays;
  var elapsed = input.elapsedWorkingDays;

  if (!_ppcsProgressIsFiniteNumber_(planned) || planned <= 0 || Math.floor(planned) !== planned) {
    return _ppcsProgressNotCalculable_('Planned working duration must be a positive whole number of working days.');
  }
  if (!_ppcsProgressIsFiniteNumber_(elapsed) || elapsed < 0 || Math.floor(elapsed) !== elapsed) {
    return _ppcsProgressNotCalculable_('Elapsed working duration must be a non-negative whole number of working days.');
  }

  var raw = elapsed / planned * 100;
  return {
    status: 'CALCULATED',
    percentage: Math.min(100, raw),
    rawPercentage: raw,
    overrunWorkingDays: Math.max(0, elapsed - planned),
    isCapped: raw > 100,
    method: PPCS_PROGRESS_METHODS.DURATION,
    explanation: raw > 100
      ? 'Time consumed exceeds planned working duration; displayed progress is capped at 100% and does not confirm physical completion.'
      : 'Calculated from elapsed working duration divided by planned working duration.'
  };
}

/**
 * Calculates quantity-based progress from validated, accepted quantities.
 * @param {Object} input
 * @return {Object}
 */
function calculatePpcsQuantityProgress(input) {
  if (!input || typeof input !== 'object') {
    return _ppcsProgressNotCalculable_('Quantity inputs are missing.');
  }

  var planned = input.plannedQuantity;
  var completed = input.acceptedCompletedQuantity;
  var plannedUnit = input.plannedUnit;
  var completedUnit = input.completedUnit;

  if (!_ppcsProgressIsFiniteNumber_(planned) || planned <= 0) {
    return _ppcsProgressNotCalculable_('Planned quantity must be greater than zero.');
  }
  if (!_ppcsProgressIsFiniteNumber_(completed) || completed < 0) {
    return _ppcsProgressNotCalculable_('Accepted completed quantity must be non-negative.');
  }
  if (typeof plannedUnit !== 'string' || !plannedUnit.trim() ||
      typeof completedUnit !== 'string' || !completedUnit.trim() ||
      plannedUnit.trim().toLowerCase() !== completedUnit.trim().toLowerCase()) {
    return _ppcsProgressNotCalculable_('Planned and completed quantities must use the same defined unit.');
  }

  var raw = completed / planned * 100;
  var overrun = Math.max(0, completed - planned);
  return {
    status: 'CALCULATED',
    percentage: Math.min(100, raw),
    rawPercentage: raw,
    overrunQuantity: overrun,
    unit: plannedUnit.trim(),
    isCapped: raw > 100,
    method: PPCS_PROGRESS_METHODS.QUANTITY,
    explanation: overrun > 0
      ? 'Accepted quantity exceeds planned quantity; actual overrun is retained and displayed progress is capped at 100%.'
      : 'Calculated from accepted completed quantity divided by planned quantity.'
  };
}

/**
 * Validates and returns a manually entered percentage.
 * Authorization and observation workflow checks belong to the calling service.
 * @param {*} value
 * @return {Object}
 */
function calculatePpcsManualPercentage(value) {
  if (!_ppcsProgressIsFiniteNumber_(value) || value < 0 || value > 100) {
    return _ppcsProgressNotCalculable_('Manual percentage must be a finite number from 0 to 100.');
  }
  return {
    status: 'CALCULATED',
    percentage: value,
    method: PPCS_PROGRESS_METHODS.MANUAL_PERCENTAGE,
    explanation: 'Validated manually entered percentage. The calling service must verify the actor and observation workflow.'
  };
}

/**
 * Calculates a parent result from immediate children and supplied positive weights.
 * Each child must already have a valid server-calculated percentage.
 * @param {Array<Object>} children
 * @return {Object}
 */
function calculatePpcsManualWeightedProgress(children) {
  if (!Array.isArray(children) || children.length === 0) {
    return _ppcsProgressNotCalculable_('At least one immediate child is required for a weighted roll-up.');
  }

  var weightedTotal = 0;
  var totalWeight = 0;
  var snapshot = [];
  var seenChildIds = {};

  for (var i = 0; i < children.length; i++) {
    var child = children[i] || {};
    if (typeof child.id !== 'string' || !child.id.trim()) {
      return _ppcsProgressNotCalculable_('Every child must have a server-resolved record ID.');
    }
    if (Object.prototype.hasOwnProperty.call(seenChildIds, child.id)) {
      return _ppcsProgressNotCalculable_('Duplicate child IDs were supplied to the roll-up.');
    }
    seenChildIds[child.id] = true;
    if (!_ppcsProgressIsFiniteNumber_(child.percentage) ||
        child.percentage < 0 || child.percentage > 100) {
      return _ppcsProgressNotCalculable_('Child ' + child.id + ' has no valid calculated progress.');
    }
    if (!_ppcsProgressIsFiniteNumber_(child.weight) || child.weight <= 0) {
      return _ppcsProgressNotCalculable_('Child ' + child.id + ' must have a positive manual weight.');
    }

    weightedTotal += child.percentage * child.weight;
    totalWeight += child.weight;
    snapshot.push({
      id: child.id,
      percentage: child.percentage,
      weight: child.weight
    });
  }

  if (!_ppcsProgressIsFiniteNumber_(totalWeight) || totalWeight <= 0) {
    return _ppcsProgressNotCalculable_('The total child weight must be positive.');
  }

  return {
    status: 'CALCULATED',
    percentage: weightedTotal / totalWeight,
    method: PPCS_PROGRESS_METHODS.MANUAL_WEIGHTED,
    weightBasis: 'Manual',
    totalWeight: totalWeight,
    childSnapshot: snapshot,
    explanation: 'Calculated from the immediate children using their explicitly assigned positive weights.'
  };
}

/**
 * Derives positive automatic weights using one explicitly selected basis.
 *
 * Required child fields:
 * Duration: plannedWorkingDays
 * Quantity: plannedQuantity + quantityUnit
 * Baseline_Budget: approvedBaselineBudget + currency
 * Explicit_Equal: no numeric basis; selection itself must be explicit
 *
 * @param {Array<Object>} children
 * @param {string} basis
 * @return {Object}
 */
function derivePpcsAutomaticProgressWeights(children, basis) {
  if (!Array.isArray(children) || children.length === 0) {
    return _ppcsProgressNotCalculable_('At least one immediate child is required for automatic weighting.');
  }

  var supported = [
    PPCS_PROGRESS_WEIGHT_BASES.DURATION,
    PPCS_PROGRESS_WEIGHT_BASES.QUANTITY,
    PPCS_PROGRESS_WEIGHT_BASES.BASELINE_BUDGET,
    PPCS_PROGRESS_WEIGHT_BASES.EXPLICIT_EQUAL
  ];
  if (supported.indexOf(basis) === -1) {
    return _ppcsProgressNotCalculable_('An explicit supported automatic weighting basis must be selected.');
  }

  var weights = [];
  var total = 0;
  var commonUnit = null;
  var commonCurrency = null;
  var seenChildIds = {};

  for (var i = 0; i < children.length; i++) {
    var child = children[i] || {};
    if (typeof child.id !== 'string' || !child.id.trim()) {
      return _ppcsProgressNotCalculable_('Every child must have a server-resolved record ID.');
    }
    if (Object.prototype.hasOwnProperty.call(seenChildIds, child.id)) {
      return _ppcsProgressNotCalculable_('Duplicate child IDs were supplied to the roll-up.');
    }
    seenChildIds[child.id] = true;

    var value;
    if (basis === PPCS_PROGRESS_WEIGHT_BASES.DURATION) {
      value = child.plannedWorkingDays;
      if (!_ppcsProgressIsFiniteNumber_(value) || value <= 0) {
        return _ppcsProgressNotCalculable_('Child ' + child.id + ' has no positive planned working duration.');
      }
    } else if (basis === PPCS_PROGRESS_WEIGHT_BASES.QUANTITY) {
      value = child.plannedQuantity;
      if (!_ppcsProgressIsFiniteNumber_(value) || value <= 0 ||
          typeof child.quantityUnit !== 'string' || !child.quantityUnit.trim()) {
        return _ppcsProgressNotCalculable_('Child ' + child.id + ' has no valid planned quantity and unit.');
      }
      var unit = child.quantityUnit.trim().toLowerCase();
      if (commonUnit === null) commonUnit = unit;
      if (unit !== commonUnit) {
        return _ppcsProgressNotCalculable_('Automatic quantity weights require every child to use the same comparable unit.');
      }
    } else if (basis === PPCS_PROGRESS_WEIGHT_BASES.BASELINE_BUDGET) {
      value = child.approvedBaselineBudget;
      if (!_ppcsProgressIsFiniteNumber_(value) || value <= 0 ||
          typeof child.currency !== 'string' || !child.currency.trim()) {
        return _ppcsProgressNotCalculable_('Child ' + child.id + ' has no positive approved baseline budget and currency.');
      }
      var currency = child.currency.trim().toUpperCase();
      if (commonCurrency === null) commonCurrency = currency;
      if (currency !== commonCurrency) {
        return _ppcsProgressNotCalculable_('Automatic budget weights require one consistent currency.');
      }
    } else {
      value = 1;
    }

    weights.push({ id: child.id, weight: value });
    total += value;
  }

  if (!_ppcsProgressIsFiniteNumber_(total) || total <= 0) {
    return _ppcsProgressNotCalculable_('The selected weighting basis has no positive total.');
  }

  var normalized = weights.map(function (item) {
    return {
      id: item.id,
      sourceValue: item.weight,
      weight: item.weight / total * 100
    };
  });

  return {
    status: 'CALCULATED',
    weightBasis: basis,
    totalBasisValue: total,
    weights: normalized,
    explanation: basis === PPCS_PROGRESS_WEIGHT_BASES.EXPLICIT_EQUAL
      ? 'Equal weights were used because Explicit Equal was selected; equal weighting was not chosen as a fallback.'
      : 'Weights were derived from the explicitly selected comparable basis.'
  };
}

/**
 * Calculates a parent using automatically derived weights.
 * @param {Array<Object>} children
 * @param {string} basis
 * @return {Object}
 */
function calculatePpcsAutomaticWeightedProgress(children, basis) {
  if (!Array.isArray(children) || children.length === 0) {
    return _ppcsProgressNotCalculable_('At least one immediate child is required for automatic weighting.');
  }

  var derived = derivePpcsAutomaticProgressWeights(children, basis);
  if (derived.status !== 'CALCULATED') return derived;

  var byId = {};
  for (var i = 0; i < children.length; i++) {
    var child = children[i] || {};
    if (typeof child.id !== 'string' || !child.id.trim()) {
      return _ppcsProgressNotCalculable_('Every child must have a server-resolved record ID.');
    }
    if (Object.prototype.hasOwnProperty.call(byId, child.id)) {
      return _ppcsProgressNotCalculable_('Duplicate child IDs were supplied to the roll-up.');
    }
    byId[child.id] = child;
  }

  var weightedTotal = 0;
  var snapshot = [];
  for (var j = 0; j < derived.weights.length; j++) {
    var item = derived.weights[j];
    var record = byId[item.id];
    if (!_ppcsProgressIsFiniteNumber_(record.percentage) ||
        record.percentage < 0 || record.percentage > 100) {
      return _ppcsProgressNotCalculable_('Child ' + item.id + ' has no valid calculated progress.');
    }
    weightedTotal += record.percentage * item.weight;
    snapshot.push({
      id: item.id,
      percentage: record.percentage,
      sourceWeightValue: item.sourceValue,
      normalizedWeight: item.weight
    });
  }

  return {
    status: 'CALCULATED',
    percentage: weightedTotal / 100,
    method: PPCS_PROGRESS_METHODS.AUTOMATIC_WEIGHTED,
    weightBasis: basis,
    childSnapshot: snapshot,
    explanation: derived.explanation
  };
}
