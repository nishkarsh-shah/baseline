/* BaseLine: all the rules, with no page code, so they can be tested on their own.
   Dates are 'YYYY-MM-DD' strings. Weeks start on Monday. */
const DL=(()=>{
const DAY=864e5, MIN_P=PROFILE.proteinMin||0, STEP=150, MAX_K=PROFILE.maxKcal, NEED_DAYS=4;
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
/* Nothing chosen means no plan. A goal saved without one is from when Gain was the starting value. */
const plan0=cfg=>PROFILE.plan==='lose'||PROFILE.plan==='gain'?PROFILE.plan:PROFILE.goal.kg||!cfg?.plans?.length&&(cfg?.goal?.kg||ownGoals(cfg).some(x=>x.k))?cfg?.goal?.a==='lose'?'lose':'gain':null;
const planAt=(d,cfg)=>(Array.isArray(cfg?.plans)?cfg.plans:[]).filter(x=>isDate(x?.m)&&(x.a==='lose'||x.a==='gain')&&x.m<=monday(d)).sort((a,b)=>a.m<b.m?-1:1).pop()?.a||plan0(cfg);
/* A weight goal belongs to the plan it was set for. After a switch it is ignored until a new one is set. */
const NONE={kg:null,by:null},fits=(g,plan)=>(g?.a||(PROFILE.plan==='lose'?'lose':'gain'))===plan;
/* Is this calorie number good for this goal? Losing needs a range: eating far too little is not a success. */
const lowest=T=>r50(T*.8), meets=(k,T,lose)=>!!T&&k!=null&&(lose?k<=T&&k>=lowest(T):k>=T);

/* A training goal the person sets counts from the week they set it, so earlier weeks keep the goal they had. 0 means no goal. */
const trainGoal=(d,cfg)=>{const g=(Array.isArray(cfg?.gym)?cfg.gym:[]).filter(x=>isDate(x?.m)&&num(x.n,0,7)!=null&&x.m<=monday(d)).sort((a,b)=>a.m<b.m?-1:1).pop();return (g?Math.round(num(g.n,0,7)):num(cfg?.train,1,7))||PROFILE.sessions||0};

/* The protein goal works the same way: each week keeps the one it had, and 0 means no goal. */
const protein=(d,cfg)=>{const g=(Array.isArray(cfg?.protein)?cfg.protein:[]).filter(x=>isDate(x?.m)&&(x.g===0||num(x.g)>=20&&x.g<=400)&&x.m<=monday(d)).sort((a,b)=>a.m<b.m?-1:1).pop();return g&&Math.round(num(g.g))||MIN_P};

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

/* The day someone began. One or two entries on an old date, with more than two weeks of nothing after them, are kept but don't count: otherwise every day since would look forgotten. */
function firstDay(l){let n=0;for(let i=1;i<l.length&&i-n<=2;i++)if(diff(l[i],l[i-1])>14)n=i;return l[n]}
/* ---- Everything known, one record per day ---- */
function build(raw,today){
 const D={},day=d=>D[d]??={d,k:null,p:null,lo:0,hi:0,items:[],pend:0,t:null,w:null,wn:0,s:null,r:null,h:null,b:null,nd:null};
 for(const [id,x] of raw.foods){if(!isDate(x?.d))continue;const e=day(x.d),k=num(x.k,0,20000);e.items.push({...x,id,k,p:num(x.p,0,1000),lo:num(x.lo,0,20000),hi:num(x.hi,0,20000)});
  if(k==null)e.pend++;else{e.k=(e.k||0)+k;e.p=(e.p||0)+(num(x.p,0,1000)||0);e.lo+=num(x.lo,0,20000)??k;e.hi+=num(x.hi,0,20000)??k}}
 for(const [d,x] of raw.days)if(isDate(d)&&['T','M','R'].includes(x?.t))day(d).t=x.t;
 const W=[];for(const [id,x] of raw.weights){const kg=num(x?.kg,1,500);if(isDate(x?.d)&&kg!=null)W.push({id,d:x.d,kg,at:num(x.at)||0})}
 W.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.at-b.at);
 for(const x of W){const e=day(x.d);e.w=((e.w||0)*e.wn+x.kg)/(e.wn+1);e.wn++}
 const own=Object.keys(D).filter(d=>d<=today).sort();
 /* Sleep and recovery is off until it is turned on, or until a night is saved. While off, saved nights are kept but not used anywhere. */
 const cfg=raw.config.get('main')||{},sleep=typeof cfg.sleep==='boolean'?cfg.sleep:raw.nights.size>0;
 if(sleep)for(const [d,x] of raw.nights)if(isDate(d)){const e=day(d);e.s=num(x?.s,0,24);if(e.s!=null)e.s=Math.round(e.s*60)/60;e.r=num(x?.r,0,100);e.z=num(x?.z,0,100);e.h=num(x?.h,0,400);e.b=num(x?.b,20,200);e.nd=num(x?.nd,0,24);e.lift=(Array.isArray(x?.w)?x.w:[]).find(isLift)||null}
 for(const e of Object.values(D))e.items.sort((a,b)=>(num(a.at0??a.at)||0)-(num(b.at0??b.at)||0));
 const start=firstDay(own)||today;lbs=cfg.unit==='lb';
 const blank=d=>({d,k:null,p:null,lo:0,hi:0,items:[],pend:0,t:null,w:null,wn:0,s:null,r:null,h:null,b:null,nd:null});
 const plan=planAt(today,cfg),set={kg:num(cfg.goal?.kg,25,250)??(PROFILE.goal.kg||null),by:isDate(cfg.goal?.by)?cfg.goal.by:PROFILE.goal.by||null,a:cfg.goal?.a};
 const M={D,W,start,today,cfg,plan,lose:plan==='lose',has:own.length>0,sleep,nights:sleep&&raw.nights.size>0,goal0:set,goal:fits(set,plan)?set:NONE,
  get:d=>D[d]||blank(d),
  /* T, M, R, or '?' for not answered, 0 for upcoming, null for before the first day */
  st:d=>d>today?0:D[d]?.t||(d===today||(own.length&&d>=start)?'?':null)};
 /* Which sleep numbers this person's source records. A number that was never saved is left out of every page. */
 const all4=['r','s','h','b'];M.mets=all4.filter(q=>Object.values(D).some(e=>e[q]!=null));if(!M.mets.length)M.mets=all4;
 M.protein=d=>protein(d,cfg);M.kind=kinds(raw);M.targets=targets(M);M.target=d=>M.targets.find(t=>t.m===monday(d))?.k??null;
 /* hit: does this number meet that day's goal? met: the same for the day itself. While losing, today stays open until it is over. */
 M.loseAt=d=>planAt(d,cfg)==='lose';M.hit=(d,k)=>meets(k,M.target(d),M.loseAt(d));M.met=d=>M.hit(d,M.get(d).k)&&!(d>=today&&M.loseAt(d));
 return M}

const ONE=(M,a,b)=>range(a,b).map(M.get);
function stats(M,a,b){
 const all=ONE(M,a,b),v=all.filter(x=>x.d<=M.today),c=q=>v.map(x=>x[q]).filter(x=>x!=null),done=v.filter(x=>x.k!=null&&(x.d<M.today)),W=v.filter(x=>x.w!=null);
 return {from:a,to:b,days:v,n:done.length,k:mean(done.map(x=>x.k)),p:mean(done.map(x=>x.p)),T:v.filter(x=>x.t==='T').length,Mi:v.filter(x=>x.t==='M').length,R:v.filter(x=>x.t==='R').length,
  un:v.filter(x=>x.d<M.today&&M.st(x.d)==='?').length,s:mean(c('s')),r:mean(c('r')),z:mean(c('z')),h:mean(c('h')),b:mean(c('b')),nights:c('r').length||c('s').length,w:mean(W.map(x=>x.w)),wd:W.length,readings:W.reduce((m,x)=>m+x.wn,0),pOK:done.filter(x=>M.protein(x.d)&&x.p>=M.protein(x.d)).length}}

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
 if(prev==null){e.k=Math.max(floor,Math.min(MAX_K,r50(L.k-LESS)));e.why=e.k===floor?`You averaged ${F(L.k)}. The goal never goes below ${F(floor)} by itself.`:`About ${LESS} less than last week’s average of ${F(L.k)}.`}
 else if(pc!=null&&pc<=-fast)up(`Weight was going down ${p}, which is fast.`);
 else if(pc!=null&&nd!=null&&nd>=0){if(pc<-.1)up('You reached your weight goal and it is still going down.');else e.why='You’re at your weight goal. It stayed the same.'}
 else if(pc==null)e.why='It only goes down when weigh-ins show it is needed, so it stayed the same.';
 else if(pc<=Math.max(nd??-.4,-CALM)*.85)e.why=`Weight was going down ${p}, so it stayed the same.`;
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
  const lose=planAt(m,M.cfg)==='lose';if(o.length&&planAt(m,M.cfg)!==planAt(add(m,-7),M.cfg))e.k=prev=null;
  const floor=floorAt(m,M.cfg),fast=maxPace(current(M,add(m,-1)));
  if(set?.k){e.k=set.k;e.why='Set by you.'}
  else if(!planAt(m,M.cfg)){if(prev==null)e.why='Choose Lose or Gain in Settings to get a calorie goal.'}
  else if(lose&&prev!=null&&prev<floor&&floor>floorAt(add(m,-7),M.cfg)){e.k=floor;e.why=`You raised the lowest goal to ${F(floor)}.`}
  else if(L.n<NEED_DAYS)e.why=prev==null?`Starts after a week with ${NEED_DAYS} logged days.`:`Only ${L.n} ${L.n===1?'day was':'days were'} logged the week before, so it stayed the same.`;
  else if(lose)losing(e,L,prev,pc,nd,o[o.length-2]?.k,floor,fast);
  else if(prev==null){e.k=Math.min(MAX_K,r50(L.k+STEP));e.why=`About ${STEP} more than last week’s average of ${F(L.k)}.`}
  else if(pc!=null&&nd!=null&&pc>=Math.min(nd,fast))e.why=`Weight was going up ${wn(pc)} ${unit()} a week, so it stayed the same.`;
  else if(L.k>=prev-STEP){e.k=Math.min(MAX_K,prev+STEP);e.why=e.k===prev?`This is the highest it goes without you setting it.`:`You averaged ${F(L.k)}, close to ${F(prev)}. It went up ${F(e.k-prev)}.`}
  else e.why=`You averaged ${F(L.k)}. It goes up after a week averaging ${F(prev-STEP)} or more.`;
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
const spread=v=>{const m=mean(v);return {m,sd:Math.sqrt(mean(v.map(x=>(x-m)**2))),n:v.length}},nightsOf=(M,q,a,z)=>range(a,z).map(x=>M.get(x)[q]).filter(x=>x!=null);
function usualNight(M,q,d){const v=nightsOf(M,q,add(d,-30),add(d,-1));return v.length<5?null:spread(v)}
/* The usual range for a whole month comes from the six months before it, so a bad month can't make itself look normal.
   With fewer than 15 nights before it, it is the 30 nights up to the end of the month. */
function usualMonth(M,q,m){const v=nightsOf(M,q,addMonth(m,-6)+'-01',add(m+'-01',-1)),ds=monthDays(m),z=ds[ds.length-1];return v.length<15?usualNight(M,q,add(z<M.today?z:M.today,1)):spread(v)}
/* Above, below or within the usual range, judged on the rounded numbers people see, so the word always agrees with them.
   Far: twice as far from the usual as the range goes, and at least a tenth of it, so a very steady person gets no false alarm. */
const band=(u,v)=>{const s=Math.max(1,u.sd),a=u.m-s,b=u.m+s,r=Math.round(v);return {a,b,lo:Math.round(a),hi:Math.round(b),out:r>Math.round(b)?1:r<Math.round(a)?-1:0,far:Math.abs(r-u.m)>Math.max(2*s,u.m*.1)}};
/* Only what the device itself names weightlifting or strength training counts as possible training. */

const isLift=w=>/weight.?lifting|strength.?train/i.test(String(w?.n||''));
/* Last night is in once all four numbers are there. */
/* The one format for a night, whatever device it comes from: the lowest and highest value of each number, and what it is in words. */
const NIGHT={s:[0,24,'Sleep','hours, from 0 to 24'],r:[0,100,'The morning score','a number from 0 to 100'],z:[0,100,'The sleep score','a number from 0 to 100'],h:[0,400,'HRV','milliseconds, from 0 to 400'],b:[20,200,'Resting heart rate','beats a minute, from 20 to 200'],nd:[0,24,'Sleep needed','hours, from 0 to 24']};
const fitsNight=(q,v)=>typeof v==='number'&&v>=NIGHT[q][0]&&v<=NIGHT[q][1];
/* Keeps only the expected numbers, and weightlifting sessions. */
function tidyNight(x){
 const v={};for(const q in NIGHT)v[q]=fitsNight(q,x?.[q])?x[q]:null;
 v.w=(Array.isArray(x?.w)?x.w:[]).filter(w=>isLift(w)&&num(w.m)>0).slice(0,5).map(w=>({n:'weightlifting',m:Math.round(num(w.m,0,1440)||0),st:/^\d{1,2}:\d\d [ap]m$/.test(w.st)?w.st:''}));return v}
/* What tidyNight would leave out, in words, so a new device with a wrong unit or date says so instead of showing nothing. One line for each kind. */
function nightFaults(days,today){
 const o={},put=(k,t)=>{(o[k]??={t,n:0}).n++},show=v=>JSON.stringify(v)?.slice(0,20)??'nothing',ones={r:[],z:[]};
 for(const [d,x] of Object.entries(days||{})){
  if(!isDate(d)){put('date',`“${String(d).slice(0,20)}” isn’t a date like 2026-12-23`);continue}
  if(d>add(today,1)){put('late',`${d} is still to come`);continue}
  for(const [q,v] of Object.entries(x||{})){if(q==='w'||v==null)continue;if(!NIGHT[q]){put('?'+q,`“${q.slice(0,20)}” isn’t part of the format`);continue}
   if(!fitsNight(q,v))put(q,`${NIGHT[q][2]} on ${short(d)} came as ${show(v)}. It should be ${NIGHT[q][3]}`);else if(ones[q])ones[q].push(v)}}
 for(const q in ones)if(ones[q].length>4&&Math.max(...ones[q])<=1)put(q+'1',`${NIGHT[q][2]} is never above 1. It should be ${NIGHT[q][3]}`);
 return Object.values(o).map(({t,n})=>t+(n>1?`, and ${n-1} more like it.`:'.'))}
/* Is the night complete? has: the numbers this device sends. WHOOP, for one, sends sleep first and recovery later. */
const nightIn=(raw,d,has='srhb')=>{const x=raw.nights.get(d);return !!x&&[...has].every(q=>num(x[q])!=null)};
/* Hours of sleep as people type them: 7.5, 7,5, 7:30, 7h 30m, or 7 with 30 in the box for minutes. Null when it isn't clear. */
function readHours(t,more=''){
 const s=String(t??'').trim().toLowerCase().replace(',','.'),x=String(more??'').trim();let m,h=null;
 if(m=/^(\d{1,2}):([0-5]\d)$/.exec(s))h=+m[1]+m[2]/60;
 else if(m=/^(\d{1,2}(?:\.\d+)?)\s*(?:h|hrs?|hours?)?$/.exec(s))h=+m[1];
 else if(m=/^(\d{1,2})\s*(?:h|hrs?|hours?)\s*([0-5]?\d)\s*(?:m|mins?|minutes?)?$/.exec(s))h=+m[1]+m[2]/60;
 if(h==null&&!s&&x)h=0;if(h==null||x&&(!/^[0-5]?\d$/.test(x)||h%1))return null;
 h+=(+x||0)/60;return h>0&&h<=16?Math.round(h*60)/60:null}
/* Sleep time as people say it: 6h 25m. Gaps under an hour read as minutes. */
const hm=h=>{const m=Math.round(h*60);return `${Math.floor(m/60)}h ${m%60}m`},gap=h=>{const m=Math.round(Math.abs(h)*60);return m<60?m+' min':hm(m/60)};
/* How many days to ask a device for: the last few, or back to the last sync after a gap. */
const syncDays=(raw,now)=>{const c=raw.config.get('nights'),at=num(c?.at);return !raw.nights.size||!at||c.exact!==2?60:Math.min(60,5+Math.max(0,Math.ceil((now-at)/DAY)))};
/* Where the next part of older nights ends, in days ago. Null when all of them are in. The first sync covers 60 days. */
const olderBack=(raw,today)=>{const c=raw.config.get('nights');return c?.all?null:isDate(c?.to)?Math.max(0,diff(today,c.to)-4):50};

/* ---- Plain summaries built from the numbers alone ---- */
function weekText(M,m){
 const A=stats(M,m,add(m,6)),B=stats(M,add(m,-7),add(m,-1)),o=[];
 if(A.n){let t=`Food averaged ${F(A.k)} kcal a day over ${A.n} logged ${A.n===1?'day':'days'}`;if(B.n>=3)t+=Math.abs(A.k-B.k)<30?', about the same as the week before':`, ${A.k>B.k?'up':'down'} from ${F(B.k)} the week before`;o.push(t+`. Protein averaged ${Math.round(A.p)} g${!M.protein(m)?'':A.pOK?` and reached ${M.protein(m)} g on ${A.pOK} ${A.pOK===1?'day':'days'}`:`, below ${M.protein(m)} g every day`}.`)}
 if(A.T+A.Mi+A.R)o.push(`Training: ${!trainGoal(m,M.cfg)?N(A.T,'session'):A.T>trainGoal(m,M.cfg)?`${A.T} sessions, more than the goal of ${trainGoal(m,M.cfg)}`:`${A.T}/${trainGoal(m,M.cfg)} sessions`}${A.Mi?`, ${A.Mi} missed`:''}${A.un?`, ${A.un} ${A.un===1?'day':'days'} not answered`:''}.`);
 if(A.nights>=3){const v=[A.s!=null&&`sleep averaged ${hm(A.s)}`,A.r!=null&&Device.say(A.r),A.h!=null&&`${Device.h().n} ${Math.round(A.h)} ms`,A.b!=null&&`${Device.b().n.replace(/^R/,'r')} ${Math.round(A.b)} bpm`].filter(Boolean),t=v.length>1?v.slice(0,-1).join(', ')+' and '+v[v.length-1]:v[0];o.push(t.charAt(0).toUpperCase()+t.slice(1)+'.')};
 if(A.w!=null){const same=A.wd>=3&&B.wd>=3,g=B.w==null?0:rd(wn(A.w)-wn(B.w));o.push(same?`Weight averaged ${wtu(A.w)}, ${Math.abs(g)<.1?'the same as':Math.abs(g).toFixed(1)+' '+unit()+' '+(g>0?'above':'below')} the week before.`:`Weight averaged ${wtu(A.w)}. ${B.w!=null?'Comparing weeks needs 3 weigh-ins in each.':'There is no earlier week to compare with.'}`)}
 return o}
/* ---- One plain finding per screen or chart. Each says the comparison, not just the number. ---- */
const N=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
/* The number that matters in a sentence, marked so the page can make it white between gray words. g good or reached, l low, w neutral: all look the same. */
const hi=(c,s)=>`[${c}|${s}]`,plain=s=>String(s).replace(/\[[gwlud]\|([^\]]*)\]/g,'$1');
function weekLead(M,m){
 const S=stats(M,m,add(m,6)),T=M.target(m),now=monday(M.today)===m,c=S.days.filter(x=>x.k!=null).length;
 if(!c)return now?'No food logged yet this week.':'No food was logged this week.';
 /* This week the headline says what the Food card shows: one finished day by its name, then the average so far. */
 if(T&&now&&!S.n&&dow(M.today)<6)return `The week’s average ${hi('w','starts tomorrow')}.`;
 if(T&&now&&S.n===1){const x=S.days.find(y=>y.k!=null&&y.d<M.today),g=Math.round(T)-Math.round(x.k),on=WDL[dow(x.d)],kc=F(x.k)+' kcal';return M.hit(m,x.k)?`Food reached its goal on ${on}, with ${hi('g',kc)}.`:!M.loseAt(m)||g<0?`Food was ${hi('w',F(Math.abs(g))+' kcal')} ${g<0?'over':'under'} goal on ${on}.`:`Food was well under goal on ${on}, with ${hi('w',kc)}.`}
 if(S.n<3&&(!now||T&&!S.n))return `Food ${now?'is':'was'} logged on ${hi('w',N(c,'day'))} this week.`;
 if(T){const g=Math.round(T)-Math.round(S.k),k=F(S.k)+' kcal',gap=hi('w',F(Math.abs(g))+' kcal');/* the two numbers on the card below */
  if(M.loseAt(m)&&!M.hit(m,S.k))return g<0?(now?`Food is ${gap} a day over goal so far.`:`Food averaged ${gap} a day over goal.`):`Food ${now?'is well under goal so far, averaging':'was well under goal, averaging'} ${hi('w',k)} a day.`;
  if(M.loseAt(m)||g<=0)return `Food ${!now?'reached its goal':g<0&&!M.loseAt(m)?'is above goal so far':'has reached its goal so far'}, averaging ${hi('g',k)} a day.`;
  return now?`Food is ${gap} a day under goal so far.`:`Food averaged ${gap} a day under goal.`}
 if(!now)return `Food averaged ${hi('w',F(S.k)+' kcal')} over ${N(S.n,'logged day')}.`;
 if(!M.plan)return S.n<3?`Food is logged on ${hi('w',N(c,'day'))} this week.`:`Food averages ${hi('w',F(S.k)+' kcal')} over ${N(S.n,'logged day')}.`;
 const left=NEED_DAYS-c,free=6-dow(M.today)+(M.get(M.today).k==null?1:0);
 return left<=0?'Enough days are logged. Your calorie goal starts Monday.':left<=free?`${hi('w',N(left,'more logged day'))} this week ${left===1?'sets':'set'} your calorie goal.`:`Your calorie goal starts after a week with ${NEED_DAYS} logged days.`}
