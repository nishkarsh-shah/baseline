/* Monthly insights. Each question in questions.js is a fixed test on the saved nights, up to a year of them. Nothing is guessed:
   an answer shows only when it is large enough to matter, larger than chance would make it, and true in both halves of the nights.
   The more things one question tries, the stricter it gets. Only nights up to the end of the shown month count, so a past month stays as it was. */
const Insights=(()=>{
const {add,range,addMonth,monthDays,mean,F,hm,gap,hi,dow,monday,WDL}=DL;
const FIRST=15,FULL=30,FOOD=30,MAX=8,ODDS=[.03,.012];/* how unlikely chance has to be: from 30 nights on, and before */
/* The chance of a gap this large with no real difference. t becomes the matching place on the normal curve. */
function chance(t,df){const z=Math.abs(t)*(1-1/(4*df))/Math.sqrt(1+t*t/(2*df)),k=1/(1+.2316419*z);return z>8?1e-15:2*.3989423*Math.exp(-z*z/2)*k*(.31938153+k*(-.356563782+k*(1.781477937+k*(-1.821255978+k*1.330274429))))}
const vr=(v,m)=>v.reduce((a,x)=>a+(x-m)**2,0)/Math.max(1,v.length-1),sdOf=v=>Math.sqrt(vr(v,mean(v))),cut=(v,p)=>[...v].sort((a,b)=>a-b)[Math.min(v.length-1,Math.floor(v.length*p))];
/* The smaller of two groups needs a share of the known nights that shrinks as they add up: 11 of 30, 20 of 100, 39 of 365. */
const need=n=>Math.ceil(2*Math.sqrt(n));
const DZ=()=>Device.zones?.()[0][3].toLowerCase()||'high';
const NEAR={s:.25,r:5,h:4,b:1.5,k:150,pct:20};/* the smallest gap worth a card */
const size=(q,d)=>q==='s'?gap(d):q==='k'?F(Math.abs(d))+' kcal':`${Math.round(Math.abs(d))} ${q==='r'?'points':q==='h'?'ms':'bpm'}`;
/* "12 points higher", colored by whether that is good */
const more=(q,d)=>hi(q==='k'?'w':(q==='b')===(d<0)?'u':'d',`${size(q,d)} ${q==='s'?d>0?'longer':'shorter':q==='k'?d>0?'more':'less':d>0?'higher':'lower'}`);
/* A maker's own words, such as Readiness or Sleeping HR. low: the same inside a sentence. */
const name=q=>q==='s'?'Sleep':Device[q]().n,low=q=>q==='r'?name(q).toLowerCase():name(q)==='HRV'?'HRV':name(q).charAt(0).toLowerCase()+name(q).slice(1),list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];

/* Everything a question can use, for one number up to one day. */
function tools(M,q,end){
 const days=range(add(end,-364),end).map(M.get),N=days.filter(e=>e[q]!=null),early=N.length<FULL,by=(e,n)=>M.get(add(e.d,n)),V=k=>days.map(e=>e[k]).filter(x=>x!=null),memo={},one=(k,f)=>k in memo?memo[k]:memo[k]=f();
 const avg=k=>one('a'+k,()=>mean(V(k))),sd=k=>one('d'+k,()=>sdOf(V(k))),at=(k,p)=>one('c'+k+p,()=>cut(V(k),p));
 const brief=()=>Math.round((avg('s')-1)*6)/6,under=()=>'under '+hm(brief()).replace(' 0m','');/* a short night: at least an hour below their average, to the nearest ten minutes */
 const K=days.filter(e=>e.k!=null&&e.d<M.today).map(e=>e.k),food=K.length>=FOOD;
 const LEAST=need(N.length);
 const T={LEAST,under,M,q,end,days,N,early,by,avg,sd,at,food,name,nm:low,more,hi,size,list,monday,add,dow,mean,sdOf,cut,gap,hm,WDL,NEAR,
  /* Yes, no, or null when it isn't known: a day without an answer is never a day without training. Short, low and high go by the person's own nights. */
  trained:e=>e.t?e.t==='T':null,
  short:e=>e.s==null?null:e.s<brief(),low:e=>e.r==null?null:e.r<=at('r',.25),
  lots:e=>!food||e.k==null||e.d>=M.today?null:e.k>=cut(K,.67),little:e=>!food||e.k==null||e.d>=M.today?null:e.k<=cut(K,.33)};
 /* Two groups. is: which one a row belongs to. val: the number compared. tests: how many things this question tries. o.once: the groups follow each other in time, so halves can't be compared. */
 T.two=(rows,is,val,k=q,tests=1,o={})=>{
  const P=rows.map(e=>({a:is(e),v:val(e),d:e.d})).filter(x=>x.a!=null&&x.v!=null),A=P.filter(x=>x.a).map(x=>x.v),B=P.filter(x=>!x.a).map(x=>x.v),na=A.length,nb=B.length,least=o.least||need(na+nb);if(na<least||nb<least)return null;
  const x=mean(A),y=mean(B),d=x-y,va=vr(A,x)/na,vb=vr(B,y)/nb;let se=Math.sqrt(va+vb);if(k==='pct'){const p=mean([...A,...B])/100;se=Math.max(se,100*Math.sqrt(p*(1-p)*(1/na+1/nb)))}se=Math.max(se,1e-6);
  const df=Math.max(3,(va+vb)**2/((va**2/(na-1)+vb**2/(nb-1))||1e-12)),p=Math.min(1,chance(d/se,Math.min(df,500))*tests),h=P.length>>1,half=l=>{const a=l.filter(x=>x.a).map(x=>x.v),b=l.filter(x=>!x.a).map(x=>x.v);return a.length<2||b.length<2?null:mean(a)-mean(b)},H=[half(P.slice(0,h)),half(P.slice(h))],unseen=o.once||H.includes(null);
  return {g:{a:P.filter(x=>x.a).map(x=>x.d),n:P.map(x=>x.d)},x,y,d,na,nb,p,z:-Math.log10(Math.max(p,1e-15)),ok:Math.abs(d)>=NEAR[k]*(o.near||1)&&p<ODDS[+early]/(unseen&&!o.once?2:1)&&H.every(g=>g==null||g*d>0),same:!early&&Math.abs(d)+1.64*se<NEAR[k]*2}};
 /* The usual card: one sentence and two bars. */
 const CAP={s:'Average sleep',r:'Average '+low('r'),h:'Average '+low('h'),b:'Average '+low('b'),k:'Average calories'};
 T.card=(r,say,a,b,k=q,n=['night','night'],cap=CAP[k])=>({say,cap,d:r.d,g:n[0]==='night'?r.g:null,z:r.z,bars:[{v:r.x,l:a,n:r.na,u:n[0]},{v:r.y,l:b,n:r.nb,u:n[1]}],k});
 /* What came before a night: [words, test]. skip leaves out the ones that would be obvious. */
 const before={train:['you trained the day before',e=>T.trained(by(e,-1))],lots:['you ate more than usual the day before',e=>T.lots(by(e,-1))],little:['you ate less than usual the day before',e=>T.little(by(e,-1))],prev:[V('s').length?'the night before was '+under():'',e=>T.short(by(e,-1))],low:[low('r')+' was low the day before',e=>T.low(by(e,-1))],end:['it was a weekend',e=>dow(e.d)>4],short:[V('s').length?'the night was '+under():'',e=>T.short(e)]};
 /* What one group of nights has in common that the others don't. Every trait tried counts as a test. */
 T.common=(rows,is,skip=[])=>{const l=Object.entries(before).filter(([k])=>!skip.includes(k)).map(([k,[w,f]])=>({w,r:T.two(rows,is,e=>{const x=f(e);return x==null?null:x?100:0},'pct')})).filter(x=>x.r);l.forEach(x=>{x.r.p*=l.length;x.r.z=-Math.log10(Math.max(x.r.p,1e-15));x.r.ok=x.r.ok&&x.r.p<ODDS[+early]});return l.filter(x=>x.r.ok).sort((a,b)=>b.r.z-a.r.z)[0]||null};
 /* Whole weeks, Monday to Sunday */
 T.weeks=(f)=>{const o=[];for(let m=monday(days[0].d);add(m,6)<=end;m=add(m,7)){const e=range(m,add(m,6)).map(M.get);o.push({m,e,...f(m,e)})}return o};
 const nights=(a,b)=>{const t=x=>WDL[x];return `${t(a)} and ${t(b)} nights`};
 /* Two nights next to each other against the other five. A night belongs to the evening it started. */
 T.part=()=>{const on=e=>dow(add(e.d,-1)),l=WDL.map((_,i)=>({i,r:T.two(N,e=>on(e)===i||on(e)===(i+1)%7,e=>e.s,'s',7)})).filter(x=>x.r&&x.r.ok&&x.r.d<0).sort((a,b)=>b.r.z-a.r.z)[0];return l&&{...T.card(l.r,`${nights(l.i,(l.i+1)%7)} are ${more('s',l.r.d)}.`,[WDL[l.i],WDL[(l.i+1)%7]].map(w=>w.slice(0,3)).join(', '),'Other nights'),g:null}};/* the days of a week are no news in a month */
 T.run=e=>{let n=0;while(T.short(by(e,-1-n))&&n<9)n++;return n};
 T.catchUp=()=>{const t=[1,2,3].map(n=>T.two(N,e=>{const c=by(e,-1).s==null?-1:T.run(e);return c===n?true:c===0?false:null},e=>e.s,'s',3)),i=t.findIndex(r=>r?.ok&&r.d>0);if(i>=0)return T.card(t[i],`After ${i?i+1+' short nights in a row':'a short night'} you sleep ${more('s',t[i].d)}.`,i?`After ${i+1}`:'After one','Other nights');
  return t[0]?.same?{...T.card(t[0],`You ${hi('w','don’t catch up')} after a short night. The next one is as long as usual.`,'After a short night','Other nights'),z:1.2,same:1}:null};
 /* How many hours are enough: the cutoff with the clearest gap, in steps of half an hour. The more cutoffs, the stricter. */
 T.enough=()=>{const R=N.filter(e=>e.s!=null),C=[5,5.5,6,6.5,7,7.5,8,8.5],l=C.map(c=>({c,r:T.two(R,e=>e.s>=c,e=>e[q],q,C.length)})).filter(x=>x.r?.ok&&(q==='b'?x.r.d<0:x.r.d>0)).sort((a,b)=>b.r.z-a.r.z)[0];if(!l)return null;
  const c=l.c,up=T.two(R.filter(e=>e.s>=c),e=>e.s>=c+1,e=>e[q]),h=x=>x%1?hm(x).replace(' ','\u00a0'):x+' h',g=[[0,c-1],[c-1,c],[c,c+1],[c+1,99]].map(([a,b])=>{const v=R.filter(e=>e.s>=a&&e.s<b).map(e=>e[q]);return {v:mean(v),n:v.length,l:!a?`Under ${h(b)}`:b===99?`Over ${h(a)}`:`${h(a).replace(' h','')} to ${h(b)}`,u:'night'}}).filter(x=>x.n>=LEAST);if(g.length<2)return null;
  return {cap:CAP[q],say:`${name(q)} is ${more(q,l.r.d)} after ${c%1?hm(c):c+' hours'} of sleep or more.${up&&!up.ok&&up.same?' Sleeping longer than that adds little.':''}`,z:l.r.z,k:q,bars:g,duo:[{v:l.r.x,l:h(c)+' or more'},{v:l.r.y,l:'Under '+h(c)}]}};/* duo: the two groups of the sentence, for a small card */
 /* How long an unusual night lasts: the nights after it, against all others. */
 T.linger=()=>{const bad=e=>e[q]==null?null:q==='b'?e.b>avg('b')+sd('b'):e[q]<avg(q)-sd(q),t=[1,2,3].map(n=>T.two(N,e=>{const x=by(e,-n);return bad(x)==null?null:bad(x)&&!bad(by(x,-1))},e=>e[q],q,3)),nm=low(q),w=q==='b'?'rises far above':'drops far below';if(!t[0])return null;const worse=r=>r?.ok&&(q==='b'?r.d>0:r.d<0);let n=0;while(n<3&&worse(t[n]))n++;
  if(n)return T.card(t[n-1],`When ${nm} ${w} your average, it is still ${more(q,t[n-1].d)} ${n===1?'the night after':`${n} nights later`}.`,n===1?'Night after':`${n} nights on`,'Other nights');
  return t[0].same?{...T.card(t[0],`When ${nm} ${w} your average, it is ${hi('w','back by the next night')}.`,'Night after','Other nights'),z:1}:null};
 /* Weeks with more sessions behind them, against weeks with fewer. Counted over the four weeks before. */
 T.trainedWeeks=()=>{const n=m=>{const k=range(add(m,-28),add(m,-1)).map(M.get).filter(e=>e.t);return k.length<20?null:k.filter(T.trained).length},W=T.weeks((m,e)=>{const b=e.map(x=>x[q]).filter(x=>x!=null);return b.length>3&&add(m,-28)>=days[0].d?{b:mean(b),n:n(m)}:{}}).filter(w=>w.b!=null&&w.n!=null),c=cut(W.map(w=>w.n),.5);if(W.length<10||!(mean(W.map(w=>w.n))>=2))return null;const r=T.two(W,w=>w.n>Math.max(c,1)||(w.n===c&&c>1),w=>w.b,q,1,{least:5});return r?.ok?T.card(r,`${name(q)} is ${more(q,r.d)} after four weeks with more training.`,'More','Less',q,['week','week']):null};
 return T}

/* The answers for one number, as known at the end of a day. */
function ask(M,q,end){const T=tools(M,q,end);if(T.N.length<FIRST)return {n:T.N.length,l:[],food:T.food};
 return {n:T.N.length,food:T.food,l:(QUESTIONS[q]||[]).map(([h,f])=>{const r=f(T),x=r&&{h,t:h.replace('recovery',low('r')),...r};if(x)x.tip=QUESTIONS.tip?.[x.h]?.(T,x)||'';return x}).filter(Boolean)}}
/* state: none before 15 nights, early up to 30, then on. New answers come first, then the clearest. same: what made no difference, which is never counted as a pattern. */
function month(M,q,m){
 const ds=monthDays(m),z=ds[ds.length-1],end=z<M.today?z:M.today,A=ask(M,q,end),state=A.n<FIRST?'none':A.n<FULL?'early':'on',old=new Set(state==='on'?ask(M,q,add(m+'-01',-1)).l.map(x=>x.h):[]);
 const l=A.l.map(x=>({...x,fresh:old.size>0&&!old.has(x.h)&&x.z>1.5})).sort((a,b)=>b.z-a.z),real=l.filter(x=>!x.same),top=state==='early'?real.slice(0,1):[...real.filter(x=>x.fresh),...real.filter(x=>!x.fresh)].slice(0,MAX),same=state==='early'?[]:l.filter(x=>x.same);
 /* What the month itself did with the pattern, and how the pattern itself has moved since three months before. */
 const B=before(M,q,m),C=monthDays(m).filter(d=>d<=M.today),was=state==='on'?ask(M,q,add(m+'-01',-62)):null;
 for(const x of top){const o=[];if(x.g&&x.bars.length===2){const at=(f,l)=>l.filter(f).length,im=d=>d.slice(0,7)===m,n=at(im,x.g.n),a=at(im,x.g.a),S=new Set(B.l.map(e=>e.d)),bn=at(d=>S.has(d),x.g.n),ba=at(d=>S.has(d),x.g.a);if(n>=C.length/2&&n>14)x.bars[0].in=`${a} in ${DL.MON[+m.slice(5)-1]}`}
  const y=was&&was.n>=FULL&&was.l.find(y=>y.h===x.h);if(y&&x.z>1.5&&y.z>1.5&&x.d&&y.d&&x.d*y.d>0&&x.k!=='pct'&&Math.abs(x.d/y.d-1)>=.2)o.push(`Up to ${DL.MON[+add(m+'-01',-62).slice(5,7)-1]} it was ${size(x.k,y.d)}.`);x.why=x.note||''}
 for(const x of same)x.why='';const t=[...top.slice(0,2),...same].find(x=>x.tip&&!x.why);if(t)t.why='Tip: '+t.tip;/* one tip on a page at most, so it stays worth reading */
 return {state,n:A.n,need:FIRST,food:A.food,top:2,l:top,same}}
/* One month against the six months before it, so a past month never changes and the month isn't part of what it is compared with.
   why: one line on what the difference goes with, from the same nights where that is clear, and otherwise what is generally known. Never advice. */
const before=(M,q,m)=>{const a=addMonth(m,-6)+'-01',l=range(a,add(m+'-01',-1)).map(M.get).filter(e=>e[q]!=null),mo=[...new Set(l.map(e=>e.d.slice(0,7)))],n=x=>DL.MON[+x.slice(5)-1].slice(0,3);return {l,mo,name:!mo.length?'':mo.length<2?n(mo[0]):`${n(mo[0])} to ${n(mo[mo.length-1])}`}};
function compare(M,q,m){
 const ds=monthDays(m).filter(d=>d<=M.today),T=tools(M,q,ds[ds.length-1]),on=e=>e.d.slice(0,7)===m,A=T.N.filter(on),B=before(M,q,m),O=B.l,R=[...O,...A],half=Math.ceil(monthDays(m).length/2);if(A.length<half||O.length<30)return [];
 const k=4,ex={once:1,least:half},mon=DL.MON[+m.slice(5)-1],nm=name(q),a=mean(O.map(e=>e[q])),s=sdOf(O.map(e=>e[q])),sl=O.filter(e=>e.s!=null).map(e=>e.s),sa=sl.length>29?mean(sl):null,sc=sa==null?null:Math.round((sa-1)*6)/6,cards=[];
 const pct=f=>T.two(R,on,e=>{const x=f(e);return x==null?null:x?100:0},'pct',k,{...ex,near:.5}),two=(x,y,n,o)=>[{v:x,l:mon,...(n?{n,u:'night'}:{})},{v:y,l:B.name,...(o?{n:o,u:'night'}:{})}],part=(r,up)=>hi((r.d>0)===!!up?'u':'d',`${Math.round(r.x)}% of nights`),was=r=>`${r.d>0?'up':'down'} from ${Math.round(r.y)}%`;
 const avgOf=(l,z)=>{const v=l.map(e=>e[z]).filter(x=>x!=null);return v.length?mean(v):null},swing=(z,t=1)=>T.two(R,on,e=>{const x=T.by(e,-1)[z];return x==null||e[z]==null?null:Math.abs(e[z]-x)},z,t,{...ex,near:.6});
 const P=(h,r,f,say,why,cap)=>r?.ok&&cards.push({h,cap,say:say(r),why:why(r),z:r.z,k:'pct',bars:two(r.x,r.y,r.na,r.nb)}),shortOf=f=>{if(sc==null)return '';const l=A.filter(f),n=l.filter(e=>e.s!=null&&e.s<sc).length;return l.length>3&&n>=l.length/2?`On ${n}/${l.length} of them you slept under ${hm(sc).replace(' 0m','')}.`:''};
 if(q==='s')P('Short nights',pct(e=>e.s<sc),0,r=>`${part(r)} were under ${hm(sc).replace(' 0m','')}, ${was(r)}.`,r=>{const x=T.two(R,e=>e.s==null?null:e.s<sc,e=>e.r,'r');return x?.ok&&x.d<0?`After nights that short, your ${low('r')} is ${size('r',x.d)} lower on average.`:''},`Nights under ${hm(sc||0).replace(' 0m','')}`);
 else if(q==='r'){P('Low mornings',pct(e=>Device.tone(e.r)==='l'),0,r=>`${nm} was low on ${part(r)}, ${was(r)}.`,r=>r.d>0&&shortOf(e=>Device.tone(e.r)==='l')||'','Low mornings');P('High mornings',pct(e=>Device.tone(e.r)==='g'),0,r=>`${nm} was ${DZ()} on ${part(r,1)}, ${was(r)}.`,()=>'','High mornings')}
 else{/* the same range and the same cutoff as the graph above it */const b=q==='b',us=DL.usualMonth(M,q,m),U=DL.band(us,us.m),f=e=>DL.band(us,e[q]).out===(b?1:-1),lim=b?U.hi:U.lo;P(b?'High nights':'Low nights',pct(f),0,r=>`${nm} was ${b?`above ${lim} bpm`:`below ${lim} ms`} on ${part(r)}, ${was(r)}.`,r=>r.d>0&&shortOf(f)||(b?'Resting HR is often higher after poor sleep, hard training or when getting ill.':'HRV is often lower after short sleep, alcohol, hard training or when getting ill.'),b?`Nights above ${lim} bpm`:`Nights below ${lim} ms`)}
 const j=swing(q,k);if(j?.ok&&Math.abs(j.d)>=NEAR[q]){const st=j.d<0,o=q==='s'?null:swing('s'),own=o?.ok&&(o.d<0)===st?`Your sleep was ${st?'steadier':'less steady'} too.`:'',gen=q==='h'?st?'Steadier HRV often goes with regular sleep and less alcohol.':'HRV often moves more when sleep is short or irregular.':'';
  cards.push({h:'Night to night',cap:'Average change',say:`${nm} was ${hi(st?'u':'d',st?'steadier':'less steady')} from night to night.`,why:[own,gen].filter(Boolean).join(' '),z:j.z,k:q,bars:two(j.x,j.y,j.na,j.nb)})}
 /* Within the month, only sleep and only an hour or more: large, and something a person can change. */
 if(q==='s'&&ds.length>27){const mid=ds[ds.length>>1],h=T.two(A,e=>e.d>=mid,e=>e.s,'s',k,{once:1});if(h?.ok&&Math.abs(h.d)>=1){const ra=avgOf(A.filter(e=>e.d>=mid),'r'),rb=avgOf(A.filter(e=>e.d<mid),'r'),g=ra==null||rb==null?0:Math.round(ra)-Math.round(rb);
  cards.push({h:'From '+DL.short(mid),cap:'Average sleep',say:`You slept ${hi(h.d>0?'u':'d',`${gap(h.d)} ${h.d>0?'more':'less'}`)} a night from ${DL.short(mid)} on.`,why:g*h.d>0&&Math.abs(g)>=5?`Your ${low('r')} was ${Math.abs(g)} points ${g>0?'higher':'lower'} in those weeks.`:'',z:h.z,k:'s',bars:[{v:h.y,l:'Until then',n:h.nb,u:'night'},{v:h.x,l:'After',n:h.na,u:'night'}]})}}
 /* A record: the longest run on the good side of the average */
 const good=e=>e[q]==null?false:q==='b'?e.b<a:e[q]>a,runs=[];let r=null;for(const e of range(addMonth(m,-6)+'-01',ds[ds.length-1]).map(M.get)){if(good(e))(r??=[]).push(e);else{if(r)runs.push(r);r=null}}if(r)runs.push(r);
 const mine=runs.filter(x=>x.filter(on).length>x.length/2).sort((x,y)=>y.length-x.length)[0],oth=Math.max(0,...runs.filter(x=>x!==mine).map(x=>x.length));
 if(mine&&mine.length>=5&&mine.length>oth){const z=q==='s'?'r':'s',v=avgOf(mine,z),w=avgOf(O,z),g=v==null||w==null?0:v-w,ok=Math.abs(g)>=(z==='s'?.4:5),than=ok?g>0?'more than usual':'less than usual':'about as usual';
  cards.push({h:'Your longest run',cap:'Longest run',say:`${nm} was ${q==='b'?'below':'above'} your average for ${hi('u',mine.length+' nights in a row')}, ${DL.span(mine[0].d,mine[mine.length-1].d)}.`,why:v==null||!ok?'':z==='s'?`You slept ${hm(v)} a night in that run, ${ok?gap(g)+' ':''}${than}.`:`Your ${low('r')} averaged ${Math.round(v)}${Device.r().u==='%'?'%':''} in that run, ${ok?Math.round(Math.abs(g))+' points ':''}${than}.`,z:1,k:'n0',bars:two(mine.length,oth)})}
 return cards.sort((x,y)=>y.z-x.z).slice(0,3)}
/* Each month’s average, the shown one and up to six before it, and how it compares with them. */
function strip(M,q,m){
 const v=x=>monthDays(x).filter(d=>d<=M.today).map(d=>M.get(d)[q]).filter(n=>n!=null),l=Array.from({length:7},(_,i)=>addMonth(m,i-6)).map(x=>({m:x,v:v(x)})).filter(x=>x.v.length>=(x.m===m?1:5)),A=v(m),P=before(M,q,m),B=P.l.map(e=>e[q]);
 const x=mean(A),y=mean(B),d=x-y,se=A.length>1&&B.length>1?Math.sqrt(vr(A,x)/A.length+vr(B,y)/B.length):0,near={s:1/6,r:3,h:Math.max(2,(y||0)*.03),b:1}[q];
 const same=Math.abs(d)<near,noise=Math.abs(d)<2*se;let why='';if(A.length>14&&B.length>29&&!same&&!noise){const on=e=>e.d.slice(0,7)===m,R=[...P.l,...monthDays(m).filter(d=>d<=M.today).map(M.get)],T=tools(M,q,monthDays(m).filter(d=>d<=M.today).pop()),l=['s','h','b','r'].filter(k=>k!==q&&M.mets.includes(k)).map(k=>({k,r:T.two(R,on,e=>e[k],k,3,{once:1,least:15})})).filter(x=>x.r?.ok).sort((a,b)=>b.r.z-a.r.z)[0];
  why=l?l.k==='s'?`You also slept ${gap(l.r.d)} ${l.r.d>0?'more':'less'} a night.`:`${name(l.k)} was ${size(l.k,l.r.d)} ${l.r.d>0?'higher':'lower'} too.`:q==='h'?d<0?+m.slice(5)%2?'HRV is often lower with short or irregular sleep, alcohol, stress or illness.':'Sleep, training, alcohol and stress can all move HRV within a night.':'HRV is often higher when sleep is longer and more regular.':q==='b'?d>0?'Resting HR is often higher with poor sleep, hard training or illness.':'Resting HR often falls with good sleep and regular exercise.':''}
 return {why,l:l.map(x=>({m:x.m,v:mean(x.v),n:x.v.length,on:x.m===m})),x,y,d,na:A.length,nb:B.length,name:P.name,same,noise}}
return {compare,before,month,strip,ask,tools,FIRST,FULL,FOOD,need,more}})();
if(typeof module!=='undefined')module.exports=Insights;
