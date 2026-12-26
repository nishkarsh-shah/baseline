/* Saving and syncing. Every change goes into a small queue first, so nothing typed is lost
   when the connection drops: it shows at once, and is sent (or sent again) when possible. */
const Store=(()=>{
const COLS=['foods','days','weights','nights','reviews','config'], KEY='baseline-queue-v1';
const server=Object.fromEntries(COLS.map(c=>[c,new Map()])), fresh=new Set(), seen=new Set();
let db=null,phase='loading',out=[],busy=null,timer=0,onChange=()=>{},slow=false,wait=4000;
const keep=()=>{try{out.length?localStorage.setItem(KEY,JSON.stringify(out)):localStorage.removeItem(KEY)}catch{}};
try{const q=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(q))out=q.filter(o=>o&&/^[a-z]+\/[\w-]{1,80}$/.test(o.path)).map(o=>({...o,old:1,err:null}))}catch{}
const limit=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r({code:'unavailable'}),ms))]);
const raw=()=>{const r={};for(const c of COLS)r[c]=new Map(server[c]);for(const o of out){const [c,id]=o.path.split('/');if(r[c])o.data?r[c].set(id,o.data):r[c].delete(id)}return r};
/* Many entries at once, from a backup. They wait behind anything typed meanwhile, and the page redraws only now and then. */
let lag=0;const left=()=>out.filter(o=>o.b&&!o.err).length,soon=()=>{if(!left())return keep(),onChange();if(!lag)lag=setTimeout(()=>{lag=0;keep();onChange()},400)};
function add(l){out=out.concat(l.map(([path,data])=>({path,data:{...data,at:data.at||Date.now()},ts:Date.now(),b:1})));keep();onChange();flush()}
/* Everything saved, with the foods that are too old for the app to load. It fails rather than leave something out. */
async function all(){if(!db||phase!=='ready')throw {code:'unavailable'};
 const s=await limit(db.collection('foods').where('d','<',from()).get(),20000);if(s.metadata?.fromCache)throw {code:'unavailable'};
 const r=raw();for(const d of s.docs)if(!r.foods.has(d.id)&&!out.some(o=>o.path==='foods/'+d.id))r.foods.set(d.id,d.data());return r}
function put(path,data){out=out.filter(o=>o.path!==path||o===busy);out.push({path,data:data?{...data,at:data.at||Date.now()}:null,ts:Date.now()});keep();onChange();flush()}
async function flush(){
 if(!db||busy||phase==='gone')return;clearTimeout(timer);
 for(let o;o=out.find(x=>!x.err&&!x.b)||out.find(x=>!x.err);){
  const [c,id]=o.path.split('/');
  /* A change left over from an earlier visit never replaces something newer. */
  if(o.old&&fresh.has(c)&&((server[c].get(id)?.at||0)>o.ts)){out=out.filter(x=>x!==o);keep();continue}
  if(o.old&&!fresh.has(c))break;
  /* A backup only fills gaps. */
  if(o.b&&server[c].has(id)){out=out.filter(x=>x!==o);soon();continue}
  busy=o;let e=null;
  try{const d=db.doc(o.path);await limit(o.data?d.set(o.data):d.delete(),20000)}catch(x){e=x||{}}
  busy=null;
  if(!e){o.data?server[c].set(id,o.data):server[c].delete(id);out=out.filter(x=>x!==o);wait=4000;o.b?soon():(keep(),onChange());continue}
  if(['invalid_argument','quota_exceeded','transform_error'].includes(e.code)){o.err=e.code;if(o.b&&e.code==='quota_exceeded')for(const x of out)if(x.b)x.err=e.code;keep();onChange();continue}
  if(['revoked','not_granted','capability_disabled','capability_removed'].includes(e.code)){phase='gone';onChange();return}
  o.tried=1;onChange();timer=setTimeout(flush,wait);wait=Math.min(60000,wait*2);return}
 onChange()}
const from=()=>DL.add(DL.todayAt(Date.now()),-430);
async function start(cb){
 onChange=cb;const t=setTimeout(()=>{slow=true;cb()},10000);
 try{db=await self.claude?.use('db')||null}catch{db=null}
 if(!db){clearTimeout(t);phase='none';cb();return}
 const cut=from();
 for(const c of COLS){const q=c==='foods'?db.collection(c).where('d','>=',cut):db.collection(c);
  q.onSnapshot(s=>{server[c]=new Map(s.docs.map(d=>[d.id,d.data()]));seen.add(c);if(!s.metadata?.fromCache)fresh.add(c);
   if(fresh.size===COLS.length&&phase!=='gone'){clearTimeout(t);slow=false;phase='ready'}left()?soon():cb();if(out.length)flush()},
   ()=>{clearTimeout(t);phase='gone';cb()})}}
addEventListener('online',()=>{wait=4000;flush()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});
return {start,put,add,all,get left(){return left()},raw,flush,get db(){return db},get phase(){return phase},get slow(){return slow},get shown(){return seen.size===COLS.length},
 get unsent(){return out.filter(o=>o.tried||o.err||o.old).length},get failed(){return out.filter(o=>o.err).map(o=>{const [c,id]=o.path.split('/');return {...o,had:!!server[c]?.has(id)}})},drop(){out=out.filter(o=>!o.err);keep();onChange()}}
})();
