/* The weekly and monthly recaps. Everything here is worked out from the log: which days are compared, whether the
   difference is large enough to mention, and the words around it. Nothing is guessed, so a late entry changes it by itself.
   An insight always compares two groups of days. Topics keep one order: food, training, sleep and recovery, then backups. */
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
 /* What the better days had more of. Days are sorted by the goal, or by calories while there is no goal. */
 {const goal=D.every(e=>M.target(e.d)&&(M.loseAt(e.d)||M.protein(e.d))),both=e=>hit(M,e.d,e.k)&&(lose||e.p>=M.protein(e.d)),so=[...D].sort((x,y)=>y.k-x.k),h=Math.floor(D.length/2),hi=new Set(so.slice(0,h)),lo=new Set(so.slice(-h));
  let g=goal&&split(M,D,both,'k',min),named=!!g;if(!g||g.clear<bar)named=false,g=split(M,D,e=>hi.has(e)?true:lo.has(e)?false:null,'k',min);
  if(ok(g)){const [k,d]=KINDS.map(k=>[k,avg(M,g.A,k)-avg(M,g.B,k)]).sort((x,y)=>(y[1]-x[1])*Math.sign(g.gap))[0],share=d/g.gap,n=SAY[k][0];
   if(share>=.4&&Math.abs(d)>=150){const b=best(M,D,k,k==='shake'?'p':'k'),up=d>0,it=b&&b.k>=80?` ${b.n} gave ${kc(b.k)} and ${gr(b.p)} protein.`:'';
    const w=named?lose?`${n} made the difference on days over your goal`:`${n} decided if you reached both goals`:`Your highest days had more ${n.toLowerCase()}`;
    const tip=lose?k==='snack'||k==='sweet'?'pick the one you like most and have a smaller portion of the rest.':'':k==='snack'?'keep one filling snack ready.'+it:k==='shake'?'have one on any day without a big protein meal.'+it:k==='meal'?'on a low day, have one more meal like your biggest.'+it:'a snack with nuts or milk adds calories and more protein too.';
    if(up===(g.gap>0)&&(!named||lose||g.gap>0))put('kind:'+k,g,w,named?lose?'Met the goal':'Reached both':'Highest days',named?lose?'Over the goal':'Didn’t':'Lowest days',[k,'k','p'],tip,{score:g.rel*Math.min(1,share)*(named?.7:.1),kind:k,labels:named&&!wk?[lose?'met the goal':'reached both','didn’t']:null})}}}
 {const s=split(M,D,e=>dow(e.d)<5,'k',min);if(ok(s)){const less=s.gap>0;put('weekend',s,wk?`You ate ${less?'less':'more'} on the weekend`:`You eat ${less?'less':'more'} on weekends`,'Weekdays',wk?'Weekend':'Weekend days',['k','p'],less&&!lose?'plan one extra snack for each weekend day.':!less&&lose?'choose the weekend’s treat ahead of time.':'',{less})}}
 /* The same for protein: what the days that reached it had more of. */
 {const s=split(M,D,e=>M.protein(e.d)?e.p>=M.protein(e.d):null,'p',min),P=(l,k)=>mean(l.map(e=>e.items.reduce((a,i)=>a+(M.kind(i)===k?num(i.p)||0:0),0)));if(s&&s.gap>=12&&s.clear>=bar){const [k,a,b]=KINDS.map(k=>[k,P(s.A,k),P(s.B,k)]).sort((x,y)=>(y[1]-y[2])-(x[1]-x[2]))[0],n=SAY[k][0];
  if((a-b)/s.gap>=.5&&k!=='sweet'){const t=best(M,D,k,'p'),r=rows(M,s,['p']);put('protein',s,`${n} got you to your protein goal`,'Reached it','Didn’t',['p'],(k==='shake'?'have one on any day without a big protein meal.':k==='meal'?'on a low day, have one more meal with eggs, yogurt, beans or similar.':'pick a snack with protein in it.')+(t&&t.p>=8?` ${t.n} gave ${gr(t.p)}.`:''),{rows:[{n:n==='Shakes and bars'?n:'From '+n.toLowerCase(),a:gr(a),b:gr(b),va:a,vb:b},{...r[0],n:'Protein in all'}],score:s.rel*.6})}}}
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
 for(const [q,least] of [['k',150],['p',10],['s',.4],['r',7]]){const A=now[q].filter(e=>e[q]!=null),C=old[q].filter(e=>e[q]!=null);if(A.length<(wk?4:10)||C.length<(wk?7:10))continue;const set=new Set(A),s=split(M,[...A,...C],e=>set.has(e),q,4);if(Math.abs(s.gap)<least||s.clear<.5)continue;
  const up=s.gap>0,g=Math.abs(s.gap),than=wk?'than usual':`than in ${MON[+B[0].slice(5,7)-1]}`;
  o.push({topic:'Change',key:'change:'+q,title:q==='k'?`You ate ${kc(g)} a day ${up?'more':'less'} ${than}`:q==='p'?`You had ${gr(g)} ${up?'more':'less'} protein a day ${than}`:q==='s'?`You slept ${gap(g)} ${up?'more':'less'} ${than}`:`${R().n} was ${Math.round(g)} points ${up?'higher':'lower'} ${than}`,cols:wk?['This week','4 weeks before']:[MON[+a.slice(5,7)-1],MON[+B[0].slice(5,7)-1]],rows:rows(M,s,[q]),score:s.clear})}
 return o.sort((x,y)=>y.score-x.score)[0]||null}
