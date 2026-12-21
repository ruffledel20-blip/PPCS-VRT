/**
 * PPCS WP-01 trusted-reference checks for Portfolio owners and Project Managers.
 *
 * Pure helpers only. The caller must supply authoritative server-loaded rows.
 * These functions do not authorize the actor, grant permissions, lock, write,
 * or audit. Project Manager active membership is not proof of permission to
 * perform project-management actions; the separate permission service must
 * authorize every protected operation.
 */

/** Confirm a Portfolio Owner_User_ID resolves to exactly one active PPCS user. */
function PPCS_validatePortfolioOwnerReference_(candidate, users) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate) ||
      typeof candidate.Owner_User_ID !== 'string' || !candidate.Owner_User_ID.trim() ||
      !Array.isArray(users)) {
    return PPCS_portfolioReferenceFailure_(
      'INVALID_PORTFOLIO_OWNER_CONTEXT',
      'Portfolio candidate, Owner_User_ID and authoritative Users rows are required.'
    );
  }

  var userIndex = PPCS_buildActiveUserReferenceIndex_(users);
  if (!userIndex.valid) return userIndex;
  var owner = userIndex.byId[candidate.Owner_User_ID];
  if (!owner) {
    return PPCS_portfolioReferenceFailure_(
      'PORTFOLIO_OWNER_NOT_FOUND',
      'Owner_User_ID must reference an existing PPCS user.'
    );
  }
  if (owner.Account_Status !== 'Active') {
    return PPCS_portfolioReferenceFailure_(
      'PORTFOLIO_OWNER_NOT_ACTIVE',
      'Portfolio owner must be an Active PPCS user.'
    );
  }

  return {
    valid: true,
    code: 'PORTFOLIO_OWNER_REFERENCE_VALID',
    Owner_User_ID: candidate.Owner_User_ID
  };
}

/**
 * Confirm an assigned Project Manager is an Active user with one Active
 * Project_Members row for this Project. This does not verify role permissions.
 */
function PPCS_validateProjectManagerMembership_(candidate, users, projectMembers) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate) ||
      typeof candidate.Project_ID !== 'string' || !candidate.Project_ID.trim()) {
    return PPCS_portfolioReferenceFailure_(
      'INVALID_PROJECT_MANAGER_CONTEXT',
      'Project_ID is required.'
    );
  }

  if (!Object.prototype.hasOwnProperty.call(candidate, 'Project_Manager_User_ID')) {
    return {
      valid: true,
      code: 'PROJECT_MANAGER_NOT_ASSIGNED',
      authorizationRequired: false
    };
  }

  var managerId = candidate.Project_Manager_User_ID;
  if (typeof managerId !== 'string' || !managerId.trim() ||
      !Array.isArray(users) || !Array.isArray(projectMembers)) {
    return PPCS_portfolioReferenceFailure_(
      'INVALID_PROJECT_MANAGER_CONTEXT',
      'An assigned Project Manager requires a valid user ID and authoritative Users and Project_Members rows.'
    );
  }

  var userIndex = PPCS_buildActiveUserReferenceIndex_(users);
  if (!userIndex.valid) return userIndex;
  var manager = userIndex.byId[managerId];
  if (!manager) {
    return PPCS_portfolioReferenceFailure_(
      'PROJECT_MANAGER_NOT_FOUND',
      'Project_Manager_User_ID must reference an existing PPCS user.'
    );
  }
  if (manager.Account_Status !== 'Active') {
    return PPCS_portfolioReferenceFailure_(
      'PROJECT_MANAGER_NOT_ACTIVE',
      'Project Manager must be an Active PPCS user.'
    );
  }

  var seenMembershipIds = Object.create(null);
  var activeMatches = 0;
  for (var i = 0; i < projectMembers.length; i++) {
    var member = projectMembers[i];
    if (!member || typeof member !== 'object' ||
        typeof member.Project_Member_ID !== 'string' || !member.Project_Member_ID.trim() ||
        typeof member.Project_ID !== 'string' || !member.Project_ID.trim() ||
        typeof member.User_ID !== 'string' || !member.User_ID.trim() ||
        ['Invited', 'Active', 'Suspended', 'Ended'].indexOf(member.Membership_Status) === -1) {
      return PPCS_portfolioReferenceFailure_(
        'INVALID_PROJECT_MEMBERSHIP_DATA',
        'Authoritative Project_Members data contains an invalid row.'
      );
    }
    if (Object.prototype.hasOwnProperty.call(seenMembershipIds, member.Project_Member_ID)) {
      return PPCS_portfolioReferenceFailure_(
        'DUPLICATE_PROJECT_MEMBER_ID',
        'Authoritative Project_Members data contains duplicate Project_Member_ID values.'
      );
    }
    seenMembershipIds[member.Project_Member_ID] = true;

    if (member.Project_ID === candidate.Project_ID &&
        member.User_ID === managerId &&
        member.Membership_Status === 'Active') {
      activeMatches++;
    }
  }

  if (activeMatches === 0) {
    return PPCS_portfolioReferenceFailure_(
      'PROJECT_MANAGER_NOT_ACTIVE_MEMBER',
      'Project Manager must have an Active membership in this same Project.'
    );
  }
  if (activeMatches > 1) {
    return PPCS_portfolioReferenceFailure_(
      'DUPLICATE_ACTIVE_PROJECT_MEMBERSHIP',
      'More than one Active membership exists for this Project and user.'
    );
  }

  return {
    valid: true,
    code: 'PROJECT_MANAGER_MEMBERSHIP_VALID',
    Project_ID: candidate.Project_ID,
    Project_Manager_User_ID: managerId,
    authorizationRequired: true
  };
}

/** Build a fail-closed index of trusted user rows. */
function PPCS_buildActiveUserReferenceIndex_(users) {
  var byId = Object.create(null);
  for (var i = 0; i < users.length; i++) {
    var user = users[i];
    if (!user || typeof user !== 'object' ||
        typeof user.User_ID !== 'string' || !user.User_ID.trim() ||
        ['Pending', 'Active', 'Suspended', 'Disabled'].indexOf(user.Account_Status) === -1) {
      return PPCS_portfolioReferenceFailure_(
        'INVALID_USER_REFERENCE_DATA',
        'Authoritative Users data contains an invalid User_ID or Account_Status.'
      );
    }
    if (Object.prototype.hasOwnProperty.call(byId, user.User_ID)) {
      return PPCS_portfolioReferenceFailure_(
        'DUPLICATE_USER_ID',
        'Authoritative Users data contains duplicate User_ID values.'
      );
    }
    byId[user.User_ID] = user;
  }
  return { valid: true, byId: byId };
}

function PPCS_portfolioReferenceFailure_(code, message) {
  return { valid: false, code: code, message: message };
}
