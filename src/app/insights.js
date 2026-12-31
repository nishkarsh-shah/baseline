/* Monthly insights. Each question in questions.js is a fixed test on the saved nights, up to a year of them. Nothing is guessed:
   an answer shows only when it is large enough to matter, larger than chance would make it, and true in both halves of the nights.
   The more things one question tries, the stricter it gets. Only nights up to the end of the shown month count, so a past month stays as it was. */
const Insights=(()=>{
const {add,range,addMonth,monthDays,mean,F,hm,gap,hi,dow,monday,WDL}=DL;
const FIRST=15,FULL=30,FOOD=30,MAX=4,ODDS=[.03,.012];/* how unlikely chance has to be: from 30 nights on, and before */
/* The chance of a gap this large with no real difference. t becomes the matching place on the normal curve. */
function chance(t,df){const z=Math.abs(t)*(1-1/(4*df))/Math.sqrt(1+t*t/(2*df)),k=1/(1+.2316419*z);return z>8?1e-15:2*.3989423*Math.exp(-z*z/2)*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))))}
const vr=(v,m)=>v.reduce((a,x)=>a+(x-m)**2,0)/Math.max(1,v.length-1),sdOf=v=>Math.sqrt(vr(v,mean(v))),cut=(v,p)=>[...v].sort((a,b)=>a-b)[Math.min(v.length-1,Math.floor(v.length*p))];
const NEAR={s:.25,r:5,h:4,b:1.5,k:150,pct:20};/* the smallest gap worth a card */
const size=(q,d)=>q==='s'?gap(d):q==='k'?F(Math.abs(d))+' kcal':`${Math.round(Math.abs(d))} ${q==='r'?'points':q==='h'?'ms':'bpm'}`;
/* "12 points higher", colored by whether that is good */
const more=(q,d)=>hi(q==='k'?'w':(q==='b')===(d<0)?'u':'d',`${size(q,d)} ${q==='s'?d>0?'longer':'shorter':q==='k'?d>0?'more':'less':d>0?'higher':'lower'}`);
const name=q=>q==='r'?Device.r().n:{s:'Sleep',h:'HRV',b:'Resting HR'}[q],list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];

