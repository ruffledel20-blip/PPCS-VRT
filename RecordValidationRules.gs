/**
 * PPCS WP-01 generic record-shape validation rules.
 *
 * Pure validation only. This helper does not load trusted records, authorize
 * actors, validate foreign keys or cross-row uniqueness, acquire locks, write
 * Sheets, generate IDs, normalize values, or append audit events.
 *
 * The caller supplies a server-owned field specification. Never accept the
 * field specification or trusted record context from the browser.
 *
 * Supported field rule:
 * {
 *   type: 'string'|'id'|'number'|'boolean'|'enum'|'date'|'timestamp'|'array'|'object',
 *   required: true|false,       // mandatory in every field specification
 *   nullable: true|false,       // optional; defaults to false
 *   allowBlank: true|false,     // string/id only; defaults to false
 *   minLength: number,          // string/id only; non-negative integer
 *   maxLength: number,          // string/id only; non-negative integer
 *   min: number,                // number only
 *   max: number,                // number only
 *   integer: true|false,        // number only; defaults to false
 *   values: string[]            // enum only; non-empty unique strings
 * }
 *
 * No coercion or trimming is performed. Blank string detection uses trim()
 * only to decide whether a supplied string is blank; the original value is
 * not changed.
 */

var PPCS_RECORD_FIELD_TYPES_ = {
  string: true,
  id: true,
  number: true,
  boolean: true,
  enum: true,
  date: true,
  timestamp: true,
  array: true,
  object: true
};

var PPCS_RECORD_RULE_KEYS_ = {
  type: true,
  required: true,
  nullable: true,
  allowBlank: true,
  minLength: true,
  maxLength: true,
  min: true,
  max: true,
  integer: true,
  values: true
};

/**
 * Validate a record against a trusted, explicit field specification.
 *
 * @param {*} record Candidate record object.
 * @param {*} fieldRules Server-owned map of field names to rule descriptors.
 * @return {{valid:boolean, code:string, errors:Array<Object>}}
 */
function PPCS_validateRecordShape_(record, fieldRules) {
  if (!PPCS_isRecordPlainObject_(record)) {
    return PPCS_recordValidationFailure_('INVALID_RECORD', null, 'Record must be a plain object.');
  }
  if (!PPCS_isRecordPlainObject_(fieldRules) || Object.keys(fieldRules).length === 0) {
    return PPCS_recordValidationFailure_('INVALID_SCHEMA', null, 'A non-empty server-owned field specification is required.');
  }

  var schemaError = PPCS_validateRecordSchema_(fieldRules);
  if (schemaError) return schemaError;

  var errors = [];
  var allowed = Object.create(null);
  var fieldNames = Object.keys(fieldRules);

  for (var i = 0; i < fieldNames.length; i++) {
    var fieldName = fieldNames[i];
    allowed[fieldName] = true;
    var rule = fieldRules[fieldName];
    var present = Object.prototype.hasOwnProperty.call(record, fieldName);
    var value = present ? record[fieldName] : undefined;

    if (!present) {
      if (rule.required) {
        errors.push(PPCS_recordFieldError_(fieldName, 'REQUIRED_FIELD_MISSING', 'Required field is missing.'));
      }
      continue;
    }

    if (value === null) {
      if (!rule.nullable) {
        errors.push(PPCS_recordFieldError_(fieldName, 'NULL_NOT_ALLOWED', 'Null is not allowed for this field.'));
      }
      continue;
    }

    if (typeof value === 'string' && value.trim() === '' &&
        (rule.type === 'string' || rule.type === 'id' || rule.type === 'enum') &&
        !rule.allowBlank) {
      errors.push(PPCS_recordFieldError_(fieldName, 'BLANK_NOT_ALLOWED', 'Blank text is not allowed for this field.'));
      continue;
    }

    var valueError = PPCS_validateRecordFieldValue_(fieldName, value, rule);
    if (valueError) errors.push(valueError);
  }

  var suppliedNames = Object.keys(record);
  for (var j = 0; j < suppliedNames.length; j++) {
    if (!Object.prototype.hasOwnProperty.call(allowed, suppliedNames[j])) {
      errors.push(PPCS_recordFieldError_(suppliedNames[j], 'UNKNOWN_FIELD', 'Field is not defined in the server-owned specification.'));
    }
  }

  return errors.length
    ? { valid: false, code: 'RECORD_INVALID', errors: errors }
    : { valid: true, code: 'RECORD_VALID', errors: [] };
}

