// The rules, tested without a page.  Run: node --test src/tests/*.test.js
const test=require('node:test'),A=require('node:assert/strict');
global.PROFILE={goal:{kg:70,by:'2027-06-30'},startKg:64,proteinMin:75,sessions:3,maxKcal:3200,presets:[]};
const {DEVICE,Device}=require('../app/devices.js');global.Device=Device;
/* The background reads its colors from the list at the top of style.css. */
const css=require('fs').readFileSync(require('path').join(__dirname,'../app/style.css'),'utf8');global.document={documentElement:0};global.getComputedStyle=()=>({getPropertyValue:n=>new RegExp(n+':([^;]*);').exec(css)[1]});
const D=global.DL=require('../app/logic.js'),Recap=require('../app/recap.js'),Daylight=require('../app/daylight.js');
global.QUESTIONS=require('../app/questions.js');const Insights=require('../app/insights.js');
const log=()=>({foods:new Map,days:new Map,weights:new Map,nights:new Map,reviews:new Map,config:new Map});
const food=(r,d,k,p=60)=>r.foods.set('f'+r.foods.size,{d,t:'x',k,p,st:'ok',at:1}),weigh=(r,d,kg)=>r.weights.set('w'+r.weights.size,{d,kg,at:r.weights.size});
const week=(r,m,k,days=7)=>{for(let i=0;i<days;i++)food(r,D.add(m,i),k)};

test('dates: weeks start on Monday, a day runs until 4 am',()=>{
 A.equal(D.monday('2026-12-23'),'2026-12-21');A.equal(D.add('2026-12-31',1),'2027-01-01');A.equal(D.addMonth('2027-01',-1),'2026-12');A.equal(D.monthDays('2027-02').length,28);A(!D.isDate('2027-02-30'));
 A.equal(D.todayAt(new Date(2026,11,24,2,30)),'2026-12-23');A.equal(D.todayAt(new Date(2026,11,24,4,1)),'2026-12-24')});
test('an empty log gives no goals and no sentences',()=>{const M=D.build(log(),'2026-12-23');A.equal(M.targets.length,0);A.equal(M.target('2026-12-23'),null);A.equal(D.need(M),null);A.deepEqual(D.weekText(M,'2026-12-21'),[]);A.equal(M.st('2026-12-22'),null);A.equal(M.st('2026-12-24'),0)});
test('Today asks about one unanswered day, and only from the past week',()=>{const t='2026-12-26';
 A.equal(D.askDay([],t),undefined);A.equal(D.askDay(['2026-11-30','2026-12-07','2026-12-19'],t),undefined);A.equal(D.askDay(['2026-12-07','2026-12-20'],t),'2026-12-20');A.equal(D.askDay(['2026-12-07','2026-12-23','2026-12-25'],t),'2026-12-25')});
test('an unanswered day stays unanswered, never missed',()=>{const r=log();food(r,'2026-12-23',1500);const M=D.build(r,'2026-12-26');A.equal(M.st('2026-12-24'),'?');A.equal(D.stats(M,'2026-12-21','2026-12-27').un,3)});
test('the calorie goal moves in small steps, only after a week that got close',()=>{const r=log();week(r,'2026-12-28',1600);week(r,'2027-01-04',1700);week(r,'2027-01-11',1500);week(r,'2027-01-18',1900,3);week(r,'2027-01-25',1900);
 A.deepEqual(D.build(r,'2027-02-01').targets.map(t=>t.k),[null,1750,1900,1900,1900,2050])});
test('the goal holds when weight already rises fast enough',()=>{const r=log();week(r,'2026-12-28',2000);week(r,'2027-01-04',2000);[64,64.3,64.7,65,65.4,65.7].forEach((k,i)=>weigh(r,D.add('2026-12-28',i*2+1),k));const M=D.build(r,'2027-01-11');A.equal(M.targets[2].k,M.targets[1].k);A.match(M.targets[2].why,/so it stayed the same/)});
test('the goal never passes its limit by itself',()=>{const r=log();week(r,'2026-12-28',3300,70);A.equal(D.build(r,'2027-03-08').target('2027-03-08'),3200)});
test('a new calorie goal leaves earlier weeks as they were',()=>{const r=log();week(r,'2027-01-04',1900,56);const k=c=>{r.config.set('main',c);return D.build(r,'2027-02-28').targets.map(x=>x.k)};
 const a=k({targets:[{m:'2027-01-18',k:2200}]}),b=k({targets:[{m:'2027-01-18',k:2200},{m:'2027-02-15',k:2800}]});A.deepEqual(a.slice(0,6),b.slice(0,6));A.equal(b[6],2800)});
test('a new gym goal leaves earlier weeks as they were',()=>{const c={gym:[{m:'2027-02-01',n:3},{m:'2027-03-01',n:5}]};A.deepEqual(['2027-02-03','2027-02-28','2027-03-01'].map(d=>D.trainGoal(d,c)),[3,3,5]);A.equal(D.trainGoal('2027-02-03',{gym:'x'}),3)});
test('no weight goal yet: nothing is judged against one',()=>{const old=PROFILE.goal;PROFILE.goal={kg:null,by:null};try{const r=log();for(let i=0;i<20;i++)weigh(r,D.add('2026-12-01',i),64+i*.03);const M=D.build(r,'2026-12-21');A.equal(M.goal.kg,null);A.equal(D.need(M),null);A.equal(D.path(M),null);A.equal(D.pathText(null),'')}finally{PROFILE.goal=old}});
test('typing mistakes in weights are caught',()=>{const r=log();let M=D.build(r,'2026-12-23');A.equal(D.checkWeight(M,'64,2','2026-12-23').ok,64.2);A.equal(D.rd(D.checkWeight(M,'141','2026-12-23').alt),64);A(D.checkWeight(M,'95','2026-12-23').text);A(D.checkWeight(M,'abc','2026-12-23').bad);weigh(r,'2026-12-23',64.2);M=D.build(r,'2026-12-24');A.equal(D.checkWeight(M,'65kg','2026-12-24').ok,65);A.equal(D.checkWeight(M,'69','2026-12-24').kg,69)});
test('"500 kcal 30g protein" needs no estimate',()=>{A.deepEqual(D.explicit('shake 1,500 kcal 30g protein'),{k:1500,p:30});A.equal(D.explicit('2 eggs'),null)});
test('an estimate is checked before it is saved',()=>{const e=D.readEstimate({items:[{name:'<b>x',kcal:300,protein:10}],low:500,high:100},true);A(e.lo<e.k&&e.hi>e.k);A.equal(D.readEstimate({items:[]}).st,'none');A.throws(()=>D.readEstimate({}));A.throws(()=>D.readEstimate({items:[{name:'a',kcal:'lots'}]}))});
test('damaged records are ignored',()=>{const r=log();r.foods.set('a',{d:'nope',k:5});r.foods.set('b',null);r.weights.set('c',{d:'2026-12-23',kg:'x'});r.days.set('2026-12-23',{t:'Z'});r.nights.set('2026-12-23',{r:'<b>',w:'x'});const e=D.build(r,'2026-12-23').get('2026-12-23');A.equal(e.k,null);A.equal(e.t,null);A.equal(e.r,null)});
test('a night is in only when all four numbers are there',()=>{const r=log(),d='2026-12-23';r.nights.set(d,{s:8,r:null,h:1,b:50});A(!D.nightIn(r,d));r.nights.set(d,{s:8,r:0,h:100,b:50});A(D.nightIn(r,d))});
test('a night is in when it has the numbers that device sends',()=>{const r=log(),d='2026-12-23';r.nights.set(d,{s:7,h:50,b:55});A(D.nightIn(r,d,'shb'));A(!D.nightIn(r,d,'srhb'));A(!D.nightIn(r,d))});
test('numbers that don’t fit the format are left out and named',()=>{const f=(x,t='2026-12-31')=>D.nightFaults(x,t);A.deepEqual(f({'2026-12-23':{s:7.4,r:61,z:null,h:58,b:55,nd:8,w:[]}}),[]);
 A.match(f({'2026-12-23':{s:412}})[0],/Sleep on .*23.* came as 412. It should be hours/);A.match(f({'2026-12-22':{s:400},'2026-12-23':{s:412}})[0],/and 1 more like it/);A.match(f({'2026-12-23':{s:'7.4'}})[0],/came as "7.4"/);
 A.match(f({'23/12/2026':{s:7}})[0],/isn’t a date/);A.match(f({'2027-02-01':{s:7}})[0],/still to come/);A.match(f({'2026-12-23':{hrv:50}})[0],/“hrv” isn’t part/);
 A.match(f(Object.fromEntries([1,2,3,4,5].map(i=>['2026-12-0'+i,{r:.6}])))[0],/never above 1/);A.deepEqual(D.tidyNight({s:412,r:60,x:1}),{s:null,r:60,z:null,h:null,b:null,nd:null,w:[]})});