/* Everything a question can use, for one number up to one day. */
function tools(M,q,end){
 const days=range(add(end,-364),end).map(M.get),N=days.filter(e=>e[q]!=null),early=N.length<FULL,by=(e,n)=>M.get(add(e.d,n)),V=k=>days.map(e=>e[k]).filter(x=>x!=null),memo={},one=(k,f)=>k in memo?memo[k]:memo[k]=f();
 const avg=k=>one('a'+k,()=>mean(V(k))),sd=k=>one('d'+k,()=>sdOf(V(k))),at=(k,p)=>one('c'+k+p,()=>cut(V(k),p));
 const K=days.filter(e=>e.k!=null&&e.d<M.today).map(e=>e.k),food=K.length>=FOOD;
 const T={M,q,end,days,N,early,by,avg,sd,at,food,name,more,hi,size,list,monday,add,dow,mean,sdOf,cut,gap,hm,WDL,NEAR,
  /* Yes, no, or null when it isn't known. Short, low and high go by the person's own nights. */
  trained:e=>e.t==='T'||!!e.lift?true:e.t||e.s!=null&&one('lift',()=>days.some(x=>x.lift))?false:null,
  short:e=>e.s==null?null:e.s<avg('s')-1,low:e=>e.r==null?null:e.r<=at('r',.25),
  lots:e=>!food||e.k==null||e.d>=M.today?null:e.k>=cut(K,.67),little:e=>!food||e.k==null||e.d>=M.today?null:e.k<=cut(K,.33)};
 /* Two groups. is: which one a row belongs to. val: the number compared. tests: how many things this question tries. o.once: the groups follow each other in time, so halves can't be compared. */
 T.two=(rows,is,val,k=q,tests=1,o={})=>{
  const P=rows.map(e=>({a:is(e),v:val(e)})).filter(x=>x.a!=null&&x.v!=null),A=P.filter(x=>x.a).map(x=>x.v),B=P.filter(x=>!x.a).map(x=>x.v),na=A.length,nb=B.length,least=o.least||(early?4:6);if(na<least||nb<least)return null;
  const x=mean(A),y=mean(B),d=x-y,va=vr(A,x)/na,vb=vr(B,y)/nb;let se=Math.sqrt(va+vb);if(k==='pct'){const p=mean([...A,...B])/100;se=Math.max(se,100*Math.sqrt(p*(1-p)*(1/na+1/nb)))}se=Math.max(se,1e-6);
  const df=Math.max(3,(va+vb)**2/((va**2/(na-1)+vb**2/(nb-1))||1e-12)),p=Math.min(1,chance(d/se,Math.min(df,500))*tests),h=P.length>>1,half=l=>{const a=l.filter(x=>x.a).map(x=>x.v),b=l.filter(x=>!x.a).map(x=>x.v);return a.length<2||b.length<2?null:mean(a)-mean(b)},H=[half(P.slice(0,h)),half(P.slice(h))],unseen=o.once||H.includes(null);
  return {x,y,d,na,nb,p,z:-Math.log10(Math.max(p,1e-15)),ok:Math.abs(d)>=NEAR[k]*(o.near||1)&&p<ODDS[+early]/(unseen&&!o.once?2:1)&&H.every(g=>g==null||g*d>0),same:!early&&Math.abs(d)+1.64*se<NEAR[k]*2}};
 /* The usual card: one sentence and two bars. */
 T.card=(r,say,a,b,k=q,n=['night','night'])=>({say,z:r.z,bars:[{v:r.x,l:a,n:r.na,u:n[0]},{v:r.y,l:b,n:r.nb,u:n[1]}],k});
 /* What came before a night: [words, test]. skip leaves out the ones that would be obvious. */
 const before={train:['you trained the day before',e=>T.trained(by(e,-1))],lots:['you ate more than usual the day before',e=>T.lots(by(e,-1))],little:['you ate less than usual the day before',e=>T.little(by(e,-1))],prev:['the night before was short',e=>T.short(by(e,-1))],low:['recovery was low the day before',e=>T.low(by(e,-1))],end:['it was a weekend',e=>dow(e.d)>4],short:['the night was short',e=>T.short(e)]};
 /* What one group of nights has in common that the others don't. Every trait tried counts as a test. */
 T.common=(rows,is,skip=[])=>{const l=Object.entries(before).filter(([k])=>!skip.includes(k)).map(([k,[w,f]])=>({w,r:T.two(rows,is,e=>{const x=f(e);return x==null?null:x?100:0},'pct',1,{least:5})})).filter(x=>x.r);l.forEach(x=>{x.r.p*=l.length;x.r.z=-Math.log10(Math.max(x.r.p,1e-15));x.r.ok=x.r.ok&&x.r.p<ODDS[+early]});return l.filter(x=>x.r.ok).sort((a,b)=>b.r.z-a.r.z)[0]||null};
 /* Whole weeks, Monday to Sunday */
 T.weeks=(f)=>{const o=[];for(let m=monday(days[0].d);add(m,6)<=end;m=add(m,7)){const e=range(m,add(m,6)).map(M.get);o.push({m,e,...f(m,e)})}return o};
 const nights=(a,b)=>{const t=x=>WDL[x];return `${t(a)} and ${t(b)} nights`};
 /* Two nights next to each other against the other five. A night belongs to the evening it started. */
 T.part=()=>{const on=e=>dow(add(e.d,-1)),l=WDL.map((_,i)=>({i,r:T.two(N,e=>on(e)===i||on(e)===(i+1)%7,e=>e.s,'s',7)})).filter(x=>x.r&&x.r.ok&&x.r.d<0).sort((a,b)=>b.r.z-a.r.z)[0];return l&&T.card(l.r,`${nights(l.i,(l.i+1)%7)} are ${more('s',l.r.d)}.`,[WDL[l.i],WDL[(l.i+1)%7]].map(w=>w.slice(0,3)).join(', '),'Other nights')};
 T.run=e=>{let n=0;while(T.short(by(e,-1-n))&&n<9)n++;return n};
 T.catchUp=()=>{const t=[1,2,3].map(n=>T.two(N,e=>{const c=by(e,-1).s==null?-1:T.run(e);return c===n?true:c===0?false:null},e=>e.s,'s',3)),i=t.findIndex(r=>r?.ok&&r.d>0);if(i>=0)return T.card(t[i],`After ${i?i+1+' short nights in a row':'a short night'} you sleep ${more('s',t[i].d)}.`,i?`After ${i+1}`:'After one','Other nights');
  return t[0]?.same?{...T.card(t[0],`You ${hi('w','don’t catch up')} after a short night. The next one is as long as usual.`,'After short','Other nights'),z:1.2}:null};
 /* How many hours are enough: the cutoff with the clearest gap, in steps of half an hour. The more cutoffs, the stricter. */
 T.enough=()=>{const R=N.filter(e=>e.s!=null),C=[5,5.5,6,6.5,7,7.5,8,8.5],l=C.map(c=>({c,r:T.two(R,e=>e.s>=c,e=>e[q],q,C.length)})).filter(x=>x.r?.ok&&(q==='b'?x.r.d<0:x.r.d>0)).sort((a,b)=>b.r.z-a.r.z)[0];if(!l)return null;
  const c=l.c,up=T.two(R.filter(e=>e.s>=c),e=>e.s>=c+1,e=>e[q]),h=x=>x%1?hm(x).replace(' ','\u00a0'):x+' h',g=[[0,c-1],[c-1,c],[c,c+1],[c+1,99]].map(([a,b])=>{const v=R.filter(e=>e.s>=a&&e.s<b).map(e=>e[q]);return {v:mean(v),n:v.length,l:!a?`Under ${h(b)}`:b===99?`Over ${h(a)}`:`${h(a).replace(' h','')} to ${h(b)}`,u:'night'}}).filter(x=>x.n>=3);
  return {say:`${name(q)} is ${more(q,l.r.d)} after ${c%1?hm(c):c+' hours'} of sleep or more.${up&&!up.ok&&up.same?' Sleeping longer than that adds little.':''}`,z:l.r.z,k:q,bars:g}};
 /* How long an unusual night lasts: the nights after it, against all others. */
 T.linger=()=>{const bad=e=>e[q]==null?null:q==='b'?e.b>avg('b')+sd('b'):e[q]<avg(q)-sd(q),t=[1,2,3].map(n=>T.two(N,e=>{const x=by(e,-n);return bad(x)==null?null:bad(x)&&!bad(by(x,-1))},e=>e[q],q,3)),w=q==='b'?'rise':'dip';if(!t[0])return null;const worse=r=>r?.ok&&(q==='b'?r.d>0:r.d<0);let n=0;while(n<3&&worse(t[n]))n++;
  if(n)return T.card(t[n-1],`An unusual ${w} lasts. ${n===1?'The night after':`${n} nights later`}, ${name(q)} is still ${more(q,t[n-1].d)}.`,n===1?'Night after':`${n} nights on`,'Other nights');
  return t[0].same?{...T.card(t[0],`An unusual ${w} is ${hi('w','gone by the next night')}.`,'Night after','Other nights'),z:1}:null};
 /* Weeks with more sessions behind them, against weeks with fewer. Counted over the four weeks before. */
 T.trainedWeeks=()=>{const n=m=>range(add(m,-28),add(m,-1)).filter(d=>T.trained(M.get(d))).length,W=T.weeks((m,e)=>{const b=e.map(x=>x[q]).filter(x=>x!=null);return b.length>3&&add(m,-28)>=days[0].d?{b:mean(b),n:n(m)}:{}}).filter(w=>w.b!=null),c=cut(W.map(w=>w.n),.5);if(W.length<10||!(mean(W.map(w=>w.n))>=2))return null;const r=T.two(W,w=>w.n>Math.max(c,1)||(w.n===c&&c>1),w=>w.b,q,1,{least:5});return r?.ok?T.card(r,`${name(q)} is ${more(q,r.d)} after four weeks with more training.`,'More','Less',q,['week','week']):null};
 return T}