/* Gaining only: nobody should be told to eat less to make up for yesterday. */
/* What each remaining day needs for the week to come out at goal. Only when nothing is missing and it is realistic. */
function catchUp(M,m){
 const T=M.target(m);if(!T||M.lose||monday(M.today)!==m)return null;const v=range(m,add(M.today,-1)).filter(d=>d>=M.start).map(d=>M.get(d).k);if(!v.length||v.some(x=>x==null))return null;
 const q=r50((T*v.length-v.reduce((a,b)=>a+b,0))/(7-dow(M.today))+T);return q>T&&q<=T*1.2?q:null}
/* Where weight should be on a day to reach the goal in a straight line, and how far off it is. */
function path(M,at=M.today){if(!M.goal.kg||!M.goal.by)return null;const p=daily(M,at);if(p.length<4||diff(p[p.length-1].d,p[0].d)<7||M.goal.by<=p[0].d)return null;
 const a=mean(p.slice(0,3).map(x=>x.kg)),dir=M.lose?-1:1;if((M.goal.kg-a)*dir<=0)return null;const on=d=>a+(M.goal.kg-a)*Math.min(1,diff(d,p[0].d)/diff(M.goal.by,p[0].d));return {from:p[0].d,on,...gapTo(p[p.length-1].kg,on(at),dir)}}
