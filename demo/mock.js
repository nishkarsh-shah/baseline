/* A stand-in for Claude, so the page runs on its own in a browser. Nothing here is real data: the log is invented,
   and food "estimates" are placeholders. Saved only in this browser. Add ?reset to start over. */
(()=>{const P=new URLSearchParams(location.search),seed=P.get('days')||'60',K='baseline-demo';let F=window.MOCK={down:false,sample:'ok',calls:[],delay:250};
if(P.get('now')){const off=new Date(P.get('now'))-Date.now(),R=Date;window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}}}
if(P.has('reset'))localStorage.clear();
let S=JSON.parse(localStorage.getItem(K)||'{}');const subs=[];const save=()=>localStorage.setItem(K,JSON.stringify(S));
F.data=()=>S;F.set=(p,d)=>{d?S[p]=d:delete S[p];save();fire(p.split('/')[0])};
const docs=(c,w)=>({docs:Object.keys(S).filter(p=>p.split('/')[0]===c&&(!w||S[p][w[0]]>=w[2])).map(p=>({id:p.split('/')[1],data:()=>JSON.parse(JSON.stringify(S[p]))})),metadata:{fromCache:false}});
const fire=c=>subs.filter(s=>s.c===c).forEach(s=>setTimeout(()=>s.n(docs(c,s.w)),20));
const net=async()=>{await new Promise(r=>setTimeout(r,60));if(F.down)throw {code:'unavailable'}};
const col=(c,w)=>({where:(...a)=>col(c,a),get:async()=>{await net();return docs(c,w)},onSnapshot:(n)=>{subs.push({c,n,w});setTimeout(()=>{if(!F.down&&!P.has('silent'))n(docs(c,w))},50)}});
const db={collection:c=>col(c),doc:p=>({set:async d=>{await net();if(F.reject)throw {code:'invalid_argument'};S[p]=JSON.parse(JSON.stringify(d));save();fire(p.split('/')[0])},delete:async()=>{await net();delete S[p];save();fire(p.split('/')[0])},get:async()=>{await net();return {exists:!!S[p],data:()=>S[p]}},acquire:async()=>({acquired:true})})};
const sample=()=>{};sample.json=async p=>{F.calls.push(p);await new Promise(r=>setTimeout(r,F.delay));if(F.sample!=='ok'&&F.sample!=='junk')throw {code:F.sample};if(F.sample==='junk')return {hello:1};
 const less=/wants to lose weight/.test(p);
 if(less&&/midweek note/.test(p))return {text:'Meals with more protein and vegetables fill you up within the goal.',options:[{name:'Greek yogurt, plain, 200 g',kcal:140,protein:18},{name:'Vegetable soup, a bowl',kcal:120,protein:5},{name:'Boiled eggs, 2',kcal:150,protein:13}]};
 if(less&&/weekly recap/.test(p))return {headline:'Weight went down slowly and food was close to the goal.',summary:['Food averaged close to the goal.','Training is mostly answered.'],next:[{title:'Start lunch with vegetables',text:'It fills you up for few calories.'},{title:'Answer training daily',text:'It takes one tap.'}]};
 if(less&&/monthly review/.test(p)){const l=[{title:'Food',text:'The average stayed close to the goal.'},{title:'Weight',text:'It went down slowly through the month.'},{title:'Protein',text:'Reached 75 g on most days.'}];return {headline:'Weight went down slowly and training was steady.',changed:l,working:l,not:l,next:l}}
 if(/midweek note/.test(p))return {text:'Two glasses of milk in the evening would close most of the gap.',options:[{name:'Glass of whole milk',kcal:150,protein:8},{name:'Cheese, 100 g',kcal:300,protein:18},{name:'Peanuts, a handful',kcal:170,protein:7}]};
 if(/weekly recap/.test(p))return {headline:'Food was up on the week before.',summary:['Food averaged more than before.','Sleep was steady.'],next:[{title:'Add milk at night',text:'One glass is about 150 kcal.'},{title:'Answer training daily',text:'It takes one tap.'}]};
 if(/monthly review/.test(p)){const l=[{title:'Food went up',text:'Average rose through the month.'},{title:'Protein',text:'Reached 75 g on some days.'},{title:'Sleep',text:'Steady at about 7 hours.'}];return {headline:'Food rose and training was steady.',changed:l,working:l,not:l,next:l}}
 const t=JSON.parse(/Entry .*?: (".*")\n/.exec(p)[1]);if(/asdf/.test(t))return {items:[]};const ps=t.split(/,| and /).map(s=>s.trim()).filter(Boolean),items=ps.map(n=>({name:n,kcal:120+n.length*9,protein:4+n.length%9})),k=items.reduce((a,x)=>a+x.kcal,0);
 const nm=x=>x.replace(/^(\d+|one|a)\s+/i,'').replace(/^./,c=>c.toUpperCase());items.forEach(x=>x.name=nm(x.name));return {...(/noname/.test(t)?{}:{title:/<b>/.test(t)?t:items.map(x=>x.name).join(', '),amount:/^12/.test(t)?'12 cookies':'1'}),items,low:Math.round(k*.8),high:Math.round(k*1.3),question:/lasagna/.test(t)&&!/Keep "question" null/.test(p)?{q:'How big was the plate?',options:[{label:'Small',kcal:400,protein:15},{label:'Full plate',kcal:750,protein:28}]}:null}};
