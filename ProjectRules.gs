/**
 * PPCS DEC-027 / DEC-030 project-to-portfolio integrity helper.
 *
 * Pure validation only. Caller must authorize, load authoritative Portfolio
 * and Project rows, acquire a suitable lock, re-read under lock, validate,
 * persist the row and append audit history. Never accept reference lists or
 * organization scope from the browser.
 */
function PPCS_validateProjectPortfolio_(candidate, portfolios, projects) {
  if (!candidate || typeof candidate !== 'object' || !Array.isArray(portfolios) || !Array.isArray(projects)) {
    return PPCS_projectFailure_('INVALID_INPUT', 'Candidate, authoritative Portfolio rows and Project rows are required.');
  }
  var projectId = candidate.Project_ID;
  var portfolioId = candidate.Portfolio_ID;
  var code = candidate.Project_Code;
  if (typeof projectId !== 'string' || !projectId.trim()) return PPCS_projectFailure_('INVALID_PROJECT_ID', 'Project_ID is required.');
  if (typeof portfolioId !== 'string' || !portfolioId.trim()) return PPCS_projectFailure_('PORTFOLIO_REQUIRED', 'Every Project must belong to exactly one Portfolio.');
  if (typeof code !== 'string' || !code.trim()) return PPCS_projectFailure_('PROJECT_CODE_REQUIRED', 'Project_Code is required.');
  
  var portfolioFound = false;
  var portfolioIds = Object.create(null);
  for (var i = 0; i < portfolios.length; i++) {
    var p = portfolios[i];
    if (!p || typeof p.Portfolio_ID !== 'string' || !p.Portfolio_ID.trim()) {
      return PPCS_projectFailure_('INVALID_PORTFOLIO_DATA', 'Authoritative Portfolio data contains a missing or invalid Portfolio_ID.');
    }
    if (Object.prototype.hasOwnProperty.call(portfolioIds, p.Portfolio_ID)) return PPCS_projectFailure_('DUPLICATE_PORTFOLIO_ID', 'Authoritative Portfolio data contains duplicate Portfolio_ID values.');
    portfolioIds[p.Portfolio_ID] = true;
    if (p.Portfolio_ID === portfolioId) portfolioFound = true;
  }
  if (!portfolioFound) return PPCS_projectFailure_('PORTFOLIO_NOT_FOUND', 'Portfolio_ID must reference an existing Portfolio.');
  
  var projectIds = Object.create(null);
  var projectCodeKeys = Object.create(null);
  for (var j = 0; j < projects.length; j++) {
    var existing = projects[j];
    if (!existing || typeof existing.Project_ID !== 'string' || !existing.Project_ID.trim()) {
      return PPCS_projectFailure_('INVALID_EXISTING_PROJECT', 'Authoritative Project data contains a missing or invalid Project_ID.');
    }
    if (Object.prototype.hasOwnProperty.call(projectIds, existing.Project_ID)) return PPCS_projectFailure_('DUPLICATE_PROJECT_ID', 'Authoritative Project data contains duplicate Project_ID values.');
    projectIds[existing.Project_ID] = true;

    if (typeof existing.Portfolio_ID !== 'string' || !existing.Portfolio_ID.trim() ||
        !portfolioIds[existing.Portfolio_ID]) {
      return PPCS_projectFailure_('INVALID_EXISTING_PROJECT', 'Every authoritative Project must reference an existing Portfolio_ID.');
    }
    if (typeof existing.Project_Code !== 'string' || !existing.Project_Code.trim()) {
      return PPCS_projectFailure_('INVALID_EXISTING_PROJECT', 'Every authoritative Project must have a non-empty Project_Code.');
    }

    // Exclude the target row from existing-code collision checks on update.
    // Its proposed code is checked against every other authoritative row below.
    if (existing.Project_ID === projectId) continue;

    var existingCodeKey = JSON.stringify([existing.Portfolio_ID, existing.Project_Code]);
    if (Object.prototype.hasOwnProperty.call(projectCodeKeys, existingCodeKey)) {
      return PPCS_projectFailure_('DUPLICATE_EXISTING_PROJECT_CODE', 'Authoritative Project data already contains duplicate Project_Code values within a Portfolio.');
    }
    projectCodeKeys[existingCodeKey] = true;

    if (existing.Portfolio_ID === portfolioId && existing.Project_Code === code) {
      return PPCS_projectFailure_('PROJECT_CODE_CONFLICT', 'Project_Code is already used in this Portfolio.');
    }
  }
  return {
    valid: true,
    code: 'PROJECT_PORTFOLIO_VALID',
    Project_ID: projectId,
    Portfolio_ID: portfolioId,
    Project_Code: code
  };
}
function PPCS_projectFailure_(code, message) {
  return { valid: false, code: code, message: message };
}
