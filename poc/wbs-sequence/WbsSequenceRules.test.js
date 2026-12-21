'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
vm.runInThisContext(fs.readFileSync(__dirname+'/../../WbsSequenceRules.gs','utf8'),{filename:'WbsSequenceRules.gs'});
let passed=0;
function test(name,fn){try{fn();passed++;console.log('PASS '+name);}catch(e){console.error('FAIL '+name+': '+e.message);process.exitCode=1;}}
function ok(r){assert.strictEqual(r.valid,true,r.message||r.code);}
function bad(r,code){assert.strictEqual(r.valid,false);if(code)assert.strictEqual(r.code,code);}
function row(type,id,parent,seq){const c=PPCS_WBS_SEQUENCE_CONFIG_[type];return {[c.id]:id,[c.parent]:parent,Sequence_No:seq};}
test('Module uses Project_ID as sibling parent',()=>ok(PPCS_validateWbsSequence_('Module',row('Module','M3','P1',2),[row('Module','M1','P1',0),row('Module','M2','P1',1)])));
test('Activity uses Module_ID as sibling parent',()=>ok(PPCS_validateWbsSequence_('Activity',row('Activity','A2','M1',1),[row('Activity','A1','M1',0)])));
test('Task uses Activity_ID as sibling parent',()=>ok(PPCS_validateWbsSequence_('Task',row('Task','T2','A1',1),[row('Task','T1','A1',0)])));
test('Sub_Task uses Task_ID as sibling parent',()=>ok(PPCS_validateWbsSequence_('Sub_Task',row('Sub_Task','S2','T1',1),[row('Sub_Task','S1','T1',0)])));
test('same sequence reusable under different parent',()=>ok(PPCS_validateWbsSequence_('Task',row('Task','T2','A2',0),[row('Task','T1','A1',0)])));
test('duplicate sequence under same parent rejected',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T2','A1',0),[row('Task','T1','A1',0)]),'SIBLING_SEQUENCE_CONFLICT'));
test('update keeps own sequence',()=>ok(PPCS_validateWbsSequence_('Task',row('Task','T1','A1',0),[row('Task','T1','A1',0),row('Task','T2','A1',1)])));
test('update can change to unused sequence',()=>ok(PPCS_validateWbsSequence_('Task',row('Task','T1','A1',4),[row('Task','T1','A1',0),row('Task','T2','A1',1)])));
test('update cannot take sibling sequence',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T1','A1',1),[row('Task','T1','A1',0),row('Task','T2','A1',1)]),'SIBLING_SEQUENCE_CONFLICT'));
test('negative sequence rejected',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T1','A1',-1),[]),'INVALID_SEQUENCE_NO'));
test('fractional sequence rejected',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T1','A1',1.2),[]),'INVALID_SEQUENCE_NO'));
test('string sequence rejected',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T1','A1','1'),[]),'INVALID_SEQUENCE_NO'));
test('missing record ID rejected',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','','A1',0),[]),'INVALID_RECORD_ID'));
test('missing parent rejected',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T1','',0),[]),'INVALID_PARENT_ID'));
test('unknown entity rejected',()=>bad(PPCS_validateWbsSequence_('Project',{},[]),'INVALID_ENTITY_TYPE'));
test('malformed existing sibling sequence fails closed',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T2','A1',2),[row('Task','T1','A1','0')]),'INVALID_EXISTING_SEQUENCE'));
test('pre-existing sibling duplicates fail closed',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T3','A1',3),[row('Task','T1','A1',0),row('Task','T2','A1',0)]),'EXISTING_SIBLING_DUPLICATE'));
test('update fails closed when current sibling set already has duplicate values',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T1','A1',5),[row('Task','T1','A1',0),row('Task','T2','A1',0)]),'EXISTING_SIBLING_DUPLICATE'));
test('create ignores sibling sequence in other parent',()=>ok(PPCS_validateWbsSequence_('Task',row('Task','T2','A1',0),[row('Task','T1','A2',0)])));
test('reorder maps IDs to new sequence values',()=>{const r=PPCS_planWbsSiblingReorder_('Task','A1',[row('Task','T1','A1',5),row('Task','T2','A1',9)],['T2','T1']);ok(r);assert.deepStrictEqual(r.updates,[{Record_ID:'T2',Sequence_No:0},{Record_ID:'T1',Sequence_No:1}]);});
test('reorder does not change IDs or baselines',()=>{const r=PPCS_planWbsSiblingReorder_('Task','A1',[row('Task','T1','A1',0),row('Task','T2','A1',1)],['T1','T2']);ok(r);assert.strictEqual(r.preservesRecordIDs,true);assert.strictEqual(r.modifiesApprovedBaselineSnapshots,false);});
test('reorder requires all siblings',()=>bad(PPCS_planWbsSiblingReorder_('Task','A1',[row('Task','T1','A1',0),row('Task','T2','A1',1)],['T1']),'INCOMPLETE_REORDER'));
test('reorder rejects duplicate requested ID',()=>bad(PPCS_planWbsSiblingReorder_('Task','A1',[row('Task','T1','A1',0),row('Task','T2','A1',1)],['T1','T1']),'ORDER_ID_SET_MISMATCH'));
test('reorder rejects unknown requested ID',()=>bad(PPCS_planWbsSiblingReorder_('Task','A1',[row('Task','T1','A1',0)],['T9']),'ORDER_ID_SET_MISMATCH'));
test('reorder rejects wrong parent row',()=>bad(PPCS_planWbsSiblingReorder_('Task','A1',[row('Task','T1','A2',0)],['T1']),'PARENT_SCOPE_MISMATCH'));
test('reorder rejects duplicate stored IDs',()=>bad(PPCS_planWbsSiblingReorder_('Task','A1',[row('Task','T1','A1',0),row('Task','T1','A1',1)],['T1','T1']),'INVALID_OR_DUPLICATE_RECORD_ID'));
test('reorder rejects empty sibling list',()=>bad(PPCS_planWbsSiblingReorder_('Task','A1',[],[]),'INVALID_REORDER_INPUT'));
test('reorder requires valid stored sequence values',()=>bad(PPCS_planWbsSiblingReorder_('Task','A1',[row('Task','T1','A1',-1)],['T1']),'INVALID_EXISTING_SEQUENCE'));
test('reorder reports lock and audit requirements',()=>{const r=PPCS_planWbsSiblingReorder_('Module','P1',[row('Module','M1','P1',8)],['M1']);ok(r);assert.strictEqual(r.requiresServerLockAndBatchWrite,true);assert.strictEqual(r.requiresAuditEvent,true);});
test('invalid existing row ID fails closed',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T2','A1',2),[row('Task','','A1',0)]),'INVALID_EXISTING_ID'));
test('duplicate IDs in supplied existing rows rejected',()=>bad(PPCS_validateWbsSequence_('Task',row('Task','T3','A1',2),[row('Task','T1','A1',0),row('Task','T1','A2',1)]),'DUPLICATE_EXISTING_ID'));
console.log(passed+'/31 synthetic WBS sequence cases passed.');if(passed!==31)process.exitCode=1;
