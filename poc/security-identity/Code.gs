/**
 * PPCS WP-01 security feasibility probe.
 *
 * SYNTHETIC ONLY — NOT AUTHENTICATION OR AUTHORIZATION.
 * No Sheets, Drive, OAuth tokens, user profiles, project data, or production
 * resources are accessed.
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('PPCS Security Feasibility Probe');
}

/** Fixed response only; this does not identify or authenticate the visitor. */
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
 * Harmless POST request-shape diagnostic.
 *
 * It does not parse, store, log, or echo the body. It reports only whether
 * Apps Script supplied a postData object, its character length, content-type
 * availability, and whether the event parameter map contains a field named
 * g_csrf_token. The event parameter map is reported as-is: this probe does
 * not claim that the field came from the POST body rather than the URL.
 *
 * No request headers or cookies are read. CSRF is NOT verified.
 */
function doPost(e) {
  var parameters = (e && e.parameter) ? e.parameter : {};
  var postData = (e && e.postData) ? e.postData : null;

  var result = {
    probe: 'PPCS-WP01-SYNTHETIC-ONLY',
    status: 'request-shape-only',
    bodyReceived: !!postData,
    bodyLengthCharacters: postData && postData.contents
      ? postData.contents.length
      : 0,
    contentTypeAvailable: !!(postData && postData.type),
    csrfFieldInEventParameters: Object.prototype.hasOwnProperty.call(
      parameters,
      'g_csrf_token'
    ),
    requestHeadersInspected: false,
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
