// The rules, tested without a page.  Run: node --test src/tests/*.test.js
const test=require('node:test'),A=require('node:assert/strict');
global.PROFILE={goal:{kg:70,by:'2027-06-30'},startKg:64,proteinMin:75,sessions:3,maxKcal:3200,presets:[]};
const {DEVICE,Device}=require('../app/devices.js');global.Device=Device;
const D=require('../app/logic.js'),Daylight=require('../app/daylight.js');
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
test('the goal holds when weight already rises fast enough',()=>{const r=log();week(r,'2026-12-28',2000);week(r,'2027-01-04',2000);[64,64.3,64.7,65,65.4,65.7].forEach((k,i)=>weigh(r,D.add('2026-12-28',i*2+1),k));const M=D.build(r,'2027-01-11');A.equal(M.targets[2].k,M.targets[1].k);A.match(M.targets[2].why,/enough/)});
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
test('only weightlifting counts as possible training',()=>{for(const n of ['weightlifting','Weight Lifting','strength_trainer'])A(D.isLift({n}),n);for(const n of ['activity','soccer','powerwalking',null])A(!D.isLift({n}),String(n))});
test('sleep reads as people say it',()=>{A.equal(D.hm(6.4166),'6h 25m');A.equal(D.gap(.5),'30 min')});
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
 M=D.build(losing([2300,2050,2050,2050],line(82,-.4)),W4);A.equal(M.target(W4),2050);A.match(M.targets.at(-1).why,/which is enough/);
 M=D.build(losing([2300,2050,2050],[]),W3);A.equal(M.target(W3),2050,'no weigh-ins, no change')});
test('losing: too fast raises the goal, eating far too little never lowers it',()=>{
 let M=D.build(losing([2300,2050,2050],line(82,-1.2)),W3);A.deepEqual([W1,W2,W3].map(M.target),[2050,2200,2200]);A.match(M.targets[2].why,/is fast\. It went up 150/);A.match(M.targets[3].why,/went up a week ago/);
 M=D.build(losing([2300,1200,1200],line(82,0)),W3);A.equal(M.target(W3),2050);A.match(M.targets.at(-1).why,/well under/)});
test('losing: the goal never passes its floor by itself',()=>{const M=D.build(losing(Array(9).fill(1650),line(60,0,9),lose(55)),'2027-03-01');for(const t of M.targets)A(t.k==null||t.k>=D.MIN_K);A.equal(M.targets.at(-1).k,1500);A.equal(D.MIN_K,1500)});
test('losing: a day counts between 80% of the goal and the goal, once it is over',()=>{
 const r=losing([2300],[]);for(const [d,k] of [['2027-01-04',2050],['2027-01-05',2060],['2027-01-06',1650],['2027-01-07',900],['2027-01-08',1800]])food(r,d,k);
 const M=D.build(r,'2027-01-08');A.deepEqual(D.range('2027-01-04','2027-01-08').map(M.met),[true,false,true,false,false]);A.equal(D.build(r,'2027-01-09').met('2027-01-08'),true);A.equal(D.catchUp(M,W1),null)});
test('losing: sentences say over or well under, never short',()=>{const s=k=>{const r=losing([2300,k],[]);return D.plain(D.weekLead(D.build(r,W2),W1))};A.match(s(2300),/250 kcal a day over goal/);A.match(s(1200),/well under goal/);A.match(s(1950),/was at goal/)});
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
