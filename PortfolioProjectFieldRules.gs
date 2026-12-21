/**
 * PPCS WP-01 server-owned field specifications for Portfolios and Projects.
 *
 * This file composes the generic record-shape helper. It validates only
 * documented field presence, scalar types, exact enum values and the
 * Project Start_Date / Finish_Date ordering rule.
 *
 * It does not validate record-ID uniqueness, Portfolio/Project foreign keys,
 * active user references, Project Manager membership/permissions, project-code
 * uniqueness, workflow transitions, authorization, locking, persistence or
 * audit. Those checks belong to separate trusted services.
 *
 * Optional fields should be omitted when no value is supplied. This schema
 * does not silently convert empty strings to null or to missing values.
 */

var PPCS_PORTFOLIO_FIELD_RULES_ = {
  Portfolio_ID: { type: 'id', required: true },
  Portfolio_Name: { type: 'string', required: true },
  Owner_User_ID: { type: 'id', required: true },
  Status: {
    type: 'enum',
    required: true,
    values: ['Draft', 'Active', 'On Hold', 'Closed', 'Archived']
  }
};

var PPCS_PROJECT_FIELD_RULES_ = {
  Project_ID: { type: 'id', required: true },
  Portfolio_ID: { type: 'id', required: true },
  Project_Code: { type: 'string', required: true },
  Project_Name: { type: 'string', required: true },
  Client_Reference: { type: 'string', required: false },
  Start_Date: { type: 'date', required: false },
  Finish_Date: { type: 'date', required: false },
  Status: {
    type: 'enum',
    required: true,
    values: ['Proposed', 'Active', 'On Hold', 'Completed', 'Cancelled', 'Archived']
  },
  Project_Manager_User_ID: { type: 'id', required: false },
  Description: { type: 'string', required: false }
};

/** Validate the complete candidate shape for one Portfolio record. */
function PPCS_validatePortfolioFieldShape_(candidate) {
  return PPCS_validateRecordShape_(candidate, PPCS_PORTFOLIO_FIELD_RULES_);
}

/**
 * Validate the complete candidate shape for one Project record, including
 * the documented Start_Date <= Finish_Date cross-field rule.
 */
function PPCS_validateProjectFieldShape_(candidate) {
  var shape = PPCS_validateRecordShape_(candidate, PPCS_PROJECT_FIELD_RULES_);
  if (!shape.valid) return shape;

  var hasStart = Object.prototype.hasOwnProperty.call(candidate, 'Start_Date');
  var hasFinish = Object.prototype.hasOwnProperty.call(candidate, 'Finish_Date');
  if (!hasStart || !hasFinish) return shape;

  var start = candidate.Start_Date;
  var finish = candidate.Finish_Date;
  var startIsDate = Object.prototype.toString.call(start) === '[object Date]';
  var finishIsDate = Object.prototype.toString.call(finish) === '[object Date]';

  if (typeof start === 'string' && typeof finish === 'string') {
    if (start > finish) {
      return PPCS_projectFieldShapeFailure_(
        'PROJECT_DATE_ORDER_INVALID',
        'Start_Date',
        'Start_Date must not be after Finish_Date.'
      );
    }
    return shape;
  }

  if (startIsDate && finishIsDate) {
    if (PPCS_projectDateKey_(start) > PPCS_projectDateKey_(finish)) {
      return PPCS_projectFieldShapeFailure_(
        'PROJECT_DATE_ORDER_INVALID',
        'Start_Date',
        'Start_Date must not be after Finish_Date.'
      );
    }
    return shape;
  }

  return PPCS_projectFieldShapeFailure_(
    'PROJECT_DATE_REPRESENTATION_MISMATCH',
    'Start_Date',
    'Start_Date and Finish_Date must use the same date representation.'
  );
}

function PPCS_projectFieldShapeFailure_(code, field, message) {
  return {
    valid: false,
    code: code,
    errors: [{ field: field, code: code, message: message }]
  };
}

/**
 * Compare Date objects as date-only values using their runtime-local calendar
 * components. Callers must normalize Sheet dates consistently before use.
 */
function PPCS_projectDateKey_(value) {
  return value.getFullYear() * 10000 +
    (value.getMonth() + 1) * 100 +
    value.getDate();
}
