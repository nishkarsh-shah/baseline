/* The guided first visit. It sits on top of the app and never changes the app's own code:
   the step is kept on #app, which the app doesn't redraw, and the cards are lit or dimmed from guide.css. */
const Guide=(()=>{
const FOR='1.3',DATA=2;/* the version its data was made for, the same as VERSION in charts.js, which loads later. DATA goes up when only the data changes. */
const KEY='baseline-guide',P=new URLSearchParams(location.search),ORDER=['food','est','saved','result','train','weight','week','sleep','recap','setup','done'];
const get=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
const wipe=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith('baseline')).forEach(k=>localStorage.removeItem(k))}catch{}};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const seen=get(),now0=new Date(P.get('now')||Date.now()),stamp=now0.toDateString()+' '+FOR+' '+DATA;
let stage=seen?'done':'food',phase='do',opened=new Set,told='',slept=false,history={},today,A,V,seenDay=seen===stamp,moving=0,typing=0,asked=false,far=0,was='',peek=null;
const kept=(()=>{try{return localStorage.getItem('baseline-kind')}catch{return null}})();
/* A visit that was left halfway, or finished on another day or in an older version, starts from clean data. */
if(!seenDay){wipe();if(!seen)try{window.history.replaceState(null,'',location.pathname+(P.get('now')?'?now='+P.get('now'):''))}catch{}}

const $=i=>document.getElementById(i);
const el=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};

/* ---------- Data: hold the invented days back until the week is shown ---------- */
function seed(){
 today=DL.todayAt(Date.now());const S=MOCK.data();
 if(seen){const k=kindOf();if(KIND[k])PROFILE.sleepFrom=KIND[k].from||KIND[k].n;if(!seenDay){tidy(S);nights(KIND[kept]?kept:'whoop');MOCK.set('config/main',S['config/main']);try{localStorage.setItem(KEY,stamp)}catch{}}return}
 tidy(S);const raw={foods:new Map(),days:new Map(),weights:new Map(),nights:new Map(),reviews:new Map(),config:new Map()};
 for(const p of Object.keys(S)){const [c,id]=p.split('/');raw[c]?.set(id,S[p]);if(c!=='config'){history[p]=S[p];delete S[p]}}
 const T=DL.build(raw,today).target(today)||2400,cfg={...S['config/main']};
 /* A few more saved meals, so the list looks like a real one. */
 cfg.presets=[{id:'g0',n:'Boiled egg',k:75,p:6},...(cfg.presets||[]),{id:'g1',n:'Yogurt with granola',k:380,p:24},{id:'g2',n:'Turkey sandwich',k:430,p:31}];history.cfg=cfg;
 peek=results(raw,cfg);MOCK.set('config/main',{...cfg,targets:[{m:DL.monday(today),k:T}]});MOCK.delay=1100}
/* The results shown early, worked out by the app itself from the days held back, so the later steps show the same numbers. */
function results(raw,cfg){
 const from=PROFILE.sleepFrom,kg=usual();PROFILE.sleepFrom='WHOOP';
 for(const [d,x] of Object.entries(invent('whoop')))raw.nights.set(d,x);raw.config.set('main',cfg);raw.weights.set('peek',{d:today,kg,at:1});
 const M=DL.build(raw,today),end=+today.slice(8)<8?DL.add(today,-+today.slice(8)):today,sleep=DL.goesWith(M,'r',end).l.find(x=>x.n==='Sleep'&&x.good&&!x.same),weight=DL.standing(M),path=DL.path(M);
 let m=DL.monday(today),w=DL.stats(M,m,DL.add(m,6));const now=!early()&&w.n>=3;if(!now){m=lastWeek();w=DL.stats(M,m,DL.add(m,6))}
 const T=M.target(m),out={sleep,weight:weight&&path&&{text:weight.text,at:DL.daily(M).slice(-24).map(x=>[DL.diff(x.d,path.from),x.kg,path.on(x.d)])},week:T&&w.n>=3&&{now,T,k:w.k,days:w.days.filter(x=>x.k!=null&&x.d<today).map(x=>({d:x.d,k:x.k,ok:x.k>=T}))}};
 PROFILE.sleepFrom=from;return out}
/* Today belongs to the visitor, and every earlier day has an answer, so nothing asks for attention. */
function tidy(S){for(const p of Object.keys(S)){const c=p.split('/')[0];if(S[p].d===today&&c!=='config'||p==='days/'+today)delete S[p]}
 for(let i=1;i<=60;i++){const p='days/'+DL.add(today,-i);if(!S[p])S[p]={t:'R',at:1}}}
