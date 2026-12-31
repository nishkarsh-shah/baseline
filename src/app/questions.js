/* The questions for Monthly insights, by page: 24 in all. Each one is open: the answer comes from the person's own nights, and changes with them.
   Each has a title, the test, and the question in plain words, shown while there is no answer.
   A question gives back null until there is a clear answer, and its card stays hidden. Add one by adding a line here. */
const QUESTIONS=(()=>{
/* One thing the day before, against days without it. same: the sentence when it makes no difference, for the questions where that is news. */
const after=(T,is,say,a,b,same,k=T.q)=>{const r=T.two(T.N,is,e=>e[k],k);return r?.ok?T.card(r,say(r),a,b,k):same&&r?.same?{...T.card(r,same,a,b,k),z:1}:null},prev=(T,f)=>e=>f(T.by(e,-1));
/* The last eight weeks against the ones before, week by week, so one odd night can't decide it. */
const drift=T=>{const W=T.weeks((m,e)=>{const v=e.map(x=>x[T.q]).filter(x=>x!=null);return v.length>3?{v:T.mean(v)}:{}}).filter(w=>w.v!=null),n=W.length;if(n<14)return null;const r=T.two(W.map((w,i)=>({...w,i})),w=>w.i>=n-8,w=>w.v,T.q,1,{once:1});return r?.ok?T.card(r,`${T.name(T.q)} is ${T.hi('w',r.d>0?'rising':'falling')}. The last eight weeks are ${T.more(T.q,r.d)} than before.`,'Last 8 weeks','Before',T.q,['week','week']):null};
return {
s:[
 ['Your week',T=>T.part(),'Which nights are your shortest'],
 ['After a low recovery',T=>after(T,prev(T,T.low),r=>`You sleep ${T.more('s',r.d)} the night after a low recovery.`,'After low','Other nights',`You sleep ${T.hi('w','about the same')} after a low recovery.`),'If you sleep longer after a low recovery'],
 ['Catching up',T=>T.catchUp(),'If you catch up after a short night'],
 ['After training',T=>after(T,prev(T,T.trained),r=>`You sleep ${T.more('s',r.d)} after training.`,'Trained','Other nights'),'If training changes your sleep'],
 ['Eating after a short night',T=>{const r=T.food?T.two(T.days,T.short,e=>e.d<T.M.today?e.k:null,'k'):null;return r?.ok?T.card(r,`You eat ${T.more('k',r.d)} the day after a short night.`,'After short','Other days','k',['day','day']):null},'If you eat more after a short night'],
 ['After eating a lot',T=>after(T,prev(T,T.lots),r=>`You sleep ${T.more('s',r.d)} after a day of eating more than usual.`,'Ate more','Other nights'),'If eating a lot changes your sleep']],
r:[
 ['Enough sleep',T=>T.enough(),'How many hours of sleep are enough'],
 ['After a short night',T=>{const r=T.two(T.N.filter(e=>T.short(e)===false),prev(T,T.short),e=>e.r);return r?.ok?T.card(r,`A short night still shows after a good one. ${T.name('r')} is ${T.more('r',r.d)}.`,'After short','Others'):r?.same?{...T.card(r,`One good night later, a short night ${T.hi('w','no longer shows')}.`,'After short','Others'),z:1.5}:null},'If a short night still shows after a good one'],
 ['After training',T=>after(T,prev(T,T.trained),r=>`${T.name('r')} is ${T.more('r',r.d)} the morning after training.`,'Trained','Other days',`Training ${T.hi('w','doesn’t lower')} your ${T.name('r').toLowerCase()} the next morning.`),'What training costs the next morning'],
 ['Getting back to normal',T=>{const a=T.avg('r'),D=T.N.filter(e=>T.low(e)&&T.low(T.by(e,-1))===false),l=D.map(e=>{for(let i=1;i<8;i++)if(T.by(e,i).r>=a&&T.by(e,i).d<=T.end)return i}).filter(Boolean);if(T.early||l.length<8)return null;const m=T.cut(l,.5),b=[0,1,2,3].map(i=>{const v=D.map(e=>T.by(e,i)).filter(x=>x.d<=T.end&&x.r!=null).map(x=>x.r);return {v:T.mean(v),n:v.length,l:['Low day','1 later','2 later','3 later'][i],u:'day'}});
  return {say:`After a low morning you’re usually back to average in ${T.hi('w',`${m} ${m>1?'days':'day'}`)}.`,z:1.1,k:'r',bars:b}},'How long it takes to get back to normal'],
 ['Good mornings after short nights',T=>{const S=T.N.filter(T.short),g=S.filter(e=>e.r>=T.avg('r')).length;if(T.early||S.length<10||g<2)return null;const o=T.N.filter(e=>T.short(e)===false),p=l=>100*l.filter(e=>e.r>=T.avg('r')).length/l.length;return {say:`You still reached your average on ${T.hi('w',`${g}/${S.length}`)} mornings after a short night.`,z:.8,k:'pct',bars:[{v:p(S),l:'After short',n:S.length,u:'night'},{v:p(o),l:'Other nights',n:o.length,u:'night'}]}},'How often you recover after a short night'],
 ['After eating little',T=>after(T,prev(T,T.little),r=>`${T.name('r')} is ${T.more('r',r.d)} after a day of eating less than usual.`,'Ate less','Other days'),'If eating little lowers it']],
h:[
 ['Over the months',drift,'If it is rising or falling over the months'],
 ['Enough sleep',T=>T.enough(),'After how many hours of sleep it stops rising'],
 ['Changing sleep',T=>after(T,e=>{const p=T.by(e,-1).s;return p==null||e.s==null?null:Math.abs(e.s-p)>1.5},r=>`HRV is ${T.more('h',r.d)} when sleep changes by more than 1h 30m from one night to the next.`,'Big change','Other nights'),'If it drops when sleep changes a lot'],
 ['After an unusual dip',T=>T.linger(),'How long an unusual dip lasts'],
 ['After training',T=>{const t=[1,2].map(n=>T.two(T.N,e=>T.trained(T.by(e,-n)),e=>e.h,'h',2)),i=t[1]?.ok&&t[0]?.ok&&t[1].d*t[0].d>0?1:t[0]?.ok?0:-1;return i<0?null:T.card(t[i],`HRV is ${T.more('h',t[0].d)} after training${i?', and still is two nights later':''}.`,i?'2 nights on':'Night after','Other nights')},'What training does to it, and for how long'],
 ['After eating',T=>{const l=[[T.lots,'more'],[T.little,'less']].map(([f,w])=>({w,r:T.two(T.N,prev(T,f),e=>e.h,'h',2)})).filter(x=>x.r?.ok).sort((a,b)=>b.r.z-a.r.z)[0];return l?T.card(l.r,`HRV is ${T.more('h',l.r.d)} after a day of eating ${l.w} than usual.`,`Ate ${l.w}`,'Other nights'):null},'If eating more or less changes it']],
b:[
 ['Over the months',drift,'If it is rising or falling over the months'],
 ['An early warning',T=>{const hi=T.at('b',.8),r=T.two(T.N,e=>{const x=T.by(e,-1).b;return x==null?null:x>=hi},e=>e.r,'r');return r?.ok&&r.d<0?T.card(r,`After a high resting HR, ${T.name('r').toLowerCase()} is ${T.more('r',r.d)} the next day.`,'After high','Other days','r'):r?.same?{...T.card(r,`A high resting HR ${T.hi('w','doesn’t warn')} of a low ${T.name('r').toLowerCase()} the next day.`,'After high','Other days','r'),z:1}:null},'If a high one warns of a low recovery'],
 ['After an unusual rise',T=>T.linger(),'How long an unusual rise lasts'],
 ['Weeks of training',T=>T.trainedWeeks(),'If it is lower after weeks of more training'],
 ['After eating a lot',T=>after(T,prev(T,T.lots),r=>`Resting HR is ${T.more('b',r.d)} after a day of eating more than usual.`,'Ate more','Other nights'),'If it is higher after eating a lot'],
 ['Back to normal first',T=>{const off=(e,k)=>e[k]==null?null:k==='b'?e.b>T.avg('b')+.5*T.sd('b'):e.h<T.avg('h')-.5*T.sd('h'),l=[];for(const e of T.N)if(T.short(e)&&off(e,'b')&&off(e,'h')){const x=T.by(e,1);if(x.b!=null&&x.h!=null)l.push({k:'b',v:off(x,'b')?0:100},{k:'h',v:off(x,'h')?0:100})}const r=T.two(l,x=>x.k==='b',x=>x.v,'pct',1,{least:8});return r?.ok?{...T.card(r,`After a bad night, ${T.hi('w',r.d>0?'resting HR recovers first':'HRV recovers first')}.`,'Resting HR','HRV','pct')}:null},'If it recovers faster than HRV after a bad night']]}})();
if(typeof module!=='undefined')module.exports=QUESTIONS;