/* The gap is between the two numbers on the screen: the latest weigh-in and the plan for the day. Up to 0.1 kg apart is on plan. */
const gapTo=(a,b,dir=1)=>{const g=rd(wn(a)-wn(b))*dir,off=Math.abs(g)<(lbs?.35:.15)?0:g;return {off,gap:Math.abs(g).toFixed(1)+' '+unit()}};
/* A weigh-in more than a week old is shown with its date, never as where you are now. */
const old=(M,e)=>diff(M.today,e.d)>7;
/* The one answer to "am I on track?", used on Today, Weight, the month and Food: when the goal is reached at the pace of the last four weeks. */
function standing(M){
 const G=M.goal,p=daily(M),c=current(M),pc=pace(M),dir=M.lose?-1:1;if(!G.kg||!G.by||G.by<=M.today||c==null||pc==null||old(M,p[p.length-1])||(num(G.kg)-c)*dir<=0)return null;
 if(pc*dir<=.03)return {ok:false,reach:null,text:`Not ${M.lose?'losing':'gaining'} at the moment`};
 const reach=add(M.today,Math.max(0,Math.round((num(G.kg)-c)/pc*7))),late=diff(reach,G.by),n=late<22?N(late,'day'):N(Math.round(late/7),'week');
 return {ok:late<=3,reach,late,by:late>3?n+' late':late<-3?(late>-22?N(-late,'day'):N(Math.round(-late/7),'week'))+' early':'on time',text:late>3?`About ${n} late at this pace`:`On track for ${short(G.by)}`}}
