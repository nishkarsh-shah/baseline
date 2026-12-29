/* BaseLine: all the rules, with no page code, so they can be tested on their own.
   Dates are 'YYYY-MM-DD' strings. Weeks start on Monday. */
const DL=(()=>{
const DAY=864e5, MIN_P=PROFILE.proteinMin, STEP=150, MAX_K=PROFILE.maxKcal, NEED_DAYS=4;
/* Losing: start a little under the usual average, go down in smaller steps, and never under a floor. */
const MIN_K=Math.max(1200,PROFILE.minKcal||1500), LESS=250, DOWN=100, CALM=.5;
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WDL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const parse=s=>new Date(s+'T00:00:00Z'), iso=d=>d.toISOString().slice(0,10);
const add=(s,n)=>iso(new Date(+parse(s)+n*DAY)), diff=(a,b)=>Math.round((parse(a)-parse(b))/DAY);
const dow=s=>(parse(s).getUTCDay()+6)%7, monday=s=>add(s,-dow(s));
const isDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(parse(s))&&iso(parse(s))===s;
/* A day runs until 4 am, so a midnight snack still belongs to the evening before. */
const todayAt=now=>{const d=new Date(+now-4*36e5),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const long=s=>`${WDL[dow(s)]} ${+s.slice(8)} ${MON[+s.slice(5,7)-1]}`, short=s=>`${+s.slice(8)} ${MON[+s.slice(5,7)-1].slice(0,3)}`;
const span=(a,b)=>a.slice(0,7)===b.slice(0,7)?`${+a.slice(8)} to ${+b.slice(8)} ${MON[+b.slice(5,7)-1]}`:`${short(a)} to ${short(b)}`;
const range=(a,b)=>{const o=[];for(let d=a;d<=b;d=add(d,1))o.push(d);return o};
const monthDays=m=>{const o=[];for(let d=m+'-01';d.slice(0,7)===m;d=add(d,1))o.push(d);return o};
const addMonth=(m,n)=>{let y=+m.slice(0,4),k=+m.slice(5)-1+n;y+=Math.floor(k/12);k=((k%12)+12)%12;return y+'-'+String(k+1).padStart(2,'0')};
const mean=v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null, rd=(n,p=1)=>{const k=10**p;return Math.round(n*k+1e-6)/k};
const num=(v,lo=-1e15,hi=1e15)=>{if(v===null||v===undefined||v==='')return null;const n=Number(v);return Number.isFinite(n)?Math.min(hi,Math.max(lo,n)):null};

/* ---- Plans and goals ---- */
/* Lose or gain, counted from the week it was chosen, so earlier weeks keep the rules they had. */
const planAt=(d,cfg)=>(Array.isArray(cfg?.plans)?cfg.plans:[]).filter(x=>isDate(x?.m)&&(x.a==='lose'||x.a==='gain')&&x.m<=monday(d)).sort((a,b)=>a.m<b.m?-1:1).pop()?.a||(PROFILE.plan==='lose'?'lose':'gain');
/* A weight goal belongs to the plan it was set for. After a switch it is ignored until a new one is set. */
const NONE={kg:null,by:null},fits=(g,plan)=>(g?.a||(PROFILE.plan==='lose'?'lose':'gain'))===plan;
/* Is this calorie number good for this goal? Losing needs a range: eating far too little is not a success. */
const lowest=T=>r50(T*.8), meets=(k,T,lose)=>!!T&&k!=null&&(lose?k<=T&&k>=lowest(T):k>=T);
/* A gym goal the person sets counts from the week they set it, so earlier weeks keep the goal they had. 0 means automatic. */
const trainGoal=(d,cfg)=>{const g=(Array.isArray(cfg?.gym)?cfg.gym:[]).filter(x=>isDate(x?.m)&&num(x.n,0,7)!=null&&x.m<=monday(d)).sort((a,b)=>a.m<b.m?-1:1).pop();return (g?Math.round(num(g.n,0,7)):num(cfg?.train,1,7))||(PROFILE.sessions)};

/* ---- Weight unit ----
   Every weight is saved and calculated in kg. Pounds are only a way to show and type them, so switching never changes an entry. */
const LB=2.20462;let lbs=false;
const unit=()=>lbs?'lb':'kg', inUnit=kg=>lbs?kg*LB:kg, wn=(kg,p=1)=>rd(inUnit(kg),p), wt=(kg,p=1)=>wn(kg,p).toFixed(p), wtu=(kg,p=1)=>wt(kg,p)+' '+unit();
/* Written recaps are saved as text. Any weight in them is shown in the unit chosen now, whichever one it was written in. */
const inText=t=>String(t).replace(/(\d+(?:\.\d+)?)(?:(\s*(?:to|and|or|-|–)\s*)(\d+(?:\.\d+)?))?(\s*|-)(kilograms?|kgs?|pounds?|lbs?)\b/gi,(all,a,mid,b,gap,u)=>{const from=/^k/i.test(u)?'kg':'lb';if(from===unit())return all;const c=n=>String(wn(from==='lb'?n/LB:+n));return c(a)+(b?mid+c(b):'')+(gap||' ')+unit()});
/* A goal is a round number, so "70 kg" and not "70.0 kg" */
const goalText=kg=>wn(kg)+' '+unit();
/* Three decimals, so 155 lb comes back as 155.0 and not 154.9 */
const toKg=(v,u=unit())=>u==='lb'?rd(v/LB,3):v;

/* ---- Everything known, one record per day ---- */
function build(raw,today){
 const D={},day=d=>D[d]??={d,k:null,p:null,lo:0,hi:0,items:[],pend:0,t:null,w:null,wn:0,s:null,r:null,h:null,b:null};
 for(const [id,x] of raw.foods){if(!isDate(x?.d))continue;const e=day(x.d),k=num(x.k,0,20000);e.items.push({...x,id,k,p:num(x.p,0,1000),lo:num(x.lo,0,20000),hi:num(x.hi,0,20000)});
  if(k==null)e.pend++;else{e.k=(e.k||0)+k;e.p=(e.p||0)+(num(x.p,0,1000)||0);e.lo+=num(x.lo,0,20000)??k;e.hi+=num(x.hi,0,20000)??k}}
 for(const [d,x] of raw.days)if(isDate(d)&&['T','M','R'].includes(x?.t))day(d).t=x.t;
 const W=[];for(const [id,x] of raw.weights){const kg=num(x?.kg,1,500);if(isDate(x?.d)&&kg!=null)W.push({id,d:x.d,kg,at:num(x.at)||0})}
 W.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.at-b.at);
 for(const x of W){const e=day(x.d);e.w=((e.w||0)*e.wn+x.kg)/(e.wn+1);e.wn++}
 const own=Object.keys(D).filter(d=>d<=today).sort();
 /* Sleep and recovery is off until it is turned on, or until a night is saved. While off, saved nights are kept but not used anywhere. */
 const cfg=raw.config.get('main')||{},sleep=typeof cfg.sleep==='boolean'?cfg.sleep:raw.nights.size>0;
 if(sleep)for(const [d,x] of raw.nights)if(isDate(d)){const e=day(d);e.s=num(x?.s,0,24);e.r=num(x?.r,0,100);e.z=num(x?.z,0,100);e.h=num(x?.h,0,400);e.b=num(x?.b,20,200);e.lift=(Array.isArray(x?.w)?x.w:[]).find(isLift)||null}
 for(const e of Object.values(D))e.items.sort((a,b)=>(num(a.at0??a.at)||0)-(num(b.at0??b.at)||0));
 const start=own[0]||today;lbs=cfg.unit==='lb';
 const blank=d=>({d,k:null,p:null,lo:0,hi:0,items:[],pend:0,t:null,w:null,wn:0,s:null,r:null,h:null,b:null});
 const plan=planAt(today,cfg),set={kg:num(cfg.goal?.kg,25,250)??(PROFILE.goal.kg||null),by:isDate(cfg.goal?.by)?cfg.goal.by:PROFILE.goal.by||null,a:cfg.goal?.a};
 const M={D,W,start,today,cfg,plan,lose:plan==='lose',has:own.length>0,sleep,nights:sleep&&raw.nights.size>0,goal0:set,goal:fits(set,plan)?set:NONE,
  get:d=>D[d]||blank(d),
  /* T, M, R, or '?' for not answered, 0 for upcoming, null for before the first day */
  st:d=>d>today?0:D[d]?.t||(d===today||(own.length&&d>=start)?'?':null)};
 /* Which sleep numbers this person's source records. A number that was never saved is left out of every page. */
 const all4=['r','s','h','b'];M.mets=all4.filter(q=>Object.values(D).some(e=>e[q]!=null));if(!M.mets.length)M.mets=all4;
 M.kind=kinds(raw);M.targets=targets(M);M.target=d=>M.targets.find(t=>t.m===monday(d))?.k??null;
 /* hit: does this number meet that day's goal? met: the same for the day itself. While losing, today stays open until it is over. */
 M.loseAt=d=>planAt(d,cfg)==='lose';M.hit=(d,k)=>meets(k,M.target(d),M.loseAt(d));M.met=d=>M.hit(d,M.get(d).k)&&!(d>=today&&M.loseAt(d));
 return M}

const ONE=(M,a,b)=>range(a,b).map(M.get);
function stats(M,a,b){
 const all=ONE(M,a,b),v=all.filter(x=>x.d<=M.today),c=q=>v.map(x=>x[q]).filter(x=>x!=null),done=v.filter(x=>x.k!=null&&(x.d<M.today)),W=v.filter(x=>x.w!=null);
 return {from:a,to:b,days:v,n:done.length,k:mean(done.map(x=>x.k)),p:mean(done.map(x=>x.p)),T:v.filter(x=>x.t==='T').length,Mi:v.filter(x=>x.t==='M').length,R:v.filter(x=>x.t==='R').length,
  un:v.filter(x=>x.d<M.today&&M.st(x.d)==='?').length,s:mean(c('s')),r:mean(c('r')),z:mean(c('z')),h:mean(c('h')),b:mean(c('b')),nights:c('r').length||c('s').length,w:mean(W.map(x=>x.w)),wd:W.length,readings:W.reduce((m,x)=>m+x.wn,0),pOK:done.filter(x=>x.p>=MIN_P).length}}

/* ---- Weight ---- */
const weighed=(M,at=M.today)=>M.W.filter(x=>x.d<=at);
const daily=(M,at=M.today)=>{const m=new Map();weighed(M,at).forEach(x=>m.has(x.d)?m.get(x.d).push(x.kg):m.set(x.d,[x.kg]));return [...m].map(([d,v])=>({d,kg:mean(v),n:v.length}))};
/* kg per week from a straight line through the last 28 days */
function pace(M,at=M.today){const p=daily(M,at).filter(x=>x.d>add(at,-28));if(p.length<4||diff(p[p.length-1].d,p[0].d)<10)return null;
 const x=p.map(q=>diff(q.d,p[0].d)),y=p.map(q=>q.kg),mx=mean(x),my=mean(y);return x.reduce((s,v,i)=>s+(v-mx)*(y[i]-my),0)/x.reduce((s,v)=>s+(v-mx)**2,0)*7}
const current=(M,at=M.today)=>{const p=daily(M,at);if(!p.length)return null;const e=p[p.length-1].d;return mean(p.filter(x=>x.d>add(e,-7)).map(x=>x.kg))};
/* Goals keep their history, so a new goal never changes how earlier weeks were judged. */
const goalAt=(M,at)=>{if(at>=M.today)return M.goal;const g=(Array.isArray(M.cfg.goals)?M.cfg.goals:[]).filter(x=>isDate(x?.d)&&x.d<=at&&isDate(x.by)&&num(x.kg,25,250)!=null).sort((a,b)=>a.d<b.d?-1:1).pop()||M.goal0;return fits(g,planAt(at,M.cfg))?g:NONE};
/* Calorie goals the person set, by week. k 0 means automatic again from that week. */
const ownGoals=cfg=>{const l=(Array.isArray(cfg?.targets)?cfg.targets:[]).filter(x=>isDate(x?.m)&&(x.k===0||num(x.k,800,6000)!=null)).map(x=>({m:monday(x.m),k:num(x.k,0,6000)})),t=cfg?.target;if(!Array.isArray(cfg?.targets)&&isDate(t?.from)&&num(t.k,800,6000)!=null)l.push({m:monday(t.from),k:num(t.k,800,6000)});return l.sort((a,b)=>a.m<b.m?-1:1)};
function need(M,at=M.today){const G=goalAt(M,at);if(!G.kg||!G.by)return null;const c=current(M,at),w=diff(G.by,at)/7;return c==null||w<=0?null:(num(G.kg)-c)/w}
/* The seven readings nearest in time: only used to catch typing mistakes. */
function typical(M,d,skip){const v=M.W.filter(x=>x.id!==skip).sort((a,b)=>Math.abs(diff(a.d,d))-Math.abs(diff(b.d,d))||b.at-a.at).slice(0,7).map(x=>x.kg).sort((a,b)=>a-b);return v.length?v[v.length>>1]:null}
function checkWeight(M,rawText,d,skip){
 /* "150 lb" and "68 kg" both work whatever the setting is. A bare number is read in the chosen unit. */
 const typed=String(rawText).trim(),q=/^(\d+(?:[.,]\d+)?)\s*(kgs?|lbs?)?$/i.exec(typed),n=q?rd(+q[1].replace(',','.')):NaN,said=q?.[2]?.slice(0,2).toLowerCase(),u=said||unit(),v=toKg(n,u),t=typical(M,d,skip),ref=t??PROFILE.startKg,fits=x=>x>=25&&x<=350;
 if(fits(v)&&(t==null?Math.abs(v-PROFILE.startKg)<=10:Math.abs(v-t)<=2))return {ok:v};
 /* alt: the same number in the other unit, when that fits much better. Checked before the limits, since 50 kg typed as pounds is under them. */
 const alt=said?NaN:toKg(n,u==='lb'?'kg':'lb');
 if(fits(alt)&&Math.abs(alt-ref)<=(t==null?8:3))return {typed,kg:fits(v)?v:0,alt,text:`${n.toFixed(1)} looks like ${u==='lb'?'kilograms':'pounds'}. That is ${wtu(alt)}.`};
 if(!fits(v))return {bad:`Enter a weight in ${unit()}, such as ${wt(PROFILE.startKg||70)}.`};
 if(t==null)return {typed,kg:v,alt:0,text:`This is your first weigh-in. Is ${wtu(v)} right?`};
 return {typed,kg:v,alt:0,text:`${wtu(v)} is ${wtu(Math.abs(v-t))} ${v>t?'above':'below'} your recent weights. Is that right?`}}

/* The fastest steady change for a body weight, in kg a week: 1% of it, and never more than 0.9 kg (2 lb). See docs/how-it-works.md. */
const maxPace=kg=>Math.min(.9,(num(kg,25,350)??90)*.01);
/* The lowest the automatic goal can go while losing. A change counts from its week, like the other goals. */
const floorAt=(d,cfg)=>num((Array.isArray(cfg?.floors)?cfg.floors:[]).filter(x=>isDate(x?.m)&&(x.k===0||num(x.k)!=null)&&x.m<=monday(d)).sort((a,b)=>a.m<b.m?-1:1).pop()?.k||MIN_K,1200,3000);

/* ---- Weekly calorie target: small steps, only after a week that got close ---- */
const r50=n=>Math.round(n/50)*50, F=n=>Math.round(n).toLocaleString('en-US');
/* Losing. Food is only lowered when weigh-ins show it is needed, and it goes back up when weight drops too fast. */
function losing(e,L,prev,pc,nd,before,floor,fast){
 const fresh=before!==prev,p=pc==null?'':`${wn(Math.abs(pc),2)} ${unit()} a week`,up=t=>{if(before&&prev>before){e.why=`${t} The goal went up a week ago, so it stayed the same.`;return}e.k=Math.min(MAX_K,prev+STEP);e.why=`${t} It went up ${F(e.k-prev)}.`};
 if(prev==null){e.k=Math.max(floor,Math.min(MAX_K,r50(L.k-LESS)));e.why=e.k===floor?`You averaged ${F(L.k)}. The goal never goes below ${F(floor)} by itself.`:`You averaged ${F(L.k)}. This is about ${LESS} less.`}
 else if(pc!=null&&pc<=-fast)up(`Weight was going down ${p}, which is fast.`);
 else if(pc!=null&&nd!=null&&nd>=0){if(pc<-.1)up('You reached your weight goal and it is still going down.');else e.why='You’re at your weight goal. It stayed the same.'}
 else if(pc==null)e.why='It only goes down when weigh-ins show it is needed, so it stayed the same.';
 else if(pc<=Math.max(nd??-.4,-CALM)*.85)e.why=`Weight was going down ${p}, which is enough. It stayed the same.`;
 else if(L.k<lowest(prev))e.why=`You averaged ${F(L.k)}, well under ${F(prev)}. Going lower would not help, so it stayed the same.`;
 else if(L.k>prev+STEP)e.why=`You averaged ${F(L.k)}. It goes down after a week within ${STEP} of ${F(prev)}.`;
 else if(prev<=floor)e.why='This is the lowest it goes without you setting it.';
 else if(fresh)e.why='It changed a week ago. It goes down every second week at most, so weigh-ins can show the effect.';
 else{e.k=Math.max(floor,prev-DOWN);e.why=`You averaged ${F(L.k)}, close to ${F(prev)}, and weight ${pc>-.1?'isn’t going down yet':'is going down slowly'}. The goal went down ${F(prev-e.k)}.`}}
function targets(M){
 const o=[];let prev=null;if(!M.has)return o;const own=ownGoals(M.cfg);let seen='';
 for(let m=monday(M.start);m<=M.today;m=add(m,7)){
  const L=stats(M,add(m,-7),add(m,-1)),e={m,avg:L.k,n:L.n,k:prev,why:''},pc=pace(M,add(m,-1)),nd=need(M,add(m,-1));
  const set=own.filter(x=>x.m>seen&&x.m<=m).pop();seen=m;if(set&&!set.k&&L.n>=NEED_DAYS)prev=null;
  const lose=planAt(m,M.cfg)==='lose';if(o.length&&lose!==(planAt(add(m,-7),M.cfg)==='lose'))e.k=prev=null;
  const floor=floorAt(m,M.cfg),fast=maxPace(current(M,add(m,-1)));
  if(set?.k){e.k=set.k;e.why='Set by you.'}
  else if(lose&&prev!=null&&prev<floor&&floor>floorAt(add(m,-7),M.cfg)){e.k=floor;e.why=`You raised the lowest goal to ${F(floor)}.`}
  else if(L.n<NEED_DAYS)e.why=prev==null?`Starts after a week with ${NEED_DAYS} logged days.`:`Only ${L.n} ${L.n===1?'day was':'days were'} logged the week before, so it stayed the same.`;
  else if(lose)losing(e,L,prev,pc,nd,o[o.length-2]?.k,floor,fast);
  else if(prev==null){e.k=Math.min(MAX_K,r50(L.k+STEP));e.why=`You averaged ${F(L.k)}. This is about ${STEP} more.`}
  else if(pc!=null&&nd!=null&&pc>=Math.min(nd,fast))e.why=`Weight was going up ${wn(pc,2)} ${unit()} a week, which is enough. It stayed the same.`;
  else if(L.k>=prev-STEP){e.k=Math.min(MAX_K,prev+STEP);e.why=e.k===prev?`This is the highest it goes without you setting it.`:`You averaged ${F(L.k)}, close to ${F(prev)}. It went up ${F(e.k-prev)}.`}
  else e.why=`You averaged ${F(L.k)}. It goes up after a week within ${STEP} of ${F(prev)}.`;
  prev=e.k;o.push(e)}
 return o}

/* ---- Food text ---- */
/* The tidy name to show. What was typed stays in t. */
const cap=s=>{s=String(s??'').trim().replace(/\s+/g,' ');return s.charAt(0).toUpperCase()+s.slice(1)};
const title=x=>cap(x?.n)||cap(x?.t)||'Food';
/* mul is how many portions an entry holds; none means one. k1 and p1 are one portion, kept so that going to half and back gives the same number. They stop counting once the numbers are changed by hand. */
const qty=x=>num(x?.mul,.01,100)??1;
const portions=x=>Math.max(1,Math.floor(qty(x)));
const count=m=>m%1===.5?(m>1?Math.floor(m):'')+'½':String(rd(m,2));
const one=x=>{const m=qty(x),k=num(x.k)||0,p=num(x.p)||0,k1=num(x.k1),p1=num(x.p1)||0;return k1!=null&&Math.round(k1*m)===Math.round(k)&&Math.round(p1*m)===Math.round(p)?{k:k1,p:p1}:{k:k/m,p:p/m}};
const setQty=(x,m)=>{const o=one(x),r=m/qty(x),s=v=>num(v)==null?null:num(v)*r;return {...x,mul:m===1?null:m,k1:o.k,p1:o.p,k:Math.round(o.k*m),p:Math.round(o.p*m),lo:s(x.lo),hi:s(x.hi),items:(Array.isArray(x.items)?x.items:[]).filter(Boolean).map(q=>({...q,k:s(q.k),p:s(q.p)}))}};
/* The next count for minus, plus and the half button. Half is the least. */
const stepQty=(m,s)=>s==='h'?(m<1?1:m%1?Math.floor(m):m+.5):s==='+'?(m<1?1:m+1):m>=1.5?m-1:.5;
const roomFor=(x,m)=>{const o=one(x);return m<=99&&o.k*m<=6000&&o.p*m<=400};
const amount=x=>{const a=String(x?.a??'').trim(),m=qty(x);return !a||m===1?a:/^\d+$/.test(a)?'':m>1?a+' each':m===.5?'Half of '+a:`${a} × ${count(m)}`};
const norm=t=>String(t).toLowerCase().replace(/[^\p{L}\p{N}./]+/gu,' ').trim();
/* "shake 500 kcal 30g protein" needs no estimate */
function explicit(t){const k=/(\d[\d,]{1,5})\s*(?:k?cals?|calories)\b/i.exec(t),p=/(\d{1,3}(?:\.\d)?)\s*(?:g|grams?)\s*(?:of\s*)?protein|protein\s*:?\s*(\d{1,3})/i.exec(t);if(!k||!p)return null;const kk=+k[1].replace(/,/g,'');return kk>0&&kk<=6000?{k:kk,p:Math.round(+(p[1]||p[2]))}:null}
/* What was typed, without the differences that don't matter: spacing in "200ml", word order, "a" or "1", and small words. A number stays with the word after it. Words like "no" or "large" belong to the next word, so then the order counts. */
const SMALL=new Set(['a','an','the','of','some','and','with','w','w/']),ORDER=new Set(['no','not','without','w/o','less','more','extra','only','half','double','small','medium','large','big','little']);
function words(t){const o=[],n=norm(String(t).replace(/(\d)\s*%/g,'$1pct')).replace(/(\d)(\p{L})/gu,'$1 $2').split(' ').map(w=>w==='one'?'1':w).filter(w=>w&&!SMALL.has(w));
 for(let i=0;i<n.length;i++)if(n[i]==='1'&&n[i+1]!=='pct')continue;else if(/^[\d./]+$/.test(n[i])&&n[i+1])o.push(n[i]+n[++i]);else o.push(n[i]);
 return (o.some(w=>ORDER.has(w))?o:o.sort()).join(' ')||String(t).trim()}
function known(raw,t){const n=words(t);let b=null;for(const [,x] of raw.foods)if((x.st==='ok')&&num(x.k)!=null&&words(x.t)===n&&(!b||(num(x.at)||0)>(num(b.at)||0)))b=x;return b&&setQty(b,1)}
/* An entry that Claude gave the same name and amount, on this day or, without one, the newest of any day. */
function twin(raw,n,a,not,d){const N=norm(n??''),W=words(a??'');let b=null;if(N&&W)for(const [i,x] of raw.foods)if(i!==not&&x?.st==='ok'&&num(x.k)!=null&&(!d||x.d===d)&&x.a&&norm(x.n??'')===N&&words(x.a)===W&&(!b||(num(x.at)||0)>=(num(b.x.at)||0)))b={id:i,x};return b}
/* The entry that the same words, or the same saved meal, already have on this day. */
function already(raw,d,t,id){const n=words(t);let b=null;for(const [i,x] of raw.foods)if(x?.d===d&&(i===id||words(x.t)===n)&&(x.st==='wait'||x.st==='ok'&&num(x.k)!=null)&&(!b||(num(x.at0)||0)>=(num(b.x.at0)||0)))b={id:i,x};return b}
function usual(raw,today,skip=[],n=5){const m=new Map(),cut=add(today,-45);for(const [,x] of raw.foods){if(x.st!=='ok'||num(x.k)==null||!isDate(x.d)||x.d<cut)continue;const q=norm(x.t),e=m.get(q)||{n:0,x,at:0};e.n++;if((num(x.at)||0)>=e.at){e.at=num(x.at)||0;e.x=x}m.set(q,e)}
 return [...m].filter(([q])=>!skip.includes(q)).map(([,e])=>e).sort((a,b)=>b.n-a.n||b.at-a.at).slice(0,n)}
function readEstimate(j,allowAsk){
 if(!j||typeof j!=='object'||!Array.isArray(j.items))throw {code:'invalid_json'};
 const items=j.items.slice(0,20).map(x=>({n:String(x?.name??'Food').slice(0,60),k:Math.round(num(x?.kcal,0,6000)??NaN),p:Math.round(num(x?.protein,0,400)??0)}));
 if(!items.length)return {st:'none'};if(items.some(x=>!Number.isFinite(x.k)))throw {code:'invalid_json'};
 const k=items.reduce((a,x)=>a+x.k,0),p=items.reduce((a,x)=>a+x.p,0);let lo=Math.round(num(j.low,0,20000)??k*.8),hi=Math.round(num(j.high,0,20000)??k*1.25);if(lo>k)lo=Math.round(k*.8);if(hi<k)hi=Math.round(k*1.25);
 const o=allowAsk&&Array.isArray(j.question?.options)?j.question.options.map(x=>({l:String(x?.label??'').slice(0,40),k:Math.round(num(x?.kcal,0,6000)??NaN),p:Math.round(num(x?.protein,0,400)??0)})).filter(x=>x.l&&Number.isFinite(x.k)).slice(0,3):[];
 return {st:'ok',n:cap(j.title??(items.length===1?items[0].n:'')).slice(0,80)||null,a:String(j.amount??'').trim().slice(0,60)||null,mul:null,kd:KINDS.includes(j.kind)?j.kind:null,items,k,p,lo,hi,q:o.length>1&&j.question.q?{q:String(j.question.q).slice(0,120),o}:null}}

/* ---- Usual level: the 30 nights before, needs 5 ---- */
function usualNight(M,q,d){const v=range(add(d,-30),add(d,-1)).map(x=>M.get(x)[q]).filter(x=>x!=null);return v.length<5?null:{m:mean(v),sd:Math.sqrt(mean(v.map(x=>(x-mean(v))**2))),n:v.length}}
/* Only what the device itself names weightlifting or strength training counts as possible training. */
const isLift=w=>/weight.?lifting|strength.?train/i.test(String(w?.n||''));
/* Last night is in once all four numbers are there. */
const nightIn=(raw,d)=>{const x=raw.nights.get(d);return !!x&&['s','r','h','b'].every(q=>num(x[q])!=null)};
/* Sleep time as people say it: 6h 25m. Gaps under an hour read as minutes. */
const hm=h=>{const m=Math.round(h*60);return `${Math.floor(m/60)}h ${m%60}m`},gap=h=>{const m=Math.round(Math.abs(h)*60);return m<60?m+' min':hm(m/60)};
/* How many days to ask a device for: the last few, or back to the last sync after a gap. */
const syncDays=(raw,now)=>{const c=raw.config.get('nights'),at=num(c?.at);return !raw.nights.size||!at||!c.exact?60:Math.min(60,5+Math.max(0,Math.ceil((now-at)/DAY)))};

/* ---- Plain summaries built from the numbers alone ---- */
function weekText(M,m){
 const A=stats(M,m,add(m,6)),B=stats(M,add(m,-7),add(m,-1)),o=[];
 if(A.n){let t=`Food averaged ${F(A.k)} kcal a day over ${A.n} logged ${A.n===1?'day':'days'}`;if(B.n>=3)t+=Math.abs(A.k-B.k)<30?', about the same as the week before':`, ${A.k>B.k?'up':'down'} from ${F(B.k)} the week before`;o.push(t+`. Protein averaged ${Math.round(A.p)} g${A.pOK?` and reached ${MIN_P} g on ${A.pOK} ${A.pOK===1?'day':'days'}`:`, below ${MIN_P} g every day`}.`)}
 if(A.T+A.Mi+A.R)o.push(`Training: ${A.T>trainGoal(m,M.cfg)?`${A.T} sessions, above the minimum of ${trainGoal(m,M.cfg)}`:`${A.T} of ${trainGoal(m,M.cfg)} sessions`}${A.Mi?`, ${A.Mi} missed`:''}${A.un?`, ${A.un} ${A.un===1?'day':'days'} not answered`:''}.`);
 if(A.nights>=3){const v=[A.s!=null&&`sleep averaged ${hm(A.s)}`,A.r!=null&&Device.say(A.r),A.h!=null&&`${Device.h().n} ${Math.round(A.h)} ms`,A.b!=null&&`${Device.b().n.replace(/^R/,'r')} ${Math.round(A.b)} bpm`].filter(Boolean),t=v.length>1?v.slice(0,-1).join(', ')+' and '+v[v.length-1]:v[0];o.push(t.charAt(0).toUpperCase()+t.slice(1)+'.')};
 if(A.w!=null){const same=A.wd>=3&&B.wd>=3,g=B.w==null?0:rd(wn(A.w)-wn(B.w));o.push(same?`Weight averaged ${wtu(A.w)}, ${Math.abs(g)<.1?'the same as':Math.abs(g).toFixed(1)+' '+unit()+' '+(g>0?'above':'below')} the week before.`:`Weight averaged ${wtu(A.w)}. ${B.w!=null?'Comparing weeks needs 3 weigh-ins in each.':'There is no earlier week to compare with.'}`)}
 return o}
/* ---- One plain finding per screen or chart. Each says the comparison, not just the number. ---- */
const N=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
/* The number that matters in a sentence, marked for the page to color: g good or reached, l low, w neutral. */
const hi=(c,s)=>`[${c}|${s}]`,plain=s=>String(s).replace(/\[[gwl]\|([^\]]*)\]/g,'$1');
function weekLead(M,m){
 const S=stats(M,m,add(m,6)),T=M.target(m),now=monday(M.today)===m,c=S.days.filter(x=>x.k!=null).length;
 if(!c)return now?'No food logged yet this week.':'No food was logged this week.';
 if(T&&S.n&&M.loseAt(m)){const a=now?'averages':'averaged';return M.hit(m,S.k)?`Food ${now?'is':'was'} at goal, averaging ${hi('g',F(S.k)+' kcal')} a day.`:S.k>T?`Food ${a} ${hi('w',F(S.k-T)+' kcal')} a day over goal.`:`Food ${a} ${hi('w',F(S.k)+' kcal')} a day, well under goal.`}
 if(T&&S.n){const g=Math.round(T-S.k);return g<=0?`Food ${now?'is':'was'} at goal, averaging ${hi('g',F(S.k)+' kcal')} a day.`:`Food ${now?'averages':'averaged'} ${hi('w',F(g)+' kcal')} a day under goal.`}
 if(T)return 'The first full day of the week is still open.';
 if(!now)return `Food averaged ${hi('w',F(S.k)+' kcal')} over ${N(S.n,'logged day')}.`;
 const left=NEED_DAYS-c,free=6-dow(M.today)+(M.get(M.today).k==null?1:0);
 return left<=0?'Enough days are logged. Your calorie goal starts Monday.':left<=free?`${hi('w',N(left,'more logged day'))} this week ${left===1?'sets':'set'} your calorie goal.`:`Your calorie goal starts after a week with ${NEED_DAYS} logged days.`}
/* Gaining only: nobody should be told to eat less to make up for yesterday. */
/* What each remaining day needs for the week to come out at goal. Only when nothing is missing and it is realistic. */
function catchUp(M,m){
 const T=M.target(m);if(!T||M.lose||monday(M.today)!==m)return null;const v=range(m,add(M.today,-1)).filter(d=>d>=M.start).map(d=>M.get(d).k);if(!v.length||v.some(x=>x==null))return null;
 const q=r50((T*v.length-v.reduce((a,b)=>a+b,0))/(7-dow(M.today))+T);return q>T&&q<=T*1.2?q:null}
/* Where weight should be on a day to reach the goal in a straight line, and how far off it is. */
function path(M,at=M.today){if(!M.goal.kg||!M.goal.by)return null;const p=daily(M,at);if(p.length<4||diff(p[p.length-1].d,p[0].d)<7||M.goal.by<=p[0].d)return null;
 const a=mean(p.slice(0,3).map(x=>x.kg)),dir=M.lose?-1:1;if((M.goal.kg-a)*dir<=0)return null;const on=d=>a+(M.goal.kg-a)*Math.min(1,diff(d,p[0].d)/diff(M.goal.by,p[0].d));return {from:p[0].d,on,off:(current(M,at)-on(at))*dir}}
const pathText=q=>!q?'':Math.abs(q.off)<.15?'On plan for your goal':`${wtu(Math.abs(q.off))} ${q.off>0?'ahead of':'behind'} plan`;
function foodLead(M){
 const y=add(M.today,-1),A=stats(M,add(y,-6),y),B=stats(M,add(y,-13),add(y,-7)),T=M.target(M.today),g=T&&A.n?Math.round(T-A.k):null;
 if(A.n<3)return A.n+B.n?'A trend needs 3 logged days in the last week.':'A trend shows here after 3 full days of food.';
 const c=B.n>=3?A.k-B.k:null,s=c==null?`Food averaged ${hi('w',F(A.k)+' kcal')} a day in the last week`:Math.abs(c)<50?'Food is about the same as the week before':`Food is ${c>0?'up':'down'} ${hi('w',F(Math.abs(c))+' kcal')} a day on the week before`;
 if(g!=null&&M.lose)return s+(M.hit(M.today,A.k)?`, and ${hi('g','at goal')}.`:g<0?`, and ${hi('w',F(-g)+' kcal')} over goal.`:', and well under goal.');
 return s+(g==null?'.':g<=0?`, and ${hi('g','at goal')}.`:`, and ${hi('w',F(g)+' kcal')} under goal.`)}
const low=t=>t.replace(/Pay Attention/,'at Pay Attention').replace(/Needs attention/,'at Needs attention').replace(/^[A-Z][a-z]+( or [A-Z][a-z]+)?$/,x=>x.toLowerCase());
function nightLead(M,q){
 const v=range(add(M.today,-29),M.today).map(d=>M.get(d)[q]).filter(x=>x!=null),n=v.length;if(!n)return '';
 if(q==='r'){const [G,,L]=Device.zones(),c=t=>v.filter(x=>Device.tone(x)===t).length,g=c('g'),l=c('l');return `${Device.r().n} was ${low(G[3])} on ${hi(g?'g':'w',`${g} of ${N(n,'morning')}`)}${l?` and ${low(L[3])} on ${hi('l',l)}`:`, and never ${low(L[3])}`}.`}
 if(q==='s'){const s=v.filter(x=>x<7);return !s.length?`You slept 7 h or more on ${hi('g','all '+N(n,'night'))}.`:s.length===n?`None of ${N(n,'night')} reached 7 h. They averaged ${hi('w',hm(mean(s)))}.`:`You slept 7 h or more on ${hi('g',`${n-s.length} of ${N(n,'night')}`)}. The other ${s.length===1?'one was':s.length+' averaged'} ${hi('w',hm(mean(s)))}.`}
 const u=usualNight(M,q,M.today),w=mean(range(add(M.today,-6),M.today).map(d=>M.get(d)[q]).filter(x=>x!=null)),nm=Device[q]().n,un=q==='h'?'ms':'bpm';if(!u||w==null)return `${nm} needs 5 nights to learn your usual range.`;
 const c=Math.round(w)-Math.round(u.m);return Math.abs(w-u.m)<=u.sd/2||!c?`${nm} this week is at your usual level.`:`${nm} this week is ${hi((c>0)===(q==='h')?'g':'w',Math.abs(c)+' '+un)} ${c>0?'above':'below'} your usual.`}
function trainLead(M){
 const m=monday(M.today),S=stats(M,m,add(m,6)),g=trainGoal(m,M.cfg),left=g-S.T,o=[];let k=0,n=0;for(let i=1;i<=4;i++){const a=add(m,-7*i);if(a<monday(M.start))break;n++;if(stats(M,a,add(a,6)).T>=trainGoal(a,M.cfg))k++}
 o.push(left<=0?`This week’s goal is ${hi('g','reached')}.`:`${hi('w',N(left,'session'))} left this week.`);if(n)o.push(`The goal was reached in ${hi(k?'g':'w',`${k} of the last ${N(n,'week')}`)}.`);return o.join(' ')}
/* wd: the change over the month, already in the shown unit */
function monthLead(M,m,wd){
 const ds=monthDays(m),v=ds.filter(d=>d<M.today).map(M.get),aim=v.filter(x=>x.k!=null&&M.target(x.d)),met=aim.filter(x=>M.hit(x.d,x.k)).length,any=v.filter(x=>x.k!=null).length,o=[];
 if(aim.length)o.push(`Food reached its goal on ${hi(met?'g':'w',`${met} of ${N(aim.length,'day')}`)}`);else if(any)o.push(`Food was logged on ${hi('w',N(any,'day'))}`);
 if(wd!=null)o.push(Math.abs(wd)<.05?'weight held steady':`weight is ${wd>0?'up':'down'} ${hi('w',Math.abs(rd(wd)).toFixed(1)+' '+unit())}`);
 return o.length?o.join(', and ').replace(/^w/,'W')+'.':''}
/* The unanswered day to ask about on Today: the newest one from the past week. Older ones stay open, but only as a link. */
const askDay=(un,today)=>un.filter(d=>diff(today,d)<7).pop();
/* ---- Kinds of food ---- Claude names the kind with each estimate. A kind chosen by hand is kept by food name and wins everywhere. */
const KINDS=['meal','snack','sweet','shake'],KNAME={meal:'Meals',snack:'Snacks',sweet:'Sweets',shake:'Shakes and bars'};
function kinds(raw){const m=new Map();for(const [,x] of raw.foods)if(KINDS.includes(x?.kd))m.set(norm(title(x)),x.kd);const l=raw.config.get('kinds')?.list;for(const x of Array.isArray(l)?l:[])if(typeof x?.n==='string'&&KINDS.includes(x.k))m.set(x.n,x.k);return x=>m.get(norm(title(x)))||null}
/* Shares that add up to exactly 100. */
function shares(v){const t=v.reduce((a,b)=>a+b,0);if(!t)return v.map(()=>0);const e=v.map(x=>x/t*100),o=e.map(Math.floor);let n=100-o.reduce((a,b)=>a+b,0);e.map((x,i)=>[x-o[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(n-->0)o[i]++});return o}

/* ---- Recap ---- Claude picks what is worth saying and names the facts behind it. Every number is worked out here from the log,
   every comparison is tested here, and a finding that doesn't hold is left out. So a late sync changes the numbers by itself. */
const topBy=(e,q)=>e.items.filter(i=>i.k!=null).map(i=>({v:one(i)[q]*Math.min(1,qty(i)),n:title(i)})).sort((a,b)=>b.v-a.v)[0]||null;
const kindSum=(M,e,k,q)=>e.k==null?null:e.items.reduce((a,i)=>a+(M.kind(i)===k?num(i[q])||0:0),0);
const kc=v=>F(v)+' kcal',gr=v=>Math.round(v)+' g';
const METRICS={kcal:[e=>e.k,kc],protein:[e=>e.p,gr],sleep:[e=>e.s,v=>hm(v)],recovery:[e=>e.r,v=>Device.num(Device.r(),v)],sleepScore:[e=>e.z,v=>Device.num(Device.z(),v)],hrv:[e=>e.h,v=>Math.round(v)+' ms'],restingHr:[e=>e.b,v=>Math.round(v)+' bpm'],weight:[e=>e.w,v=>wtu(v)],
 biggestProtein:[e=>topBy(e,'p')?.v??null,gr],biggestKcal:[e=>topBy(e,'k')?.v??null,kc],mealKcal:[(e,M)=>kindSum(M,e,'meal','k'),kc],snackKcal:[(e,M)=>kindSum(M,e,'snack','k'),kc],sweetKcal:[(e,M)=>kindSum(M,e,'sweet','k'),kc],shakeProtein:[(e,M)=>kindSum(M,e,'shake','p'),gr]};
const DRAWN={biggestProtein:'Biggest protein serving each day, in grams',shakeProtein:'Protein from shakes and bars each day, in grams',biggestKcal:'Biggest serving each day, in kcal',mealKcal:'Calories from meals each day',snackKcal:'Calories from snacks each day',sweetKcal:'Calories from sweets each day'};
function fact(M,m,x){
 if(!x||!Object.hasOwn(METRICS,x.m))return null;const [get,say]=METRICS[x.m],z=add(m,6),b=add(m,-28),days=x.days==='week'?range(m,z):x.days==='before'?range(b,add(m,-1)):Array.isArray(x.days)&&x.days.length&&x.days.every(d=>isDate(d)&&d>=b&&d<=z)?[...new Set(x.days)]:null;if(!days)return null;
 const v=days.filter(d=>d<M.today).map(d=>[d,get(M.get(d),M)]).filter(q=>q[1]!=null),named=Array.isArray(x.days);if(!v.length||named&&v.length<days.length||x.days==='before'&&v.length<4)return null;
 const n=v.map(q=>q[1]),at=num(x.at);let r;
 if(x.f==='value'){if(v.length!==1)return null;r=n[0]}else if(x.f==='avg'){if(n.length<2)return null;r=mean(n)}else if(x.f==='sum')r=n.reduce((a,c)=>a+c,0);else if(x.f==='max')r=Math.max(...n);else if(x.f==='min')r=Math.min(...n);
 else if((x.f==='daysAtLeast'||x.f==='daysUnder')&&at!=null)return {v:n.filter(q=>x.f==='daysAtLeast'?q>=at:q<at).length,s:String(n.filter(q=>x.f==='daysAtLeast'?q>=at:q<at).length),u:'days',days:named?days:[],at};else return null;
 if(x.f==='sum'&&!['kcal','protein','mealKcal','snackKcal','sweetKcal','shakeProtein'].includes(x.m))return null;
 return {v:r,s:say(r),u:say(1).replace(/[\d.,\s]/g,'')||x.m,days:named?days:[],at:null,food:x.f==='value'&&/^biggest/.test(x.m)?topBy(M.get(v[0][0]),x.m==='biggestProtein'?'p':'k')?.n:null}}
const CMP=/\b(?:(?:more|less|fewer|most|least|fewest|highest|lowest|higher|lower|best|worst|biggest|smallest|longest|shortest|longer|shorter|only|every|never|none|same|twice|half|double|dropped|rose|fell|steady|unchanged|than|better|worse|improved|increased|decreased|up|down|each|all)\b|(?:above|below|under|over) \{)/i;
/* One finding: its words with the numbers filled in, or nothing if any part of it can't be shown to be true. */
function finding(M,m,x){
 if(!x||typeof x.title!=='string'||typeof x.text!=='string'||!Array.isArray(x.facts)||!x.facts.length)return null;
 const F1=new Map();for(const q of x.facts.slice(0,8)){const r=fact(M,m,q);if(!r||!/^[a-z]$/.test(q.id))return null;F1.set(q.id,r)}
 const tests=Array.isArray(x.checks)?x.checks.slice(0,8):[];for(const c of tests){const a=F1.get(c?.a),b=F1.get(c?.b);if(!a||!b||a.u!==b.u)return null;const e=['hm','kg','lb'].includes(a.u)?.05:.5,d=a.v-b.v;if(!(c.is==='>'?d>e:c.is==='<'?d<-e:c.is==='='?Math.abs(d)<=e:c.is==='about'?Math.abs(d)<=Math.abs(b.v)*.1:false))return null}
 const all=x.title+' '+x.text,bare=all.replace(/\{[a-z](\.food)?\}/g,' ');if(/[{}[\]|<>]/.test(bare)||CMP.test(all)&&!tests.length&&![...F1.values()].some(f=>f.u==='days'))return null;
 const okN=new Set([MIN_P,M.target(m),M.target(add(m,7)),...[...F1.values()].map(f=>f.at)].filter(v=>v!=null).map(v=>F(v)));for(const n of bare.match(/\d[\d,.]*\d|\d/g)||[])if(!okN.has(F(+n.replace(/,/g,''))))return null;
 const seen=new Set([...F1.values()].flatMap(f=>f.days).map(dow));for(let i=0;i<7;i++)if(new RegExp('\\b'+WDL[i]+'\\b','i').test(bare)&&!seen.has(i))return null;
 let miss=0;const fill=s=>s.trim().slice(0,240).replace(/\{([a-z])(\.food)?\}/g,(_,i,fd)=>{const f=F1.get(i),t=f&&(fd?f.food:f.s);if(!t)miss=1;return fd?String(t).replace(/[[\]|]/g,' '):hi('w',t)});
 const t={title:fill(x.title),text:fill(x.text)};return miss||!plain(t.title)?null:t}
/* Seven bars for the main finding, only of something the page's own graphs don't show. Green means that day's goal was reached. */
function strip(M,m,q){if(!Object.hasOwn(DRAWN,q))return null;const P=/rotein$/.test(q),get=METRICS[q][0],v=range(m,add(m,6)).map(d=>{const e=M.get(d),z=get(e,M);return {d,v:z,ok:z!=null&&(P?e.p>=MIN_P:M.met(d))}});return v.filter(x=>x.v>0).length<3?null:{v,label:DRAWN[q]+(v.some(x=>x.ok)?P?`. Green days reached ${MIN_P} g.`:'. Green days met the goal.':'.')}}
/* What the recap was written from. If this changes later, as with a late sync, the recap is written again. */
const weekSig=(M,m)=>range(m,add(m,6)).map(d=>{const e=M.get(d);return [e.k,e.p,e.r,e.z,e.h,e.b].map(v=>v==null?'':Math.round(v)).concat(e.s==null?'':rd(e.s,1),e.w==null?'':rd(e.w,1),e.t||'').join(',')}).join(';');
function recap(M,m,b){if(b?.v!==2||!Array.isArray(b.findings))return null;const l=b.findings.slice(0,6).map(x=>{const r=finding(M,m,x);return r&&{...r,chart:strip(M,m,x.chart)}}).filter(Boolean).slice(0,3);
 const next=(Array.isArray(b.next)?b.next:[]).map(o=>({n:cap(o?.name).slice(0,40),k:Math.round(num(o?.kcal,0,1500)??0),p:Math.round(num(o?.protein,0,100)??0)})).filter(o=>o.n&&o.k>0).slice(0,3);return l.length?{l,next}:null}

return {KINDS,KNAME,METRICS,kinds,shares,fact,finding,recap,weekSig,plain,askDay,qty,portions,count,one,setQty,stepQty,roomFor,already,twin,hi,hm,gap,weekLead,catchUp,path,pathText,foodLead,nightLead,trainLead,monthLead,NEED_DAYS,DAY,MIN_P,STEP,MAX_K,MIN_K,maxPace,floorAt,inText,LESS,DOWN,lowest,meets,planAt,MON,WDL,parse,iso,add,diff,dow,monday,isDate,todayAt,long,short,span,range,monthDays,addMonth,mean,rd,num,trainGoal,ownGoals,build,stats,weighed,daily,pace,current,need,typical,checkWeight,unit,wn,wt,wtu,goalText,toKg,norm,explicit,known,usual,readEstimate,usualNight,title,amount,isLift,nightIn,syncDays,weekText,F}
})();
if(typeof module!=='undefined')module.exports=DL;
