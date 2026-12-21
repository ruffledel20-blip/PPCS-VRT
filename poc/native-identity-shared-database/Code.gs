/**
 * PPCS WP-01 native Google identity + shared Sheets access feasibility probe.
 *
 * SYNTHETIC ONLY. NOT A PRODUCTION AUTHENTICATION OR DATABASE SERVICE.
 * Deploy only in a separate Apps Script project with a dummy spreadsheet.
 *
 * The ID token is obtained directly from ScriptApp.getIdentityToken() for the
 * effective user. It is never accepted from the browser, returned, logged,
 * persisted, or sent to an external service.
 */

var PPCS_POC = Object.freeze({
  SPREADSHEET_PROPERTY: 'PPCS_POC_SPREADSHEET_ID',
  ALLOWED_SUBJECTS_PROPERTY: 'PPCS_POC_ALLOWED_SUBJECT_FINGERPRINTS',
  EXPECTED_AUDIENCE_PROPERTY: 'PPCS_POC_EXPECTED_ID_TOKEN_AUDIENCE',
  REQUIRED_WORKBOOK_PREFIX: '[PPCS SYNTHETIC TEST]',
  REQUIRED_SHEET_NAME: 'PPCS_POC_TEST',
  REQUIRED_MARKER: 'PPCS POC ONLY - SYNTHETIC DATA',
  WRITE_MARKER: 'PPCS_POC_WRITE_TEST',
  WRITE_CONFIRMATION: 'PPCS_SYNTHETIC_WRITE_CONFIRM'
});

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('PPCS Native Identity and Shared Database Feasibility');
}

/**
 * Returns non-secret identity diagnostics.
 * Only a token created directly by Apps Script for this effective user is read.
 */
function getIdentityDiagnostic() {
  try {
    var token = ScriptApp.getIdentityToken();
    if (!token) {
      return {
        status: 'identity-token-unavailable',
        subjectPresent: false,
        note: 'Check that the openid scope is granted and the Web App executes as the accessing user.'
      };
    }

    var claims = decodeRuntimeIdentityToken_(token);
    var nowSeconds = Math.floor(Date.now() / 1000);
    var issuerValid = claims.iss === 'https://accounts.google.com' ||
      claims.iss === 'accounts.google.com';
    var expirationValid = typeof claims.exp === 'number' &&
      claims.exp > nowSeconds;
    var subjectPresent = typeof claims.sub === 'string' &&
      claims.sub.length > 0;

    // Require an explicitly configured audience. Presence alone is insufficient.
    var expectedAudience = PropertiesService.getScriptProperties()
      .getProperty(PPCS_POC.EXPECTED_AUDIENCE_PROPERTY);
    var audienceValid = !!expectedAudience &&
      typeof claims.aud === 'string' &&
      claims.aud === expectedAudience;

    var activeEmail = Session.getActiveUser().getEmail();
    var effectiveEmail = Session.getEffectiveUser().getEmail();
    var tokenEmail = typeof claims.email === 'string' ? claims.email : '';

    var effectiveUserMatchesToken = !!(tokenEmail && effectiveEmail) &&
      tokenEmail.toLowerCase() === effectiveEmail.toLowerCase();
    var activeUserMatchesToken = activeEmail
      ? !!tokenEmail && tokenEmail.toLowerCase() === activeEmail.toLowerCase()
      : null;
    var activeUserConsistent = activeUserMatchesToken !== false;

    var emailVerified = claims.email_verified === true;
    var identityConfirmed = issuerValid && expirationValid &&
      subjectPresent && audienceValid && emailVerified &&
      effectiveUserMatchesToken && activeUserConsistent;

    return {
      status: identityConfirmed
        ? 'identity-context-confirmed'
        : 'identity-context-not-confirmed',
      subjectPresent: subjectPresent,
      subjectFingerprint: subjectPresent
        ? fingerprintSubject_(claims.sub)
        : null,
      issuerValid: issuerValid,
      expirationValid: expirationValid,
      audienceConfigured: !!expectedAudience,
      audienceValid: audienceValid,
      emailClaimPresent: !!tokenEmail,
      emailVerified: emailVerified,
      activeUserEmailAvailable: !!activeEmail,
      effectiveUserEmailAvailable: !!effectiveEmail,
      tokenEmailMatchesActiveUser: activeUserMatchesToken,
      tokenEmailMatchesEffectiveUser: effectiveUserMatchesToken,
      note: 'Only a masked subject fingerprint is returned. The raw token, sub, email and audience are not returned or stored.'
    };
  } catch (error) {
    return {
      status: 'identity-diagnostic-failed',
      subjectPresent: false,
      note: 'The identity diagnostic could not complete. Do not treat this as a successful sign-in.'
    };
  }
}

/**
 * Read-only check that the accessing user can open the configured dummy file.
 */