const pathText=q=>!q?'':!q.off?'On plan for your goal':`${q.gap} ${q.off>0?'ahead of':'behind'} plan`;
/* Weeks run Monday to Sunday here too, so this matches the Week page, the recap and the Suggestion. */
/* The same days as the graphs and numbers under it: a week or a month */
function foodLead(M,a=monday(M.today),z=add(a,6)){
 const S=stats(M,a,z),aim=S.days.filter(x=>x.d<M.today&&x.k!=null&&M.target(x.d)),met=aim.filter(x=>M.hit(x.d,x.k)).length;
 if(S.n<2)return 'An average shows after 2 logged days.';
 return `You averaged ${hi('w',F(S.k)+' kcal')} a day${z>=M.today?' so far':''}${!aim.length?'':met?`, and reached your goal on ${hi('w',`${met}/${N(aim.length,'day')}`)}`:`, and ${z>=M.today?'haven’t reached your goal yet':'didn’t reach your goal'}`}.`}
const low=t=>t.replace(/Pay Attention/,'at Pay Attention').replace(/Needs attention/,'at Needs attention').replace(/^[A-Z][a-z]+( or [A-Z][a-z]+)?$/,x=>x.toLowerCase());
/* ---- The pages behind the Sleep and recovery card ---- */
/* Nights outside the usual range, as stretches: nights in a row on the same side are one, and a missing night ends it.
   bad: the side to notice, low HRV or high resting HR. The graphs and the sentences both use this, so they always agree. */