/* Invented nights. Each source leaves out what it doesn't measure, and the app hides those numbers by itself. */
const svg=d=>`<svg class="g-ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const LATER='Not built in yet.';
/* has: the numbers each one records, besides sleep. r morning score, z sleep score, h HRV, b heart rate at rest. Their names are in app/devices.js.
   up lifts the invented scores to where that device's usually fall. */
const KIND={whoop:{n:'WHOOP',has:'rhb',i:svg('<rect x="4" y="5" width="8" height="6" rx="1.6"/><path d="M5.4 5V1.8h5.2V5M5.4 11v3.2h5.2V11"/>'),say:'Ready to use. Syncs by itself through a Mac.'},
 watch:{n:'Apple Watch',has:'zhb',say:'Apple has a Sleep Score but no recovery score. '+LATER,i:svg('<rect x="3.6" y="4" width="8" height="8" rx="2.4"/><path d="M5.4 4 5.9 1.6h3.4l.5 2.4M5.4 12l.5 2.4h3.4l.5-2.4M13.2 7v1.6"/>')},
 fitbit:{n:'Fitbit or Pixel Watch',has:'rzhb',say:'Its score is called Readiness. '+LATER},garmin:{n:'Garmin',has:'rzhb',say:'Its score is Training Readiness, on watches that have it. '+LATER,i:svg('<circle cx="8" cy="8" r="4.4"/><path d="M5.8 3.9 6.2 1.6h3.6l.4 2.3M5.8 12.100l.4 2.300h3.600l.4-2.300M8 5.900V8l1.300 1"/>')},
 oura:{n:'Oura',has:'rzhb',up:.45,say:'Its score is called Readiness. '+LATER},samsung:{n:'Samsung Galaxy Watch',has:'rzhb',up:.5,say:'Its score is called Energy Score. '+LATER},
 other:{n:'Another device',from:'Your device',has:'hb',say:'You fill in its name, and Claude plans it with you.'},typed:{n:'No device, I type it in',from:'Typed in',has:'',say:'Two small boxes on Today, for hours and minutes.'}};
const kindOf=()=>{try{return localStorage.getItem('baseline-kind')}catch{return null}};
/* Two patterns for Monthly insights to find: Friday and Saturday nights are shorter, and training lowers HRV the next morning. */
function invent(kind){
 const S={},log=MOCK.data(),put=(q,i,s,rc,h,b,x)=>{S[q]={s,w:[],at:1,...(kind==='whoop'?{nd:Math.round((7.6+(i*37%11)/10)*60)/60}:{}),...Object.fromEntries(Object.entries({r:KIND[kind].up?Math.round(rc+(100-rc)*KIND[kind].up):rc,z:Math.round(Math.min(98,54+(s-5.7)*14+x*6)),h,b}).filter(([q])=>KIND[kind].has.includes(q)))}};
 const hard=q=>(log['days/'+q]||history['days/'+q])?.t==='T';MOCK.older(today,60).forEach(n=>put(n.d,n.i,n.s,n.r,n.h-(hard(DL.add(n.d,-1))?9:0),n.b,n.x));let x=7;const r=()=>(x=(x*16807)%2147483647)/2147483647;r();
 for(let i=60;i>=0;i--){const q=DL.add(today,-i),s0=5.7+r()*2.7+(i<14?.25:0)+([5,6].includes(DL.dow(q))?-.75:.2),hard=log['days/'+DL.add(q,-1)]?.t==='T',r0=r(),s=Math.round((i?s0:7.7)*60)/60,rc=Math.round(Math.min(97,Math.max(19,22+(s-5.5)*22+(i?r0:.4)*20))),h=Math.round(46+rc*.3+r()*9-(i&&hard?9:0)),b=Math.round(62-rc*.09+r()*3);put(q,i,s,rc,h,b,r0)}
 return S}
function nights(kind){
 slept=true;const S=MOCK.data();for(const [d,n] of Object.entries(invent(kind)))S['nights/'+d]=n;
 PROFILE.sleepFrom=KIND[kind].from||KIND[kind].n;try{localStorage.setItem('baseline-kind',kind)}catch{}
 if(kind==='typed')MOCK.set('config/nights',null);else MOCK.set('config/nights',{at:Date.now()-6e5,exact:2});
 const last='nights/'+today;MOCK.set(last,S[last])}
const past=()=>Object.keys(history).filter(p=>p!=='cfg'&&p.startsWith('weights/')).map(p=>history[p]).sort((a,b)=>a.d<b.d?-1:1);
let sample=0;const usual=()=>sample||=DL.rd((past().pop()?.kg||66)+.1);
function reveal(){
 if(!history.cfg)return;const S=MOCK.data(),mine=App.M.W.filter(x=>x.d===today).pop(),cfg={...history.cfg,...(S['config/main'].unit?{unit:S['config/main'].unit}:{})};
 /* The invented weights lead up to the number the visitor typed, so the month reads as one story. */
 let by=mine?mine.kg-usual():0;const w=past(),low=Math.min(...w.map(x=>x.kg));by=Math.max(35-low,Math.min(175-cfg.goal.kg,by));
 for(const p of Object.keys(history)){if(p==='cfg')continue;const x={...history[p]};if(p.startsWith('weights/'))x.kg=DL.rd(x.kg+by);S[p]=x}
 if(by)cfg.goal={...cfg.goal,kg:DL.rd(cfg.goal.kg+by)};
 for(const c of ['foods','days','weights']){const p=Object.keys(S).find(k=>k.startsWith(c+'/'));MOCK.set(p,S[p])}
 MOCK.set('config/main',cfg);history={};MOCK.delay=250}

/* ---------- Example meals: a different one each time ---------- */
const MEALS=['Chicken rice bowl','Pasta with tomato sauce','Yogurt and a banana','Vegetable curry','Bean burrito','Salmon sushi','Vegetable ramen','Greek salad','Cheeseburger','Two eggs and coffee','Turkey sandwich and a banana','Mushroom pizza'];
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
/* On a phone three short names fit in one row. */
const small=()=>matchMedia('(max-width:560px)').matches,three=()=>mix(small()?MEALS.filter(x=>x.length<13):MEALS).slice(0,3);

/* ---------- Results shown early: three cards on the first screen, and one large result on a phone ---------- */
const TONE={g:'var(--go)',m:'var(--mid)',l:'var(--low)'},tone=v=>TONE[Device.tone(v)];
const pair=(r,W,H,w,gap,f)=>{const l=(W-w*2-gap)/2,top=f.v+10,foot=f.l+12,h=H-top-foot,hi=Math.max(r.x,r.y);return `<svg viewBox="0 0 ${W} ${H}" text-anchor="middle" aria-hidden="true">${[[r.x,'7 h or more'],[r.y,'Under 7 h']].map(([v,t],i)=>{const b=v/hi*h,x=l+i*(w+gap),y=top+h-b;return `<rect class="g-bar" x="${x}" y="${y.toFixed(1)}" width="${w}" height="${b.toFixed(1)}" rx="${f.r}" fill="${tone(v)}"/><text class="v" x="${x+w/2}" y="${(y-f.v*.35).toFixed(1)}" font-size="${f.v}">${Math.round(v)}%</text><text x="${x+w/2}" y="${H-3}" font-size="${f.l}">${t}</text>`}).join('')}</svg>`};
const line=a=>{const X=a.map(p=>p[0]),Y=a.flatMap(p=>[p[1],p[2]]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),x=v=>(4+(v-x0)/(x1-x0)*122).toFixed(1),y=v=>(82-(v-y0)/(y1-y0||1)*70).toFixed(1),d=i=>'M'+a.map(p=>x(p[0])+' '+y(p[i])).join('L'),z=a[a.length-1];return `<svg viewBox="0 0 132 92" fill="none" aria-hidden="true"><path d="${d(2)}" stroke="var(--go)" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round"/><path d="${d(1)}" stroke="var(--ink)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(z[0])}" cy="${y(z[1])}" r="4.5" fill="#fff"/></svg>`};
const cols=w=>{const n=w.days.length,g=n>5?5:8,b=Math.min(26,(128-g*(n-1))/n),l=(132-n*b-(n-1)*g)/2,hi=Math.max(w.T,...w.days.map(d=>d.k)),h=v=>v/hi*64;return `<svg viewBox="0 0 132 92" text-anchor="middle" aria-hidden="true">${w.days.map((d,i)=>`<rect x="${(l+i*(b+g)).toFixed(1)}" y="${(74-h(d.k)).toFixed(1)}" width="${b.toFixed(1)}" height="${h(d.k).toFixed(1)}" rx="4" fill="${d.ok?'var(--go)':'#737b80'}"/><text x="${(l+i*(b+g)+b/2).toFixed(1)}" y="89" font-size="11">${'MTWTFSS'[DL.dow(d.d)]}</text>`).join('')}<path d="M2 ${(74-h(w.T)).toFixed(1)}H130" stroke="var(--ink2)" stroke-width="1.2" stroke-dasharray="2 4"/></svg>`};
const cards=()=>{const {sleep:s,weight:w,week:k}=peek||{};if(!s||!w||!k)return '';const by=Math.round(k.T-k.k),c=(n,t,g)=>`<li><div><h3>${n}</h3><p>${t}</p></div>${g}</li>`;
 return `<section class="g-pv"><h2>After a few weeks, you see what it adds up to</h2><ul>${c('Sleep and recovery',`Recovery is <b>${s.d} points higher</b> after 7+ hours of sleep`,pair(s,132,92,44,20,{v:12,l:11,r:5}))}${c('Weight',w.text,line(w.at))}${c(k.now?'Food this week':'Food last week',by>0?`${DL.F(by)} kcal a day under goal`:'Calorie goal reached',cols(k))}</ul></section>`};