test('typed hours of sleep are read the way people write them',()=>{for(const [t,m,w] of [['7.5','',7.5],['7,5','',7.5],['7:30','',7.5],['7h 30m','',7.5],['7','30',7.5],['7','',7],['','45',.75],['10h','',10]])A.equal(D.readHours(t,m),w,t+'|'+m);for(const [t,m] of [['',''],['730',''],['7.5','30'],['17',''],['0',''],['7','60'],['abc',''],['-7','']])A.equal(D.readHours(t,m),null,t+'|'+m)});
test('only weightlifting counts as possible training',()=>{for(const n of ['weightlifting','Weight Lifting','strength_trainer'])A(D.isLift({n}),n);for(const n of ['activity','soccer','powerwalking',null])A(!D.isLift({n}),String(n))});
test('sleep reads as people say it',()=>{A.equal(D.hm(6.4166),'6h 25m');A.equal(D.gap(.5),'30 min')});
test('a new protein goal leaves earlier weeks as they were',()=>{const r=log(),g=(c,d)=>{r.config.set('main',c);return D.build(r,'2027-01-13').protein(d)};
 A.equal(g({},'2027-01-13'),PROFILE.proteinMin);const c={protein:[{m:'2027-01-11',g:110}]};A.equal(g(c,'2027-01-10'),PROFILE.proteinMin);A.equal(g(c,'2027-01-11'),110);A.equal(g(c,'2027-01-13'),110);
 A.equal(g({protein:[{m:'x',g:90},null,{m:'2027-01-11',g:'a'},{m:'2027-01-11',g:5}]},'2027-01-13'),PROFILE.proteinMin);A.equal(g({protein:'no'},'2027-01-13'),PROFILE.proteinMin);
 week(r,'2027-01-04',2000);week(r,'2027-01-11',2000);r.config.set('main',{protein:[{m:'2027-01-11',g:399}]});const M=D.build(r,'2027-01-18');A.equal(D.stats(M,'2027-01-11','2027-01-17').pOK,0)});
test('pounds: every value typed comes back the same',()=>{const r=log();r.config.set('main',{unit:'lb'});D.build(r,'2026-12-23');for(let i=600;i<4000;i++)A.equal(D.wn(D.toKg(i/10)),i/10);A.equal(D.wtu(70),'154.3 lb');A.equal(D.goalText(D.toKg(155)),'155 lb');D.build(log(),'2026-12-23')});
test('pounds: typing mistakes are caught the other way round',()=>{const r=log();weigh(r,'2026-12-20',68);r.config.set('main',{unit:'lb'});const M=D.build(r,'2026-12-23'),c=v=>D.checkWeight(M,v,'2026-12-23');try{
 A.equal(c('150').ok,68.039);A.equal(c('150 lbs').ok,68.039);A.equal(c('68 kg').ok,68);const k=c('68');A.equal(k.alt,68);A.match(k.text,/68\.0 looks like kilograms\. That is 149\.9 lb/);A.equal(k.typed,'68');A.match(c('180').text,/180\.0 lb is 30\.1 lb above/);A.match(c('9').bad,/in lb, such as/)}finally{D.build(log(),'2026-12-23')}
 const s=log();weigh(s,'2026-12-20',50);s.config.set('main',{unit:'lb'});const S=D.checkWeight(D.build(s,'2026-12-23'),'50','2026-12-23');A.equal(S.alt,50);A.equal(S.kg,0);D.build(log(),'2026-12-23')});
test('switching to pounds changes only how weight is written',()=>{const mk=u=>{const r=log();week(r,'2026-12-07',2000,64);week(r,'2026-12-14',2100,64.4);for(const [d,k] of [['2026-12-07',64],['2026-12-09',64.1],['2026-12-11',64.2],['2026-12-14',64.4],['2026-12-16',64.5],['2026-12-18',64.6]])weigh(r,d,k);r.config.set('main',{unit:u});const M=D.build(r,'2026-12-23');return {k:M.targets.map(x=>x.k),p:D.pace(M),t:D.weekText(M,'2026-12-14').join(' ')}};
 const a=mk('kg'),b=mk('lb');D.build(log(),'2026-12-23');A.deepEqual(a.k,b.k);A.equal(a.p,b.p);A.match(a.t,/ kg/);A(!/ lb/.test(a.t));A.match(b.t,/ lb/);A(!/ kg/.test(b.t));A.equal(D.unit(),'kg')});

/* ---- Losing ---- */
const lose=(kg=74)=>({plans:[{m:'2026-12-28',a:'lose'}],goal:{kg,by:'2027-08-30',a:'lose'}}),W0='2026-12-28',W1='2027-01-04',W2='2027-01-11',W3='2027-01-18',W4='2027-01-25';
const losing=(k,kgs,cfg=lose())=>{const r=log();r.config.set('main',cfg);k.forEach((x,i)=>week(r,D.add(W0,7*i),x));kgs.forEach(([d,x])=>weigh(r,d,x));return r};
const line=(from,perWeek,weeks=4)=>[...Array(weeks*2)].map((_,i)=>{const n=Math.floor(i/2)*7+(i%2?3:0);return [D.add(W0,n),from+perWeek*n/7]});
test('losing: the goal starts a little under the average and only drops when weigh-ins show it is needed',()=>{
 let M=D.build(losing([2300,2050,2050,2050],line(82,0)),W4);A.equal(M.target(W0),null);A.equal(M.target(W1),2050);A.equal(M.target(W2),2050,'changed a week ago');A.match(M.targets[2].why,/every second week/);A.equal(M.target(W3),1950);A.equal(M.target(W4),1950);
 M=D.build(losing([2300,2050,2050,2050],line(82,-.4)),W4);A.equal(M.target(W4),2050);A.match(M.targets.at(-1).why,/so it stayed the same/);
 M=D.build(losing([2300,2050,2050],[]),W3);A.equal(M.target(W3),2050,'no weigh-ins, no change')});
test('losing: too fast raises the goal, eating far too little never lowers it',()=>{
 let M=D.build(losing([2300,2050,2050],line(82,-1.2)),W3);A.deepEqual([W1,W2,W3].map(M.target),[2050,2200,2200]);A.match(M.targets[2].why,/is fast\. It went up 150/);A.match(M.targets[3].why,/went up a week ago/);
 M=D.build(losing([2300,1200,1200],line(82,0)),W3);A.equal(M.target(W3),2050);A.match(M.targets.at(-1).why,/well under/)});
test('losing: the goal never passes its floor by itself',()=>{const M=D.build(losing(Array(9).fill(1650),line(60,0,9),lose(55)),'2027-03-01');for(const t of M.targets)A(t.k==null||t.k>=D.MIN_K);A.equal(M.targets.at(-1).k,1500);A.equal(D.MIN_K,1500)});
test('losing: a day counts between 80% of the goal and the goal, once it is over',()=>{
 const r=losing([2300],[]);for(const [d,k] of [['2027-01-04',2050],['2027-01-05',2060],['2027-01-06',1650],['2027-01-07',900],['2027-01-08',1800]])food(r,d,k);
 const M=D.build(r,'2027-01-08');A.deepEqual(D.range('2027-01-04','2027-01-08').map(M.met),[true,false,true,false,false]);A.equal(D.build(r,'2027-01-09').met('2027-01-08'),true);A.equal(D.catchUp(M,W1),null)});