function outs(v,q,u){const o=[];let l=null;if(u)v.forEach((z,i)=>{const s=z==null?0:band(u,z).out;if(!s){l=null;return}if(l&&l.s===s)l.b=i;else o.push(l={s,a:i,b:i,bad:(s>0)!==(q==='h')})});for(const x of o)x.n=x.b-x.a+1;return o}
const nameOfNight=q=>q==='s'?'Sleep':Device[q]().n, nightVal=(q,v)=>q==='s'?hm(v):q==='r'?Math.round(v)+Device.r().u:Math.round(v)+(q==='h'?' ms':' bpm');
/* A night is saved under the morning it ended. In words it belongs to the evening it started. */
const dayName=d=>WDL[dow(d)],nightName=d=>WDL[dow(add(d,-1))]+' night', valueOf=(M,q)=>d=>M.get(d)[q];
/* Whether the day before a night had training: true, false, or null when it was never answered. */
const trainedBefore=(M,d)=>{const t=M.get(add(d,-1)).t;return t?t==='T':null};
/* The nights like this one, from the 60 before it: the same kind of day before and, for everything but sleep itself, the same side of 7 hours.
   With fewer than 5 of them, one condition is dropped, then both. */
function similar(M,q,d){
 const T=trainedBefore(M,d),s=M.get(d).s,S=q==='s'||s==null?null:s>=7,all=range(add(d,-60),add(d,-1)).filter(x=>M.get(x)[q]!=null);
 for(const [t,z] of [[1,1],[0,1],[1,0],[0,0]]){if(t&&T==null||z&&S==null)continue;
  const l=all.filter(x=>(!t||trainedBefore(M,x)===T)&&(!z||M.get(x).s!=null&&M.get(x).s>=7===S));if(l.length<5)continue;
  const a=z?S?'7+ hours of sleep':'less than 7 hours of sleep':'',b=!t?'':z?T?'training':'no training':T?'after a training day':'after a day without training';
  return {m:mean(l.map(valueOf(M,q))),n:l.length,how:z?'with '+[a,b].filter(Boolean).join(' and '):b,tag:[z?S?'7+ h sleep':'under 7 h sleep':'',t?T?'trained':'no training':''].filter(Boolean).join(', ')}}
 return null}
const NTH=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
/* One night against nights like it. HRV and resting HR first say when it is part of a bad stretch. */
function nightSay(M,q,d,k=similar(M,q,d)){
 const v=M.get(d)[q],nm=nameOfNight(q);if(v==null)return '';const val=hi('w',nightVal(q,v)),is=q==='s'?`You slept ${val}`:`${nm} was ${val}`;
 if(q==='h'||q==='b'){const l=outs(range(add(d,-29),d).map(valueOf(M,q)),q,usualNight(M,q,d)).pop();if(l&&l.bad&&l.b===29&&l.n>1)return `${is}, your ${NTH[l.n]||l.n+'th'} night in a row ${l.s>0?'above':'below'} your usual range.`}
 if(!k)return `${is}. A comparison shows after 5 nights.`;
 const g=q==='s'?(Math.round(v*60)-Math.round(k.m*60))/60:Math.round(v)-Math.round(k.m),like=k.how?`similar nights, ${k.how}`:'';
 if(Math.abs(g)<=({s:.25,r:5,h:Math.max(2,k.m*.05),b:2}[q]))return `${is}, ${like?'about the same as on '+like:'normal for you'}.`;
 return `${is}, ${hi((g>0)!==(q==='b')?'u':'d',`${q==='s'?gap(g):Math.abs(g)+{r:' points',h:' ms',b:' bpm'}[q]} ${q==='s'?g>0?'more':'less':g>0?'higher':'lower'}`)} than ${like?'on '+like:'your 60-day average'}.`}