const large=s=>`<h2>Recovery is ${s.d} points higher after 7+ hours of sleep</h2><p>One of the things a few weeks of logging can show you.</p>${pair(s,312,250,112,28,{v:26,l:15,r:14})}<div>${BACK('in')}<button type="button" class="g-go" data-g="go">Next</button></div>`

/* ---------- Words ---------- */
const PULSE='<svg class="g-pulse" viewBox="0 0 24 16" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 10.5c2-1.4 4-1.2 6 .3 1.500 1 2.600.7 3.400-1.800L12.300 3c.4-1.200 1.200-1.200 1.600 0l2 7.500c.5 1.700 1.500 2 3 1.300 1.300-.6 2.600-.8 4.100-.8" stroke="currentColor"/><path d="M11.300 6.200 12.300 3c.4-1.200 1.200-1.200 1.600 0l.9 3.200" stroke="var(--go)"/></svg>';
const TRAIN={T:'Logged. It counts toward your week.',M:'Logged as missed.',R:'Logged as planned rest.'};
/* Only the weight card gets something extra: a number to use, and the other unit. */
function words(){const lb=DL.unit()==='lb';return stage==='weight'&&phase==='do'?{wgt:`<div class="g-row"><button type="button" class="pill q" data-g="usual">Use ${DL.wtu(usual())}</button><button type="button" class="link" data-act="wunit" data-u="${lb?'kg':'lb'}">Switch to ${lb?'kilograms':'pounds'}</button></div>`}:{}}
let kind='whoop';
/* One menu, already on the device that is ready, so the step opens with a single press like the others. */
const how=k=>k==='whoop'?'Ready to connect.':k==='typed'?'One number each morning.':'Not built in yet. Claude builds it with you.';
const picker=()=>{const o=k=>`<option value="${k}"${k===kind?' selected':''}>${KIND[k].n}</option>`,l=Object.keys(KIND).filter(k=>k!=='whoop'&&k!=='typed');return `<div class="g-pick"><label><span>Device</span><select id="g-kind">${o('whoop')}${l.map(o).join('')}${o('typed')}</select><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 4.500 3 3 3-3"/></svg></label><p role="status">${how(kind)}</p></div>`};
/* On a Monday or Tuesday the current week is nearly empty, so show the last one. */
const early=()=>DL.diff(today,DL.monday(today))<2;
/* The recap to show: the newest full week with something to try. The monthly one needs a finished month with enough in it. */
const lastWeek=()=>DL.add(DL.monday(today),-7),lastMonth=()=>DL.addMonth(today.slice(0,7),-1),recapWeek=()=>[1,2,3,4].map(n=>DL.add(DL.monday(today),-7*n)).find(m=>Recap.weekly(App.M,m)?.l.some(x=>x.tip))||lastWeek(),onMonth=()=>/^#recap-\d{4}-\d\d$/.test(location.hash);
const other=()=>onMonth()?'<button type="button" class="g-lk" data-g="weekly">Back to the week</button>':Recap.has(App.M,lastMonth())?'<button type="button" class="g-lk" data-g="monthly">See the monthly one</button>':'';
const lk=(g,t)=>`<button type="button" class="g-lk" data-g="${g}">${t}</button>`,span=()=>/^#sleep-[a-z]-(week|month)-/.exec(location.hash)?.[1]||'night';
/* What the clue says while its step is open: [title, text, button, extra, quiet button] */
const CLUE={
 est:()=>{const e=App.M.get(today),f=e.items.some(x=>x.k!=null),bad=e.items.length&&!f&&e.items.every(x=>x.st!=='wait');A.toggleAttribute('data-bad',!!bad);
  return f?['Claude estimated this from your words','Select it to change it. The demo uses a short food list instead of Claude.','Next']:bad?['That one isn’t in the demo’s food list','Try “two eggs and toast”.']:['Claude is estimating your meal…','']},
 saved:()=>{const l=App.M.get(today).items.filter(x=>x.pre);return !l.length?['Eat something often? Save it once','Then it takes one tap. Try Boiled egg.','Next','',1]:l.some(x=>DL.portions(x)>1)?['Counted, nothing to type','Foods that come in pieces can be counted. Others are one tap.','Next']:l.some(x=>/egg/i.test(DL.title(x)))?['Added in one tap','Had more than one? Press +.','Next']:['Added in one tap','Foods that come in pieces, such as eggs, can be counted.','Next']},
 train:()=>App.M.get(today).t?(told?[told,'']:['You already answered','Choose again to change it.','Next']):['Did you train today?','One answer a day keeps your week complete.'],
 weight:()=>App.M.get(today).w!=null?(told?[told,'']:[DL.wtu(App.M.get(today).w)+' is saved','Add another number, or go on.','Next']):['What do you weigh today?','A few mornings a week is enough. Type it in, or use the sample.'],
 week:()=>at()==='month'?['The month works the same way','It shows if the weeks are adding up.','Next','<button type="button" class="g-lk" data-g="toweek">Back to the week</button>']:[early()?'Last week, side by side':'This week so far','One day says little. A week shows the pattern.','Next','<button type="button" class="g-lk" data-g="tomonth">See the month</button>'],
 recap:()=>onMonth()?['The monthly recap looks further','It checks if your plan is working, and picks one thing for next month.','Next',other()]:['A week, summed up','Weight, training and food against your plan, and what to try next.','Next',other()],
 setup:()=>['Set it up your way','Goals, food and devices are all here.','Finish'],
 /* The step opens on the week: the first screen already showed the pattern, and this is a real night behind it. One link leads on to last night, the month, and then other devices. */
 sleep:()=>({month:['Worked out from your own log',`Your ${KIND[kind].from?'':KIND[kind].n+' '}nights, next to the months before. On Month, press Monthly insights.${kind==='whoop'||kind==='typed'?'':' '+LATER}`,'Next',lk('devices','Other devices')],
  night:[{other:'Last night on your own device',typed:'Sleep without a device'}[kind]||'Last night on your '+KIND[kind].n,KIND[kind].say||LATER,'Next',lk('smonth','See the month')],
  week:['Which night stood out?','And what came before it, such as a short night or a training day.','Next',lk('snight','See last night')]})[span()]};