/** Validate a field specification before it is used. */
function PPCS_validateRecordSchema_(fieldRules) {
  var names = Object.keys(fieldRules);

  for (var i = 0; i < names.length; i++) {
    var fieldName = names[i];
    var rule = fieldRules[fieldName];

    if (typeof fieldName !== 'string' || !fieldName.trim() ||
        !PPCS_isRecordPlainObject_(rule)) {
      return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'Each field needs a non-empty name and a plain-object rule.');
    }

    var keys = Object.keys(rule);
    for (var j = 0; j < keys.length; j++) {
      if (!Object.prototype.hasOwnProperty.call(PPCS_RECORD_RULE_KEYS_, keys[j])) {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'Field rule contains an unsupported property.');
      }
    }

    if (typeof rule.type !== 'string' ||
        !Object.prototype.hasOwnProperty.call(PPCS_RECORD_FIELD_TYPES_, rule.type)) {
      return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'Field rule has an unsupported or missing type.');
    }
    if (typeof rule.required !== 'boolean') {
      return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'Field rule must explicitly set required to true or false.');
    }
    if (rule.nullable !== undefined && typeof rule.nullable !== 'boolean') {
      return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'nullable must be a boolean when supplied.');
    }
    if (rule.allowBlank !== undefined && typeof rule.allowBlank !== 'boolean') {
      return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'allowBlank must be a boolean when supplied.');
    }

    var type = rule.type;
    var isText = type === 'string' || type === 'id';
    if ((rule.allowBlank !== undefined || rule.minLength !== undefined || rule.maxLength !== undefined) && !isText) {
      return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'Text-only options were supplied for a non-text field.');
    }
    if ((rule.min !== undefined || rule.max !== undefined || rule.integer !== undefined) && type !== 'number') {
      return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'Numeric options were supplied for a non-number field.');
    }
    if (rule.values !== undefined && type !== 'enum') {
      return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'values is supported only for enum fields.');
    }

    if (isText) {
      if (rule.minLength !== undefined && !PPCS_isNonNegativeWholeNumber_(rule.minLength)) {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'minLength must be a non-negative whole number.');
      }
      if (rule.maxLength !== undefined && !PPCS_isNonNegativeWholeNumber_(rule.maxLength)) {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'maxLength must be a non-negative whole number.');
      }
      if (rule.minLength !== undefined && rule.maxLength !== undefined && rule.minLength > rule.maxLength) {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'minLength cannot exceed maxLength.');
      }
    }

    if (type === 'number') {
      if (rule.min !== undefined && !PPCS_isFiniteRecordNumber_(rule.min)) {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'min must be a finite number.');
      }
      if (rule.max !== undefined && !PPCS_isFiniteRecordNumber_(rule.max)) {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'max must be a finite number.');
      }
      if (rule.min !== undefined && rule.max !== undefined && rule.min > rule.max) {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'min cannot exceed max.');
      }
      if (rule.integer !== undefined && typeof rule.integer !== 'boolean') {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'integer must be a boolean when supplied.');
      }
    }

    if (type === 'enum') {
      if (!Array.isArray(rule.values) || rule.values.length === 0) {
        return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'Enum fields require a non-empty values array.');
      }
      var enumSeen = Object.create(null);
      for (var k = 0; k < rule.values.length; k++) {
        var enumValue = rule.values[k];
        if (typeof enumValue !== 'string' || !enumValue.trim() ||
            Object.prototype.hasOwnProperty.call(enumSeen, enumValue)) {
          return PPCS_recordValidationFailure_('INVALID_SCHEMA', fieldName, 'Enum values must be non-empty, unique strings.');
        }
        enumSeen[enumValue] = true;
      }
    }
  }
  return null;
}