/* The night of the week that stands out, and what came before it. When nothing does, it says so. */
function weekNight(M,q,m){
 const ds=range(m,add(m,6)),x=ds.map(d=>({...M.get(d),d})).filter(e=>e[q]!=null),now=monday(M.today)===m,nm=nameOfNight(q),so=now?' so far this week':' all week';
 if(!x.length)return now?'No nights yet this week.':'No nights were recorded this week.';
 if(x.length===1)return `${now?'One night so far':'Only one night was recorded'}: ${hi('w',nightVal(q,x[0][q]))} on ${q==='s'?nightName(x[0].d):dayName(x[0].d)}.`;
 const mins=e=>Math.max(0,Math.round(e.nd*60)-Math.round(e.s*60)),work=e=>trainedBefore(M,e.d);
 if(q==='s'&&x.every(e=>e.nd!=null)){const l=x.filter(e=>mins(e)>0),t=l.reduce((a,e)=>a+mins(e),0),top=[...l].sort((a,b)=>mins(b)-mins(a))[0],p=top?mins(top)/t:0;
  if(t<30)return `You got nearly all the sleep you needed${so}.`;
  return `You missed ${hi('w',gap(t/60))} of sleep ${l.length===1?`on ${nightName(top.d)}`:`over ${l.length} nights`}${l.length===1?work(top)?', after a training day.':'.':p<.4?'.':`. ${p>.6?'Most':'About half'} was on ${nightName(top.d)}${work(top)?', after a training day':''}.`}`}
 const u=usualNight(M,q,now?M.today:m),run=/[hb]/.test(q)?outs(ds.map(valueOf(M,q)),q,u).filter(r=>r.bad&&r.n>1).sort((a,b)=>b.n-a.n)[0]:null;
 if(run)return `${nm} was ${run.s>0?'above':'below'} your usual range ${hi('w',`${run.n} nights in a row`)}, from ${dayName(ds[run.a])}.`;
 const r=e=>q==='s'?Math.round(e.s*60):Math.round(e[q]),o=[...x].sort((a,b)=>r(a)-r(b)),lo=o[0],top=o[o.length-1],e=q==='b'?top:lo,same=x.filter(k=>r(k)===r(e)),avg=mean(x.map(k=>k[q]));
 if(r(top)-r(lo)<({s:45,r:10,h:Math.max(5,avg*.08),b:4}[q]))return `${nm} stayed about the same${so}, ${hi('w',r(top)===r(lo)?nightVal(q,lo[q]):`${/[hb]/.test(q)?Math.round(lo[q]):nightVal(q,lo[q])} to ${nightVal(q,top[q])}`)}.`;
 if(same.length>1)return `${nm} was ${q==='b'?'highest':'lowest'} on ${same.length} nights, at ${hi('w',nightVal(q,e[q]))}.`;
 const short=x.filter(k=>k.s!=null).sort((a,b)=>a.s-b.s)[0],why=[q!=='s'&&short&&short.d===e.d&&e.s<7?'your shortest night':'',work(e)?'a training day':''].filter(Boolean).join(' and ');
 return q==='s'?`Your shortest night was ${nightName(e.d)}, ${hi('w',nightVal(q,e.s))}${why?', after '+why:''}.`:`${nm} was ${q==='b'?'highest':'lowest'} on ${dayName(e.d)}, ${hi('w',nightVal(q,e[q]))}${why?', after '+why:''}.`}
/* The nights of a month in one sentence. u: the usual range the graph under it shades. A night better than usual counts as a good one. */
function nightLead(M,q,ds,u){
 const all=ds.map(valueOf(M,q)),v=all.filter(x=>x!=null),n=v.length;if(!n)return '';
 if(n===1)return `One night${ds.includes(M.today)?' so far':''}, ${q==='s'?'with':'at'} ${hi('w',q==='s'?hm(v[0]):q==='r'?Device.num(Device.r(),v[0]):`${v[0]} ${q==='h'?'ms':'bpm'}`)}${q==='s'?' of sleep':''}.`;
 if(q==='r'){const [G,,L]=Device.zones(),c=t=>v.filter(x=>Device.tone(x)===t).length,g=c('g'),l=c('l');return `${Device.r().n} was ${low(G[3])} on ${hi('w',`${g}/${N(n,'night')}`)}${l?` and ${low(L[3])} on ${hi('w',l)}`:`, and never ${low(L[3])}`}.`}
 if(q==='s'){const s=v.filter(x=>x<7);return !s.length?`You slept 7 h or more on ${hi('w','all '+N(n,'night'))}.`:s.length===n?`None of ${N(n,'night')} reached 7 h. They averaged ${hi('w',hm(mean(s)))}.`:`You slept 7 h or more on ${hi('w',`${n-s.length}/${N(n,'night')}`)}. The other ${s.length===1?'one was':s.length+' averaged'} ${hi('w',hm(mean(s)))}.`}
 const nm=nameOfNight(q);if(!u)return `${nm} needs 5 nights to learn your usual range.`;
 const o=outs(all,q,u),bad=o.filter(r=>r.bad),k=n-bad.reduce((a,r)=>a+r.n,0),run=bad.filter(r=>r.n>1).sort((a,b)=>b.n-a.n)[0],side=q==='h'?'below':'above';
 return `${nm} was usual or better on ${hi('w',k===n?'all '+N(n,'night'):`${k}/${N(n,'night')}`)}${run?`, and ${side} your usual range for ${run.n} nights in a row from ${short(ds[run.a])}`:bad.length?`, and ${side} your usual range ${bad.length===1?'once':`on ${bad.length} nights, never two in a row`}`:''}.`}
/* What goes with a better night: two groups of nights, compared, from the month of a day and the five whole months before it. Fewer
   leave more to chance, and more would mix different times of the year. It counts as the same when the gap
   is small, or no larger than chance would make it with this many nights. */
