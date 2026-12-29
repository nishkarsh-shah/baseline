// The WHOOP add-on when the app's window is hidden.  Run: node --test src/tests/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const Source=new Function(fs.readFileSync(path.join(__dirname,'../app/addons/whoop/whoop.js'),'utf8')+';return Source')();
/* fails: how many runs are refused before one works. */
async function sync(ask,fails,code='ENOTSUP'){
 const seen={runs:0,shown:0,saved:0};
 const src=Source({changed(){},saveNights(){seen.saved++;return 1},Store:{phase:'ready',raw:()=>({config:new Map()})},
  D:{todayAt:()=>'2026-01-02',nightIn:()=>false,num:v=>typeof v==='number'?v:null,syncDays:()=>5}});
 await src.sync({permissions:{state:async()=>'granted'},window:{show:async()=>{seen.shown++}},
  childProcess:{exec:async()=>{if(++seen.runs<=fails)throw new Error(code+': refused');return {stdout:'{"days":{}}'}}}},ask);
 return {...seen,...src.state}}
test('a check by itself asks for a press instead of showing an error code',async()=>{const s=await sync(false,9);
 A.deepEqual([s.runs,s.shown,s.saved,s.bad,s.busy],[1,0,0,1,0]);A.match(s.t,/Press Sync now, then Allow/)});
test('a press brings the window up and tries once more',async()=>{const s=await sync(true,1);
 A.deepEqual([s.runs,s.shown,s.saved,s.bad,s.t],[2,1,1,0,'1 day updated.'])});
test('a press that still can’t ask stops after two tries',async()=>{const s=await sync(true,9);
 A.deepEqual([s.runs,s.saved,s.bad,s.busy],[2,0,1,0]);A.match(s.t,/Quit both BaseLine and Claude/)});
test('other errors are not tried again',async()=>{const s=await sync(true,9,'EPERM');
 A.deepEqual([s.runs,s.shown,s.bad],[1,0,1])});