/** Validate one value without coercing or changing it. */
function PPCS_validateRecordFieldValue_(fieldName, value, rule) {
  var type = rule.type;

  if (type === 'string' || type === 'id') {
    if (typeof value !== 'string') {
      return PPCS_recordFieldError_(fieldName, 'INVALID_TYPE', 'Value must be text.');
    }
    if (type === 'id' && value.trim() === '') {
      return PPCS_recordFieldError_(fieldName, 'BLANK_NOT_ALLOWED', 'ID must contain non-whitespace text.');
    }
    if (rule.minLength !== undefined && value.length < rule.minLength) {
      return PPCS_recordFieldError_(fieldName, 'TEXT_TOO_SHORT', 'Text is shorter than the specified minimum length.');
    }
    if (rule.maxLength !== undefined && value.length > rule.maxLength) {
      return PPCS_recordFieldError_(fieldName, 'TEXT_TOO_LONG', 'Text exceeds the specified maximum length.');
    }
    return null;
  }

  if (type === 'number') {
    if (!PPCS_isFiniteRecordNumber_(value)) {
      return PPCS_recordFieldError_(fieldName, 'INVALID_TYPE', 'Value must be a finite number.');
    }
    if (rule.integer === true && Math.floor(value) !== value) {
      return PPCS_recordFieldError_(fieldName, 'INTEGER_REQUIRED', 'Value must be a whole number.');
    }
    if (rule.min !== undefined && value < rule.min) {
      return PPCS_recordFieldError_(fieldName, 'BELOW_MINIMUM', 'Value is below the specified minimum.');
    }
    if (rule.max !== undefined && value > rule.max) {
      return PPCS_recordFieldError_(fieldName, 'ABOVE_MAXIMUM', 'Value exceeds the specified maximum.');
    }
    return null;
  }

  if (type === 'boolean') {
    return typeof value === 'boolean'
      ? null
      : PPCS_recordFieldError_(fieldName, 'INVALID_TYPE', 'Value must be a boolean.');
  }

  if (type === 'enum') {
    if (typeof value !== 'string' || rule.values.indexOf(value) === -1) {
      return PPCS_recordFieldError_(fieldName, 'INVALID_ENUM_VALUE', 'Value is not in the approved enum list.');
    }
    return null;
  }

  if (type === 'date') {
    return PPCS_isValidRecordDate_(value)
      ? null
      : PPCS_recordFieldError_(fieldName, 'INVALID_DATE', 'Value must be a valid date or an exact YYYY-MM-DD calendar date.');
  }

  if (type === 'timestamp') {
    return PPCS_isValidRecordTimestamp_(value)
      ? null
      : PPCS_recordFieldError_(fieldName, 'INVALID_TIMESTAMP', 'Value must be a valid Date or an ISO 8601 timestamp with an explicit time zone.');
  }

  if (type === 'array') {
    return Array.isArray(value)
      ? null
      : PPCS_recordFieldError_(fieldName, 'INVALID_TYPE', 'Value must be an array.');
  }

  if (type === 'object') {
    return PPCS_isRecordPlainObject_(value)
      ? null
      : PPCS_recordFieldError_(fieldName, 'INVALID_TYPE', 'Value must be a plain object.');
  }

  return PPCS_recordFieldError_(fieldName, 'UNSUPPORTED_TYPE', 'Field type is not supported.');
}

function PPCS_isRecordPlainObject_(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value) ||
      Object.prototype.toString.call(value) !== '[object Object]') {
    return false;
  }
  var prototype = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
}

function PPCS_isFiniteRecordNumber_(value) {
  return typeof value === 'number' && isFinite(value);
}

function PPCS_isNonNegativeWholeNumber_(value) {
  return PPCS_isFiniteRecordNumber_(value) && value >= 0 && Math.floor(value) === value;
}

function PPCS_isValidRecordDate_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return isFinite(value.getTime());
  }
  if (typeof value !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  var parts = value.split('-');
  var year = Number(parts[0]);
  var month = Number(parts[1]);
  var day = Number(parts[2]);
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  var leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  var monthDays = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= monthDays[month - 1];
}

function PPCS_isValidRecordTimestamp_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return isFinite(value.getTime());
  }
  if (typeof value !== 'string') return false;
  var match = value.match(/^(\\d{4}-\\d{2}-\\d{2})T(\\d{2}):(\\d{2}):(\\d{2})(?:\\.\\d{1,3})?(Z|([+-])(\\d{2}):(\\d{2}))$/);
  if (!match || !PPCS_isValidRecordDate_(match[1])) return false;
  var hour = Number(match[2]);
  var minute = Number(match[3]);
  var second = Number(match[4]);
  if (hour > 23 || minute > 59 || second > 59) return false;
  if (match[5] !== 'Z') {
    var offsetHour = Number(match[7]);
    var offsetMinute = Number(match[8]);
    if (offsetHour > 14 || offsetMinute > 59 ||
        (offsetHour === 14 && offsetMinute !== 0)) return false;
  }
  return isFinite(Date.parse(value));
}

function PPCS_recordFieldError_(field, code, message) {
  return { field: field, code: code, message: message };
}

function PPCS_recordValidationFailure_(code, field, message) {
  return {
    valid: false,
    code: code,
    errors: [{ field: field, code: code, message: message }]
  };
}
