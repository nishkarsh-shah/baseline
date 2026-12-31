// The WHOOP add-on when the app's window is hidden.  Run: node --test src/tests/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const Source=new Function(fs.readFileSync(path.join(__dirname,'../app/addons/whoop/whoop.js'),'utf8')+';return Source')();
/* fails: how many runs are refused before one works. */
async function sync(ask,fails,code='ENOTSUP'){
 const seen={runs:0,shown:0,saved:0};
 const src=Source({changed(){},saveNights(){seen.saved++;return 1},Store:{phase:'ready',raw:()=>({config:new Map()})},
  D:{todayAt:()=>'2026-01-02',nightIn:()=>false,num:v=>typeof v==='number'?v:null,syncDays:()=>5,olderBack:()=>null}});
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

/* Older nights: 60 days at a time. nights: how many days back there is data. failAt: the run that WHOOP turns down. */
const logic=new Function('PROFILE',fs.readFileSync(path.join(__dirname,'../app/logic.js'),'utf8')+';return DL')({});
async function older(state,ask,nights,failAt,junk){
 const raw={config:new Map(state?[['nights',state]]:[]),nights:new Map([['x',1]])},backs=[],saved=new Set();let runs=0;
 const src=new Function('setTimeout',fs.readFileSync(path.join(__dirname,'../app/addons/whoop/whoop.js'),'utf8')+';return Source')(f=>f())({changed(){},Store:{phase:'ready',raw:()=>raw},
  D:{...logic,todayAt:()=>'2026-12-31',nightIn:()=>false},
  saveNights(d,more={}){raw.config.set('nights',{...raw.config.get('nights'),at:1,exact:2,...more});const k=Object.keys(d);k.forEach(x=>saved.add(x));return k.length}});
 await src.sync({permissions:{state:async()=>'granted'},childProcess:{exec:async c=>{if(++runs===failAt)return {stdout:'{"error":"WHOOP is busy."}'};
  if(junk)return {stdout:JSON.stringify({days:junk})};
  const [,n,b]=/ sync (\d+) (\d+); fi$/.exec(c).map(Number),days={};backs.push(b);for(let i=b?b+2:0;i<=b+n-2;i++)if(i<nights)days[logic.add('2026-12-31',-i)]={s:7};return {stdout:JSON.stringify({days})}}}},ask);
 return {backs,saved,c:raw.config.get('nights'),t:src.state.t,bad:src.state.bad,runs}}
test('a press loads older nights with no gap, and stops after a year when nothing older is there',async()=>{const s=await older(null,true,200);
 A.equal(s.saved.size,200);A.equal(s.c.all,1);A.ok(s.c.to<='2025-12-31');A.ok(s.runs<10);A.match(s.t,/older days loaded/)});
test('with years of data it stops at three years',async()=>{const s=await older(null,true,5000);
 A.equal(s.c.all,1);A.ok(s.saved.size>=1095&&s.saved.size<1160);A.ok(s.runs<24)});
test('a part that fails is where the next press goes on',async()=>{const s=await older(null,true,400,4);
 A.equal(s.bad,1);A.match(s.t,/back to .*Press Sync now to go on/);const n=await older(s.c,true,400);
 A.equal(new Set([...s.saved,...n.saved]).size,400);A.ok(n.backs[1]>100);A.equal(n.c.all,1)});
test('the hourly check never loads older nights, and a finished one is not repeated',async()=>{
 A.equal((await older(null,false,400)).runs,1);A.equal((await older({at:1,exact:2,all:1,to:'2025-01-01'},true,400)).runs,1)});
test('answers that don’t belong to the dates asked for end it after a year',async()=>{const s=await older(null,true,0,0,{'2026-12-30':{s:7},'not a date':{s:7},'1999-01-01':{s:7}});
 A.equal(s.c.all,1);A.ok(s.runs<10)});
test('a damaged saved date never reaches the command',async()=>{for(const to of ['5; rm -rf ~','$(id)',{},1e30,null,'1999-01-01','2030-01-01']){
 const s=await older({at:1,exact:2,to},true,100);A.ok(s.backs.every(b=>Number.isInteger(b)&&b>=0&&b<=1200),String(to))}});
test('in full screen it says to leave full screen, not to restart',async()=>{Object.assign(global,{screen:{availWidth:1470,availHeight:843},innerWidth:1470,innerHeight:923});
 try{const s=await sync(true,9);A.match(s.t,/Leave full screen/);global.innerHeight=700;A.match((await sync(true,9)).t,/Quit both/)}finally{for(const k of ['screen','innerWidth','innerHeight'])delete global[k]}});