function goesWith(M,q,end){
 const all=range(addMonth(end.slice(0,7),-5)+'-01',end).filter(d=>M.get(d)[q]!=null),pr=d=>M.get(add(d,-1)),g=valueOf(M,q),l=[],vr=(v,m)=>mean(v.map(x=>(x-m)**2)),near={s:10,r:3,h:Math.max(2,(mean(all.map(g))||0)*.03),b:1}[q];
 const put=(n,a,b,la,lb,after,say)=>{if(a.length<4||b.length<4)return;const A=a.map(g),B=b.map(g),x=mean(A),y=mean(B),d=q==='s'?Math.round(x*60)-Math.round(y*60):Math.round(x)-Math.round(y),k=Math.abs(x-y);
  l.push({n,x,y,na:a.length,nb:b.length,la,lb,after,say,d,same:!d||Math.abs(d)<near||k<Math.sqrt(vr(A,x)/a.length+vr(B,y)/b.length),good:q==='b'?d<0:d>0,w:Math.abs(d)})};
 if(q!=='s')put('Sleep',all.filter(d=>M.get(d).s>=7),all.filter(d=>M.get(d).s!=null&&M.get(d).s<7),'7 h or more','Under 7 h','after 7 h or more','after 7+ hours of sleep');
 put('Training',all.filter(d=>pr(d).t==='T'),all.filter(d=>pr(d).t&&pr(d).t!=='T'),'Trained','Didn’t train','after training','after a training day');
 const ks=all.map(d=>pr(d).k).filter(x=>x!=null).sort((a,b)=>a-b),med=ks[ks.length>>1];
 if(med)put('Food',all.filter(d=>pr(d).k>med),all.filter(d=>pr(d).k!=null&&pr(d).k<=med),'Ate more','Ate less','after eating more',`after eating more than ${F(med)} kcal`);
 if(q==='s')put('Weekend',all.filter(d=>dow(d)>4),all.filter(d=>dow(d)<5),'Sat, Sun','Weekdays','on weekends','on weekend nights');
 return {l,n:all.length,from:all[0],top:[...l].sort((a,b)=>a.same-b.same||b.w-a.w)[0]}}
function trainLead(M){
 const m=monday(M.today),S=stats(M,m,add(m,6)),g=trainGoal(m,M.cfg),left=g-S.T,o=[];let k=0,n=0,at=0;for(let i=1;i<=4;i++){const a=add(m,-7*i);if(a<monday(M.start))break;if(!trainGoal(a,M.cfg))continue;const w=stats(M,a,add(a,6));if(w.R&&!w.T&&!w.Mi&&!w.un)continue;n++;at=i;if(w.T>=trainGoal(a,M.cfg))k++}
 if(!g)return `${hi('w',N(S.T,'session'))} this week.`;
 o.push(left<=0?`This week’s goal is ${hi('g','reached')}.`:`${hi('w',N(left,'session'))} to go this week.`);if(n===1&&at===1)o.push(k?`Last week’s goal was ${hi('g','reached')}.`:'Last week’s goal wasn’t reached.');else if(n===1)o.push(k?'You reached your goal in the last full week.':'You didn’t reach your goal in the last full week.');else if(n)o.push(k?`You reached your goal in ${hi('w',`${k} of the last ${n} weeks`)}.`:`You didn’t reach your goal in the last ${n} weeks.`);return o.join(' ')}
/* wd: the change over the month, already in the shown unit */
function monthLead(M,m,wd){
 const ds=monthDays(m),v=ds.filter(d=>d<M.today).map(M.get),aim=v.filter(x=>x.k!=null&&M.target(x.d)),met=aim.filter(x=>M.hit(x.d,x.k)).length,any=v.filter(x=>x.k!=null).length,o=[];
 if(aim.length>2)o.push(`You reached your calorie goal on ${hi('w',`${met}/${N(aim.length,'day')}`)}`);else if(any)o.push(`Food was logged on ${hi('w',N(any,'day'))}`);
 if(wd!=null)o.push(Math.abs(wd)<(lbs?.4:.2)?'weight held steady':`weight is ${wd>0?'up':'down'} ${hi('w',Math.abs(rd(wd)).toFixed(1)+' '+unit())}`);
 return o.length?o.join(', and ').replace(/^w/,'W')+'.':''}