const m0=monday;
function weight(M,m){const A=stats(M,m,add(m,6)),B=stats(M,add(m,-7),add(m,-1));if(A.wd<3||B.wd<3)return null;const g=rd(DL.wn(A.w)-DL.wn(B.w)),u=DL.unit();
 return {topic:'Weight',key:'weight',title:Math.abs(g)<(u==='lb'?.6:.3)?'Your weight held steady':`Your weight went ${g>0?'up':'down'} ${Math.abs(g).toFixed(1)} ${u}`,cols:['This week','Week before'],rows:[{n:'Average',a:DL.wtu(A.w),b:DL.wtu(B.w),va:A.w,vb:B.w}]}}

/* ---- The week ---- Three insights, one for each topic. A topic with nothing to say gives its place to the next backup. */
function weekly(M,m){
 const z=add(m,6),all=food(M,m,z,true),T=M.target(m),K=stats(M,m,z).k,kcal=x=>x.key!=='protein',f=T&&!M.lose&&K!=null&&K<T?[...all.filter(kcal),...all.filter(x=>!kcal(x))]:all,/* a week under its goal starts with the reason calories were low */
  s=sleep(M,m,z,true)[0],t=training(M,m),l=[f[0],t,s].filter(Boolean);let n=l.filter(x=>x!==t||x.counts).length;
 for(const b of [()=>weight(M,m),()=>change(M,m,z,true),()=>f.find(x=>x.key.split(':')[0]!==f[0].key.split(':')[0])]){if(n>=3||l.length>=4)break;const x=b();if(x){l.push(x);n++}}
 return {l,few:n<3}}

