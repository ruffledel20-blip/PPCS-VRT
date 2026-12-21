/**
 * Pure WP-01 candidate integrity helpers. Rows and update IDs are server-resolved.
 * No authentication, authorization, status transitions, roles, permissions,
 * locking, persistence or audit are implemented here.
 */
function PPCS_validateUserCandidate_(candidate,existingUsers,currentUserId){
  var shape=PPCS_validateUserFieldShape_(candidate);if(!shape.valid)return shape;
  if(!Array.isArray(existingUsers))return PPCS_userMembershipReferenceFailure_('INVALID_USERS_CONTEXT','Authoritative existing Users rows are required.');
  var seen=Object.create(null);
  for(var i=0;i<existingUsers.length;i++){
    var row=existingUsers[i];
    if(!row||typeof row!=='object'||typeof row.User_ID!=='string'||!row.User_ID.trim()||['Pending','Active','Suspended','Disabled'].indexOf(row.Account_Status)===-1)
      return PPCS_userMembershipReferenceFailure_('INVALID_EXISTING_USER','An existing Users row has an invalid User_ID or Account_Status.');
    if(Object.prototype.hasOwnProperty.call(seen,row.User_ID))return PPCS_userMembershipReferenceFailure_('DUPLICATE_EXISTING_USER_ID','Authoritative Users rows contain duplicate User_ID values.');
    seen[row.User_ID]=true;
  }
  var isUpdate=currentUserId!==undefined&&currentUserId!==null;
  if(!isUpdate&&Object.prototype.hasOwnProperty.call(seen,candidate.User_ID))return PPCS_userMembershipReferenceFailure_('USER_ID_CONFLICT','User_ID is already in use.');
  if(isUpdate){
    if(typeof currentUserId!=='string'||!currentUserId.trim()||currentUserId!==candidate.User_ID)return PPCS_userMembershipReferenceFailure_('USER_ID_IMMUTABLE','An update must retain the server-resolved User_ID.');
    if(!Object.prototype.hasOwnProperty.call(seen,currentUserId))return PPCS_userMembershipReferenceFailure_('USER_TO_UPDATE_NOT_FOUND','The User selected for update was not found in authoritative rows.');
  }
  return {valid:true,code:'USER_CANDIDATE_VALID',User_ID:candidate.User_ID};
}
function PPCS_validateProjectMemberCandidate_(candidate,users,projects,existingMembers,currentProjectMemberId){
  var shape=PPCS_validateProjectMemberFieldShape_(candidate);if(!shape.valid)return shape;
  if(!Array.isArray(users)||!Array.isArray(projects)||!Array.isArray(existingMembers))
    return PPCS_userMembershipReferenceFailure_('INVALID_PROJECT_MEMBER_CONTEXT','Authoritative Users, Projects and Project_Members rows are required.');
  var userIndex=Object.create(null);
  for(var u=0;u<users.length;u++){
    var user=users[u];
    if(!user||typeof user!=='object'||typeof user.User_ID!=='string'||!user.User_ID.trim()||['Pending','Active','Suspended','Disabled'].indexOf(user.Account_Status)===-1)
      return PPCS_userMembershipReferenceFailure_('INVALID_USER_REFERENCE_DATA','Authoritative Users data contains an invalid User_ID or Account_Status.');
    if(Object.prototype.hasOwnProperty.call(userIndex,user.User_ID))return PPCS_userMembershipReferenceFailure_('DUPLICATE_USER_ID','Authoritative Users data contains duplicate User_ID values.');
    userIndex[user.User_ID]=user;
  }
  var projectIndex=Object.create(null);
  for(var p=0;p<projects.length;p++){
    var project=projects[p];
    if(!project||typeof project!=='object'||typeof project.Project_ID!=='string'||!project.Project_ID.trim())
      return PPCS_userMembershipReferenceFailure_('INVALID_PROJECT_REFERENCE_DATA','Authoritative Projects data contains an invalid Project_ID.');
    if(Object.prototype.hasOwnProperty.call(projectIndex,project.Project_ID))return PPCS_userMembershipReferenceFailure_('DUPLICATE_PROJECT_ID','Authoritative Projects data contains duplicate Project_ID values.');
    projectIndex[project.Project_ID]=true;
  }
  if(!Object.prototype.hasOwnProperty.call(userIndex,candidate.User_ID))return PPCS_userMembershipReferenceFailure_('PROJECT_MEMBER_USER_NOT_FOUND','Project_Members.User_ID must reference an existing PPCS user.');
  if(userIndex[candidate.User_ID].Account_Status!=='Active')return PPCS_userMembershipReferenceFailure_('PROJECT_MEMBER_USER_NOT_ACTIVE','A new or updated project membership must reference an Active PPCS user.');
  if(!Object.prototype.hasOwnProperty.call(projectIndex,candidate.Project_ID))return PPCS_userMembershipReferenceFailure_('PROJECT_MEMBER_PROJECT_NOT_FOUND','Project_Members.Project_ID must reference an existing Project.');
  var seenIds=Object.create(null),activePairs=Object.create(null),currentCount=0;
  var isUpdate=currentProjectMemberId!==undefined&&currentProjectMemberId!==null;
  for(var i=0;i<existingMembers.length;i++){
    var member=existingMembers[i],memberShape=PPCS_validateProjectMemberFieldShape_(member);
    if(!memberShape.valid)return PPCS_userMembershipReferenceFailure_('INVALID_EXISTING_PROJECT_MEMBER','An existing Project_Members row does not match its documented field rules.');
    if(Object.prototype.hasOwnProperty.call(seenIds,member.Project_Member_ID))return PPCS_userMembershipReferenceFailure_('DUPLICATE_PROJECT_MEMBER_ID','Authoritative Project_Members rows contain duplicate Project_Member_ID values.');
    seenIds[member.Project_Member_ID]=true;
    if(member.Project_Member_ID===candidate.Project_Member_ID)currentCount++;
    if(isUpdate&&member.Project_Member_ID===currentProjectMemberId)continue;
    if(member.Membership_Status==='Active'){
      var pairKey=JSON.stringify([member.Project_ID,member.User_ID]);
      if(Object.prototype.hasOwnProperty.call(activePairs,pairKey))return PPCS_userMembershipReferenceFailure_('DUPLICATE_ACTIVE_PROJECT_MEMBERSHIP_DATA','Existing Project_Members data contains more than one Active membership for the same Project and user.');
      activePairs[pairKey]=true;
    }
  }
  if(!isUpdate&&currentCount>0)return PPCS_userMembershipReferenceFailure_('PROJECT_MEMBER_ID_CONFLICT','Project_Member_ID is already in use.');
  if(isUpdate){
    if(typeof currentProjectMemberId!=='string'||!currentProjectMemberId.trim()||currentProjectMemberId!==candidate.Project_Member_ID)return PPCS_userMembershipReferenceFailure_('PROJECT_MEMBER_ID_IMMUTABLE','An update must retain the server-resolved Project_Member_ID.');
    if(!Object.prototype.hasOwnProperty.call(seenIds,currentProjectMemberId))return PPCS_userMembershipReferenceFailure_('PROJECT_MEMBER_TO_UPDATE_NOT_FOUND','The Project_Member selected for update was not found in authoritative rows.');
  }
  if(candidate.Membership_Status==='Active'){
    var candidatePair=JSON.stringify([candidate.Project_ID,candidate.User_ID]);
    if(Object.prototype.hasOwnProperty.call(activePairs,candidatePair))return PPCS_userMembershipReferenceFailure_('DUPLICATE_ACTIVE_PROJECT_MEMBERSHIP','Only one Active membership may exist for a Project and user.');
  }
  return {valid:true,code:'PROJECT_MEMBER_CANDIDATE_VALID',Project_Member_ID:candidate.Project_Member_ID,Project_ID:candidate.Project_ID,User_ID:candidate.User_ID,activeMembershipUnique:candidate.Membership_Status==='Active'};
}
function PPCS_userMembershipReferenceFailure_(code,message){return {valid:false,code:code,message:message};}
