/**
 * PPCS WP-01 composed Portfolio and Project candidate integrity rules.
 *
 * These pure helpers compose the field-shape and trusted-reference helpers
 * with the existing Project-to-Portfolio / Project_Code rule.
 *
 * All arrays must be loaded authoritatively by the server. currentRecordId is
 * server-resolved update context, never a browser-supplied assertion.
 *
 * These helpers do not authorize the actor, validate a Project Manager's
 * action permissions, acquire locks, re-read rows, write Sheets, or append
 * audit history. The calling service must do those steps.
 */

/**
 * Validate a complete Portfolio create/update candidate.
 * Omit currentPortfolioId for create; supply the server-resolved immutable ID
 * for update. Existing Portfolio rows must include the current row on update.
 */
function PPCS_validatePortfolioCandidate_(
  candidate, users, existingPortfolios, currentPortfolioId
) {
  var shape = PPCS_validatePortfolioFieldShape_(candidate);
  if (!shape.valid) return shape;
  if (!Array.isArray(existingPortfolios)) {
    return PPCS_portfolioCandidateFailure_(
      'INVALID_PORTFOLIO_CONTEXT',
      'Authoritative existing Portfolio rows are required.'
    );
  }

  var seen = Object.create(null);
  var currentCount = 0;
  for (var i = 0; i < existingPortfolios.length; i++) {
    var row = existingPortfolios[i];
    if (!row || typeof row !== 'object' ||
        typeof row.Portfolio_ID !== 'string' || !row.Portfolio_ID.trim()) {
      return PPCS_portfolioCandidateFailure_(
        'INVALID_EXISTING_PORTFOLIO',
        'An existing Portfolio row has a missing or invalid Portfolio_ID.'
      );
    }
    if (Object.prototype.hasOwnProperty.call(seen, row.Portfolio_ID)) {
      return PPCS_portfolioCandidateFailure_(
        'DUPLICATE_EXISTING_PORTFOLIO_ID',
        'Existing Portfolio rows contain duplicate Portfolio_ID values.'
      );
    }
    seen[row.Portfolio_ID] = true;
    if (row.Portfolio_ID === candidate.Portfolio_ID) currentCount++;
  }

  var isUpdate = currentPortfolioId !== undefined && currentPortfolioId !== null;
  if (!isUpdate && currentCount > 0) {
    return PPCS_portfolioCandidateFailure_(
      'PORTFOLIO_ID_CONFLICT',
      'Portfolio_ID is already in use.'
    );
  }
  if (isUpdate) {
    if (typeof currentPortfolioId !== 'string' || !currentPortfolioId.trim() ||
        currentPortfolioId !== candidate.Portfolio_ID) {
      return PPCS_portfolioCandidateFailure_(
        'PORTFOLIO_ID_IMMUTABLE',
        'An update must retain the server-resolved Portfolio_ID.'
      );
    }
    if (!Object.prototype.hasOwnProperty.call(seen, currentPortfolioId)) {
      return PPCS_portfolioCandidateFailure_(
        'PORTFOLIO_TO_UPDATE_NOT_FOUND',
        'The Portfolio selected for update was not found in authoritative rows.'
      );
    }
  }

  var owner = PPCS_validatePortfolioOwnerReference_(candidate, users);
  if (!owner.valid) return owner;

  return {
    valid: true,
    code: 'PORTFOLIO_CANDIDATE_VALID',
    Portfolio_ID: candidate.Portfolio_ID
  };
}

/**
 * Validate a complete Project create/update candidate.
 * Omit currentProjectId for create; supply the server-resolved immutable ID
 * for update. Existing Project rows must include the current row on update.
 */
function PPCS_validateProjectCandidate_(
  candidate, portfolios, projects, users, projectMembers, currentProjectId
) {
  var shape = PPCS_validateProjectFieldShape_(candidate);
  if (!shape.valid) return shape;
  if (!Array.isArray(projects)) {
    return PPCS_portfolioCandidateFailure_(
      'INVALID_PROJECT_CONTEXT',
      'Authoritative existing Project rows are required.'
    );
  }

  var projectIds = Object.create(null);
  for (var i = 0; i < projects.length; i++) {
    var row = projects[i];
    if (!row || typeof row !== 'object' ||
        typeof row.Project_ID !== 'string' || !row.Project_ID.trim()) {
      return PPCS_portfolioCandidateFailure_(
        'INVALID_EXISTING_PROJECT',
        'An existing Project row has a missing or invalid Project_ID.'
      );
    }
    if (Object.prototype.hasOwnProperty.call(projectIds, row.Project_ID)) {
      return PPCS_portfolioCandidateFailure_(
        'DUPLICATE_PROJECT_ID',
        'Authoritative Project rows contain duplicate Project_ID values.'
      );
    }
    projectIds[row.Project_ID] = true;
  }

  var isUpdate = currentProjectId !== undefined && currentProjectId !== null;
  if (!isUpdate && Object.prototype.hasOwnProperty.call(projectIds, candidate.Project_ID)) {
    return PPCS_portfolioCandidateFailure_(
      'PROJECT_ID_CONFLICT',
      'Project_ID is already in use.'
    );
  }
  if (isUpdate) {
    if (typeof currentProjectId !== 'string' || !currentProjectId.trim() ||
        currentProjectId !== candidate.Project_ID) {
      return PPCS_portfolioCandidateFailure_(
        'PROJECT_ID_IMMUTABLE',
        'An update must retain the server-resolved Project_ID.'
      );
    }
    if (!Object.prototype.hasOwnProperty.call(projectIds, currentProjectId)) {
      return PPCS_portfolioCandidateFailure_(
        'PROJECT_TO_UPDATE_NOT_FOUND',
        'The Project selected for update was not found in authoritative rows.'
      );
    }
  }

  var relationship = PPCS_validateProjectPortfolio_(candidate, portfolios, projects);
  if (!relationship.valid) return relationship;

  var manager = PPCS_validateProjectManagerMembership_(
    candidate, users, projectMembers
  );
  if (!manager.valid) return manager;

  return {
    valid: true,
    code: 'PROJECT_CANDIDATE_VALID',
    Project_ID: candidate.Project_ID,
    Portfolio_ID: candidate.Portfolio_ID,
    Project_Code: candidate.Project_Code,
    managerMembershipValidated: manager.code === 'PROJECT_MANAGER_MEMBERSHIP_VALID',
    managerPermissionMustBeCheckedSeparately: manager.authorizationRequired === true
  };
}

function PPCS_portfolioCandidateFailure_(code, message) {
  return { valid: false, code: code, message: message };
}
