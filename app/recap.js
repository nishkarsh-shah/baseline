/* The weekly and monthly recaps. Everything here is worked out from the log: which days are compared, whether the
   difference is large enough to mention, and the words around it. Nothing is guessed, so a late entry changes it by itself.
   An insight always compares two groups of days. Topics keep one order: weight, training, food, then the one thing for the month. */
const Recap=(()=>{
const {add,diff,dow,monday,mean,num,rd,F,hm,gap,range,WDL,MON,stats,trainGoal,title,norm,one,qty,KINDS}=DL;
const kc=v=>F(v)+' kcal',gr=v=>Math.round(v)+' g',R=()=>Device.r(),plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const hit=(M,d,k)=>M.hit?M.hit(d,k):!!M.target(d)&&k>=M.target(d);
const kindK=(M,e,k)=>e.items.reduce((a,i)=>a+(M.kind(i)===k?num(i.k)||0:0),0);
const SAY={k:['Calories',kc],p:['Protein',gr],s:['Sleep',hm],r:[()=>R().n,v=>Device.num(R(),v)],meal:['Meals',kc],snack:['Snacks',kc],sweet:['Sweets',kc],shake:['Shakes and bars',kc]};
const name=q=>typeof SAY[q][0]==='function'?SAY[q][0]():SAY[q][0],val=(M,e,q)=>KINDS.includes(q)?e.k==null?null:kindK(M,e,q):e[q];
/* Two groups of days: test says true, false, or null for a day that belongs to neither. */
function split(M,days,test,q,min){const A=[],B=[];for(const e of days){if(val(M,e,q)==null)continue;const t=test(e);if(t===true)A.push(e);else if(t===false)B.push(e)}
 if(A.length<min||B.length<min)return null;const v=l=>l.map(e=>val(M,e,q)),a=mean(v(A)),b=mean(v(B)),va=mean(v(A).map(x=>(x-a)**2)),vb=mean(v(B).map(x=>(x-b)**2)),sd=Math.sqrt((va+vb)/2);
 return {A,B,a,b,gap:a-b,clear:sd?Math.abs(a-b)/sd:9,rel:Math.abs(a-b)/Math.max(1e-9,Math.abs(a+b)/2)}}
const avg=(M,l,q)=>mean(l.map(e=>val(M,e,q)).filter(v=>v!=null));
const rows=(M,s,qs)=>qs.map(q=>{const a=avg(M,s.A,q),b=avg(M,s.B,q);return a==null||b==null?null:{n:name(q),a:SAY[q][1](a),b:SAY[q][1](b),va:a,vb:b}}).filter(Boolean);
const full=(M,a,z)=>range(a,z).filter(d=>d<M.today&&d>=M.start).map(M.get).filter(e=>e.k!=null);
const nights=(M,a,z)=>range(a,z).filter(d=>d<=M.today).map(M.get).filter(e=>e.s!=null||e.r!=null);
/* The serving of one kind with the most calories, or the most protein. */
const best=(M,days,k,q)=>days.flatMap(e=>e.items).filter(i=>i.k!=null&&M.kind(i)===k).map(i=>({n:title(i),...one(i)})).filter(x=>x.n.length<=44).sort((a,b)=>b[q]-a[q])[0]||null;

/* ---- Food: calories and protein together ---- */
function food(M,a,z,wk){
 const D=full(M,a,z),min=wk?2:5,bar=wk?.8:.5,lose=!!M.lose,o=[],T=M.target(z<M.today?z:M.today),ok=s=>s&&Math.abs(s.gap)>=(wk?200:120)&&s.clear>=bar;
 const lab=(n,w)=>wk?w:`${n} ${w.toLowerCase()}`,put=(key,s,w,A,B,qs,tip,extra={})=>o.push({topic:'Food',key,title:w,cols:[lab(s.A.length,A),lab(s.B.length,B)],rows:rows(M,s,qs),score:s.rel,tip:M.plan||key==='protein'?tip:'',n:[s.A.length,s.B.length],...extra});
 if(D.length<min*2)return o;
 /* What the days that reached the goals had more of. Never the days with the most calories: those had more food by definition. */
 {const goal=D.every(e=>M.target(e.d)&&(M.loseAt(e.d)||M.protein(e.d))),both=e=>hit(M,e.d,e.k)&&(lose||e.p>=M.protein(e.d));
  const g=goal&&split(M,D,both,'k',min);
  if(ok(g)){const [k,d]=KINDS.map(k=>[k,avg(M,g.A,k)-avg(M,g.B,k)]).sort((x,y)=>(y[1]-x[1])*Math.sign(g.gap))[0],share=d/g.gap,n=SAY[k][0];
   if(share>=.4&&Math.abs(d)>=150){const b=best(M,D,k,k==='shake'?'p':'k'),up=d>0,it=b&&b.k>=80?` ${b.n} gave ${kc(b.k)} and ${gr(b.p)} protein.`:'';
    const w=lose?`${n} made the difference on days over your goal`:`${n} decided if you reached both goals`;
    const tip=lose?k==='snack'||k==='sweet'?'pick the one you like most and have a smaller portion of the rest.':'':k==='snack'?'keep one filling snack ready.'+it:k==='shake'?'have one on any day without a big protein meal.'+it:k==='meal'?'on a low day, have one more meal like your biggest.'+it:'a snack with nuts or milk adds calories and more protein too.';
    if(up===(g.gap>0)&&(lose||g.gap>0))put('kind:'+k,g,w,lose?'Met the goal':'Reached both',lose?'Over the goal':'Didn’t',[k,'k','p'],tip,{score:g.rel*Math.min(1,share)*.7,kind:k,labels:wk?null:[lose?'met the goal':'reached both','didn’t']})}}}
 {const s=split(M,D,e=>dow(e.d)<5,'k',min);if(ok(s)){const less=s.gap>0;put('weekend',s,wk?`You ate ${less?'less':'more'} on the weekend`:`You eat ${less?'less':'more'} on weekends`,'Weekdays',wk?'Weekend':'Weekend days',['k','p'],less&&!lose?'plan one extra snack for each weekend day.':!less&&lose?'choose the weekend’s treat ahead of time.':'',{less})}}
 /* Days that ended one snack under the goal. The snack is one from this log, the smallest that closes most of the gaps. */
 if(!lose){const low=D.filter(e=>M.target(e.d)&&!hit(M,e.d,e.k)).map(e=>({e,miss:M.target(e.d)-e.k})),m=new Map();
  for(const e of D)for(const i of e.items){const kd=M.kind(i),t=title(i);if(i.k==null||kd!=='snack'&&kd!=='shake'||t.length>32)continue;const n=norm(t),x=m.get(n)||{t,l:[]};x.l.push(one(i).k);m.set(n,x)}
  const l=[...m.values()].map(x=>{const k=Math.round(mean(x.l)/10)*10;return {t:x.t,k,d:low.filter(q=>q.miss<=k)}}).filter(x=>x.k>=100&&x.k<=500&&x.d.length>=min).sort((x,y)=>x.k-y.k),x=l.find(x=>x.d.length>=low.length*2/3)||l.sort((x,y)=>y.d.length-x.d.length||x.k-y.k)[0];
  if(x&&mean(x.d.map(q=>q.miss))>=80){const g=mean(x.d.map(q=>M.target(q.e.d))),k=mean(x.d.map(q=>q.e.k)),n=plural(x.d.length,'day');
   o.push({topic:'Food',key:'short',title:`You were one snack short of your goal on ${n}`,...wk?{cols:['Your goal','Those days'],subs:['a day','on average'],rows:[{n:'Calories',a:kc(g),b:kc(k),va:g,vb:k}]}:{cols:['One snack','You were short by'],subs:[x.t,'on average'],rows:[{n:'Calories',a:kc(x.k),b:kc(g-k),va:x.k,vb:g-k}]},tip:`on a low day, have one more snack. ${x.t} has about ${kc(x.k)}.`,score:.35,n:[x.d.length,x.d.length]})}}
 return o.filter(x=>x.rows.length).sort((x,y)=>y.score-x.score)}

/* ---- Sleep and recovery. A night is saved under the morning it ended, so the day before it is d minus one. ---- */
function sleep(M,a,z,wk){
 const N=nights(M,a,z),min=wk?2:5,bar=wk?.8:.4,o=[],T=Device.title(M.mets||['r','s']),rec=R().n==='Recovery',cnt=l=>plural(l.length,'night');
 const put=(key,s,w,A,B,qs,tip,score=s.rel)=>o.push({topic:T,key,title:w,cols:[A,B],rows:rows(M,s,qs),subs:[cnt(s.A),cnt(s.B)],tip,score});
 for(const h of [7]){const s=split(M,N.filter(e=>e.s!=null),e=>e.s>=h?true:e.s<7?false:null,'r',min);if(!s||s.gap<6||s.clear<bar)continue;const q=s.b/s.a;
  put('len'+h,s,wk?q<=.6?`${R().n} ${q>=.4?'halved':'was far lower'} after nights under 7 h`:rec?`You recovered better after ${h} hours of sleep`:`${R().n} was higher after ${h} hours of sleep`:rec?`You recover better after ${h} hours of sleep`:`${R().n} is higher after ${h} hours of sleep`,`${h} h or more`,'Under 7 h',['r'],`after a short night, aim for ${h} h the next night.`)}
 const y=e=>M.get(add(e.d,-1)),aft=e=>add(e.d,-1)<M.start?null:y(e).t==='T'?true:y(e).t?false:null,s=split(M,N,aft,'s',min);
 if(s&&Math.abs(s.gap)>=1/3&&s.clear>=bar)put('train',s,`You ${wk?'slept':'sleep'} ${gap(s.gap)} ${s.gap>0?'more':'less'} after training`,'After training','Other nights',['s','r'],s.gap<0?'go to bed a little earlier on training days.':'',s.rel*2);
 const c=split(M,N,e=>add(e.d,-1)<M.start||y(e).k==null||!M.target(add(e.d,-1))?null:hit(M,add(e.d,-1),y(e).k),'r',min);
 if(c&&c.gap>=8&&c.clear>=bar)put('fed',c,rec?`You ${wk?'recovered':'recover'} better after reaching your calories`:`${R().n} ${wk?'was':'is'} higher after reaching your calories`,'After reaching','Other nights',['r'],'',c.rel*.8);
 return o.filter(x=>x.rows.length).sort((p,q)=>q.score-p.score)}

/* ---- Training: a plain yes or no against the goal. Days that aren't answered are never counted as missed. ---- */
function week(M,m){const S=stats(M,m,add(m,6)),G=trainGoal(m,M.cfg),d=S.T-G,open=add(m,6)>=M.today;
 const st=d>=0?'met':S.T||S.Mi?S.un?'unsure':open?'open':'short':S.un?'unsure':S.R?'rest':'none';
 if(!G){const st=S.T?'met':S.Mi?'short':S.un?'unsure':S.R?'rest':'none';return {m,S,G,st,say:S.T?plural(S.T,'session'):{short:`${S.Mi} missed`,unsure:'Not answered',rest:'Rest',none:'No entry'}[st]}}
 return {m,S,G,st,say:d>0?`${d} extra`:!d?'Met':st==='rest'?'Rest':st==='none'?'No entry':st==='short'?`${-d} short`:`${S.T}/${G}`}}
function trained(M,a,z,wk){const D=full(M,a,z),s=split(M,D,e=>e.t==='T'?true:e.t?false:null,'k',wk?2:4);return s&&Math.abs(s.gap)>=120&&s.clear>=(wk?.6:.4)?{topic:'Training',key:'train',title:`You ${wk?'ate':'eat'} ${s.gap>0?'more':'less'} on training days`,cols:wk?['Trained','Other days']:[`${s.A.length} training days`,`${s.B.length} other days`],rows:rows(M,s,['k','p']),score:s.rel}:null}
function training(M,m){
 const w=week(M,m),{S,G,st}=w,d=S.T-G,un=plural(S.un,'day');if(st==='none')return null;
 const t=!G&&st!=='rest'?plural(S.T,'session')+(S.un?`, with ${un} not answered`:''):d>0?`${plural(d,'session')} more than your goal of ${G}`:!d?`Goal met, with ${plural(G,'session')}`:st==='rest'?'Planned rest, so nothing missed':st==='short'?`${plural(-d,'session')} short of your goal of ${G}`:`${S.T}/${plural(G,'session')}${S.un?`, with ${un} not answered`:''}`;
 const c=trained(M,m,add(m,6),true),n=Array(7).fill(0);let note='';for(const e of range(add(m,-49),add(m,6)).map(M.get))if(e.t==='M')n[dow(e.d)]++;const mx=Math.max(...n);if(S.Mi&&mx>1&&n.filter(x=>x===mx).length===1)note=`${WDL[n.indexOf(mx)]} is missed most, ${mx} times in 8 weeks.`;
 return {topic:'Training',key:'training',title:t,days:S.days.length?m:null,cols:c?.cols,rows:c?.rows.slice(0,1)||[],note,counts:S.T+S.Mi>0}}

/* ---- Backups ---- */
function change(M,a,z,wk){
 const B=wk?[add(m0(a),-28),add(a,-1)]:[DL.addMonth(a.slice(0,7),-1)+'-01',add(a,-1)],now={k:full(M,a,z),s:nights(M,a,z)},old={k:full(M,...B),s:nights(M,...B)},o=[];now.p=now.k;old.p=old.k;now.r=now.s;old.r=old.s;
 for(const [q,least] of [['k',150],['p',10]]){const A=now[q].filter(e=>e[q]!=null),C=old[q].filter(e=>e[q]!=null);if(A.length<(wk?4:10)||C.length<(wk?7:10))continue;const set=new Set(A),s=split(M,[...A,...C],e=>set.has(e),q,4);if(Math.abs(s.gap)<least||s.clear<.5)continue;
  const up=s.gap>0,g=Math.abs(s.gap),than=wk?'than usual':`than in ${MON[+B[0].slice(5,7)-1]}`;
  o.push({topic:'Change',key:'change:'+q,title:q==='k'?`You ate ${kc(g)} a day ${up?'more':'less'} ${than}`:q==='p'?`You had ${gr(g)} ${up?'more':'less'} protein a day ${than}`:q==='s'?`You slept ${gap(g)} ${up?'more':'less'} ${than}`:`${R().n} was ${Math.round(g)} points ${up?'higher':'lower'} ${than}`,cols:wk?['That week','4 weeks before']:[MON[+a.slice(5,7)-1],MON[+B[0].slice(5,7)-1]],rows:rows(M,s,[q]),score:s.clear})}
 return o.sort((x,y)=>y.score-x.score)[0]||null}
const m0=monday;
function weight(M,m){const A=stats(M,m,add(m,6)),B=stats(M,add(m,-7),add(m,-1));if(A.wd<3||B.wd<3)return null;const g=rd(DL.wn(A.w)-DL.wn(B.w)),u=DL.unit();
 return {topic:'Weight',key:'weight',title:Math.abs(g)<(u==='lb'?.6:.3)?'Your weight held steady':`Your weight went ${g>0?'up':'down'} ${Math.abs(g).toFixed(1)} ${u}`,cols:['That week','Week before'],rows:[{n:'Average',a:DL.wtu(A.w),b:DL.wtu(B.w),va:A.w,vb:B.w}]}}

/* ---- The week ---- One card for each topic. How the body responded is on the sleep pages, in insights.js. */
function weekly(M,m){
 const z=add(m,6),f=food(M,m,z,true),
  t=training(M,m),o=step(M,m),l=[weight(M,m),t,f[0]].filter(Boolean);let n=l.filter(x=>x!==t||x.counts).length;
 for(const b of [()=>change(M,m,z,true),()=>f.find(x=>x.key.split(':')[0]!==f[0].key.split(':')[0])]){if(n>=3||l.length>=4)break;const x=b();if(x){l.push(x);n++}}
 if(o)l.push(o);
 return {l,few:n<2&&!o}}
/* How the week went on the one thing the last recap picked for this month. Training has its own card. */
function step(M,m){
 const mo=add(m,3).slice(0,7),p=DL.addMonth(mo,-1),x=has(M,p)?thing(M,p):null;if(!x?.day)return null;
 const ds=range(m,add(m,6)).map(M.get),n=ds.filter(x.day).length;
 return {topic:`Your one thing for ${MON[+mo.slice(5)-1]}`,key:'step',title:x.t,days:m,hit:d=>x.day(M.get(d)),cols:[],rows:[],note:`${n}/${x.of} ${x.u||'days'}${add(m,6)<M.today?'':' so far'}.`}}

/* ---- The month ---- Its weeks are cut at the ends of the month, so every day is in one row, in its own month. */
const weeksOf=(M,mo)=>{const ds=DL.monthDays(mo),end=ds[ds.length-1],o=[];for(let m=monday(ds[0]);m<=end;m=add(m,7)){const a=[m,ds[0],M.start].sort()[2],z=add(m,6)<end?add(m,6):end;if(a>z||z>=M.today)continue;
 const n=diff(z,a)+1,w=n===7?{...week(M,m),n}:part(M,m,a,z,n);if(w)o.push({...w,a,z})}return o};
/* A part of a week counts only its own days, so the rows add up to the month. The goal is for a whole week: a part has a tick when its own days
   reached it, and otherwise just says how many sessions it had. */
function part(M,m,a,z,n){const S=stats(M,a,z),w=week(M,m);return {...w,S,T:S.T,n,part:1,st:w.G&&S.T>=w.G?'met':!S.T&&S.R===n?'rest':S.un===n?'none':'part'}}
const has=(M,mo)=>{const d=DL.monthDays(mo),z=d[d.length-1];return z<M.today&&stats(M,d[0],z).n>=7};
/* Weight over the month. The ends are averages of three, so one odd morning can't decide it. Six days at least, so no day is in both averages. The recap also asks for two weeks, since it judges the pace and the food. */
function gained(M,a,z){
 const l=range(a,z).map(d=>({d,w:M.get(d).w})).filter(x=>x.w!=null),n=l.length,span=n?diff(l[n-1].d,l[0].d):0;if(n<6)return {n,ok:false};
 const s=mean(l.slice(0,3).map(x=>x.w)),e=mean(l.slice(-3).map(x=>x.w)),d0=l[0].d,d1=l[n-1].d,g=rd(DL.wn(e)-DL.wn(s)),G=M.goal,dir=M.lose?-1:1,plan=G.kg&&G.by&&G.by>d1&&(G.kg-s)*dir>0?s+(G.kg-s)*span/diff(G.by,d0):null,pts=[{d:d0,w:s}];
 for(let i=add(d0,4);add(i,6)<add(d1,-3);i=add(i,7)){const v=l.filter(x=>x.d>=i&&x.d<=add(i,6));if(v.length)pts.push({d:add(i,3),w:mean(v.map(x=>x.w))})}pts.push({d:d1,w:e});return {n,ok:true,a:[d0,l[2].d],b:[l[n-3].d,d1],s,e,d0,d1,g,dir,plan,pts,span,want:plan==null?null:rd(DL.wn(plan)-DL.wn(s))}}
function working(M,a,z){
 const S=stats(M,a,z),w=gained(M,a,z),u=DL.unit(),food=['You ate',S.k==null?'–':kc(S.k),`a day, over ${plural(S.n,'day')}`];
 if(!w.ok||w.span<14)return {title:'Too early to tell',facts:[food,['Days with a weigh-in',String(w.n),w.n<6?'6 needed':'all within two weeks']]};
 const sg=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1)+' '+u,x=w.g*w.dir,q=w.want?w.g/w.want:null,facts=[[!w.g?'Change':w.g<0?'Lost':'Gained',Math.abs(w.g).toFixed(1)+' '+u,w.want?`${w.want*w.g<0?sg(w.want):Math.abs(w.want).toFixed(1)} planned`:'over the month'],['You ate',food[1],'a day']];
 /* One calorie number to aim for: the goal itself, the same one as in the thing for next month. */
 const T=M.target(z),off=T&&S.k!=null?Math.round(T)-Math.round(S.k):null;if(off!=null)facts.push(hit(M,z,S.k)?['Goal reached',kc(T),'your goal']:[`${off>0?'Under':'Over'} your goal of ${F(T)}`,kc(Math.abs(off)),'a day'])
 if(!M.plan)return {title:Math.abs(x)<.2*(u==='lb'?2:1)?'Your weight held steady':`Your weight went ${w.g>0?'up':'down'}`,facts,w};
 return {title:x<.2*(u==='lb'?2:1)?x>-.2*(u==='lb'?2:1)?'Not yet, your weight held steady':`Not yet, your weight went ${w.g>0?'up':'down'}`:q==null?`Your weight went ${w.g>0?'up':'down'}`:q>=1.4?'Yes, faster than planned':q>=.85?'Yes, on plan':'Yes, but slower than planned',facts,w}}
/* The month counts every session on every one of its days. Any month has each weekday at least four times, so four weeks of the goal fit any
   training days: 12 for 3 a week. Sessions on the two or three days left are extra. A full week of only planned rest asks for nothing. */
function months(M,W,mo){const l=W.filter(w=>w.st!=='none');if(!l.length)return null;const ds=DL.monthDays(mo),z=ds[ds.length-1],a=ds[0]<M.start?M.start:ds[0],S=stats(M,a,z),g=range(a,z).map(d=>trainGoal(d,M.cfg)),G=mean(g),n=Math.floor(g.length/7)-W.filter(w=>w.n===7&&w.st==='rest').length,goal=Math.floor(n*G+1e-9),/* a goal that changed during the month counts for its own days */T=plural(S.T,'session');
 if(l.every(w=>w.st==='rest'))return {q:'Did you reach your training goal?',title:'Planned rest, so nothing missed',weeks:l};
 if(goal<1)return {q:'How often did you train?',title:T,weeks:l};
 return {q:`Did you reach ${plural(goal,'session')}${g.every(x=>x===G)?`, ${G} a week`:''}?`,title:S.T>=goal?`Yes, ${T}`:!S.T&&S.un?'Not enough answers to tell':`${S.T}/${plural(goal,'session')}`,goal,T:S.T,weeks:l.map(w=>{const T=w.T??w.S.T;return {...w,T,say:w.st==='rest'?'Rest':w.st==='part'?!T&&w.S.Mi?`${w.S.Mi} missed`:plural(T,'session'):w.G?`${T}/${w.G}`:plural(T,'session')}})}}
function bestWeek(M,W){const l=W.filter(w=>w.n===7&&w.S.n>=4);if(l.length<3)return null;/* full weeks only, so a few days at the end of a month are never the best week */const T=w=>M.target(w.m),b=[...l].sort((x,y)=>M.lose&&T(x)&&T(y)?Math.abs(x.S.k-T(x))-Math.abs(y.S.k-T(y)):y.S.k-x.S.k)[0],near=M.lose&&T(b),days=(w,k)=>full(M,w.a,w.z).filter(e=>kindK(M,e,k)>=60).length;
 const o=l.filter(w=>w!==b),x=KINDS.map(k=>({k,n:days(b,k),u:mean(o.map(w=>days(w,k)/w.S.n))*b.S.n})).filter(x=>x.k!=='meal'&&Math.abs(x.n-x.u)>1).sort((p,q)=>Math.abs(q.n-q.u)-Math.abs(p.n-p.u))[0];
 return {name:near?'Your week closest to your goal':'Your highest-calorie week',title:DL.span(b.a,b.z),k:kc(b.S.k),T:b.S.T,n:b.S.n,more:x?`${SAY[x.k][0]} on ${x.n}/${b.S.n} logged days, ${x.n>x.u?'more':'less'} often than usual.`:near?'No other full week was closer to your calorie goal.':`${kc(Math.round(b.S.k)-Math.round(mean(o.map(w=>w.S.k))))} a day more than your other full weeks.`}}
/* One thing for the month after. done: how it went in the month it was for, counted from the log. two: this month's numbers, for a card with no earlier
   month to report on, and alone: the line above them, when the usual one would repeat them. */
function thing(M,mo){
 const ds=DL.monthDays(mo),a=ds[0],z=ds[ds.length-1],S=stats(M,a,z),W=weeksOf(M,mo),live=range(a<M.start?M.start:a,z).length,G=trainGoal(z,M.cfg),T=M.target(z),wk=(f,of=()=>true)=>n=>{const l=weeksOf(M,n).filter(of);return l.length?[l.filter(f).length,l.length,'week']:null};
 const f=food(M,a,z,false),we=f.find(x=>x.key==='weekend'),N=S.days.filter(e=>e.s!=null),of7=(w,x)=>Math.round(x*w.n/7),long=w=>w.n>3,in5=w=>w.S.days.filter(e=>e.s>=7).length>=of7(w,5),dy=t=>n=>{const q=DL.monthDays(n),l=full(M,q[0],q[q.length-1]).filter(t.of||(()=>true));return l.length?[l.filter(t.ok).length,l.length,'day']:null};
 if(S.n<live*.6)return {t:'Log food on 5 days a week',two:[[`${S.n}/${live}`,'Days logged'],['5','Days a week to aim for']],why:'Then the next recap has enough days to compare.',done:wk(w=>w.S.n>=of7(w,5),long),day:e=>e.k!=null,of:5};
 if(!T&&!G&&!M.protein(z))return {t:'Set your goals in Settings',two:[[String(S.n),'Days logged'],[String(S.T),S.T===1?'Session':'Sessions']],why:'Then the next recap can say how often you reached them.',done:null};
 if(M.goal.kg&&W.filter(long).filter(w=>w.S.wd>=of7(w,3)).length<W.filter(long).length*.6)return {t:'Weigh in 3 mornings a week',two:[[String(S.wd),S.wd===1?'Weigh-in':'Weigh-ins'],['3','A week to aim for']],why:`Then the next recap can say if you’re eating enough.`.replace('eating enough',M.lose?'on plan':'eating enough'),done:wk(w=>w.S.wd>=of7(w,3),long),day:e=>e.w!=null,of:3};
 if(T&&we&&we.less===!M.lose)return {key:'weekend',t:M.lose?`Stay within ${kc(T)} on weekends`:`Eat ${kc(T)} on weekends`,two:[[we.rows[0].b,'Your weekends'],[kc(T),'Your goal']],alone:`That is ${kc(Math.abs(we.rows[0].vb-T))} a day ${we.rows[0].vb>T?'over':'under'} your goal.`,why:`Weekends averaged ${we.rows[0].b}.`,done:dy({of:e=>dow(e.d)>4,ok:e=>M.lose?e.k<=T:e.k>=T}),day:e=>dow(e.d)>4&&e.k!=null&&(M.lose?e.k<=T:e.k>=T),of:2};
 if(T&&!M.lose&&S.k<T-100)return {t:'Have a filling snack every day',two:[[kc(S.k),'Your average'],[kc(T),'Your goal']],alone:`You were ${kc(Math.round(T)-Math.round(S.k))} a day under your goal.`,why:`You averaged ${kc(S.k)}, and your calorie goal is ${F(T)}.`,done:dy({ok:e=>kindK(M,e,'snack')>=150}),day:e=>e.k!=null&&kindK(M,e,'snack')>=150,of:7};
 const tr=months(M,W,mo);if(tr?.goal&&S.T+S.Mi&&S.T<tr.goal)return {t:`Reach ${plural(4*G,'session')}, ${G} a week`,two:[[String(S.T),S.T===1?'Session':'Sessions'],[String(tr.goal),'Your goal']],alone:`You were ${plural(tr.goal-S.T,'session')} short of your goal.`,why:`This month ${plural(S.T,'session')} went in.`,done:n=>{const t=months(M,weeksOf(M,n),n);return t?.goal?[t.T,t.goal,'session']:null}};
 if(M.protein(z)&&S.pOK<S.days.filter(e=>e.k!=null&&M.protein(e.d)).length*.6)return {t:`Reach ${M.protein(z)} g of protein on 5 days a week`,two:[[`${S.pOK}/${S.n}`,'Days you reached it'],['5','Days a week to aim for']],alone:`You averaged ${gr(S.p)} a day.`,why:`This month it was ${S.pOK}/${S.n} days.`,done:wk(w=>w.S.pOK>=of7(w,5),long),day:e=>e.p!=null&&e.p>=M.protein(e.d),of:5};
 if(N.length>9&&N.filter(e=>e.s>=7).length<N.length*.7)return {t:'Sleep 7 h or more on 5 nights a week',two:[[`${N.filter(e=>e.s>=7).length}/${N.length}`,'Nights of 7 h or more'],['5','Nights a week to aim for']],alone:`You averaged ${hm(mean(N.map(e=>e.s)))} a night.`,why:`This month it was ${N.filter(e=>e.s>=7).length}/${N.length} nights.`,done:wk(in5,long),day:e=>e.s>=7,of:5,u:'nights'};
 return {t:'Keep doing what you’re doing',two:[T?[`${S.days.filter(e=>e.k!=null&&e.d<M.today&&M.hit(e.d,e.k)).length}/${S.n}`,'Days you reached your calorie goal']:[String(S.n),'Days logged'],[String(S.T),S.T===1?'Session':'Sessions']],why:'Every goal you set was met on most days.',done:null}}
function monthly(M,mo){
 const ds=DL.monthDays(mo),a=ds[0],z=ds[ds.length-1],W=weeksOf(M,mo),th=thing(M,mo),f=food(M,a,z,false).sort((x,y)=>(y.key===th.key)-(x.key===th.key)),/* what the one thing is about comes first */l=[f[0],trained(M,a,z,false)].filter(Boolean),p=DL.addMonth(mo,-1),was=has(M,p)?thing(M,p):null,d=was?.done?.(mo);
 for(const b of [()=>change(M,a,z,false),()=>f.find(x=>x.key.split(':')[0]!==f[0].key.split(':')[0])]){if(l.length>=3)break;const x=b();if(x)l.push(x)}
 return {work:working(M,a,z),train:months(M,W,mo),l,best:bestWeek(M,W),next:MON[(+mo.slice(5))%12],thing:th,was:d?{of:MON[+p.slice(5)-1],t:was.t.charAt(0).toLowerCase()+was.t.slice(1),d:`${{day:'on ',week:'in '}[d[2]]||''}${d[0]}/${plural(d[1],d[2])}`}:null}}
/* Claude's three foods for the week after, for the Suggestion card. */
const next=b=>(Array.isArray(b?.next)?b.next:[]).map(o=>({n:DL.title({n:typeof o?.name==='string'?o.name:' '}).slice(0,40),k:Math.round(num(o?.kcal,0,1500)??0),p:Math.round(num(o?.protein,0,100)??0)})).filter(o=>o.n!=='Food'&&o.k>0).slice(0,3);
return {gained,next,weekly,monthly,has,weeksOf,food,sleep,training,working,thing}})();
if(typeof module!=='undefined')module.exports=Recap;
