/* Draws the README graphics: logo, how an entry is read, and the two weight plans.  node tools/make-graphics.js */
const fs=require('fs'),path=require('path'),out=(n,s)=>fs.writeFileSync(path.join(__dirname,'../docs/images',n),s+'\n');
const F='font-family="-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif"',INK='#f5f5f7',DIM='#a5a8b0',GO='#19c37d',OFF='#5d6068';
const txt=(x,y,s,size=15,fill=INK,w=400,a='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${w}" text-anchor="${a}">${s}</text>`;
/* A number and its unit in one text, so they never overlap in another font */
const num=(x,n,size,u,a='start')=>`<text x="${x}" y="116" text-anchor="${a}" fill="${INK}" font-size="${size}" font-weight="650">${n}<tspan dx="6" font-size="14" font-weight="400" fill="${DIM}">${u}</tspan></text>`;
const card=(x,y,w,h)=>`<rect x="${x+.5}" y="${y+.5}" width="${w-1}" height="${h-1}" rx="24" fill="url(#g)" stroke="rgba(255,255,255,.16)"/>`;
const defs='<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2d31"/><stop offset="1" stop-color="#141517"/></linearGradient></defs>';
const svg=(w,h,label,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}" ${F}>${defs}${s}</svg>`;
/* Logo: the usual range as a band, the dotted baseline, and one line that rises above it. Same idea as the intro page. */
const y=t=>70-Math.sin(t*5.2+.35)*7-30*Math.exp(-((t-.7)**2)/.0085),P=(a,b)=>{let d='';for(let i=0;i<=80;i++){const t=a+(b-a)*i/80;d+=(i?'L':'M')+(14+t*92).toFixed(1)+' '+y(t).toFixed(1)}return d};
let a=0,b=0;for(let t=.4;t<1;t+=.001)if(y(t)<=56){a=a||t;b=t}
out('logo.svg',svg(120,120,'BaseLine logo',`<rect x="1" y="1" width="118" height="118" rx="29" fill="url(#g)" stroke="rgba(255,255,255,.2)" stroke-width="1.5"/><rect x="14" y="56" width="92" height="28" rx="3" fill="rgba(255,255,255,.1)"/><path d="M15 70H106" stroke="rgba(255,255,255,.5)" stroke-width="2" stroke-dasharray=".1 6" stroke-linecap="round"/><path d="${P(0,1)}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${P(a,b)}" fill="none" stroke="${GO}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`));
/* From a few words to a goal */
const arrow=x=>`<path d="M${x} 105h16m-6-6 6 6-6 6" fill="none" stroke="${OFF}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
out('flow.svg',svg(960,210,'You write what you ate, Claude estimates it, and every Monday your calorie goal is checked against your weigh-ins',
 card(0,0,290,210)+card(335,0,290,210)+card(670,0,290,210)+arrow(304)+arrow(639)
 +txt(24,40,'You write',14,DIM)+`<rect x="24" y="78" width="242" height="54" rx="27" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.16)"/>`+txt(44,111,'chicken rice and a banana',15)+txt(24,178,'Rough words are fine',14,DIM)
 +txt(359,40,'Claude estimates',14,DIM)+num(359,'690',46,'kcal')+num(605,'39',28,'g protein','end')+txt(359,178,'Probably between 560 and 850',14,DIM)
 +txt(694,40,'Every Monday',14,DIM)+num(694,'2,150',46,'kcal a day')+txt(694,178,'Checked against your weigh-ins',14,DIM)));
/* Two plans, two meanings of green */
const plan=(x,name,l1,l2,goal,low,v)=>{const B=232,h=k=>k*.066,W=52;let s=card(x,0,470,340)+txt(x+28,44,name,22,INK,650);
 if(low)s+=`<rect x="${x+28}" y="${B-h(goal)}" width="376" height="${h(goal)-h(low)}" fill="rgba(25,195,125,.13)"/>`;
 v.forEach((k,i)=>{const ok=low?k<=goal&&k>=low:k>=goal,X=x+32+i*W+6,t=B-h(k);s+=`<path d="M${X} ${B}V${t+8}Q${X} ${t} ${X+8} ${t}H${X+28}Q${X+36} ${t} ${X+36} ${t+8}V${B}Z" fill="${ok?GO:OFF}"/>`+txt(X+18,B+20,'MTWTFSS'[i],13,DIM,400,'middle')});
 return s+`<path d="M${x+28} ${B}H${x+404}" stroke="rgba(255,255,255,.2)"/><path d="M${x+30} ${B-h(goal)}H${x+404}" stroke="${INK}" stroke-width="2" stroke-dasharray=".1 6" stroke-linecap="round"/>`+txt(x+442,B-h(goal)+5,'Goal',13,INK,400,'end')+txt(x+28,288,l1,15)+txt(x+28,312,l2,14,DIM)};
out('plans.svg',svg(960,340,'Gain: green means the goal was reached. Lose: green means at the goal or a little under it, and far too little does not count.',
 plan(0,'Gain','Green: at the goal or above it','The goal goes up in steps of 150',2100,0,[2140,1880,2210,2120,1960,2260,2130])
 +plan(490,'Lose','Green: at the goal or a little under it','Eating far too little never counts',2100,1680,[2040,1900,2330,1990,1180,2080,1860])));