/* Each new part of the tour starts in the middle, with everything else blurred: [title, text, button, extra]. The button opens it.
   The daily check-in is one part, so it runs through without stopping. */
const READ={
 week:['One day says little','A week shows the pattern in your food, training and weight.','Show the week'],
 recap:['A week, summed up','Weight, training and food against your plan, and what to try next.','Show the recap'],
 setup:['Set it up your way','Goals, food and devices are all in Settings.','Open Settings'],
 sleep:['See what helps you recover','Your nights, next to the sleep and training behind them.','Show the nights',picker]};
const STEPS=['Check in','Week','Sleep','Recap','Settings'],AT={food:0,est:0,saved:0,result:0,train:0,weight:0,week:1,sleep:2,recap:3,setup:4,done:5},FIRST=['est','week','sleep','recap','setup'];
/* How full the current part of the bar at the top is */
const FULL={food:0,est:.2,saved:.4,result:.4,train:.6,weight:.8};
const steps=()=>{$('g-steps').style.setProperty('--g-p',FULL[stage]??.5);$('g-steps').querySelectorAll('li').forEach((l,i)=>{const n=AT[stage];l.className=i<n?'on':i===n?'now':i<=far?'been':'';l.firstChild.disabled=i>far;i===n?l.setAttribute('aria-current','step'):l.removeAttribute('aria-current')})};
/* ---------- Steps ---------- */
/* Three cards on a larger screen, or one large result on a phone, where it takes the place of saved meals. */
const skipped=s=>s===(small()&&$('g-big')?'saved':'result'),near=by=>{let i=ORDER.indexOf(stage)+by;if(skipped(ORDER[i]))i+=by;return ORDER[i]};
/* The clue is one panel. It opens in the middle with everything else blurred, then moves to the bottom and stays there. */
/* Back sits opposite Next, in the same panel. On a phone an open step has it as a round arrow. */
const BACK=c=>`<button type="button" class="g-back ${c}" data-g="back" aria-label="Back"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 2 3.500 6l4 4"/></svg><span>Back</span></button>`;
let shown='';
function clue(){
 const read=phase==='read',C=read?()=>READ[stage]:CLUE[stage];if(!C)return;const [t,p,b,y='',alt]=C(),x=typeof y==='function'?y():y,n=AT[stage]+1,key=[stage,phase,t,p,b,kind,!!x].join('|');if(key===shown)return;shown=key;const e=$('g-clue');
 e.innerHTML=`${!read&&(stage!=='est'||b||A.hasAttribute('data-bad'))?BACK('out'):''}<div class="g-txt">${PULSE}<div><h2>${t}</h2>${p?`<p class="g-p">${p}</p>`:''}</div></div>${x||b?`<div class="g-btn">${read?'':BACK('in')}${x}${b?`<button type="button" class="g-go${alt?' alt':''}" data-g="go">${b}</button>`:''}</div>`:''}`;
 $('g-live').textContent=`Step ${n} of ${STEPS.length}, ${STEPS[n-1]}. ${t}. ${p}`;fit();
 if(!read&&!calm.matches)e.querySelector('.g-txt>div').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})}