/* ---- The month ---- Its weeks are the ones with most of their days in it. One that runs into the next month joins once it is over. */
const weeksOf=(M,mo)=>{const o=[];for(let m=monday(mo+'-01');add(m,3).slice(0,7)<=mo;m=add(m,7))if(add(m,3).slice(0,7)===mo&&add(m,6)>=M.start&&add(m,6)<M.today)o.push(week(M,m));return o};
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
 /* What the plan needs, from the food eaten and what weight did with it. 7,700 kcal is about 1 kg. */
 if(w.plan!=null&&S.n>=10){const per=(M.goal.kg-w.e)/diff(M.goal.by,w.d1),is=(w.e-w.s)/w.span,k=Math.round((S.k+(per-is)*7700)/10)*10,low=M.lose&&DL.floorAt?DL.floorAt(z,M.cfg):0;if(k>=Math.max(low,S.k*.75)&&k<=S.k*1.35)facts.push([`To reach ${DL.goalText(M.goal.kg)} on time`,'About '+kc(k),`a day, ${k<S.k?'lowered':'raised'} gradually`])}
 if(!M.plan)return {title:Math.abs(x)<.2*(u==='lb'?2:1)?'Your weight held steady':`Your weight went ${w.g>0?'up':'down'}`,facts,w};
 return {title:x<.2*(u==='lb'?2:1)?x>-.2*(u==='lb'?2:1)?'Not yet, your weight held steady':`Not yet, your weight went ${w.g>0?'up':'down'}`:q==null?`Your weight went ${w.g>0?'up':'down'}`:q>=1.4?'Yes, faster than planned':q>=.85?'Yes, on plan':'Yes, but slower than planned',facts,w}}
function months(M,W){const l=W.filter(w=>w.st!=='none');if(!l.length)return null;/* A week that was all planned rest had nothing to reach, so it isn't counted. */const j=l.filter(w=>w.G&&w.st!=='rest'),met=j.filter(w=>w.st==='met').length,goals=[...new Set(j.map(w=>w.G))],rest=l.every(w=>w.st==='rest'),n=j.length;
 if(!n&&!rest)return {q:'How often did you train?',title:plural(l.reduce((a,w)=>a+w.S.T,0),'session'),weeks:l};
 return {q:rest||goals.length>1?'Did you reach your training goal?':`Did you reach your ${plural(goals[0],'session')}?`,title:rest?'Planned rest, so nothing missed':met===n?`Yes, ${n===1?'in the one week':n===2?'both weeks':'every week'}`:met?`In ${met}/${n} weeks`:'Not this month',weeks:l}}
function bestWeek(M,W){const l=W.filter(w=>w.S.n>=4);if(l.length<3)return null;const T=w=>M.target(w.m),b=[...l].sort((x,y)=>M.lose&&T(x)&&T(y)?Math.abs(x.S.k-T(x))-Math.abs(y.S.k-T(y)):y.S.k-x.S.k)[0],days=(w,k)=>full(M,w.m,add(w.m,6)).filter(e=>kindK(M,e,k)>=60).length;
 const o=l.filter(w=>w!==b),x=KINDS.map(k=>({k,n:days(b,k),u:mean(o.map(w=>days(w,k)/w.S.n))*b.S.n})).filter(x=>x.k!=='meal'&&Math.abs(x.n-x.u)>1).sort((p,q)=>Math.abs(q.n-q.u)-Math.abs(p.n-p.u))[0];
 return {title:DL.span(b.m,add(b.m,6)),k:kc(b.S.k),T:b.S.T,more:x?`${SAY[x.k][0]} on ${x.n}/${b.S.n} logged days, ${x.n>x.u?'more':'less'} often than usual.`:''}}
