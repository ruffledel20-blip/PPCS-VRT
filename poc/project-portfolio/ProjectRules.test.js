'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
vm.runInThisContext(fs.readFileSync(__dirname+'/../../ProjectRules.gs','utf8'),{filename:'ProjectRules.gs'});
let passed=0;
function test(n,f){try{f();passed++;console.log('PASS '+n);}catch(e){console.error('FAIL '+n+': '+e.message);process.exitCode=1;}}
function ok(r){assert.strictEqual(r.valid,true,r.message||r.code);}
function bad(r,code){assert.strictEqual(r.valid,false);if(code)assert.strictEqual(r.code,code);}
const portfolios=[{Portfolio_ID:'P1'},{Portfolio_ID:'P2'}];
const projects=[{Project_ID:'PR1',Portfolio_ID:'P1',Project_Code:'ABC'}];
const candidate=(id,p,c)=>({Project_ID:id,Portfolio_ID:p,Project_Code:c});
test('valid project references existing portfolio',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR3','P1','XYZ'),portfolios,projects)));
test('project must have a portfolio',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','','XYZ'),portfolios,projects),'PORTFOLIO_REQUIRED'));
test('unknown portfolio rejected',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P9','XYZ'),portfolios,projects),'PORTFOLIO_NOT_FOUND'));
test('same code in different portfolio allowed',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR3','P2','ABC'),portfolios,projects)));
test('same code in same portfolio rejected',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','ABC'),portfolios,projects),'PROJECT_CODE_CONFLICT'));
test('same project can retain its own code',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR1','P1','ABC'),portfolios,projects)));
test('same project can change its code',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR1','P1','NEW'),portfolios,projects)));
test('same project can be reassigned when destination code unused',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR1','P2','ABC2'),portfolios,projects)));
test('reassignment checks destination duplicate',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR1','P2','ABC'),portfolios,[...projects,{Project_ID:'PR2',Portfolio_ID:'P2',Project_Code:'ABC'}]),'PROJECT_CODE_CONFLICT'));
test('missing Project_ID rejected',()=>bad(PPCS_validateProjectPortfolio_(candidate('','P1','X'),portfolios,projects),'INVALID_PROJECT_ID'));
test('missing Project_Code rejected',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1',''),portfolios,projects),'PROJECT_CODE_REQUIRED'));
test('unknown portfolio list entry fails closed',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),[{Portfolio_ID:''}],[]),'INVALID_PORTFOLIO_DATA'));
test('duplicate portfolio IDs fail closed',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),[{Portfolio_ID:'P1'},{Portfolio_ID:'P1'}],[]),'DUPLICATE_PORTFOLIO_ID'));
test('duplicate existing project IDs fail closed',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),portfolios,[{Project_ID:'PR1',Portfolio_ID:'P1',Project_Code:'A'},{Project_ID:'PR1',Portfolio_ID:'P1',Project_Code:'B'}]),'DUPLICATE_PROJECT_ID'));
test('malformed existing project fails closed',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),portfolios,[{Project_ID:''}]),'INVALID_EXISTING_PROJECT'));
test('missing authoritative arrays rejected',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),null,[]),'INVALID_INPUT'));
test('candidate code comparison is exact',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR3','P1','abc'),portfolios,projects)));
test('existing project with no portfolio fails closed',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),portfolios,[{Project_ID:'PR4',Project_Code:'X'}]),'INVALID_EXISTING_PROJECT'));
test('existing project with unknown portfolio fails closed',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),portfolios,[{Project_ID:'PR4',Portfolio_ID:'P9',Project_Code:'X'}]),'INVALID_EXISTING_PROJECT'));
test('existing project with blank Project_Code fails closed',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),portfolios,[{Project_ID:'PR4',Portfolio_ID:'P1',Project_Code:' '}]),'INVALID_EXISTING_PROJECT'));
test('duplicate existing codes in one Portfolio fail closed',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),portfolios,[{Project_ID:'PR1',Portfolio_ID:'P1',Project_Code:'ABC'},{Project_ID:'PR2',Portfolio_ID:'P1',Project_Code:'ABC'}]),'DUPLICATE_EXISTING_PROJECT_CODE'));
test('duplicate existing codes across different Portfolios are allowed',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR3','P1','XYZ'),portfolios,[{Project_ID:'PR1',Portfolio_ID:'P1',Project_Code:'ABC'},{Project_ID:'PR2',Portfolio_ID:'P2',Project_Code:'ABC'}])));
test('project update cannot retain a code used by another Project',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR1','P1','ABC'),portfolios,[{Project_ID:'PR1',Portfolio_ID:'P1',Project_Code:'ABC'},{Project_ID:'PR2',Portfolio_ID:'P1',Project_Code:'ABC'}]),'PROJECT_CODE_CONFLICT'));
test('project update can repair its own pre-existing duplicate code',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR1','P1','NEW'),portfolios,[{Project_ID:'PR1',Portfolio_ID:'P1',Project_Code:'ABC'},{Project_ID:'PR2',Portfolio_ID:'P1',Project_Code:'ABC'}])));
test('no mutation of supplied rows',()=>{const p=JSON.stringify(projects),r=PPCS_validateProjectPortfolio_(candidate('PR3','P1','XYZ'),portfolios,projects);ok(r);assert.strictEqual(JSON.stringify(projects),p);});
test('handles prototype-like Portfolio IDs safely',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR3','__proto__','X'),[{Portfolio_ID:'__proto__'}],[])));
test('detects duplicate prototype-like Portfolio IDs',()=>bad(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),[{Portfolio_ID:'__proto__'},{Portfolio_ID:'__proto__'}],[]),'DUPLICATE_PORTFOLIO_ID'));
test('handles prototype-like existing Project IDs safely',()=>ok(PPCS_validateProjectPortfolio_(candidate('PR3','P1','X'),portfolios,[{Project_ID:'__proto__',Portfolio_ID:'P1',Project_Code:'Y'}])));

console.log(passed+'/28 synthetic Project/Portfolio cases passed.');if(passed!==28)process.exitCode=1;
