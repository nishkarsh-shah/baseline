/* What each maker calls its numbers, with the maker's own levels. Checked against their help pages in December 2026.
   r is the morning score: n its name, s a short name for tabs, u its unit, lv the levels as [from, name, tone].
   The tone (g good, m middle, l low) picks the color. z is the sleep score, h HRV and b heart rate at rest.
   A maker without a morning score has no r. Samsung publishes no levels for its sleep score, so that one shows the number alone. */
const DEVICE={
 'WHOOP':{t:'Sleep and recovery',r:{n:'Recovery',s:'Recovery',u:'%',lv:[[67,'Sufficient','g'],[34,'Adequate','m'],[0,'Low','l']]},z:{n:'Sleep Performance',u:'%',lv:[[85,'Optimal','g'],[70,'Sufficient','m'],[0,'Poor','l']]}},
 'Apple Watch':{t:'Sleep',z:{n:'Sleep Score',u:'',lv:[[96,'Very High','g'],[81,'High','g'],[61,'OK','m'],[41,'Low','l'],[0,'Very Low','l']]}},
 'Fitbit or Pixel Watch':{t:'Sleep and readiness',r:{n:'Readiness',s:'Readiness',u:'',lv:[[65,'High','g'],[30,'Moderate','m'],[0,'Low','l']]},z:{n:'Sleep Score',u:'',lv:[[90,'Excellent','g'],[80,'Good','g'],[60,'Fair','m'],[0,'Poor','l']]}},
 'Garmin':{t:'Sleep and readiness',r:{n:'Training Readiness',s:'Readiness',u:'',lv:[[95,'Prime','g'],[75,'High','g'],[50,'Moderate','m'],[25,'Low','l'],[0,'Poor','l']]},z:{n:'Sleep Score',u:'',lv:[[90,'Excellent','g'],[80,'Good','g'],[60,'Fair','m'],[0,'Poor','l']]}},
 'Oura':{t:'Sleep and readiness',r:{n:'Readiness',s:'Readiness',u:'',lv:[[85,'Optimal','g'],[70,'Good','g'],[60,'Fair','m'],[0,'Pay Attention','l']]},z:{n:'Sleep Score',u:'',lv:[[85,'Optimal','g'],[70,'Good','g'],[60,'Fair','m'],[0,'Pay Attention','l']]}},
 'Samsung Galaxy Watch':{t:'Sleep and energy',r:{n:'Energy Score',s:'Energy',u:'',lv:[[86,'Excellent','g'],[76,'Good','g'],[61,'Fair','m'],[0,'Needs attention','l']]},z:{n:'Sleep Score',u:''},h:{n:'Sleeping HRV'},b:{n:'Sleeping HR',s:'HR'}},
};
/* Any other source: plain words, no maker's levels */
const PLAIN={t:'Sleep and recovery',r:{n:'Recovery',s:'Recovery',u:'%',lv:[[67,'High','g'],[34,'Medium','m'],[0,'Low','l']]},z:{n:'Sleep score',u:''}};
const Device=(()=>{
 const now=()=>DEVICE[PROFILE.sleepFrom]||PLAIN,r=()=>now().r||PLAIN.r,level=(x,v)=>x.lv?.find(l=>v>=l[0]);
 /* The levels joined by tone, for the colored zones: [from, to, tone, 'Prime or High'] */
 const zones=()=>['g','m','l'].map(t=>{const lv=r().lv,l=lv.filter(x=>x[2]===t),i=lv.indexOf(l[0]);return [l[l.length-1][0],i?lv[i-1][0]:100,t,l.map(x=>x[1]).join(' or ')]});
 return {now,r,z:()=>now().z,h:()=>({n:'HRV',s:'HRV',...now().h}),b:()=>({n:'Resting HR',s:'Resting HR',...now().b}),level,zones,tone:v=>level(r(),Math.round(v))[2],
  num:(x,v)=>Math.round(v)+x.u,
  /* Text inside a sentence: "Recovery 72%", "Energy Score 72" */
  say:v=>r().n+' '+Math.round(v)+r().u,
  title:mets=>mets.includes('r')?now().t:'Sleep'}})();
if(typeof module!=='undefined')module.exports={DEVICE,Device};