/* One thing for the month after. done: how it went in the month it was for, counted from the log. */
function thing(M,mo){
 const ds=DL.monthDays(mo),a=ds[0],z=ds[ds.length-1],S=stats(M,a,z),W=weeksOf(M,mo),live=range(a<M.start?M.start:a,z).length,G=trainGoal(z,M.cfg),T=M.target(z),wk=(f,of=()=>true)=>n=>{const l=weeksOf(M,n).filter(of);return l.length?[l.filter(f).length,l.length,'week']:null};
 const f=food(M,a,z,false),we=f.find(x=>x.key==='weekend'),N=S.days.filter(e=>e.s!=null),in5=w=>w.S.days.filter(e=>e.s>=7).length>=5,dy=t=>n=>{const q=DL.monthDays(n),l=full(M,q[0],q[q.length-1]).filter(t.of||(()=>true));return l.length?[l.filter(t.ok).length,l.length,'day']:null};
 if(S.n<live*.6)return {t:'Log food on 5 days a week',why:'Then the next recap has enough days to compare.',done:wk(w=>w.S.n>=5)};
 if(!T&&!G&&!M.protein(z))return {t:'Set your goals in Settings',why:'Then the next recap can say how often you reached them.',done:null};
 if(M.goal.kg&&W.filter(w=>w.S.wd>=3).length<W.length*.6)return {t:'Weigh in 3 mornings a week',why:`Then the next recap can say if you’re eating enough.`.replace('eating enough',M.lose?'on plan':'eating enough'),done:wk(w=>w.S.wd>=3)};
 if(T&&we&&we.less===!M.lose)return {t:M.lose?`Stay within ${kc(T)} on weekends`:`Eat ${kc(T)} on weekends`,why:`Weekends averaged ${we.rows[0].b}.`,done:dy({of:e=>dow(e.d)>4,ok:e=>M.lose?e.k<=T:e.k>=T})};
 if(T&&!M.lose&&S.k<T-100)return {t:'Have a filling snack every day',why:`You averaged ${kc(S.k)}, and your calorie goal is ${F(T)}.`,done:dy({ok:e=>kindK(M,e,'snack')>=150})};
 const V=W.filter(w=>w.G&&w.st!=='rest');if(G&&S.T+S.Mi&&V.filter(w=>w.st==='met').length<V.length*.75)return {t:`Reach ${plural(G,'session')} every week`,why:`This month ${plural(S.T,'session')} went in.`,done:wk(w=>w.st==='met',w=>w.st!=='rest')};
 if(M.protein(z)&&S.pOK<S.days.filter(e=>e.k!=null&&M.protein(e.d)).length*.6)return {t:`Reach ${M.protein(z)} g of protein on 5 days a week`,why:`This month it was ${S.pOK}/${S.n} days.`,done:wk(w=>w.S.pOK>=5)};
 if(N.length>9&&N.filter(e=>e.s>=7).length<N.length*.7)return {t:'Sleep 7 h or more on 5 nights a week',why:`This month it was ${N.filter(e=>e.s>=7).length}/${N.length} nights.`,done:wk(in5)};
 return {t:'Keep doing what you’re doing',why:'Every goal you set was met on most days.',done:null}}
function monthly(M,mo){
 const ds=DL.monthDays(mo),a=ds[0],z=ds[ds.length-1],W=weeksOf(M,mo),f=food(M,a,z,false),l=[f[0],trained(M,a,z,false),sleep(M,a,z,false)[0]].filter(Boolean),p=DL.addMonth(mo,-1),was=has(M,p)?thing(M,p):null,d=was?.done?.(mo);
 for(const b of [()=>change(M,a,z,false),()=>f.find(x=>x.key.split(':')[0]!==f[0].key.split(':')[0])]){if(l.length>=3)break;const x=b();if(x)l.push(x)}
 return {work:working(M,a,z),train:months(M,W),l,best:bestWeek(M,W),next:MON[(+mo.slice(5))%12],thing:thing(M,mo),was:d?{of:MON[+p.slice(5)-1],t:was.t.charAt(0).toLowerCase()+was.t.slice(1),d:`${d[2]==='day'?'on':'in'} ${d[0]}/${plural(d[1],d[2])}`}:null}}
/* Claude's three foods for the week after, for the Suggestion card. */
const next=b=>(Array.isArray(b?.next)?b.next:[]).map(o=>({n:DL.title({n:typeof o?.name==='string'?o.name:' '}).slice(0,40),k:Math.round(num(o?.kcal,0,1500)??0),p:Math.round(num(o?.protein,0,100)??0)})).filter(o=>o.n!=='Food'&&o.k>0).slice(0,3);
return {gained,next,weekly,monthly,has,weeksOf,food,sleep,training,working,thing}})();
if(typeof module!=='undefined')module.exports=Recap;