test('losing: sentences say over or well under, never short',()=>{const s=k=>{const r=losing([2300,k],[]);return D.plain(D.weekLead(D.build(r,W2),W1))};A.match(s(2300),/250 kcal a day over goal/);A.match(s(1200),/well under goal/);A.match(s(1950),/reached its goal, averaging 1,950 kcal/)});
test('losing: ahead of the path means lighter than the path',()=>{const M=D.build(losing([2000,2000,2000],line(82,-1)),W3),q=D.path(M);A(q.off>0);A.match(D.pathText(q),/ahead of/);A.match(D.pathText(D.path(D.build(losing([2000,2000,2000],line(82,.5)),W3))),/behind/)});
test('losing: reaching the goal stops it, and it goes back up if weight keeps falling',()=>{let M=D.build(losing([2300,2050,2050],line(74,0)),W3);A.equal(M.target(W3),2050);A.match(M.targets.at(-1).why,/at your weight goal/);M=D.build(losing([2300,2050,2050],line(74,-.4)),W2);A.equal(M.target(W2),2200)});
test('switching between losing and gaining leaves earlier weeks as they were',()=>{
 const r=log();r.config.set('main',{goal:{kg:70,by:'2027-08-30'}});[2000,2100,2250,2300].forEach((k,i)=>week(r,D.add(W0,7*i),k));line(64,.35).forEach(([d,x])=>weigh(r,d,x));
 const a=D.build(r,W4),before=a.targets.filter(t=>t.m<W4),green=D.range(W0,D.add(W4,-1)).map(a.met);
 r.config.set('main',{goal:{kg:70,by:'2027-08-30'},plans:[{m:W4,a:'lose'}]});const b=D.build(r,W4);
 A.deepEqual(b.targets.filter(t=>t.m<W4),before);A.deepEqual(D.range(W0,D.add(W4,-1)).map(b.met),green);A.equal(b.goal.kg,null);A.equal(b.target(W4),2050);A(!b.loseAt(W3)&&b.loseAt(W4))});
test('losing: pounds change only how weight is written',()=>{const f=u=>{const M=D.build(losing([2300,2050,2050],line(82,-1.2),{...lose(),unit:u}),W3);return [M.targets.map(t=>t.k),M.targets.at(-1).why]},a=f('kg'),b=f('lb');D.build(log(),'2026-12-23');A.deepEqual(a[0],b[0]);A.match(a[1],/1\.2\d* kg/);A.match(b[1],/2\.6\d* lb/)});

test('a sleep number that was never saved is left out',()=>{const f=n=>{const r=log();for(let i=0;i<7;i++)r.nights.set(D.add('2026-12-14',i),n);return D.build(r,'2026-12-23')};
 A.deepEqual(f({s:7.5}).mets,['s']);A.deepEqual(f({s:7,h:50,b:55}).mets,['s','h','b']);A.deepEqual(f({s:7,r:60,h:50,b:55}).mets,['r','s','h','b']);A.deepEqual(D.build(log(),'2026-12-23').mets.length,4);
 const say=n=>D.weekText(f(n),'2026-12-14').join(' ');A.match(say({s:7.5}),/Sleep averaged 7h 30m\./);A.match(say({s:7,h:50,b:55}),/Sleep averaged 7h 0m, HRV 50 ms and resting HR 55 bpm\./);A(!/NaN|null|0%/.test(say({s:7.5})))});
test('sleep is off until it is turned on or a night is saved, and turning it off keeps the nights',()=>{const r=log(),d='2026-12-22';food(r,d,1500);const b=()=>D.build(r,'2026-12-23');A.equal(b().sleep,false);
 r.config.set('main',{sleep:true});A.equal(b().sleep,true);A.equal(b().nights,false);
 r.config.delete('main');r.nights.set(d,{s:7});A.equal(b().nights,true);A.equal(b().get(d).s,7);
 r.config.set('main',{sleep:false});A.equal(b().nights,false);A.equal(b().get(d).s,null);A.equal(D.stats(b(),d,d).s,null);A.equal(r.nights.size,1)});

/* ---- Limits that fit the person ---- */
test('too fast depends on body weight, up to 0.9 kg a week',()=>{
 A.deepEqual([50,60,82,90,140].map(x=>D.rd(D.maxPace(x),2)),[.5,.6,.82,.9,.9]);
 const at=(from,p)=>D.build(losing([2300,2050,2050],line(from,p),lose(from-10)),W3).targets[2].why;
 A.match(at(60,-.7),/is fast/);A.doesNotMatch(at(82,-.7),/is fast/);A.match(at(140,-1),/is fast/)});
test('losing: the lowest goal can be set, from that week on, and never under 1,200',()=>{
 const cfg={...lose(55),floors:[{m:W3,k:1800}]},M=D.build(losing(Array(9).fill(1650),line(60,0,9),cfg),'2027-03-01');
 A.ok(M.target(W2)<1800);A.equal(M.target(W3),1800);for(const t of M.targets)if(t.m>=W3)A.ok(t.k>=1800);A.match(M.targets.find(t=>t.m===W3).why,/lowest goal to 1,800/);
 A.deepEqual([[],[{m:W1,k:1300}],[{m:W1,k:1300},{m:W2,k:0}],[{m:W1,k:300}],[{m:W1,k:'x'}],'x'].map(floors=>D.floorAt(W3,{floors})),[1500,1300,1500,1200,1500,1500])});
test('recaps show weights in the chosen unit, whichever they were written in',()=>{
 const r=log();r.config.set('main',{unit:'lb'});D.build(r,W1);
 A.equal(D.inText('Weight averaged 70.4 kg, 0.5 kg below. From 70 to 71 kg.'),'Weight averaged 155.2 lb, 1.1 lb below. From 154.3 to 156.5 lb.');A.equal(D.inText('155.2 lb, 85 g protein, 2,100 kcal, 3 days'),'155.2 lb, 85 g protein, 2,100 kcal, 3 days');
 r.config.set('main',{});D.build(r,W1);A.equal(D.inText('155.2 lbs and 2 pounds'),'70.4 kg and 0.9 kg')});
/* The makers' levels, from their help pages (December 2026). A wrong edge here would label someone's morning wrongly. */
test('each device uses its maker\u2019s names and levels',()=>{const at=(n,q,v)=>{PROFILE.sleepFrom=n;const x=Device.now()[q];return x.n+' '+Device.level(x,v)?.[1]};
 for(const [n,q,v,want] of [['WHOOP','r',67,'Recovery Sufficient'],['WHOOP','r',66,'Recovery Adequate'],['WHOOP','r',33,'Recovery Low'],['Garmin','r',95,'Training Readiness Prime'],['Garmin','r',94,'Training Readiness High'],['Garmin','r',74,'Training Readiness Moderate'],['Garmin','r',49,'Training Readiness Low'],['Garmin','r',24,'Training Readiness Poor'],['Garmin','z',79,'Sleep Score Fair'],
  ['Oura','r',85,'Readiness Optimal'],['Oura','r',69,'Readiness Fair'],['Oura','z',59,'Sleep Score Pay Attention'],['Fitbit or Pixel Watch','r',65,'Readiness High'],['Fitbit or Pixel Watch','r',29,'Readiness Low'],['Fitbit or Pixel Watch','z',90,'Sleep Score Excellent'],
  ['Samsung Galaxy Watch','r',86,'Energy Score Excellent'],['Samsung Galaxy Watch','r',75,'Energy Score Fair'],['Samsung Galaxy Watch','r',60,'Energy Score Needs attention'],['Samsung Galaxy Watch','z',90,'Sleep Score undefined'],['Apple Watch','z',96,'Sleep Score Very High'],['Apple Watch','z',80,'Sleep Score OK'],['Apple Watch','z',40,'Sleep Score Very Low']])A.equal(at(n,q,v),want);
 A.equal(DEVICE['Apple Watch'].r,undefined);
 for(const n in DEVICE){PROFILE.sleepFrom=n;const z=Device.zones();A.equal(z[0][1],100);A.equal(z[2][0],0);A.equal(z[0][0],z[1][1]);A.equal(z[1][0],z[2][1])}delete PROFILE.sleepFrom});
