/**
 * WP-01 Users and Project_Members field specifications.
 * No identity, transition, permission, persistence or audit logic is implemented here.
 */
var PPCS_USER_FIELD_RULES_ = {
  User_ID: {type:'id',required:true},
  Email: {type:'string',required:false,nullable:true},
  Display_Name: {type:'string',required:true},
  Account_Status: {type:'enum',required:true,values:['Pending','Active','Suspended','Disabled']},
  Created_At: {type:'timestamp',required:true},
  Created_By: {type:'id',required:false,nullable:true},
  Updated_At: {type:'timestamp',required:true},
  Updated_By: {type:'id',required:false,nullable:true}
};
var PPCS_PROJECT_MEMBER_FIELD_RULES_ = {
  Project_Member_ID: {type:'id',required:true},
  Project_ID: {type:'id',required:true},
  User_ID: {type:'id',required:true},
  Membership_Status: {type:'enum',required:true,values:['Invited','Active','Suspended','Ended']},
  Start_Date: {type:'date',required:false,nullable:true},
  End_Date: {type:'date',required:false,nullable:true}
};
function PPCS_validateUserFieldShape_(candidate) {
  return PPCS_validateRecordShape_(candidate,PPCS_USER_FIELD_RULES_);
}
function PPCS_validateProjectMemberFieldShape_(candidate) {
  var shape=PPCS_validateRecordShape_(candidate,PPCS_PROJECT_MEMBER_FIELD_RULES_);
  if(!shape.valid)return shape;
  var hasStart=Object.prototype.hasOwnProperty.call(candidate,'Start_Date')&&candidate.Start_Date!==null;
  var hasEnd=Object.prototype.hasOwnProperty.call(candidate,'End_Date')&&candidate.End_Date!==null;
  if(!hasStart||!hasEnd)return shape;
  var start=candidate.Start_Date,end=candidate.End_Date;
  var startIsDate=Object.prototype.toString.call(start)==='[object Date]';
  var endIsDate=Object.prototype.toString.call(end)==='[object Date]';
  if(typeof start==='string'&&typeof end==='string'){
    if(start>end)return PPCS_userMembershipFieldFailure_('PROJECT_MEMBER_DATE_ORDER_INVALID','Start_Date','Start_Date must not be after End_Date.');
    return shape;
  }
  if(startIsDate&&endIsDate){
    if(PPCS_userMembershipDateKey_(start)>PPCS_userMembershipDateKey_(end))return PPCS_userMembershipFieldFailure_('PROJECT_MEMBER_DATE_ORDER_INVALID','Start_Date','Start_Date must not be after End_Date.');
    return shape;
  }
  return PPCS_userMembershipFieldFailure_('PROJECT_MEMBER_DATE_REPRESENTATION_MISMATCH','Start_Date','Start_Date and End_Date must use the same date representation.');
}
function PPCS_userMembershipDateKey_(value){
  return value.getFullYear()*10000+(value.getMonth()+1)*100+value.getDate();
}
function PPCS_userMembershipFieldFailure_(code,field,message){
  return {valid:false,code:code,errors:[{field:field,code:code,message:message}]};
}