/* The page always leaves room for the clue. */
const fit=()=>{if(phase==='do'&&stage!=='food'&&stage!=='done')A.style.setProperty('--g-bar',$('g-clue').offsetHeight+'px')};
/* First screen: the same space above the headline as below the foods, at any window size. */
let slip=0;const level=()=>{if(stage!=='food'||!$('g-try'))return;const seen=q=>[...A.querySelectorAll(q)].filter(e=>e.getClientRects().length).map(e=>e.getBoundingClientRect()),next=seen('.g-pv,.g-info,.g-few')[0];if(!next)return;
 const over=seen('.g-hero')[0].top-$('g-steps').getBoundingClientRect().bottom,under=next.top-Math.max(...seen('.g-try>div:first-child button').map(r=>r.bottom)),by=Math.round((under-over)/2);if(Math.abs(by)>1)A.style.setProperty('--g-s',(slip+=by)+'px')};
function set(s,p='do'){
 if(stage===s&&phase===p)return;/* A message such as "66.5 kg saved" belongs to the step it came from. */
 if(App.U?.toast){App.U.toast=null;$('toast').classList.remove('on');inert($('toast'),true)}
 const e=$('g-clue'),from=p==='do'&&phase==='read'&&stage===s?e.getBoundingClientRect():null;
 stage=s;phase=p;if(p==='do')opened.add(s);far=Math.max(far,Math.min(STEPS.length-1,AT[s]));was=mark();A.dataset.g=s;A.dataset.p=p;if(s==='done'){steps();return sync()}
 /* These steps happen on Today. A page opened along the way, such as Edit saved meals, would cover them. */
 if(AT[s]<1&&at()!=='today')App.go('today');
 steps();clue();sync();fit();if(s==='result'){const b=$('g-big');$('g-live').textContent='Step 1 of 5, Check in. '+b.querySelector('h2').textContent;b.scrollTop=0;b.querySelector('.g-go').focus({preventScroll:true});return}
 /* The panel glides from the middle to its place at the bottom. */
 if(from&&!calm.matches){const to=e.getBoundingClientRect();e.animate([{translate:`0 ${from.top+from.height/2-to.top-to.height/2}px`,scale:'.96'},{translate:'0 0',scale:'1'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'})}
 /* Without a stop in the middle, a small hop shows that the panel says something new. */
 else if(p==='do'&&AT[s]<1&&s!=='food'&&!calm.matches)e.animate([{translate:'0 0'},{translate:'0 -10px',offset:.35},{translate:'0 0'}],{duration:460,easing:'cubic-bezier(.22,1,.36,1)'});
 if(p==='read'){e.scrollTop=0;return e.querySelector('.g-go').focus({preventScroll:true})}
 const c={est:'.food',saved:'.food',train:'.tr',weight:'.wgt'}[s];if(c)requestAnimationFrame(()=>{const q=V.querySelector(c);show(q);if(!calm.matches)q?.animate([{transform:'scale(.975)'},{transform:'none'}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'})})}
/* The answer that was there when the step opened. Only a new one moves the tour on, so going back doesn't jump ahead again. */
const mark=()=>{const e=App.M?.get(today);return e?(stage==='train'?e.t||'':stage==='weight'&&e.w!=null?e.w+'/'+e.wn:''):''};
/* Brings the card of this step into the space above the clue. */
function show(c){if(!c)return;const r=c.getBoundingClientRect(),v=A.getBoundingClientRect(),top=parseFloat(getComputedStyle(V).paddingTop)+v.top,bot=v.bottom-parseFloat(getComputedStyle(V).paddingBottom),by=r.top<top?r.top-top:r.bottom>bot?Math.min(r.bottom-bot,r.top-top):0;if(Math.abs(by)>4)V.scrollBy({top:by,behavior:calm.matches?'auto':'smooth'})}
const at=()=>(location.hash.slice(1)||'today').split('-')[0],TAB=['today','week','month'];
const inert=(e,on)=>{if(e&&e.inert!==on)e.inert=on};
const later=(s,ms)=>{if(moving)return;moving=setTimeout(()=>{moving=0;enter(s)},ms)};
/* Runs after every redraw: puts back what the redraw removed, and moves on when something was really saved. */
function sync(){
 const M=App.M;if(!M||Store.phase!=='ready')return;A.dataset.ready='1';
 if(stage==='done'){A.removeAttribute('data-away');const w=V.querySelector('.wrap');if(w&&!w.querySelector('.g-foot'))w.append(FOOT);if(at()!=='today')OWN.remove();else if(w&&!w.contains(OWN))w.append(OWN);return}
 const e=M.get(today),i=ORDER.indexOf(stage),read=phase==='read',on=$('sheet').classList.contains('on');
 /* A page that isn't part of this step keeps its back button. */
 A.toggleAttribute('data-away',!read&&!TAB.includes(at())&&(AT[stage]<1||at()!==stage));
 if(stage==='food'&&e.items.length)return set('est');if(stage==='est'&&!e.items.length){A.removeAttribute('data-bad');shown='';return set('food')}
 if(!read){if(!mark())was='';if(stage==='train'&&e.t&&mark()!==was){told=TRAIN[e.t];later('weight',1300)}if(stage==='weight'&&e.w!=null&&mark()!==was){told=DL.wtu(e.w)+' saved.';later('week',1300)}
  /* Closing a page of the tour counts as moving on. */
  if(!moving&&TAB.includes(at())){if(stage==='sleep')return enter('recap');if(stage==='recap')return enter('setup');if(stage==='setup')return GO.end()}clue()}
 const o=words();
 for(const [k,s] of [['food','est'],['tr','train'],['wgt','weight']]){const c=V.querySelector('.today .'+k);if(!c)continue;inert(c,read||stage!==s&&!(k==='food'&&stage==='saved'));let n=c.querySelector(':scope>.g-note');
  if(!o[k]){n?.remove();continue}if(!n){n=NOTES[k]||=el('aside','g-note','');c.append(n)}if(n.dataset.h!==o[k]){n.dataset.h=o[k];n.innerHTML=o[k]}}
 /* A question from the app inside the weight card should be fully in view, too. */
 const q=!!V.querySelector('.wgt .warn,.wgt .wait');if(q!==asked){asked=q;if(q&&stage==='weight')requestAnimationFrame(()=>show(V.querySelector('.wgt')))}
 inert(V,read||on);inert($('sheet'),read||!on);inert($('dock'),read||i>1&&stage!=='saved'||stage==='est'&&!A.hasAttribute('data-bad'));for(const q of ['nav1','nav2','when'])inert($(q),true);inert(A.querySelector('.top h1'),true);inert($('g-hero'),i>0);inert($('g-try'),i>0);inert($('g-clue'),!i||stage==='result');inert($('g-big'),stage!=='result')}
const wait=()=>{clearTimeout(moving);moving=setTimeout(()=>{moving=0;sync()},400)};
/* After the tour: the first card on Today. It says what this page is, and leads to a real copy or back into the tour. */
const OWN=el('section','g-card',`${PULSE}<div><h2>Make it your own</h2><p>This demo uses made-up data. Your own copy is private.</p></div><div class="g-two"><button type="button" class="g-alt g-tour" data-g="again">Show me around</button><button type="button" class="g-main" data-g="own">Get your own copy</button></div>`);
const NOTES={},FOOT=el('footer','g-foot','<span>Live demo with made-up data. What you type stays in this browser.</span><span><button type="button" data-g="own">Get your own copy</button><a href="https://github.com/nishkarsh-shah/baseline" target="_blank" rel="noopener">View on GitHub</a></span>');

/* ---------- Getting a real copy ---------- */
const REPO='https://github.com/nishkarsh-shah/baseline',ZIP=REPO+'/archive/refs/heads/main.zip',LINK='https://nishkarsh-shah.github.io/baseline/?own';
const PROMPT=()=>PROMPTS.find(p=>p.id==='start').p,esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* A phone can't run the setup, so there the main button sends this page to a computer. */
const phone=()=>matchMedia('(hover:none) and (pointer:coarse)').matches&&Math.min(screen.width,screen.height)<700;
const SHUT='<button type="button" class="g-x" data-g="shut" aria-label="Close"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button>';
const PAGE={
 end:()=>`${PULSE}<h2 id="g-ot">Want your own?</h2><p class="g-p">Your copy keeps a private log in your Claude account, and Claude estimates your real meals.</p><div class="g-act"><button type="button" class="g-main" data-g="own">Get your own copy</button><button type="button" class="g-alt" data-g="shut">Keep exploring</button></div>`,
 own:()=>{const m=phone();return `${SHUT}<h2 id="g-ot">Get your own copy</h2><p class="g-p">${m?'Set it up on a computer. You':'You'} need a paid Claude plan, because Claude Code does the setup.</p>${m?'<button type="button" class="g-main" data-g="send">Send this page to my computer</button>':''}
  <ol class="g-how"><li><div><b>Download the project</b><span>Then unzip it.</span></div>${m?'':`<a class="g-main" href="${ZIP}">Download ZIP</a>`}</li><li><div><b>Open the folder in Claude Code</b><span>In the Claude desktop app, it’s the Code tab.</span></div></li><li><div><b>Paste this prompt</b><span>Claude sets it up, then helps you install it on your computer and open it on your phone.</span></div>${m?'':'<button type="button" class="g-alt" data-g="copy">Copy prompt</button>'}</li></ol>
  <details><summary>Read the prompt</summary><pre id="g-pr">${esc(PROMPT())}</pre></details><p class="g-fine">A personal project, without support. <a href="${REPO}" target="_blank" rel="noopener">View on GitHub</a></p>`}};
let box;
/* The browser's own dialog: Escape closes it, and focus goes back to where it was. */
function page(k){if(!box){box=el('dialog','g-own','');box.setAttribute('aria-labelledby','g-ot');box.addEventListener('click',e=>{if(e.target===box)box.close()});A.append(box)}
 box.dataset.v=k;box.innerHTML=`<div>${PAGE[k]()}</div>`;if(!box.open)box.showModal();box.scrollTop=0;box.querySelector('.g-main')?.focus({preventScroll:true})}
const said=(b,t)=>{const o=b.dataset.o||=b.textContent;b.textContent=t;clearTimeout(b.t);b.t=setTimeout(()=>b.textContent=o,2500)};
const copy=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{return false}};

function finish(){clearTimeout(moving);moving=0;reveal();if(!slept)nights(kind);try{localStorage.setItem(KEY,stamp)}catch{}
 V.querySelectorAll('.g-note').forEach(n=>n.remove());V.querySelectorAll('.pane').forEach(p=>inert(p,false));for(const q of ['dock','nav1','nav2','when'])inert($(q),false);inert(A.querySelector('.top h1'),false);for(const q of ['g-hero','g-try','g-clue','g-top','g-big'])inert($(q),true);
 $('sheet').setAttribute('aria-modal','true');A.removeAttribute('data-bad');for(const [q,x] of [[V,1],[$('sheet'),0]])inert(q,$('sheet').classList.contains('on')===!!x);stage='';set('done')}
async function type(t){if(typing)return;typing=1;const i=$('eat');i.value='';if(!calm.matches)for(const c of t){i.value+=c;await new Promise(r=>setTimeout(r,26))}i.value=t;if(!calm.matches)await new Promise(r=>setTimeout(r,220));typing=0;if(stage==='food')$('food').requestSubmit()}
/* Opens a step and the page it happens on. */
function enter(s,p=opened.has(s)||!READ[s]?'do':'read'){
 told='';if(p==='read')return set(s,p);if(AT[s]>=1){wait();reveal()}
 if(s==='sleep')nights(kind);
 set(s,p);
 if(s==='saved'){if($('pmb').getAttribute('aria-expanded')!=='true')$('pmb').click();setTimeout(()=>$('pre').querySelector('.pmr')?.focus({preventScroll:true}),60)}
 if(s==='train')V.querySelector('.tr [data-t]')?.focus({preventScroll:true});
 if(s==='weight'&&matchMedia('(hover:hover)').matches)V.querySelector('[data-form=weight]')?.kg.focus({preventScroll:true});
 /* Early in a month the current page is nearly empty, so show the last full one. */
 const to={week:()=>early()?'week-'+lastWeek():'week',recap:()=>'recap-'+recapWeek(),setup:()=>'setup',sleep:()=>weekOf(KIND[kind].has.includes('r')?'r':'s')}[s];
 if(to)setTimeout(()=>{if(stage===s)App.go(to())},60)}
const weekOf=q=>`sleep-${q}-week-${early()?lastWeek():DL.monday(today)}`,monthOf=q=>`sleep-${q}-month-${+today.slice(8)<8?lastMonth():today.slice(0,7)}`,toCompare=()=>setTimeout(()=>{if(stage==='sleep'&&span()==='month')$('sbody').querySelector('.qh')?.scrollIntoView({block:'start',behavior:calm.matches?'auto':'smooth'})},700);
const num=()=>/^#sleep-([a-z])/.exec(location.hash)?.[1]||(KIND[kind].has.includes('r')?'r':'s');
/* Closes the saved meals list and stops a step that was about to start. */
const leave=()=>{if($('pmb').getAttribute('aria-expanded')==='true')$('pmb').click();told='';clearTimeout(moving);moving=0};
const GO={
 try(b){type(b.textContent)},
 usual(){const F=V.querySelector('[data-form=weight]');F.kg.value=DL.wt(usual());F.requestSubmit()},
 back(){
  const i=ORDER.indexOf(stage);if(i<1||moving&&!told)return;leave();
  if(phase==='do'&&stage==='week'&&at()==='month')return GO.toweek();if(phase==='do'&&stage==='recap'&&onMonth())return GO.weekly();if(phase==='do'&&stage==='sleep')return {week:GO.devices,night:GO.sweek,month:GO.snight}[span()]();
  if(stage==='est'){const S=MOCK.data();if(App.M.get(today).items.some(x=>x.st==='wait'))return;for(const p of Object.keys(S))if(p.startsWith('foods/')&&S[p].d===today)MOCK.set(p,null);return}
  enter(near(-1))},
 /* Any step that was already reached, from the bar at the top */
 jump(b){const n=+b.dataset.i;if(n>far||n===AT[stage])return;leave();enter(FIRST[n])},
 go(){if(phase==='read')return enter(stage,'do');if(stage==='setup')return GO.end();leave();enter(near(1))},
 toweek(){App.go(early()?'week-'+lastWeek():'week')},tomonth(){App.go(+today.slice(8)<8?'month-'+lastMonth():'month')},
 /* Stays on the number the visitor is looking at. On the month, the comparison is further down, so the page moves to it. */
 snight(){App.go('sleep-'+num())},sweek(){App.go(weekOf(num()))},
 smonth(){App.go(monthOf(num()));toCompare()},
 devices(){set('sleep','read')},
 weekly(){App.go('recap-'+recapWeek())},monthly(){App.go('recap-'+lastMonth())},
 own(){page('own')},shut(){box.close()},
 async copy(b){if(await copy(PROMPT()))return said(b,'Copied');const d=box.querySelector('details');d.open=true;getSelection().selectAllChildren($('g-pr'));said(b,'Selected, now copy')},
 async send(b){if(navigator.share){try{await navigator.share({title:'BaseLine',url:LINK})}catch{}return}said(b,await copy(LINK)?'Link copied':LINK)},
 end(){GO.free();page('end')},
 free(){const t=TAB.includes(at());finish();if(!t)App.go('today')},skip(){GO.free()},
 again(){wipe();location.hash='';location.reload()}};

function start(){
 A=$('app');V=$('view');A.dataset.g=stage;
 
 /* The app asks to confirm a first weigh-in. Here an ordinary number is taken as it is, and only an unusual one is questioned. */
 document.addEventListener('submit',e=>{const F=e.target;if(stage!=='weight'||F.dataset.form!=='weight')return;const kg=DL.toKg(parseFloat(F.kg.value.replace(',','.')));const other=DL.toKg(parseFloat(F.kg.value.replace(',','.')),DL.unit()==='lb'?'kg':'lb'),ok=x=>x>=40&&x<=130;PROFILE.startKg=ok(kg)?kg:ok(other)?other:0},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b&&b!==A)GO[b.dataset.g]?.(b)});
 document.addEventListener('change',e=>{if(e.target.id!=='g-kind')return;kind=e.target.value;e.target.closest('.g-pick').querySelector('p').textContent=how(kind)});
 if(stage!=='done'){if(location.hash)window.history.replaceState(null,'',location.pathname+location.search);
  const tp=el('div','g-top',`<ol class="g-steps" id="g-steps" aria-label="Progress">${STEPS.map((x,n)=>`<li><button type="button" data-g="jump" data-i="${n}"><i></i><span><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6.4 4.8 9.2 10 3.4"/></svg>${x}</span></button></li>`).join('')}</ol><button type="button" class="g-skip" data-g="skip" aria-label="Skip to the full app">Skip<span>&nbsp;to the full app</span></button>`);tp.id='g-top';A.append(tp);steps();
  const hero=el('div','g-hero','<h2>Start with something you ate</h2><p>Food, training, weight and sleep in one log</p>');hero.id='g-hero';$('dock').before(hero);
  const tr=el('div','g-try',`<div><span>Or try</span>${three().map(x=>`<button type="button" data-g="try">${x}</button>`).join('')}</div>${cards()}<div class="g-info"><p class="g-about">A private daily log for food, training, weight and sleep</p><p class="g-dev"><span>Sleep graphs for</span>${['whoop','watch','garmin'].map(k=>`<b>${KIND[k].i}${KIND[k].n}</b>`).join('')}<span>and more</span></p><p class="g-fine">Live demo with a made-up goal.<br>What you type stays in this browser.</p></div><div class="g-few"><p>Sleep graphs for WHOOP, Apple Watch and more</p><p>Live demo. What you type stays in this browser.</p></div>`);tr.id='g-try';$('dock').after(tr);
  if(peek?.sleep){const b=el('section','g-big',large(peek.sleep));b.id='g-big';b.setAttribute('aria-label','What it adds up to');$('sheet').after(b)}
  const en=el('section','g-clue','');en.id='g-clue';en.setAttribute('aria-label','What to do next');$('sheet').after(en);$('sheet').setAttribute('aria-modal','false');
  $('sheet').after(el('div','g-veil',''));document.addEventListener('keydown',e=>{if(e.key==='Tab')A.dataset.tab='';if(e.key==='Escape'&&phase==='read'){e.stopPropagation();GO.back()}},true);
  const lv=el('p','sr','');lv.id='g-live';lv.setAttribute('role','status');A.append(lv);
  new ResizeObserver(fit).observe(en);level();new ResizeObserver(level).observe(A);document.fonts?.ready.then(level);if(matchMedia('(hover:hover) and (min-width:861px)').matches)setTimeout(()=>stage==='food'&&$('eat').focus(),700)}
 new MutationObserver(sync).observe(V,{childList:true,subtree:true,attributes:true,attributeFilter:['inert']});new MutationObserver(sync).observe($('when'),{childList:true,subtree:true});addEventListener('hashchange',sync);sync();if(P.has('own')){window.history.replaceState(null,'',location.pathname+(P.get('now')?'?now='+P.get('now'):'')+location.hash);page('own')}}
return {seed,start,get stage(){return stage}}
})();