/* Text sits straight on the background, so no hour may make it too bright: gray text needs 3 to 1 as a headline. */
test('the background stays dark enough for text at every hour',()=>{const L=p=>{const f=p.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 for(const [a,xe] of [[1.7,.56],[.5,.8]])for(let h=0;h<24;h+=.5){const f=Daylight.light(h,a);let m=0;for(let x=.03;x<xe;x+=.02)for(let y=.06;y<.27;y+=.02)m=Math.max(m,L(f(x,y)));A((L([162,162,170])+.05)/(m+.05)>=3.5,`hour ${h}, shape ${a}`)}});
test('an entry counts portions without losing the size of one',()=>{const x={t:'Soup',k:95,p:3,lo:80,hi:120,st:'ok'};let y=x;for(const s of ['-','+','+','h','-','h'])y=D.setQty(y,D.stepQty(D.qty(y),s));
 A.deepEqual([D.qty(y),y.k,y.p,Math.round(y.lo),Math.round(y.hi)],[1,95,3,80,120]);A.equal(D.setQty(x,2.5).k,238);
 A.deepEqual(['-','+','h'].map(s=>D.stepQty(.5,s)),[.5,1,1]);A.deepEqual(['-','+','h'].map(s=>D.stepQty(2.5,s)),[1.5,3.5,2]);A.deepEqual([.5,1,1.5,3,12].map(D.count),['½','1','1½','3','12']);
 /* Numbers typed by hand later are for all portions. */
 A.equal(D.one({...D.setQty(x,2),k:300}).k,150);A.equal(D.roomFor({k:2500,p:1},2),true);A.equal(D.roomFor({k:2500,p:1},3),false)});
test('repeating a doubled food copies one portion',()=>{const r=log();r.foods.set('a',{d:'2026-12-01',t:'Iced Latte',k:400,p:2,mul:2,st:'ok',at:5});const k=D.known(r,'iced latte');A.equal(k.k,200);A.equal(D.qty(k),1);
 A.equal(D.already(r,'2026-12-01','iced  latte').id,'a');A.equal(D.already(r,'2026-12-02','iced latte'),null);A.equal(D.already(r,'2026-12-01','large iced latte'),null)});
test('the same food typed a little differently counts as the same',()=>{const r=log();r.foods.set('a',{d:'2026-12-01',t:'200ml iced latte',n:'Iced latte',a:'200 ml',k:110,p:1,st:'ok',at:5});const same=t=>!!D.already(r,'2026-12-01',t);
 for(const t of ['200 ml iced latte','1 iced latte 200 ml','an Iced Latte, 200ml','one 200 ml iced latte'])A(same(t),t);for(const t of ['iced latte','300 ml iced latte','200 ml latte','2 200 ml iced latte','large 200 ml iced latte','200 ml iced latte no sugar'])A(!same(t),t);
 const apart=(a,b)=>{const q=log();q.foods.set('a',{d:'2026-12-01',t:a,k:1,st:'ok'});A(!D.already(q,'2026-12-01',b),a+' / '+b)};
 apart('2 eggs 3 toast','3 eggs 2 toast');apart('coffee with sugar no milk','coffee with milk no sugar');apart('small fries large coke','large fries small coke');apart('milk','1% milk');apart('2% milk','1% milk');apart('1/2 banana','banana');
 A.equal(D.twin(r,'Iced latte','200ml','b','2026-12-01').id,'a');A.equal(D.twin(r,'Iced latte','200 ml','b','2026-12-02'),null);A.equal(D.twin(r,'Iced latte','200 ml','b').id,'a');A.equal(D.twin(r,'Iced latte','300 ml','b'),null);A.equal(D.twin(r,'Iced latte',null,'b'),null);A.equal(D.twin(r,'Iced latte','200 ml','a'),null)});

/* The recaps: two groups of days, a clear difference, or nothing at all. */
const recapLog=()=>{const r=log(),put=(d,t,k,p,kd)=>r.foods.set('g'+r.foods.size,{d,t,n:t,k,p,kd,st:'ok',at:1,items:[]});
 for(const [i,main,extra] of [[0,50,20],[1,20,20],[2,30,20],[3,20,15]]){const d=D.add('2026-12-07',i);put(d,'Rice bowl '+i,700+i*50,main,'meal');put(d,'Yogurt',300,extra,'snack')}return r};
const M7='2026-12-07',ymd=n=>D.add(M7,n),wk7=(r,today='2026-12-16')=>Recap.weekly(D.build(r,today),M7);
/* Four weeks: trail mix on weekdays only, a shake on training days, short nights on Tuesday and Thursday. */
const monthLog=(cfg={})=>{const r=log(),put=(d,t,k,p,kd)=>r.foods.set('g'+r.foods.size,{d,t,n:t,k,p,kd,st:'ok',at:1,items:[]});r.config.set('main',{sleep:true,...cfg});
 for(const d of D.range('2026-12-28','2027-01-31')){const w=D.dow(d),i=D.diff(d,'2026-12-28'),T=[0,2,4].includes(w),short=[1,3].includes(w);put(d,'Rice bowl',1500+i%3*20,50,'meal');if(w<5)put(d,'Trail mix',500,10,'snack');if(T)put(d,'Protein shake',200,30,'shake');
  r.days.set(d,{t:T?i>13&&i<21&&w===4?'M':'T':'R'});r.nights.set(d,{s:short?6:8.2,r:short?45+i%4:80+i%5});if(i%2)weigh(r,d,64+i*.03)}return r};
test('recap: one insight for each topic, in order, and only what the log shows',()=>{const w=Recap.weekly(D.build(monthLog(),'2027-02-01'),'2027-01-04');A.deepEqual(w.l.map(x=>x.topic.replace(/ for .*/,'')).filter(t=>t!=='Weight'),['Training','Food','Your one thing'].slice(0,w.l.some(x=>x.key==='step')?3:2));A.equal(w.few,false);
 A.equal(w.l.find(x=>x.key==='training').title,'Goal met, with 3 sessions');A(!w.l.some(x=>/recover|slept/i.test(x.title)));for(const x of w.l)for(const q of x.rows)A.notEqual(q.a,q.b);
 const e=wk7(log());A.equal(e.l.length,0);A.equal(e.few,true)});
test('recap: days alike say nothing, days with more food are never the finding, and a late entry changes the numbers',()=>{const r=log();week(r,M7,2000);A.equal(wk7(r).l.filter(x=>x.topic==='Food').length,0);
 A(!JSON.stringify(wk7(recapLog())).includes('ighest days'));const q=monthLog(),f=()=>JSON.stringify(Recap.weekly(D.build(q,'2027-02-01'),'2027-01-04').l),a=f();q.foods.set('late',{d:'2027-01-09',t:'Tofu',n:'Tofu',kd:'meal',k:900,p:60,st:'ok',at:9,items:[]});A.notEqual(f(),a)});
test('recap: one snack short uses a snack from the log, and never shows while losing',()=>{const mk=(cfg,snack,under)=>{const r=log(),put=(d,t,kd,k)=>r.foods.set('x'+r.foods.size,{d,t,n:t,kd,k,p:40,st:'ok',at:1,items:[]});r.config.set('main',cfg);
  for(const d of D.range('2026-11-16','2026-12-06'))put(d,'Pasta','meal',2000);const T=D.build(r,'2026-12-16').target(M7);for(let i=0;i<7;i++){put(ymd(i),'Pasta','meal',T-under-snack);put(ymd(i),'Trail mix','snack',snack)}
  const M=D.build(r,'2026-12-16');return {T:M.target(M7),x:Recap.food(M,M7,ymd(6),true).find(x=>x.key==='short')}},{T,x}=mk({},300,200);
 A(T>0);A.equal(x.title,'You were one snack short of your goal on 7 days');A.match(x.tip,/Trail mix has about 300 kcal/);A.deepEqual([x.rows[0].va,x.rows[0].vb],[T,T-200]);
 for(const y of [mk({plans:[{m:'2026-11-16',a:'lose'}],goal:{kg:60,by:'2027-06-30',a:'lose'}},300,200),mk({},300,500),mk({},300,0)])A.equal(y.x,undefined)});
test('recap: training is yes or no, and open days are never called missed',()=>{const t=(s,g)=>{const r=log();food(r,M7,2000);if(g!=null)r.config.set('main',{train:g});[...s].forEach((c,i)=>c!=='-'&&r.days.set(ymd(i),{t:c}));return Recap.training(D.build(r,'2026-12-16'),M7)?.title};
 A.equal(t('TRTRTRR'),'Goal met, with 3 sessions');A.equal(t('TRTRTTR'),'1 session more than your goal of 3');A.equal(t('TRTRMRR'),'1 session short of your goal of 3');A.equal(t('RRRRRRR'),'Planned rest, so nothing missed');A.match(t('TRTR--R'),/2\/3 sessions, with 2 days not answered/);A.match(t('-------'),/not answered/)});
test('recap: the month counts its own days, and opens once it is over',()=>{const r=monthLog({goal:{kg:70,by:'2027-06-30'}}),M=D.build(r,'2027-02-01'),x=Recap.monthly(M,'2027-01');A.equal(Recap.has(M,'2027-01'),true);A.equal(Recap.has(D.build(r,'2027-01-31'),'2027-01'),false);
 A.deepEqual(x.train.weeks.map(w=>w.a+' '+w.z.slice(8)),['2027-01-01 03','2027-01-04 10','2027-01-11 17','2027-01-18 24','2027-01-25 31']);A.equal(x.train.title,'Yes, 12 sessions');A.deepEqual(x.train.weeks.map(w=>w.say),['1 session','3/3','2/3','3/3','3/3']);A.deepEqual(x.train.weeks.map(w=>w.st),['part','met','short','met','met']);
 A.match(x.work.title,/slower than planned/);A.equal(x.work.facts[0][0],'Gained');A.match(x.work.facts[2][0],/^Under your goal of [\d,]+$/);A.equal(x.l.length,3);A.equal(x.thing.t,'Eat 2,150 kcal on weekends'.replace('2,150',D.F(M.target('2027-01-31'))))});
test('recap: too few weigh-ins never say if it is working',()=>{const r=monthLog({goal:{kg:70,by:'2027-06-30'}});r.weights.clear();weigh(r,'2027-01-05',64);weigh(r,'2027-01-25',66);const x=Recap.monthly(D.build(r,'2027-02-01'),'2027-01');A.equal(x.work.title,'Too early to tell');A.equal(x.thing.t,'Weigh in 3 mornings a week')});
test('recap: gaining never treats more food as a problem, and losing never asks for more',()=>{const all=(cfg)=>{const M=D.build(monthLog(cfg),'2027-02-01');return JSON.stringify([Recap.monthly(M,'2027-01'),...['2027-01-04','2027-01-11','2027-01-18'].map(m=>Recap.weekly(M,m))])};
 A(!/over (your|both|the) goal/i.test(all({})));A(!/extra snack|filling snack|adds calories|on a low day|day you’re behind|Eat [\d,]+ kcal/.test(all({plans:[{m:'2026-12-01',a:'lose'}],goal:{kg:60,by:'2027-06-30',a:'lose'}})))});
test('suggested foods: only complete ones are shown',()=>{A.deepEqual(Recap.next({next:[{name:'Milk',kcal:150,protein:8},{name:'',kcal:9},{name:'X'},null,{name:3,kcal:5}]}),[{n:'Milk',k:150,p:8}]);for(const x of [null,1,{},{next:'x'}])A.deepEqual(Recap.next(x),[])});
test('kinds: shares add up to 100, and a kind chosen by hand wins',()=>{for(const v of [[1,1,1,0],[5,3,2,1],[0,0,7,0],[333,333,334,1]])A.equal(D.shares(v).reduce((a,b)=>a+b),100);A.deepEqual(D.shares([0,0]),[0,0]);
 const r=recapLog(),k=()=>D.build(r,'2026-12-16').kind({t:'Yogurt',n:'Yogurt'});A.equal(k(),'snack');r.config.set('kinds',{list:[{n:'yogurt',k:'sweet'},null,{n:'x',k:'nope'}]});A.equal(k(),'sweet')});
test('ahead or behind plan reads the latest weigh-in, and the sign follows the plan',()=>{A.deepEqual(D.gapTo(64.5,64),{off:.5,gap:'0.5 kg'});A.equal(D.gapTo(64.5,64,-1).off,-.5);A.equal(D.gapTo(64.1,64).off,0)});
test('the usual range and its word agree with the rounded numbers shown',()=>{const u={m:60,sd:4.6};A.deepEqual([D.band(u,65).out,D.band(u,66).out,D.band(u,55).out,D.band(u,54).out],[0,1,0,-1])});
test('far off is twice the usual range, and at least a tenth of the usual number',()=>{const u={m:120,sd:20},f=v=>D.band(u,v).far;A.deepEqual([f(80),f(79),f(160),f(161)],[false,true,false,true]);const k={m:57,sd:1};A.deepEqual([D.band(k,60).out,D.band(k,60).far,D.band(k,63).far],[1,false,true])});
test('this week’s headline follows the Food card from the first finished day',()=>{const f=(k,n,today,start=1700)=>{const r=log();week(r,'2027-01-04',start);week(r,'2027-01-11',k,n);const M=D.build(r,today);return [D.plain(D.weekLead(M,'2027-01-11')),M.target('2027-01-11')]};
 A.equal(f(1800,1,'2027-01-11')[0],'The week’s average starts tomorrow.');let [t,T]=f(1800,1,'2027-01-12');A.equal(t,`Food was ${T-1800} kcal under goal on Monday.`);A.equal(f(2600,1,'2027-01-12')[0],'Food reached its goal on Monday, with 2,600 kcal.');
 [t,T]=f(1800,2,'2027-01-13');A.equal(t,`Food is ${T-1800} kcal a day under goal so far.`);A.equal(f(2600,2,'2027-01-13')[0],'Food is above goal so far, averaging 2,600 kcal a day.');A.equal(f(1800,2,'2027-01-20')[0],'Food was logged on 2 days this week.')});
test('losing: one finished day says over, reached or well under, never praise for too little',()=>{const f=k=>{const r=losing([2300],[]);food(r,W2,k);return D.plain(D.weekLead(D.build(r,D.add(W2,1)),W2))};const T=D.build(losing([2300],[]),W2).target(W2);
 A.equal(f(T+200),'Food was 200 kcal over goal on Monday.');A.match(f(T-50),/^Food reached its goal on Monday/);A.match(f(900),/^Food was well under goal on Monday, with 900 kcal/)});
test('a night better than usual counts in the month, a worse one does not',()=>{for(const [q,up,down] of [['h',90,30],['b',40,75]]){const r=log();for(const d of D.range('2026-06-01','2026-12-10'))night(r,d,{s:7.5,r:60,h:60+D.dow(d)%3,b:55+D.dow(d)%3,...(d==='2026-12-03'||d==='2026-12-05'?{[q]:up}:d==='2026-12-08'?{[q]:down}:{})});const M=D.build(r,'2026-12-10'),ds=D.monthDays('2026-12'),t=D.nightLead(M,q,ds,D.usualMonth(M,q,'2026-12'));A.match(t,/usual or better on .*9\/10 nights/);A.match(t,/your usual range once/)}});
test('the usual range of a month comes from the six months before it',()=>{const r=log();for(const d of D.range('2026-06-01','2026-12-31'))night(r,d,{s:7.5,r:60,h:d<'2026-12'?60+D.dow(d)%3:40,b:55});const M=D.build(r,'2027-01-02'),u=D.usualMonth(M,'h','2026-12');A.ok(u.m>60&&u.n===D.diff('2026-12-01','2026-06-01'));A.equal(D.usualMonth(M,'h','2026-06').n,30)});
test('a change over the month needs weigh-ins on six days',()=>{const r=log();[1,5,9,13,18].forEach((n,i)=>weigh(r,D.add('2026-12-01',n),64+i*.1));A.equal(Recap.gained(D.build(r,'2026-12-31'),'2026-12-01','2026-12-31').ok,false);weigh(r,'2026-12-28',64.6);A.equal(Recap.gained(D.build(r,'2026-12-31'),'2026-12-01','2026-12-31').ok,true)});
/* ---- The pages behind the Sleep and recovery card ---- */
const night=(r,d,x)=>r.nights.set(d,{at:1,...x}),plainOf=t=>D.plain(t),T0='2027-01-20';
/* 40 nights: h and b steady, sleep 7.5 h, training every other day. */
const steady=(over={})=>{const r=log();for(let i=40;i>=0;i--){const d=D.add(T0,-i);night(r,d,{s:7.5,r:70+(i%3),h:60+(i%3),b:55+(i%2),...(over[i]||{})});if(i)r.days.set(d,{t:i%2?'T':'R',at:1})}return D.build(r,T0)};
test('nights in a row outside the usual range are one stretch, and a missing night ends it',()=>{
 const u={m:60,sd:3},f=(v,q='h')=>D.outs(v,q,u).map(r=>[r.a,r.b,r.n,r.bad]);
 A.deepEqual(f([60,50,51,60,52]),[[1,2,2,true],[4,4,1,true]]);A.deepEqual(f([50,null,50]),[[0,0,1,true],[2,2,1,true]]);A.deepEqual(f([50,70]),[[0,0,1,true],[1,1,1,false]]);
 A.deepEqual(f([70,70],'b'),[[0,1,2,true]]);A.deepEqual(f([63,57]),[]);A.deepEqual(D.outs([1,2],'h',null),[])});
test('one night is compared with nights like it, and says when it is part of a bad stretch',()=>{
 A.match(plainOf(D.nightSay(steady(),'h',T0)),/^HRV was 60 ms, about the same as on similar nights, with 7\+ hours of sleep and training\.$/);
 A.match(plainOf(D.nightSay(steady({0:{h:80}}),'h',T0)),/19 ms higher than on similar nights, with 7\+ hours/);
 A.match(plainOf(D.nightSay(steady({0:{h:45},1:{h:45},2:{h:44}}),'h',T0)),/your third night in a row below your usual range/);
 A.match(plainOf(D.nightSay(steady({0:{b:75},1:{b:75}}),'b',T0)),/your second night in a row above/);
 A.match(plainOf(D.nightSay(steady({0:{s:5}}),'s',T0)),/You slept 5h 0m, 2h 30m less than on similar nights, after a training day/);
 const r=log();night(r,T0,{s:7,h:50});A.match(plainOf(D.nightSay(D.build(r,T0),'h',T0)),/A comparison shows after 5 nights/);A.equal(D.nightSay(D.build(log(),T0),'h',T0),'')});
test('a better night is marked good and a worse one bad, whichever way the number goes',()=>{const c=(o,q)=>/\[([ud])\|/.exec(D.nightSay(steady({0:o}),q,T0))?.[1];A.equal(c({r:95},'r'),'u');A.equal(c({r:30},'r'),'d');A.equal(c({h:45},'h'),'d');A.equal(c({b:49},'b'),'u');A.equal(c({b:70},'b'),'d');A.equal(c({s:9},'s'),'u');A.equal(c({},'h'),undefined);
 A.equal(D.similar(steady(),'h',T0).tag,'7+ h sleep, trained');A.equal(D.similar(steady({0:{s:5}}),'h',T0).tag,'trained')});
test('conditions are dropped one at a time when too few nights are alike',()=>{const M=steady({0:{s:5}});const k=D.similar(M,'h',T0);A.equal(k.how,'after a training day');A.ok(k.n>=5);A.equal(D.similar(steady(),'h',T0).how,'with 7+ hours of sleep and training')});
test('the week names the night that stands out, or says that none does',()=>{
 const m='2027-01-11',i=d=>D.diff(T0,d),low=i('2027-01-14');
 A.match(plainOf(D.weekNight(steady(),'h',m)),/HRV stayed about the same all week, 60 ms to 62 ms|HRV stayed about the same all week, 60 to 62 ms/);
 A.match(plainOf(D.weekNight(steady({[low]:{r:30,s:5}}),'r',m)),/Recovery was lowest on Thursday, 30%, after your shortest night/);
 A.match(plainOf(D.weekNight(steady({[low]:{h:40},[low-1]:{h:41}}),'h',m)),/below your usual range 2 nights in a row, from Thursday/);
 const r=log();A.equal(D.weekNight(D.build(r,T0),'s',m),'No nights were recorded this week.')});
test('missing sleep is counted only when every night has an estimate',()=>{
 const m='2027-01-11',nd={};for(let i=0;i<=40;i++)nd[i]={nd:7.5};const t=D.diff(T0,'2027-01-13');nd[t]={s:5,nd:8};
 A.match(plainOf(D.weekNight(steady(nd),'s',m)),/You missed 3h 0m of sleep on Tuesday night/);nd[t-1]={s:5};A.doesNotMatch(plainOf(D.weekNight(steady(nd),'s',m)),/missed/);
 A.match(plainOf(D.weekNight(steady(),'s',m)),/about the same all week, 7h 30m\.$/);nd[t]=nd[t-1]={nd:7.5};A.match(plainOf(D.weekNight(steady(nd),'s',m)),/nearly all the sleep you needed all week/)});
test('what goes with a better night: a clear gap counts, and chance counts as the same',()=>{
 const o={};for(let i=0;i<=40;i++)o[i]=i%4===0?{s:5.5,r:50,h:50}:{};const g=D.goesWith(steady(o),'r',T0),s=g.l.find(x=>x.n==='Sleep');A.ok(s.d>=20&&s.good&&!s.same);A.equal(g.top.n,'Sleep');
 A.equal(D.goesWith(steady(),'r',T0).l.find(x=>x.n==='Training').same,true);A.deepEqual(D.goesWith(D.build(log(),T0),'r',T0).l,[]);
 const b={};for(let i=0;i<=40;i++)b[i]=i%4===0?{s:5.5,b:70}:{};const x=D.goesWith(steady(b),'b',T0).l.find(x=>x.n==='Sleep');A.ok(x.d<0&&x.good)});
test('headlines never use the blue or red mark for their number',()=>{const css=require('fs').readFileSync(require('path').join(__dirname,'../app/style.css'),'utf8');A.doesNotMatch(css,/--blue/);A.match(css,/\.kg\{color:var\(--ink\)\}/)});
test('the Food page sentence covers the same days as its numbers',()=>{const eat=(n,k,...w)=>{const r=log();for(let i=1;i<=n;i++){const d=D.add('2027-01-21',-i);r.foods.set('f'+d,{d,t:'x',n:'x',k:k(i),p:80,st:'ok',items:[],at:1})}r.config.set('main',{goal:70,cal:2000});const M=D.build(r,'2027-01-21');M.target=()=>2000;return D.plain(D.foodLead(M,...w))};
 A.equal(eat(8,()=>2400),'You averaged 2,400 kcal a day so far, and reached your goal on 3/3 days.','this week');A.equal(eat(12,i=>i>3?2400:1000,'2027-01-11'),'You averaged 2,400 kcal a day, and reached your goal on 7/7 days.','a past week');A.equal(eat(40,i=>i<21?2000:9000,'2027-01-01','2027-01-31'),'You averaged 2,000 kcal a day so far, and reached your goal on 20/20 days.','a month');A.match(eat(8,()=>1500),/haven’t reached your goal yet/);A.match(eat(12,()=>1500,'2027-01-11'),/didn’t reach your goal\.$/);A.match(eat(1,()=>2000),/after 2 logged days/)});
test('the month’s comparisons cover six whole months, not more',()=>{const r=log();D.range(D.add(T0,-399),T0).forEach(d=>night(r,d,{s:7.5,r:60,h:50,b:55}));const g=D.goesWith(D.build(r,T0),'r',T0);const a=D.addMonth(T0.slice(0,7),-5)+'-01';A.equal(g.from,a);A.equal(g.n,D.diff(T0,a)+1)});
test('recap: a week of only planned rest is shown but not counted, and a mixed week is',()=>{
 const mk=p=>{const r=monthLog({goal:{kg:70,by:'2027-06-30'}});for(let i=0;i<7;i++){const d=D.add('2027-01-18',i),k=[...r.days].find(([,x])=>x.d===d)?.[0]??d;r.days.set(k,{...r.days.get(k),d,t:p[i]})}return Recap.monthly(D.build(r,'2027-02-01'),'2027-01').train};
 let t=mk('RRRRRRR');A.equal(t.title,'Yes, 9 sessions');A.equal(t.weeks.length,5);A.equal(t.weeks[3].say,'Rest');
 t=mk('TRRRRRR');A.equal(t.title,'10/12 sessions');A.equal(t.weeks[3].say,'1/3')});
const split=(marks,today='2027-01-01',n=3)=>{const r=log();r.config.set('main',{gym:[{m:'2026-06-01',n}]});for(const d of D.range('2026-06-01',today))food(r,d,2000);for(const d of D.range('2026-06-01',D.add(today,-1)))r.days.set(d,{t:marks.includes(d)?'T':'R'});return D.build(r,today)};
test('recap: weeks are cut at the ends of the month, so every day counts once',()=>{const M=split([],'2027-02-01');
 A.deepEqual(Recap.weeksOf(M,'2026-12').map(w=>w.a.slice(5)+' '+w.z.slice(5)),['12-01 12-06','12-07 12-13','12-14 12-20','12-21 12-27','12-28 12-31']);
 for(const mo of ['2026-08','2026-10','2026-11','2026-12','2027-01']){const ds=D.monthDays(mo),l=Recap.weeksOf(M,mo).flatMap(w=>D.range(w.a,w.z));A.equal(new Set(l).size,l.length,mo);A(l.every(d=>ds.includes(d)),mo);A.deepEqual(l,ds,mo+' has every day in a row')}
 A.equal(Recap.weeksOf(split([]),'2026-12').length,5,'the last part is there on the 1st')});
test('recap: the month counts every session, and any training days can reach it',()=>{const t=(l,mo='2026-12',today='2027-02-01',n=3)=>Recap.monthly(split(l,today,n),mo).train;
 /* Every set of three weekdays, in months of 28 to 31 days: keeping to it always reaches the goal, and skipping one session in December never adds one. */
 for(const mo of ['2026-08','2026-09','2026-12','2027-01','2027-02'])for(let a=0;a<5;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<7;c++){const l=D.monthDays(mo).filter(d=>[a,b,c].includes(D.dow(d))),x=t(l,mo,'2027-03-01');A.equal(x.goal,12,mo);A.equal(x.T,l.length);A.match(x.title,/^Yes, 1[2-5] sessions$/,mo+a+b+c)}
 const fri=D.monthDays('2026-12').filter(d=>D.dow(d)>3);A.equal(t(fri).title,'Yes, 12 sessions');A.equal(t(fri.slice(1)).title,'11/12 sessions');
 /* Sessions on the last days count in December, and the rows add up to the title. */
 const x=t([...fri.slice(1),'2026-12-30']);A.equal(x.title,'Yes, 12 sessions');A.equal(x.weeks.reduce((n,w)=>n+w.S.T,0),12);A.equal(x.q,'Did you reach 12 sessions, 3 a week?')});
test('recap: a goal that changed during the month counts for its own days',()=>{const M=split(D.monthDays('2026-12').filter(d=>D.dow(d)>3),'2027-02-01');M.cfg.gym=[{m:'2026-06-01',n:3},{m:'2026-12-14',n:5}];const x=Recap.monthly(M,'2026-12').train;A.equal(x.goal,16);A.equal(x.q,'Did you reach 16 sessions?')});
test('recap: the next step asks for training only when the month fell short, and says how it went',()=>{const d=D.monthDays('2026-12').filter(d=>D.dow(d)>3),t=l=>Recap.thing(split(l,'2027-02-01'),'2026-12');A.doesNotMatch(t(d).t,/session/);const x=t(d.slice(3));if(/session/.test(x.t)){A.equal(x.t,'Reach 12 sessions, 3 a week');A.deepEqual(x.done('2026-12'),[9,12,'session'])}});
test('recap: a part of a week counts only its own days, never days of another month',()=>{const w=(l,mo,t='2027-03-01')=>Recap.monthly(split(l,t),mo).train.weeks.map(x=>[x.a.slice(8)+'-'+x.z.slice(8),x.st,x.say]),late=['2026-12-01','2026-12-02','2026-12-03'];
 const nov=w(['2026-11-03','2026-11-30',...late],'2026-11');A.equal(nov.length,6);A.deepEqual(nov[0],['01-01','rest','Rest']);A.deepEqual(nov[5],['30-30','part','1 session']);
 A.deepEqual(w(['2026-12-28','2026-12-30','2026-12-31'],'2026-12')[4],['28-31','met','3/3']);A.deepEqual(w(['2026-12-28','2027-01-01','2027-01-02'],'2026-12')[4],['28-31','part','1 session'])});
test('recap: the rows of a month add up to its number of sessions',()=>{const all=D.range('2026-06-01','2027-02-28').filter((d,i)=>i*7%5<2),M=split(all,'2027-03-01');for(const mo of ['2026-08','2026-09','2026-10','2026-11','2026-12','2027-01','2027-02']){const t=Recap.monthly(M,mo).train;A.equal(t.weeks.reduce((n,w)=>n+w.T,0),t.T,mo)}});
test('recap: the best week is always a full week',()=>{const M=split(D.monthDays('2026-12'),'2027-02-01');for(const d of ['2026-12-29','2026-12-30','2026-12-31'])M.get(d).k=4000;const b=Recap.monthly(M,'2026-12').best;A(b);A.doesNotMatch(b.title,/31/);A(b.more)});
test('recap: the one thing always has two numbers of its own',()=>{for(const n of [0,3,7])for(const l of [[],D.monthDays('2026-12').filter((d,i)=>i%2)]){const x=Recap.thing(split(l,'2027-02-01',n),'2026-12');A.equal(x.two.length,2,x.t);A(x.two.every(([v,t])=>v&&t&&!/undefined|NaN|null/.test(v+t)),x.t)}});
test('recap: weeks without answers are never called missed',()=>{const r=log();r.config.set('main',{gym:[{m:'2026-11-02',n:3}]});for(const d of D.range('2026-12-01','2026-12-31'))food(r,d,2000);A.equal(Recap.monthly(D.build(r,'2027-01-01'),'2026-12').train.title,'Not enough answers to tell')});
test('standing: one answer from the pace of four weeks, silent without one',()=>{
 const mk=(per,by,n=28)=>{const r=log();r.config.set('main',{goal:{kg:70,by}});for(let i=0;i<n;i+=2)r.weights.set('w'+i,{d:D.add('2027-01-01',i),kg:60+per*i/7,at:i});return D.standing(D.build(r,'2027-01-28'))};
 const late=mk(.7,'2027-03-01');A.equal(late.ok,false);A.match(late.text,/^About \d+ (days|weeks) late at this pace$/);A.ok(late.reach>'2027-03-01');
 const good=mk(.7,'2027-06-30');A.equal(good.ok,true);A.equal(good.text,'On track for 30 Jun');
 A.equal(mk(0,'2027-06-30').text,'Not gaining at the moment');A.equal(mk(.7,'2027-06-30',6),null);A.equal(mk(.7,'2027-01-20'),null)});
/* Monthly insights. Nights made from a fixed list of random numbers, so every run sees the same ones. */
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const nights=(n,f=()=>0,seed=7,last='2027-03-31')=>{const r=log(),u=rnd(seed);for(let i=n-1;i>=0;i--){const d=D.add(last,-i);night(r,d,{s:7+u()*1.6-.8+f(d),r:Math.round(40+u()*45),h:Math.round(50+u()*25),b:Math.round(52+u()*8)})}return D.build(r,last)};
const friday=d=>[5,6].includes(D.dow(d))?-1.2:0;
test('insights: six questions for each number, each with a title and its plain words',()=>{for(const q of 'srhb'){A.equal(QUESTIONS[q].length,6,q);for(const x of QUESTIONS[q])A(x.length===3&&typeof x[1]==='function'&&x[2].length>10,x[0]);A.equal(new Set(QUESTIONS[q].map(x=>x[0])).size,6)}});
test('insights: nothing before 15 nights, one early sign up to 29, and two cards with the rest as text from 30',()=>{const at=(n,q='s')=>Insights.month(nights(n,friday),q,'2027-03');
 A.deepEqual([14,15,29,30].map(n=>at(n).state),['none','early','early','on']);A.equal(at(14).l.length,0);A.equal(at(14).n,14);for(const q of 'srhb')for(const n of [15,22,29])A(at(n,q).l.length<=1);for(const q of 'srhb')A(at(200,q).l.length<=8)});
test('insights: a planted pattern is found, and points the right way',()=>{const x=Insights.month(nights(90,friday),'s','2027-03').l.find(x=>x.h==='Your week');A.match(plainOf(x.say),/Friday and Saturday nights are .* shorter/);A(x.bars[0].v<x.bars[1].v);A.equal(x.bars[0].n+x.bars[1].n,90);
 const up=Insights.month(nights(90,d=>-friday(d)),'s','2027-03').l.find(x=>x.h==='Your week');A(!up||!/Friday and Saturday/.test(plainOf(up.say)))});
test('insights: random nights rarely give a weekly pattern',()=>{let n=0;for(let i=1;i<=60;i++)n+=Insights.month(nights(90,()=>0,i*997),'s','2027-03').l.some(x=>x.h==='Your week');A(n<=4,n+' of 60')});
test('insights: a past month stays as it was when later nights arrive',()=>{const a=nights(120,friday),r=log();for(const e of a.range?[]:D.range('2026-12-02','2027-03-31').map(a.get))if(e.s!=null&&e.d<='2027-02-28')night(r,e.d,{s:e.s,r:e.r,h:e.h,b:e.b});const b=D.build(r,'2027-02-28');
 for(const q of 'srhb')A.deepEqual(Insights.month(a,q,'2027-02'),Insights.month(b,q,'2027-02'))});
test('insights: food questions wait for 30 logged days',()=>{const M=nights(90);A.equal(Insights.month(M,'s','2027-03').food,false);const r=log();for(let i=0;i<40;i++){const d=D.add('2027-03-31',-i);night(r,d,{s:7,r:60,h:60,b:55});food(r,d,2000+i*10)}A.equal(Insights.month(D.build(r,'2027-03-31'),'s','2027-03').food,true)});
test('insights: every group has its share of the known nights, and a day without an answer is unknown',()=>{A.deepEqual([30,100,365].map(Insights.need),[11,20,39]);
 let seen=0;for(const n of [30,60,200])for(let i=1;i<9;i++){const M=nights(n,friday,i*31);for(const x of Insights.month(M,'s','2027-03').l){const t=x.bars.reduce((a,b)=>a+(b.n||0),0);if(x.bars[0].u==='night'&&x.bars.length===2){seen++;A(Math.min(...x.bars.map(b=>b.n))>=Insights.need(t),x.h)}}}A(seen>10);
 /* Twelve sessions in 200 nights, and no answer for the rest: nothing is said about training. */
 const r=log();for(let i=199;i>=0;i--){const d=D.add('2027-03-31',-i);night(r,d,{s:7+(i%3)/3,r:i%16?70:30,h:60+i%5,b:55});if(!((i-1)%16))r.days.set(d,{t:'T',at:1})}
 A(!/train/i.test(JSON.stringify(Insights.month(D.build(r,'2027-03-31'),'r','2027-03').l)))});
test('insights: a month is compared with the six before it, and later nights never change it',()=>{const at=(last,n)=>{const r=log(),u=rnd(5);for(const d of D.range('2026-06-01','2027-03-31')){const e={s:7+u()*1.6-.8,r:Math.round(40+u()*45),h:Math.round((d.slice(0,7)==='2026-12'?30:55)+u()*25),b:Math.round(52+u()*8)};if(d<=last)night(r,d,e)}return D.build(r,last)};
 const a=at('2026-12-31'),b=at('2027-03-31');for(const q of 'srhb')A.deepEqual(Insights.compare(a,q,'2026-12'),Insights.compare(b,q,'2026-12'),q);
 const x=Insights.strip(b,'h','2026-12');A.equal(x.name,'Jun to Nov');A.equal(x.l.length,7);A.equal(x.l[6].on,true);A(x.d<-15&&!x.noise);A(Insights.compare(b,'h','2026-12').some(c=>c.h==='Low nights'&&c.why));
 A.deepEqual(Insights.compare(b,'h','2026-06'),[],'nothing before the first month')});
test('insights: cards use the words of the device',()=>{const was=PROFILE.sleepFrom;let seen=0;
 for(const n of Object.keys(DEVICE).filter(n=>DEVICE[n].r&&n!=='WHOOP'))for(let i=1;i<5;i++){PROFILE.sleepFrom=n;const M=nights(210,friday,i*13);for(const q of 'srhb')for(const x of [...Insights.month(M,q,'2027-03').l,...Insights.compare(M,q,'2027-03')]){seen++;const t=[x.t||x.h,x.cap,x.say,x.why,...x.bars.map(b=>b.l)].join(' ');A.doesNotMatch(t,/recovery\b|=>/i,n);if(n==='Samsung Galaxy Watch')A.doesNotMatch(x.say+x.cap,/resting hr|(?<!sleeping )HRV/i)}}
 A(seen>40);
 /* The tip with two scores uses the unit of the device: a percent sign for WHOOP, none for a score. */
 for(const n of Object.keys(DEVICE).filter(n=>DEVICE[n].r)){PROFILE.sleepFrom=n;const t=QUESTIONS.tip['After a low recovery']({q:'s',N:[],by:()=>({}),low:()=>true,nm:()=>'score',two:()=>({ok:true,d:30,p:.01,x:80,y:50})},{z:1});A.match(t,/80/);A.equal(/%/.test(t),!!Device.r().u.trim(),n)}
 PROFILE.sleepFrom=was});
test('insights: random months rarely look different',()=>{let n=0,t=0;for(let i=1;i<=25;i++){const M=nights(210,()=>0,i*991);for(const q of 'srhb'){t++;n+=Insights.compare(M,q,'2027-03').some(x=>x.h!=='Your longest run')}}A(n/t<=.08,n+' of '+t)});
test('insights: patterns use a year of nights, and never one after the month',()=>{const M=nights(700);A.equal(Insights.month(M,'s','2027-03').n,365);A.equal(Insights.month(M,'s','2026-10').n,365);const few=nights(150,friday);A.equal(Insights.month(few,'s','2026-12').n,D.range('2026-11-02','2026-12-31').length);A.equal(Insights.month(few,'s','2027-01').n,D.range('2026-11-02','2027-01-31').length)});
test('insights: every card has a caption, and its counts are for the month',()=>{for(const q of 'srhb')for(const m of ['2027-01','2027-02','2027-03']){const M=nights(210,friday,11);for(const x of [...Insights.month(M,q,m).l,...Insights.compare(M,q,m)]){A(x.cap,x.h);A.doesNotMatch((x.why||'')+x.say,/undefined|NaN/)}}});
test('insights: headlines carry no counts, and tips stay one short line',()=>{const all=[];for(let i=1;i<7;i++){const M=nights(210,friday,i*17);for(const q of 'srhb')for(const m of ['2027-01','2027-03'])all.push(...Insights.month(M,q,m).l,...Insights.compare(M,q,m))}A(all.length>20);for(const x of all){A.doesNotMatch(plainOf(x.say),/\d+\/\d+/,x.h);if(/^Tip:/.test(x.why||''))A(x.why.length<90,x.why)}
 for(let i=1;i<7;i++)for(const q of 'srhb')A(Insights.month(nights(210,friday,i*17),q,'2027-03').l.filter(x=>/^Tip:/.test(x.why||'')).length<2,'one tip at most')});
test('one or two lone old entries do not move the first day',()=>{const at=(...l)=>{const r=log();l.flat().forEach(d=>r.days.set(d,{t:'R'}));return D.build(r,'2027-03-10')},run=(a,n)=>D.range(a,D.add(a,n-1)),now=run('2027-03-01',9);
 const M=at('2027-01-05',now);A.equal(M.start,'2027-03-01');A.equal(M.st('2027-01-05'),'R');A.equal(M.st('2027-02-10'),null);A.equal(at('2027-01-05','2027-01-07',now).start,'2027-03-01');
 A.equal(at(run('2027-01-05',3),now).start,'2027-01-05');A.equal(at('2027-02-15',now).start,'2027-02-15');A.equal(at(run('2026-11-01',20),now).start,'2026-11-01');A.equal(at('2027-03-08').start,'2027-03-08');A.equal(at().start,'2027-03-10')});
