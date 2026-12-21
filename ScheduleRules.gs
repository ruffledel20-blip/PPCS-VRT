/**
 * PPCS initial schedule rules — pure, non-persistent helpers.
 * Trusted adapter inputs: Project_ID derived server-side; Calendar_ID/version;
 * Working_Weekdays as ISO numbers Monday=1..Sunday=7 (normalized from stored
 * Working_Days); Holidays and inclusive Effective_From/Effective_To.
 * Never trust browser-supplied calendar, Project_ID or schedule endpoints.
 */
function PPCS_validateSchedule_(s,c){
 var x=PPCS_validateScheduleCalendar_(c);if(!x.valid)return x;
 if(!s||typeof s!=='object')return PPCS_scheduleFailure_('INVALID_SCHEDULE','A schedule record is required.');
 if(s.Project_ID!==c.Project_ID)return PPCS_scheduleFailure_('PROJECT_SCOPE_MISMATCH','Schedule Project_ID must match the calendar Project_ID and be server-derived.');
 var a=s.Planned_Start==null||s.Planned_Start===''?null:s.Planned_Start,b=s.Planned_Finish==null||s.Planned_Finish===''?null:s.Planned_Finish,d=s.Planned_Duration==null||s.Planned_Duration===''?null:s.Planned_Duration;
 if((a!==null?1:0)+(b!==null?1:0)+(d!==null?1:0)<2)return PPCS_scheduleFailure_('SCHEDULE_INPUT_REQUIRED','Provide at least two schedule values.');
 if(a!==null&&!PPCS_isIsoDate_(a))return PPCS_scheduleFailure_('INVALID_START_DATE','Planned_Start must be a real YYYY-MM-DD date.');
 if(b!==null&&!PPCS_isIsoDate_(b))return PPCS_scheduleFailure_('INVALID_FINISH_DATE','Planned_Finish must be a real YYYY-MM-DD date.');
 if(d!==null&&(typeof d!=='number'||!isFinite(d)||Math.floor(d)!==d||d<1))return PPCS_scheduleFailure_('INVALID_DURATION','Planned_Duration must be a positive whole working-day count.');
 if(a!==null&&b!==null&&a>b)return PPCS_scheduleFailure_('DATE_ORDER_INVALID','Planned_Finish cannot be before Planned_Start.');
 if(a!==null&&(a<c.Effective_From||(c.Effective_To&&a>c.Effective_To)))return PPCS_scheduleFailure_('CALENDAR_VERSION_OUT_OF_PERIOD','Planned_Start is outside the calendar effective period.');
 if(b!==null&&(b<c.Effective_From||(c.Effective_To&&b>c.Effective_To)))return PPCS_scheduleFailure_('CALENDAR_VERSION_OUT_OF_PERIOD','Planned_Finish is outside the calendar effective period.');
 if(a!==null&&!PPCS_isWorkingDate_(a,x))return PPCS_scheduleFailure_('START_NOT_WORKING_DAY','Planned_Start is a non-working date; dates are never shifted.');
 if(b!==null&&!PPCS_isWorkingDate_(b,x))return PPCS_scheduleFailure_('FINISH_NOT_WORKING_DAY','Planned_Finish is a non-working date; dates are never shifted.');
 var count=null;if(a!==null&&b!==null)count=PPCS_countWorkingDaysInclusive_(a,b,c);
 if(a!==null&&d!==null){var f=PPCS_addWorkingDays_(a,d-1,c);if(!f.valid)return f;if(b!==null&&b!==f.date)return PPCS_scheduleFailure_('SCHEDULE_VALUES_CONFLICT','Supplied start, finish and duration do not agree.');b=f.date;count=d;}
 else if(b!==null&&d!==null){var st=PPCS_addWorkingDays_(b,-(d-1),c);if(!st.valid)return st;if(a!==null&&a!==st.date)return PPCS_scheduleFailure_('SCHEDULE_VALUES_CONFLICT','Supplied start, finish and duration do not agree.');a=st.date;count=d;}
 if(a!==null&&!PPCS_isWorkingDate_(a,x))return PPCS_scheduleFailure_('START_NOT_WORKING_DAY','Derived start is not a working date.');
 if(b!==null&&!PPCS_isWorkingDate_(b,x))return PPCS_scheduleFailure_('FINISH_NOT_WORKING_DAY','Derived finish is not a working date.');
 if(a!==null&&b!==null){var actual=PPCS_countWorkingDaysInclusive_(a,b,c);if(count!==null&&actual!==count)return PPCS_scheduleFailure_('SCHEDULE_VALUES_CONFLICT','Supplied start, finish and duration do not agree.');count=actual;}
 return {valid:true,code:'VALID_SCHEDULE',Project_ID:s.Project_ID,Planned_Start:a,Planned_Finish:b,Planned_Duration:count,Calendar_ID:c.Calendar_ID,Calendar_Version:c.Calendar_Version};
}
function PPCS_assessDependencyScheduleImpact_(dep,p,s,c){
 var x=PPCS_validateScheduleCalendar_(c);if(!x.valid)return x;if(!dep||!p||!s)return PPCS_scheduleFailure_('DEPENDENCY_CONTEXT_REQUIRED','Dependency and both schedules are required.');
 if(dep.Project_ID!==c.Project_ID)return PPCS_scheduleFailure_('PROJECT_SCOPE_MISMATCH','Dependency Project_ID must match the selected calendar Project_ID.');
 var t=dep.Relationship_Type,l=dep.Lag_Days;if(['FS','SS','FF','SF'].indexOf(t)<0)return PPCS_scheduleFailure_('INVALID_RELATIONSHIP_TYPE','Relationship_Type must be FS, SS, FF or SF.');
 if(typeof l!=='number'||!isFinite(l)||Math.floor(l)!==l||l<0)return PPCS_scheduleFailure_('INVALID_LAG','Lag_Days must be a non-negative whole working-day count.');
 var pr=PPCS_validateSchedule_(p,c);if(!pr.valid)return PPCS_scheduleFailure_('INVALID_PREDECESSOR_SCHEDULE',pr.message);var su=PPCS_validateSchedule_(s,c);if(!su.valid)return PPCS_scheduleFailure_('INVALID_SUCCESSOR_SCHEDULE',su.message);
 if(!pr.Planned_Start||!pr.Planned_Finish||!su.Planned_Start||!su.Planned_Finish)return PPCS_scheduleFailure_('COMPLETE_SCHEDULE_REQUIRED','Both schedules need complete start and finish dates.');
 var anchor=(t==='FS'||t==='FF')?pr.Planned_Finish:pr.Planned_Start,required=PPCS_addWorkingDays_(anchor,l,c);if(!required.valid)return required;
 var actual=(t==='FS'||t==='SS')?su.Planned_Start:su.Planned_Finish,ok=actual>=required.date;
 return {valid:true,code:ok?'CONSTRAINT_SATISFIED':'CONSTRAINT_CONFLICT',compliant:ok,Relationship_Type:t,Lag_Days:l,Required_Successor_Date:required.date,Actual_Successor_Date:actual,requiresRescheduleConfirmation:!ok,message:ok?'Dependency constraint is satisfied.':'Constraint conflict: show impact and require authorized explicit rescheduling confirmation; do not move dates automatically.'};
}
function PPCS_deriveParentSchedule_(children,c){
 var x=PPCS_validateScheduleCalendar_(c);if(!x.valid)return x;if(!Array.isArray(children)||!children.length)return PPCS_scheduleFailure_('CHILD_SCHEDULES_REQUIRED','At least one immediate child is required.');
 var first=null,last=null;for(var i=0;i<children.length;i++){var r=PPCS_validateSchedule_(children[i],c);if(!r.valid)return PPCS_scheduleFailure_('CHILD_SCHEDULE_INVALID','Immediate child '+(i+1)+': '+r.message);if(!r.Planned_Start||!r.Planned_Finish)return PPCS_scheduleFailure_('CHILD_SCHEDULE_INCOMPLETE','Every immediate child needs complete dates.');if(first===null||r.Planned_Start<first)first=r.Planned_Start;if(last===null||r.Planned_Finish>last)last=r.Planned_Finish;}
 return {valid:true,code:'PARENT_SCHEDULE_DERIVED',Planned_Start:first,Planned_Finish:last,Planned_Duration:PPCS_countWorkingDaysInclusive_(first,last,c),Calendar_ID:c.Calendar_ID,Calendar_Version:c.Calendar_Version};
}
function PPCS_validateScheduleCalendar_(c){
 if(!c||typeof c!=='object'||!c.Calendar_ID||!c.Project_ID)return PPCS_scheduleFailure_('INVALID_CALENDAR','Trusted Project calendar with Calendar_ID and Project_ID is required.');
 if(typeof c.Calendar_Version!=='number'||Math.floor(c.Calendar_Version)!==c.Calendar_Version||c.Calendar_Version<1)return PPCS_scheduleFailure_('INVALID_CALENDAR_VERSION','Calendar_Version must be a positive whole number.');
 if(!Array.isArray(c.Working_Weekdays)||!c.Working_Weekdays.length)return PPCS_scheduleFailure_('INVALID_WORKING_WEEK','Working_Weekdays must contain ISO weekday numbers 1 to 7.');
 var days={};for(var i=0;i<c.Working_Weekdays.length;i++){var d=c.Working_Weekdays[i];if(typeof d!=='number'||Math.floor(d)!==d||d<1||d>7||days[d])return PPCS_scheduleFailure_('INVALID_WORKING_WEEK','Working_Weekdays must contain unique ISO weekday numbers 1 to 7.');days[d]=true;}
 if(!Array.isArray(c.Holidays))return PPCS_scheduleFailure_('INVALID_HOLIDAYS','Holidays must be an array.');for(var h=0;h<c.Holidays.length;h++)if(!PPCS_isIsoDate_(c.Holidays[h]))return PPCS_scheduleFailure_('INVALID_HOLIDAY_DATE','Every holiday must be a real YYYY-MM-DD date.');
 if(!PPCS_isIsoDate_(c.Effective_From))return PPCS_scheduleFailure_('INVALID_CALENDAR_EFFECTIVE_FROM','Effective_From must be a real YYYY-MM-DD date.');
 if(c.Effective_To!=null&&c.Effective_To!==''&&(!PPCS_isIsoDate_(c.Effective_To)||c.Effective_To<c.Effective_From))return PPCS_scheduleFailure_('INVALID_CALENDAR_EFFECTIVE_TO','Effective_To must be blank or on/after Effective_From.');
 var holidays={};for(var j=0;j<c.Holidays.length;j++)holidays[c.Holidays[j]]=true;return {valid:true,code:'VALID_CALENDAR',workingWeekdays:days,holidays:holidays};
}
function PPCS_isWorkingDate_(date,x){var n=new Date(date+'T00:00:00Z').getUTCDay();return !!x.workingWeekdays[n===0?7:n]&&!x.holidays[date];}
function PPCS_addWorkingDays_(date,offset,c){
 var x=PPCS_validateScheduleCalendar_(c);if(!x.valid)return x;if(!PPCS_isIsoDate_(date)||typeof offset!=='number'||!isFinite(offset)||Math.floor(offset)!==offset)return PPCS_scheduleFailure_('INVALID_WORKDAY_ARITHMETIC','Valid ISO date and whole-day offset required.');
 if(!PPCS_isWorkingDate_(date,x))return PPCS_scheduleFailure_('ANCHOR_NOT_WORKING_DAY','Working-day arithmetic must start on a working date.');
 var cursor=date,left=Math.abs(offset),dir=offset<0?-1:1;while(left>0){cursor=PPCS_shiftIsoDate_(cursor,dir);if(PPCS_isWorkingDate_(cursor,x))left--;}
 if(cursor<c.Effective_From||(c.Effective_To&&cursor>c.Effective_To))return PPCS_scheduleFailure_('CALENDAR_VERSION_OUT_OF_PERIOD','Calculated date falls outside this calendar version.');return {valid:true,date:cursor};
}
function PPCS_countWorkingDaysInclusive_(a,b,c){var x=PPCS_validateScheduleCalendar_(c);if(!x.valid||!PPCS_isIsoDate_(a)||!PPCS_isIsoDate_(b)||a>b)return 0;var n=0,d=a;while(d<=b){if(PPCS_isWorkingDate_(d,x))n++;d=PPCS_shiftIsoDate_(d,1);}return n;}
function PPCS_isIsoDate_(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;var d=new Date(v+'T00:00:00Z');return isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;}
function PPCS_shiftIsoDate_(v,n){var d=new Date(v+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function PPCS_scheduleFailure_(code,message){return {valid:false,code:code,message:message};}