/* The answers for one number, as known at the end of a day. */
function ask(M,q,end){const T=tools(M,q,end);if(T.N.length<FIRST)return {n:T.N.length,l:[],food:T.food};
 return {n:T.N.length,food:T.food,l:(QUESTIONS[q]||[]).map(([h,f])=>{const r=f(T);return r&&{h,...r}}).filter(Boolean)}}
/* state: none before 15 nights, early up to 30, then on. New answers come first, then the clearest. */
function month(M,q,m){
 const ds=monthDays(m),z=ds[ds.length-1],end=z<M.today?z:M.today,A=ask(M,q,end),state=A.n<FIRST?'none':A.n<FULL?'early':'on',old=new Set(state==='on'?ask(M,q,add(m+'-01',-1)).l.map(x=>x.h):[]);
 const l=A.l.map(x=>({...x,fresh:old.size>0&&!old.has(x.h)&&x.z>1.5/* never a "no difference" */})).sort((a,b)=>b.z-a.z),top=state==='early'?l.slice(0,1):l.slice(0,MAX);
 if(state==='on')top.sort((a,b)=>b.fresh-a.fresh||b.z-a.z);return {state,n:A.n,need:FIRST,food:A.food,l:top}}
/* Each month’s average, up to eight of them, and how the shown one compares with all other nights. */
function strip(M,q,m){
 const now=M.today.slice(0,7),last=m>=addMonth(now,-5)?now:addMonth(m,2),v=x=>monthDays(x).filter(d=>d<=M.today).map(d=>M.get(d)[q]).filter(n=>n!=null),l=Array.from({length:8},(_,i)=>addMonth(last,i-7)).map(x=>({m:x,v:v(x)})).filter(x=>x.v.length>=(x.m===m?1:5)),A=v(m),B=range(add(m+'-01',-365),M.today).filter(d=>d.slice(0,7)!==m).map(d=>M.get(d)[q]).filter(n=>n!=null);
 const x=mean(A),y=mean(B),d=x-y,se=A.length>1&&B.length>1?Math.sqrt(vr(A,x)/A.length+vr(B,y)/B.length):0,near={s:1/6,r:3,h:Math.max(2,(y||0)*.03),b:1}[q];
 return {l:l.map(x=>({m:x.m,v:mean(x.v),n:x.v.length,on:x.m===m})),x,y,d,na:A.length,nb:B.length,same:Math.abs(d)<near,noise:Math.abs(d)<2*se}}
return {month,strip,ask,tools,FIRST,FULL,FOOD,more}})();
if(typeof module!=='undefined')module.exports=Insights;