function getDummyWorkbookDiagnostic() {
  var identity = getIdentityDiagnostic();
  if (identity.status !== 'identity-context-confirmed') {
    return {
      status: 'workbook-check-stopped-identity-not-confirmed',
      workbookOpened: false,
      writeTestAvailable: false
    };
  }

  if (!isAllowedSyntheticSubject_(identity.subjectFingerprint)) {
    return {
      status: 'application-access-denied',
      workbookOpened: false,
      writeTestAvailable: false,
      note: 'This synthetic account is not on the server-side POC allowlist.'
    };
  }

  var result = openGuardedDummyWorkbook_();
  if (!result.ok) {
    return {
      status: result.status,
      workbookOpened: false,
      writeTestAvailable: false
    };
  }

  return {
    status: 'dummy-workbook-accessible',
    workbookOpened: true,
    safetyNameCheckPassed: true,
    testSheetFound: true,
    syntheticMarkerFound: true,
    writeTestAvailable: true,
    note: 'This confirms access to the marked synthetic workbook only.'
  };
}

/**
 * Writes fixed test values to B2:C2 only after a deliberate UI confirmation.
 * The workbook name, tab name, A1 marker, and target cells are guarded.
 */
function runDummyWriteTest(confirmation) {
  if (confirmation !== PPCS_POC.WRITE_CONFIRMATION) {
    return { status: 'write-not-confirmed', writeVerified: false };
  }

  var identity = getIdentityDiagnostic();
  if (identity.status !== 'identity-context-confirmed') {
    return {
      status: 'write-stopped-identity-not-confirmed',
      writeVerified: false
    };
  }

  var subjectFingerprint = identity.subjectFingerprint;
  if (!isAllowedSyntheticSubject_(subjectFingerprint)) {
    return {
      status: 'application-access-denied',
      writeVerified: false,
      note: 'This synthetic account is not on the server-side POC allowlist.'
    };
  }

  var opened = openGuardedDummyWorkbook_();
  if (!opened.ok) {
    return { status: opened.status, writeVerified: false };
  }

  var range = opened.sheet.getRange('B2:C2');
  var values = range.getValues()[0];
  var formulas = range.getFormulas()[0];

  var priorMarker = values[0];
  var priorTimestamp = values[1];
  var hasUnexpectedContent = formulas[0] || formulas[1] ||
    (priorMarker !== '' && priorMarker !== PPCS_POC.WRITE_MARKER) ||
    (priorTimestamp !== '' && priorMarker !== PPCS_POC.WRITE_MARKER);

  if (hasUnexpectedContent) {
    return {
      status: 'write-stopped-target-cells-not-empty',
      writeVerified: false
    };
  }

  var writtenAt = new Date();
  range.setValues([[PPCS_POC.WRITE_MARKER, writtenAt]]);
  var readBack = range.getValues()[0];

  return {
    status: readBack[0] === PPCS_POC.WRITE_MARKER &&
      readBack[1] instanceof Date
        ? 'dummy-write-verified'
        : 'dummy-write-verification-failed',
    writeVerified: readBack[0] === PPCS_POC.WRITE_MARKER &&
      readBack[1] instanceof Date,
    note: 'Only the guarded synthetic test cells B2:C2 were changed.'
  };
}

/** Internal helper. Never returns the raw token or full claims object. */
function decodeRuntimeIdentityToken_(token) {
  var parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Unexpected identity token format.');
  }

  var payloadBytes = Utilities.base64DecodeWebSafe(parts[1]);
  var payloadText = Utilities.newBlob(payloadBytes).getDataAsString('UTF-8');
  return JSON.parse(payloadText);
}

/** A short diagnostic fingerprint; not an authentication credential. */
function fingerprintSubject_(subject) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    subject,
    Utilities.Charset.UTF_8
  );
  return Utilities.base64EncodeWebSafe(digest)
    .replace(/=+$/, '');
}

/**
 * POC-only application authorization gate.
 * The list is configured by the test owner in Script Properties, one full
 * subject fingerprint per line. It is not a production permission store.
 */
function isAllowedSyntheticSubject_(fingerprint) {
  if (typeof fingerprint !== 'string' || !fingerprint) return false;

  var raw = PropertiesService.getScriptProperties()
    .getProperty(PPCS_POC.ALLOWED_SUBJECTS_PROPERTY);
  if (!raw) return false;

  var allowed = raw.split(/\r?\n/).map(function (value) {
    return value.trim();
  }).filter(function (value) {
    return value.length > 0;
  });

  return allowed.indexOf(fingerprint) !== -1;
}

/** Opens only a workbook that passes every synthetic-only guard. */
function openGuardedDummyWorkbook_() {
  var spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty(PPCS_POC.SPREADSHEET_PROPERTY);

  if (!spreadsheetId) {
    return { ok: false, status: 'dummy-workbook-not-configured' };
  }

  var spreadsheet;
  try {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } catch (error) {
    return { ok: false, status: 'dummy-workbook-access-denied' };
  }

  if (spreadsheet.getName().indexOf(PPCS_POC.REQUIRED_WORKBOOK_PREFIX) !== 0) {
    return { ok: false, status: 'synthetic-workbook-name-check-failed' };
  }

  var sheet = spreadsheet.getSheetByName(PPCS_POC.REQUIRED_SHEET_NAME);
  if (!sheet) {
    return { ok: false, status: 'synthetic-test-tab-missing' };
  }

  if (sheet.getRange('A1').getDisplayValue() !== PPCS_POC.REQUIRED_MARKER) {
    return { ok: false, status: 'synthetic-marker-check-failed' };
  }

  return { ok: true, spreadsheet: spreadsheet, sheet: sheet };
}
