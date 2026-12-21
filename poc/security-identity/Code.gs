/**
 * PPCS WP-01 security feasibility probe.
 *
 * SYNTHETIC ONLY — NOT AUTHENTICATION OR AUTHORIZATION.
 * This code intentionally has no access to Sheets, Drive, OAuth tokens,
 * user profiles, project data, or production resources.
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('PPCS Security Feasibility Probe');
}

/**
 * Returns only fixed capability information. It does not identify the
 * visitor and must never be interpreted as an authenticated session.
 */
function getProbeInfo() {
  return {
    probe: 'PPCS-WP01-SYNTHETIC-ONLY',
    status: 'shell-server-communication-only',
    authenticationImplemented: false,
    authorizationImplemented: false,
    protectedDataAvailable: false
  };
}

/**
 * Harmless POST diagnostic.
 *
 * Never logs, stores, echoes or parses credential values. It reports only
 * whether a request body exists and whether a parameter with the standard
 * GIS CSRF field name is present in Apps Script's parsed parameter map.
 *
 * This does NOT prove the double-submit-cookie check: Apps Script's event
 * object does not expose a documented general incoming-header interface,
 * so this code cannot compare a request-body token with a cookie header.
 */
function doPost(e) {
  var parameters = (e && e.parameter) ? e.parameter : {};
  var postData = (e && e.postData) ? e.postData : null;

  var result = {
    probe: 'PPCS-WP01-SYNTHETIC-ONLY',
    status: 'request-shape-only',
    bodyReceived: !!postData,
    bodyLength: postData && postData.contents
      ? postData.contents.length
      : 0,
    contentTypeAvailable: !!(postData && postData.type),
    csrfParameterPresent: Object.prototype.hasOwnProperty.call(
      parameters,
      'g_csrf_token'
    ),
    cookieHeaderReadable: false,
    csrfDoubleSubmitVerified: false,
    authenticationImplemented: false,
    authorizationImplemented: false,
    protectedDataAvailable: false
  };

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}