window.claude={use:async n=>n==='db'?(P.has('nodb')?null:db):n==='sample'?sample:n==='desktop'&&P.has('desk')?F.desk:n==='downloads'?{save:async f=>{F.file=f}}:null};
/* 60 invented days: someone going from 64 kg toward 70 kg. ?lose: from 82 kg toward 74 kg. ?unit=lb shows pounds. */
if(seed!=='none'&&!Object.keys(S).length){const today=DL.todayAt(Date.now());let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647,n=+seed;
 const foods=[['Chicken rice bowl',640,38],['Pasta with tomato sauce',560,18],['Greek yogurt and granola',390,22],['Bean burrito',520,21],['Scrambled eggs on toast',430,24],['Salmon, potatoes and greens',610,36],['Peanut butter sandwich',420,15],['Lentil soup and bread',450,20]],pre={id:'shake',n:'Protein shake',k:320,p:27};
 for(let i=n;i>=0;i--){const q=DL.add(today,-i),up=P.has('lose')?(n-i<9?150:75-(n-i)*.5):(n-i)*3.2;
  if(i<6||r()>.05){if(r()>.35)S['foods/pre-shake-'+q]={d:q,t:pre.n,pre:true,k:pre.k,p:pre.p,st:'ok',items:[],lo:null,hi:null,at:1,at0:1};const c=i?3:1;let at=Math.floor(r()*8);for(let j=0;j<c;j++){const [t,k0,p0]=foods[(at+j*3)%8],k=Math.round(k0+up+(r()-.5)*160),p=Math.round(p0+(r()-.5)*8);S['foods/'+q+j]={d:q,t:t.toLowerCase(),n:t,k,p,lo:Math.round(k*.82),hi:Math.round(k*1.2),st:'ok',items:[],at:2+j,at0:2+j}}}
  if(i&&(i<9||r()>.06))S['days/'+q]={t:[0,2,4].includes(DL.dow(q))?(r()<.82?'T':'M'):(r()<.12?'T':'R'),at:1};
  if([0,2,5].includes(DL.dow(q)))S['weights/'+q]={d:q,kg:DL.rd((P.has('lose')?82-(n-i)*.055:64+(n-i)*.04)+(r()-.5)*.7),at:1};
  if(P.has('sleep')||P.has('whoop')){const sl=Math.round((5.6+r()*2.9)*60)/60,rc=Math.round(Math.min(98,Math.max(18,20+(sl-5.4)*21+r()*22)));S['nights/'+q]={s:sl,r:rc,h:Math.round(48+rc*.28+r()*9),b:Math.round(62-rc*.09+r()*3),w:[],at:1}}}
 if(P.has('sleep')||P.has('whoop'))S['config/nights']={at:Date.now()-6e5,exact:1};
 S['config/main']={...(P.has('lose')?{plans:[{m:DL.monday(DL.add(today,-n)),a:'lose'}],goal:{kg:74,by:DL.add(today,90),a:'lose'}}:{goal:{kg:70,by:DL.add(today,75),a:'gain'}}),...(P.get('unit')==='lb'?{unit:'lb'}:{}),presets:[pre],height:{cm:178,u:'ft'}};save()}
F.exec=[];F.perm=P.get('perm')||'granted';F.out={days:{}};F.desk={permissions:{state:async()=>F.perm},childProcess:{exec:async c=>{F.exec.push(c);F.perm='granted';await new Promise(r=>setTimeout(r,50));return {stdout:typeof F.out==='string'?F.out:JSON.stringify(F.out),code:0}}}};
window.ERR=[];addEventListener('error',e=>ERR.push(e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno));addEventListener('unhandledrejection',e=>ERR.push('rej '+(e.reason?.message||JSON.stringify(e.reason))));
})();