/* The unanswered day to ask about on Today: the newest one from the past week. Older ones stay open, but only as a link. */
const askDay=(un,today)=>un.filter(d=>diff(today,d)<7).pop();
/* ---- Kinds of food ---- Claude names the kind with each estimate. A kind chosen by hand is kept by food name and wins everywhere. */
const KINDS=['meal','snack','sweet','shake'],KNAME={meal:'Meals',snack:'Snacks',sweet:'Sweets',shake:'Shakes and bars'};
function kinds(raw){const m=new Map();for(const [,x] of raw.foods)if(KINDS.includes(x?.kd))m.set(norm(title(x)),x.kd);const l=raw.config.get('kinds')?.list;for(const x of Array.isArray(l)?l:[])if(typeof x?.n==='string'&&KINDS.includes(x.k))m.set(x.n,x.k);return x=>m.get(norm(title(x)))||null}
/* Shares that add up to exactly 100. */
function shares(v){const t=v.reduce((a,b)=>a+b,0);if(!t)return v.map(()=>0);const e=v.map(x=>x/t*100),o=e.map(Math.floor);let n=100-o.reduce((a,b)=>a+b,0);e.map((x,i)=>[x-o[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(n-->0)o[i]++});return o}

/* ---- Restoring a backup. Returns only what is missing from "have", as [path, entry] pairs, or null if it isn't a backup.
   The file could be damaged or come from anywhere, so only plain values of the expected kind are kept. ---- */
const RSGOAL=['plans','goal','goals','targets','target','floors','protein','gym','train'],RSTEXT=['t','n','a','d','m','by','id','unit','st','kd'],RSNUM=['k','p','lo','hi','k1','p1','mul','at','at0','kg','g'];
const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const inside=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b?v:null;
const flat=x=>{const o={};if(obj(x))for(const [k,v] of Object.entries(x).slice(0,40)){if(!/^[a-z][a-z0-9]{0,15}$/i.test(k)||k==='constructor')continue;const t=typeof v;if(v===null||t==='boolean'||t==='number'&&Number.isFinite(v)||t==='string'&&v.length<=400)o[k]=v}return o};
const flats=(l,n)=>(Array.isArray(l)?l:[]).slice(0,n).filter(obj).map(flat);
/* A food or weigh-in: words where words belong, numbers where numbers belong. */
const entry=x=>{const o=flat(x);for(const k of Object.keys(o))if(o[k]!==null&&(RSTEXT.includes(k)&&typeof o[k]!=='string'||RSNUM.includes(k)&&typeof o[k]!=='number'))delete o[k];return o};
function restore(j,have,today,okReview){
 if(!obj(j)||j.app!=='BaseLine'||!['foods','days','weights','nights','config'].some(c=>obj(j[c])))return null;
 const l=[],n={foods:0,weights:0,days:0,nights:0,reviews:0,meals:0,goals:false,other:false,kept:false,bad:0};
 const each=(from,c,key,make)=>{for(const [id,x] of Object.entries(obj(from)?from:{})){if(have[c].has(id))continue;const v=/^[\w-]{1,80}$/.test(id)&&obj(x)?make(id,x):null;if(v){l.push([c+'/'+id,v]);n[key]++}else n.bad++}};
 const past=d=>typeof d==='string'&&isDate(d)&&d>='2000-01-01'&&d<=today;
 each(j.foods,'foods','foods',(id,x)=>{const o=entry(x);if(!past(o.d)||!(o.t||o.n))return null;for(const k of ['k','p','lo','hi'])if(o[k]!=null)o[k]=inside(o[k],0,20000);o.items=flats(x.items,40).map(entry);o.q=null;if(o.st!=='ok'||o.k==null&&!o.n)o.st=o.k!=null?'ok':'fail';return o});
 each(j.weights,'weights','weights',(id,x)=>{const o=entry(x);return past(o.d)&&inside(o.kg,20,400)!=null?o:null});
 each(j.days,'days','days',(id,x)=>past(id)&&['T','M','R'].includes(x.t)?entry(x):null);
 each(j.nights,'nights','nights',(id,x)=>{const o={};for(const [q,a,b] of [['s',0,24],['r',0,100],['z',0,100],['h',0,400],['b',20,200],['nd',0,24]])o[q]=inside(x[q],a,b);if(!past(id)||Object.values(o).every(v=>v==null))return null;o.w=flats(x.w,5);if(num(x.at)!=null)o.at=x.at;return o});
 each(j.reviews,'reviews','reviews',(id,x)=>{let ok=false;try{ok=/^(mid|week)-/.test(id)&&past(id.slice(id.indexOf('-')+1))&&JSON.stringify(x.body).length<2e4&&okReview(id,x.body)}catch{}return ok?{body:x.body,at:num(x.at)||1}:null});
 /* Settings. Goals belong together, so they come back only where none are set yet. */
 const c=obj(j.config)?j.config:{},f=obj(c.main)?c.main:{},now=have.config.get('main')||{},add={},val=v=>Array.isArray(v)?flats(v,100):obj(v)?flat(v):v;
 const own=RSGOAL.filter(k=>f[k]!=null&&(Array.isArray(f[k])||obj(f[k])||num(f[k])!=null));
 if(own.length){if(RSGOAL.some(k=>now[k]!=null))n.kept=true;else{for(const k of own)add[k]=val(f[k]);n.goals=true}}
 const mine=Array.isArray(now.presets)?now.presets:[],meals=flats(f.presets,13).map(entry).filter(x=>x.id&&/^[a-z0-9]{1,40}$/i.test(x.id)&&x.n&&inside(x.k,1,6000)!=null&&inside(x.p,0,400)!=null&&!mine.some(y=>y?.id===x.id||norm(y?.n??'')===norm(x.n))).slice(0,Math.max(0,13-mine.length));
 if(meals.length){add.presets=[...mine,...meals];n.meals=meals.length}
 const set=(k,v)=>{if(now[k]==null&&v!=null){add[k]=v;n.other=true}};
 set('unit',f.unit==='kg'||f.unit==='lb'?f.unit:null);set('sleep',typeof f.sleep==='boolean'?f.sleep:null);set('eats',typeof f.eats==='string'&&f.eats?f.eats.slice(0,300):null);set('height',obj(f.height)&&inside(f.height.cm,100,250)!=null?{cm:f.height.cm,u:f.height.u==='cm'?'cm':'ft'}:null);set('noSave',Array.isArray(f.noSave)&&f.noSave.length?f.noSave.filter(x=>typeof x==='string'&&x.length<=100).slice(-60):null);
 if(Object.keys(add).length)l.push(['config/main',{...now,...add,at:0}]);
 const ks=have.config.get('kinds')?.list,k0=Array.isArray(ks)?ks:[],kn=new Set(k0.map(x=>x?.n)),k1=flats(c.kinds?.list,500).filter(x=>typeof x.n==='string'&&KINDS.includes(x.k)&&!kn.has(x.n));
 if(k1.length){l.push(['config/kinds',{list:[...k1,...k0].slice(-500),at:0}]);n.other=true}
 return {l,n}}

return {restore,KINDS,KNAME,kinds,shares,plain,askDay,qty,portions,count,one,setQty,stepQty,roomFor,already,twin,hi,hm,gap,weekLead,catchUp,path,pathText,standing,gapTo,old,foodLead,nightLead,trainLead,monthLead,NEED_DAYS,DAY,MIN_P,STEP,MAX_K,band,MIN_K,maxPace,floorAt,inText,LESS,DOWN,lowest,meets,planAt,MON,WDL,parse,iso,add,diff,dow,monday,isDate,todayAt,long,short,span,range,monthDays,addMonth,mean,rd,num,trainGoal,protein,ownGoals,build,stats,weighed,daily,pace,current,need,typical,checkWeight,unit,wn,wt,wtu,goalText,toKg,norm,explicit,known,usual,readEstimate,usualNight,usualMonth,outs,similar,nightSay,weekNight,goesWith,title,amount,isLift,NIGHT,tidyNight,nightFaults,readHours,nightIn,syncDays,olderBack,weekText,F}
})();
if(typeof module!=='undefined')module.exports=DL;
