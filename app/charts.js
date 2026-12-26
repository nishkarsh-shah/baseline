/* The number shown in Settings. src/demo/update.html lists what each version changed. */
const VERSION='1.3';
/* A second lock on everything drawn. Text is already escaped where it is written into the page; this also drops
   any element the page doesn't use and any attribute that could run code or load something. */
const Clean=(()=>{
const OK=new Set('a div section span p b small em ul li h2 h3 i button form label input textarea select option details summary br svg g path circle rect line polyline text'.split(' ')),BAD=/^(on.*|href|xlink:href|src|srcset|srcdoc|action|formaction|ping|data|background|poster)$/i;
return html=>{const t=document.createElement('template');t.innerHTML=html;
 for(const e of t.content.querySelectorAll('*')){if(!OK.has(e.localName)){e.remove();continue}for(const a of [...e.attributes])if(BAD.test(a.name)||a.name!=='style'&&/^\s*url\s*\(/i.test(a.value)&&a.name!=='value'&&a.name!=='aria-label'||a.name==='style'&&/url\s*\(|@import|\\/i.test(a.value))e.removeAttribute(a.name)}
 /* The only link in the app. Its address is fixed here, never taken from data. Any other link is dropped. */
 for(const e of t.content.querySelectorAll('a')){if(e.className!=='pill q upl'){e.remove();continue}e.href='https://nishkarsh-shah.github.io/baseline/update.html#'+VERSION;e.target='_blank';e.rel='noopener noreferrer'}
 return t.content}})();

/* Charts. Each one works out its range from the data, so nothing can leave its box.
   Green, yellow and red in shades that stay apart: bright cool green, bright yellow, deep red. Text on green is dark. Green: goal reached or good. Gray: not reached. Yellow: a day still open, never a finished night.
   Recovery and training use green, yellow and red for good, middle and low. */
const Charts=(()=>{
const D=DL,INK='var(--ink)',GO='var(--go)',MID='var(--mid)',LOW='var(--low)',WARN='var(--warn)',OFF='var(--off)',NONE='rgba(var(--white),.16)',NOW='var(--mark)',f=D.F,SLEEP=7;
const tint=(q,v)=>q==='r'?{g:GO,m:MID,l:LOW}[Device.tone(v)]:q==='s'?v>=SLEEP?GO:OFF:OFF;
const txt=(x,y,s,a='start',st='')=>`<text x="${x}" y="${y}" text-anchor="${a}"${st?` style="${st}"`:''}>${s}</text>`;
const line=(pts,o=.78,w=2,dash='')=>pts.length>1?`<polyline points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}" fill="none" stroke="rgba(var(--white),${o})" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linejoin="round" stroke-linecap="round"/>`:'';
/* A bar standing on the line b. A day before any goal was set is hollow: it neither reached nor missed one. */
const col=(X,b,w,h,c,fill)=>`<path d="M${X} ${b}V${b-h+c}Q${X} ${b-h} ${X+c} ${b-h}H${X+w-c}Q${X+w} ${b-h} ${X+w} ${b-h+c}V${b}Z" ${fill?`fill="${fill}"`:'fill="rgba(var(--white),.07)" stroke="rgba(var(--white),.45)"'}/>`;
const box=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(4,w/2,h/2)}" fill="${fill}"/>`;
const dots=(a,b,y)=>`<line x1="${a}" x2="${b}" y1="${y}" y2="${y}" stroke="rgba(var(--white),.55)" stroke-dasharray="1 5" stroke-linecap="round" stroke-width="1.5"/>`;
const svg=(el,W,H,label,s)=>{el.replaceChildren(Clean(`<svg class="ch" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="overflow:hidden" role="img" aria-label="${label}">${s}</svg>`));return el.firstChild};
const nothing=(el,t)=>{el.innerHTML=`<div class="none-yet"><p>${t}</p></div>`};
const span=(v,min,pad=0)=>{let lo=Math.min(...v),hi=Math.max(...v);if(hi-lo<min){const m=(hi+lo)/2;lo=m-min/2;hi=m+min/2}const p=(hi-lo)*pad;return [lo-p,hi+p]};
/* Follow the pointer over days. A mouse click opens the day; on a phone the first tap reads it and the line above opens it. */
const to=k=>k.startsWith('week-')?k:'day-'+k;
/* A day opens once the log has begun, and before that if there is a night to show. */
const canOpen=(M,d)=>d>M.today||d<M.start&&['s','r','h','b'].every(q=>M.get(d)[q]==null)?null:d;
/* all: charts that share the same days, so the marked day runs through every one of them. Rows with a .nt beside their average show the
   marked night there, and the line above holds only its date. */
function pick(el,s,n,x0,st,h,say,key,tap,all){
 const read=el.closest('section,.pane')?.querySelector('[data-read]'),rest=read?.dataset.rest||'',c=document.createElementNS('http://www.w3.org/2000/svg','rect');
 c.setAttribute('width',st);c.setAttribute('height',h);c.setAttribute('rx',4);c.setAttribute('fill','rgba(var(--white),.1)');c.setAttribute('visibility','hidden');c.setAttribute('class','cur');s.prepend(c);const marks=()=>all?[...all.querySelectorAll('rect.cur')]:[c],own=()=>all?[...all.querySelectorAll('.nt')]:[];
 const clear=()=>{marks().forEach(c=>c.setAttribute('visibility','hidden'));own().forEach(e=>{e.replaceChildren();delete e.dataset.d});if(read){read.removeAttribute('aria-label');read.textContent=rest;read.disabled=true;delete read.dataset.go}};
 const at=e=>{const i=Math.floor((e.clientX-s.getBoundingClientRect().left-x0)/st);if(i<0||i>=n){return -1}marks().forEach(c=>{c.setAttribute('x',x0+i*st);c.setAttribute('visibility','visible')});const d=key(i),N=own();N.forEach(e=>{if(!d){e.replaceChildren();delete e.dataset.d}else if(e.dataset.d!==d){e.replaceChildren(Clean(App.night(e.dataset.q,d)));e.dataset.d=d}});
  if(read){const t=say(i);if(N.length&&d)read.setAttribute('aria-label',t);else read.removeAttribute('aria-label');read.textContent=(N.length&&d?t.split(':')[0]:t)+(d?' ›':'');read.disabled=!key(i);if(key(i))read.dataset.go=to(key(i));else delete read.dataset.go}return i};
 s.style.cursor='pointer';s.onpointermove=e=>{if(e.pointerType==='mouse'&&at(e)<0)clear()};s.onpointerleave=e=>{if(e.pointerType==='mouse')clear()};
 s.onclick=e=>{const was=own()[0]?.dataset.d,i=at(e);/* On a phone, a second tap on the same day brings the averages back. */if(was&&i>=0&&e.pointerType==='touch'&&was===key(i))return clear();if(i>=0&&(tap||e.pointerType!=='touch')&&key(i))App.go(to(key(i)))};clear()}

const dayLine=(M,d,nar)=>{const x=M.get(d),n={T:'trained',M:'missed',R:'planned rest'}[x.t]||(M.st(d)==='?'?'training not answered':'');
 return nar?`${D.short(d)}: ${x.k!=null?f(x.k)+' kcal, '+Math.round(x.p)+' g':'no food'}`:[D.short(d)+': '+(x.k!=null?f(x.k)+' kcal, '+Math.round(x.p)+' g':'no food logged'),n,x.s!=null?D.hm(x.s)+' sleep':'',x.r!=null?MET.r[0]+' '+Math.round(x.r)+MET.r[1]:'',x.w!=null?D.wtu(x.w):''].filter(Boolean).join(', ')};

/* Today: the weigh-ins against the straight path to the goal, so it shows ahead or behind and not only up or down. */
function mini(el,M,at){
 const W=el.clientWidth,H=Math.max(72,Math.min(260,el.clientHeight)),p=D.daily(M,at);if(!W||p.length<2)return;
 const q=p.slice(-24),P=D.path(M,at),d0=q[0].d,n=D.diff(at,d0)||1,ps=P?[P.on(d0),P.on(at)]:[],[a0,b0]=span(q.map(x=>x.kg).concat(ps),1.6),T=8,B=H-24,/* The same kilos per pixel at any height, so a taller chart shows a wider range and never a steeper line. */sc=(b0-a0)/40,lo=(a0+b0)/2-sc*(B-T)/2,hi=(a0+b0)/2+sc*(B-T)/2,R=W-46,L=6,x=d=>L+D.diff(d,d0)/n*(R-L),y=v=>B-(v-lo)/(hi-lo)*(B-T),e=q[q.length-1];
 let o='';
 /* Room for a wider range is only useful with its numbers beside it. */
 if(B-T>90){const w=D.wn(1,3),st=[1,2,5,10,20].find(z=>z/w/(hi-lo)*(B-T)>=30)||50;for(let z=Math.ceil(lo*w/st)*st;z<hi*w;z+=st){const Y=y(z/w);if(Y<T+4)continue;o+=`<line x1="0" x2="${R}" y1="${Y}" y2="${Y}" stroke="rgba(var(--white),.07)"/>`;if(!P||Math.abs(y(ps[1])-Y)>16)o+=txt(W,Y+4,z,'end')}}
 if(P){const a=[x(d0),y(ps[0])],b=[x(at),y(ps[1])];o+=`<path d="M${a} L${b} ${q.slice().reverse().map(v=>'L'+x(v.d)+','+y(v.kg)).join(' ')} Z" fill="rgba(var(--white),.07)"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${GO}" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>`+txt(W,y(ps[1])+4,'Plan','end','fill:var(--good2)')}
 /* With a scale beside it, the latest weight is only the large number on the card, so it never stands among the steps. */
 if(B-T<=90&&(!P||Math.abs(y(e.kg)-y(ps[1]))>16))o+=txt(W,y(e.kg)+4,D.wt(e.kg),'end','fill:var(--ink)');
 svg(el,W,H,`Weight, ${p.length} days, latest ${D.wtu(e.kg)}. ${D.standing(M)?.text||D.pathText(P)}`,o+line(q.map(v=>[x(v.d),y(v.kg)]),.9,2.2)+`<circle cx="${x(e.d)}" cy="${y(e.kg)}" r="4.5" fill="${INK}"/>`+txt(0,H-4,D.short(d0))+txt(R,H-4,'Today','end'))}

/* One line: the average of each week so far. Where it leads is said in words and on the bar above it. */
/* Weigh-ins by day. '14': the last 14 days with the 10-day average through them. A Monday: that week beside the week before, each with its average. */
function wdays(el,M,a){
 const W=el.clientWidth;if(!W)return;const wk=a!=='14',z=wk?D.add(a,6):M.today,ds=D.range(D.add(z,-13),z),n=14,all=D.daily(M).map(x=>({d:x.d,v:D.wn(x.kg,3)})),on=new Map(all.map(x=>[x.d,x.v])),u=D.unit(),nar=W<560,H=nar?200:220,st=W/n,x=i=>(i+.5)*st,k=v=>D.rd(v).toFixed(1);
 const l=(p,q)=>all.filter(x=>x.d>=p&&x.d<=q).map(x=>x.v),mean=(p,q)=>{const v=l(p,q);return v.length?D.mean(v):null},pts=ds.map((d,i)=>[i,on.get(d)]).filter(x=>x[1]!=null);if(!pts.length)return nothing(el,wk?'No weigh-ins in these two weeks':'No weigh-ins in the last 14 days');
 const two=wk?[[0,D.add(a,-7)],[7,a]].map(([i,m])=>({i,v:mean(m,D.add(m,6))})):[],run=wk?[]:ds.map((d,i)=>[i,l(D.add(d,-9),d).length>2?mean(D.add(d,-9),d):null]).filter(x=>x[1]!=null);
 const [lo,hi]=span([...pts,...run].map(x=>x[1]),1.2*D.wn(1,3),.1),T=wk?78:36,B=H-46,y=v=>B-(v-lo)/(hi-lo)*(B-T);
 let o=`<line x1="0" x2="${W}" y1="${H-28}" y2="${H-28}" stroke="rgba(var(--white),.1)"/>`;
 two.forEach(({i,v})=>{const c=i?W/2+(nar?10:16):0,now=i&&D.add(a,6)>=M.today;o+=txt(c,14,now?'This week':i?'That week':'The week before')+txt(c,40,v==null?'–':k(v)+' '+u,'start',`fill:var(--${i?'ink':'ink2'});font-size:20px;font-weight:600`);
  if(v!=null)o+=`<line x1="${x(i)-st*.3}" x2="${x(i+6)+st*.3}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(var(--white),${i?.9:.4})" stroke-width="2.4" stroke-linecap="round"/>`});
 if(wk)o+=`<line x1="${W/2}" x2="${W/2}" y1="4" y2="${H-28}" stroke="rgba(var(--white),.12)"/>`;else o+=line(run.map(([i,v])=>[x(i),y(v)]),.6,2.4);
 pts.forEach(([i,v])=>{const t=ds[i]===M.today;o+=`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="${wk&&i<7?OFF:INK}" stroke="var(--halo)" stroke-width="3"/>`;if(!nar&&!wk||!wk&&i===pts[pts.length-1][0])o+=`<text x="${Math.min(W-18,x(i))}" y="${y(v)+(run.some(q=>q[0]===i&&q[1]>v+.05)?22:-13)}" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:600;paint-order:stroke;stroke:var(--halo);stroke-width:4px">${k(v)}</text>`});
 o+=wk?ds.map((d,i)=>txt(x(i),H-6,(nar?'MTWTFSS'[i%7]:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i%7]),'middle',d===M.today?HERE:d>M.today?'opacity:.5':'')).join(''):dates(ds,x,H,W-8,M.today,'Today',HERE);
 pick(el,svg(el,W,H,wk?`Weigh-ins in two weeks. ${two.map((t,i)=>`${i?'This week':'The week before'}: ${t.v==null?'none':k(t.v)+' '+u+' on average'}`).join('. ')}`:'Weigh-ins in the last 14 days with their 10-day average',o),n,0,st,H-28,i=>`${D.short(ds[i])}: ${on.has(ds[i])?k(on.get(ds[i]))+' '+u:'no weigh-in'}`,i=>ds[i]>M.today?null:ds[i])}
/* mo: that month only. Its first and last weeks hold just the days inside it. */
function weight(el,M,mo){
 const W=el.clientWidth,H=W<560?180:210,u=D.unit(),p=D.daily(M).map(x=>({...x,kg:D.wn(x.kg,3)})).filter(x=>!mo||x.d.startsWith(mo));if(!W)return;if(!p.length)return nothing(el,'No weigh-ins yet');
 /* One place for each week, empty ones too, so the distance between two points is the time between them. */
 const w0=D.monday(p[0].d),now=mo&&mo<M.today.slice(0,7)?D.monday(p[p.length-1].d):D.monday(M.today),n=Math.round(D.diff(now,w0)/7)+1,wk=Array.from({length:n},(_,i)=>{const m=D.add(w0,i*7),l=p.filter(v=>D.monday(v.d)===m);return {m,n:l.length,v:l.length?D.mean(l.map(q=>q.kg)):null}}),at=wk.map((w,i)=>w.v==null?-1:i).filter(i=>i>=0),a=at[0],z=at[at.length-1];
 const [lo,hi]=span(at.map(i=>wk[i].v),2*D.wn(1,3),.08),T=40,B=H-54,st=W/n,x=i=>(i+.5)*st,y=v=>B-(v-lo)/(hi-lo)*(B-T),end=mo?D.monthDays(mo).slice(-1)[0]:'',name=m=>{let e=D.add(m,6);if(mo){if(m<mo+'-01')m=mo+'-01';if(e>end)e=end;if(m===e)return D.short(m)}return (m.slice(5,7)===e.slice(5,7)?+m.slice(8):D.short(m))+'–'+D.short(e)};
 /* Every week is named where there is room, else every second, third and so on, back from this week. */
 const k=Math.max(1,Math.ceil(96/st)),all=st>=64,put=(X,w)=>Math.max(w,Math.min(W-w,X)),kg=v=>`${D.rd(v).toFixed(1)} ${u}`;
 /* A weight stands under its point where the line leaves it upward, so the two never touch. */
 const low=i=>{const j=at.indexOf(i),l=at[j-1],q=at[j+1],up=k=>k==null||wk[k].v>wk[i].v+(all?.05:0);return at.length>1&&up(l)&&up(q)};
 let o=`<line x1="0" x2="${W}" y1="${H-28}" y2="${H-28}" stroke="rgba(var(--white),.1)"/>`+wk.map((w,i)=>(n-1-i)%k||n>1&&k>1&&x(i)<44&&i?'':txt(put(x(i),i===n-1&&!mo?30:44),H-6,i===n-1&&!mo?'This week':name(w.m),'middle',i===n-1&&now===D.monday(M.today)?HERE:'')).join('');
 o+=line(at.map(i=>[x(i),y(wk[i].v)]),.95,2.5)+at.slice(0,-1).map(i=>`<circle cx="${x(i)}" cy="${y(wk[i].v)}" r="3.5" fill="${INK}"/>`).join('')+`<circle cx="${x(z)}" cy="${y(wk[z].v)}" r="5.5" fill="${INK}"/>`+at.filter(i=>all||i===a||i===z).map(i=>txt(put(x(i),28),y(wk[i].v)+(low(i)?25:-15),kg(wk[i].v),'middle','fill:var(--ink);font-size:15px;font-weight:600')).join('');
 pick(el,svg(el,W,H,`Average weight by week, from ${kg(wk[a].v)} to ${kg(wk[z].v)}`,o),n,0,st,H-28,i=>`${i===n-1&&!mo?'This week':name(wk[i].m)}: ${wk[i].v==null?'no weigh-ins':kg(wk[i].v)+', '+(wk[i].n===1?'1 weigh-in':wk[i].n+' weigh-ins')}`,i=>wk[i].v==null?null:'week-'+wk[i].m)}

/* Dates under a chart: every seventh day back from today, or closer when there are few days. */
const dates=(ds,x,H,R,today,name='Today',mark='fill:var(--mark)')=>{const t=ds.indexOf(today),s=ds.length<=10?(R<420?2:1):ds.length===14?(R<420?5:3):R<250?14:7;return ds.map((d,i)=>(t-i)%s?'':txt(Math.max(20,Math.min(R-16,x(i))),H-6,i===t?name:D.short(d),'middle',i===t?mark:d>today?'opacity:.5':'')).join('')};

/* The 7-day average, as unbroken runs. It needs 4 logged days in the week behind it. */
const avg7=(M,ds,q)=>{const r=[];let s=[];ds.forEach((d,i)=>{const z=d<M.today?D.range(D.add(d,-6),d).map(k=>M.get(k)[q]).filter(k=>k!=null):[];if(z.length>3)s.push([i,D.mean(z)]);else if(s.length){r.push(s);s=[]}});if(s.length)r.push(s);return r.filter(a=>a.length>1)};
/* The days on the food page: a whole week from its Monday, or a whole month */
const foodDays=s=>s.length===7?D.monthDays(s):D.range(s,D.add(s,6));
/* How high a line runs across the width of one label: its top and bottom there, or nothing if it doesn't pass. */
const over=(runs,X,w)=>{const v=[];runs.forEach(s=>s.slice(1).forEach((b,j)=>{const a=s[j],l=Math.max(a[0],X-w),r=Math.min(b[0],X+w);if(l<=r)[l,r].forEach(p=>v.push(a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0])))}));return v.length?[Math.min(...v),Math.max(...v)]:null};
/* Food by day, one measure per row. Bars stand on a line, against a labeled scale. With few days each bar carries its number,
   with many the 7-day average is the message. */
function food(el,M,arg){
 const [q,last,sc]=arg.split(':'),W=el.clientWidth;if(!W)return;const K=q==='k',ds=foodDays(sc),n=ds.length,R=W-46,st=R/n,bw=Math.max(3,Math.min(44,st-(st>=40?12:W<560?3:7))),x=i=>(i+.5)*st,v=ds.map(d=>M.get(d)[q]),T=22,h=K?132:84,B=T+h,H=B+(last?28:6);
 const end=ds[n-1]<M.today?ds[n-1]:M.today,tg=ds.map(d=>{const e=d>end?end:d;return K?M.target(e):M.protein(e)}),g=K?M.target(end):M.protein(end),hi=Math.max(K?2200:100,...v.map(z=>z||0),...tg.map(z=>z||0)),y=z=>B-z/hi*h,num=st>=36;let o='';
 if(K)for(let z=1000;z<hi;z+=1000)if(!g||Math.abs(y(z)-y(g))>16)o+=`<line x1="0" x2="${R}" y1="${y(z)}" y2="${y(z)}" stroke="rgba(var(--white),.07)"/>`+txt(W,y(z)+4,f(z),'end');
 v.forEach((z,i)=>{if(z==null)return;const b=Math.max(3,B-y(z)),X=x(i)-bw/2,c=Math.min(num?8:4,b,bw/2);o+=col(X,B,bw,b,c,(K?M.met(ds[i]):tg[i]&&z>=tg[i])?GO:ds[i]===M.today?NOW:tg[i]?OFF:null)});
 o+=`<line x1="0" x2="${R}" y1="${B}" y2="${B}" stroke="rgba(var(--white),.22)"/>`;
 /* The goal is one line that steps where the goal changed. */
 const way=tg.map((z,i)=>!z?'':`${tg[i-1]?z===tg[i-1]?'':`V${y(z)}`:`M${i*st+2} ${y(z)}`}${tg[i+1]===z?'':`H${i===n-1?R-2:(i+1)*st}`}`).join('');if(way)o+=`<path d="${way}" fill="none" stroke="rgba(var(--white),.55)" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round" stroke-linejoin="round"/>`;if(g)o+=txt(W,y(g)+4,f(g)+(K?'':' g'),'end','fill:var(--ink)');
 const runs=(n>7?avg7(M,ds,q):[]).map(r=>r.map(([i,z])=>[x(i),y(z)]));runs.forEach(s=>{o+=line(s,1,7).replace('rgba(var(--white),1)','var(--halo)')+line(s,1,2.6)});
 if(num)v.forEach((z,i)=>{if(ds[i]>M.today)return;if(z==null){o+=txt(x(i),B-8,'–','middle');return}const t=tg[i]?y(tg[i]):null;let Y=Math.min(B-3,y(z))-7;
  /* A number never sits on the goal or on the average line: it moves up until it is clear of both. */
  const s=over(runs,x(i),K?19:15);for(let c=0;c<4;c++){if(t!=null&&t>Y-14&&t<Y+4)Y=t-7;else if(s&&s[0]<Y+6&&s[1]>Y-15)Y=s[0]-8;else break}
  o+=txt(x(i),Y,K?f(z):Math.round(z)+' g','middle','fill:var(--ink);font-weight:600'+(st<40?';font-size:12px':''))});
 if(last)o+=dates(ds,x,H,R,M.today);
 pick(el,svg(el,W,H,`${K?'Calories':'Protein'} by day. ${D.plain(D.foodLead(M,ds[0],ds[n-1]))}`,o),n,0,st,last?H:B,i=>ds[i]>M.today?D.short(ds[i])+': still to come':dayLine(M,ds[i],W<520),i=>ds[i]<M.start||ds[i]>M.today?null:ds[i],0,el.closest('.grp'))}

/* One line through every night. Where it leaves the usual range (u) the gap is filled: green on the good side. On the other side one
   night by itself is white, and two or more in a row are red. Missing nights are bridged by a faint dotted line, so the line never
   pretends to know them. mark: a dot on each unusual night. num: its number too, where there is room. at: the night drawn by the caller. */
const RUN='var(--bad)';
/* A night is final once it is in, so it never wears the yellow of a day still open: green when better than usual, red in a run of worse nights, white otherwise. */
const shade=(R,i)=>{const r=R.find(r=>r.a<=i&&r.b>=i);return !r?INK:!r.bad?GO:r.n>1?RUN:INK},HERE='fill:var(--ink);font-weight:600';
function nights(p,u,y,q,w,{mark,num,at=-1,boxes=[],W=1e4}={}){
 const b=u&&D.band(u,u.m),top=b&&b.hi,bot=b&&b.lo,R=D.outs(p.map(a=>a[1]),q,u),side=v=>!u?0:v>top?1:v<bot?-1:0,runs=[],solid=[];let o='',cur=null,prev=null;
 const put=(s,a,b,i)=>{if(!cur||cur.s!==s)runs.push(cur={s,p:[a],r:R.find(r=>r.s===s&&r.a<=i&&r.b>=i-1)});cur.p.push(b)};
 p.forEach(([x,v],i)=>{if(v==null)return;const e=[x,v];
  if(prev&&prev.i===i-1){solid[solid.length-1].push([x,y(v)]);const [x0,v0]=prev.e,cs=u&&v!==v0?[top,bot].map(e=>(e-v0)/(v-v0)).filter(k=>k>0&&k<1).sort((a,b)=>a-b):[],ks=[0,...cs,1],pt=k=>[x0+(x-x0)*k,v0+(v-v0)*k];for(let k=1;k<ks.length;k++)put(side(pt((ks[k-1]+ks[k])/2)[1]),pt(ks[k-1]),pt(ks[k]),i)}
  else{solid.push([[x,y(v)]]);if(prev)o+=line([[prev.e[0],y(prev.e[1])],[x,y(v)]],.3,1.5,'1 5');cur=null;const nx=p[i+1];if(!nx||nx[1]==null)o+=`<line x1="${x-1.5}" x2="${x+1.5}" y1="${y(v)}" y2="${y(v)}" stroke="${INK}" stroke-opacity=".6" stroke-width="${w}" stroke-linecap="round"/>`}
  prev={i,e}});
 const lines=runs.map(r=>{const c=!r.s?null:(r.s>0)===(q==='h')?GO:r.r?.n>1?RUN:INK,z=r.p.map(([a,b])=>[a,y(b)]),e=r.s>0?y(top):y(bot);
  if(c)o+=`<path d="M${z[0][0].toFixed(1)} ${e.toFixed(1)}${z.map(([a,b])=>`L${a.toFixed(1)} ${b.toFixed(1)}`).join('')}L${z[z.length-1][0].toFixed(1)} ${e.toFixed(1)}Z" fill="${c}" fill-opacity="${c===GO?.32:c===RUN?.3:.16}"/>`;
  const s=line(z,u&&!c?.55:.95,w);return c===GO||c===RUN?s.replace(/rgba\(var\(--white\),[.\d]+\)/,c):s});
 /* The dot stands on the furthest night of a stretch. Its number is left out where it would touch another number or the line. */
 let m='';if(mark)for(const r of R.filter(r=>r.bad).sort((a,b)=>b.n-a.n)){let i=r.a;for(let k=r.a;k<=r.b;k++)if((p[k][1]-p[i][1])*r.s>=0)i=k;const c=r.n>1?RUN:INK,X=p[i][0],Y=y(p[i][1]);
  if(i!==at)m+=`<circle cx="${X}" cy="${Y}" r="${num?4.5:nar(W)?2.4:3}" fill="${c}"/>`;if(!num)continue;
  if(i===at){const t=`${r.n} nights ${r.s>0?'above':'below'}`;if(r.n>1)m+=tag(boxes,solid,[t],X-boxes[0].w-8-6.6*t.length/2,boxes[0].y,c,W);continue}
  const v=D.rd(p[i][1],0);m+=tag(boxes,solid,r.n>1?[`${v}, ${r.n} nights`,v]:[v],X,Y+(r.s>0?-11:21),c,W)}
 return o+lines.join('')+m}
const nar=W=>W<420;
/* One label in a graph: the first wording that touches no other label and no line, or nothing. */
function tag(boxes,solid,words,x,y,c,W){
 for(const t of words){const w=String(t).length*3.5+2,X=Math.max(w,Math.min(W-w,x)),l=over(solid,X,w);
  if(boxes.some(b=>Math.abs(b.x-X)<b.w+w+3&&Math.abs(b.y-y)<15)||l&&l[1]>y-11&&l[0]<y+3)continue;
  boxes.push({x:X,y,w});return txt(X,y,t,'middle',`font-weight:600;fill:${c}`)}
 return ''}
/* Name, unit, decimals, short name. The names come from the device in use. */
const MET={get r(){const x=Device.r();return [x.n,x.u,0,x.s]},s:['Sleep','',1,'Sleep'],get h(){const x=Device.h();return [x.n,'ms',0,x.s]},get b(){const x=Device.b();return [x.n,'bpm',0,x.s]}};
/* The two ends of the usual range, in gray beside its band. In a thin band they move apart, so they never touch. */
const ends=(x,b,y)=>{const t=y(b.hi),e=y(b.lo),m=(t+e)/2;return txt(x,Math.min(t,m-7)+4,b.hi,'end')+txt(x,Math.max(e,m+7)+4,b.lo,'end')};
/* Nights in a row, from one day to another: 'h:2026-12-01:2026-12-31'. The day the page is about, or today, has a bold white date.
   Recovery and sleep are bars against fixed levels. HRV and resting HR have no fixed level, only this person's usual range:
   the line is each night, and it stands out where it leaves that range. For HRV higher is better, for resting HR lower is. */
function sleep(el,M,arg){
 const [q,a,z]=arg.split(':'),W=el.clientWidth,ds=D.range(a,z),n=ds.length,few=n<20,H=few?206:240,v=ds.map(d=>M.get(d)[q]),ok=v.filter(x=>x!=null);if(!W)return;if(!ok.length)return nothing(el,few?'No nights in these 14 days':'No nights this month');
 const T=12,B=H-28,R=W-44,st=R/n,x=i=>(i+.5)*st;let o='';
 if(q==='s'){const hi=Math.max(9,...ok)+.2,y=z=>B-z/hi*(B-T),bw=Math.max(3,Math.min(20,st-(W<560?3:7)));
  o+=v.map((z,i)=>{if(z==null&&ds[i]>M.today)return '';const h=z==null?2:Math.max(3,B-y(z));return box(x(i)-bw/2,B-h,bw,h,z==null?NONE:tint(q,z))}).join('')+dots(0,R,y(SLEEP))+txt(W,y(SLEEP)+4,SLEEP+' h','end','fill:var(--ink)')+txt(W,B+1,'0 h','end')}
 else if(q==='r'){const y=z=>B-z/100*(B-T),bw=Math.max(3,Math.min(20,st-(W<560?3:7)));
  o+=Device.zones().slice(0,2).map(([z])=>dots(0,R,y(z))+txt(W,y(z)+4,z+MET.r[1],'end')).join('')+v.map((z,i)=>{if(z==null&&ds[i]>M.today)return '';const h=z==null?2:Math.max(3,B-y(z));return box(x(i)-bw/2,B-h,bw,h,z==null?NONE:tint(q,z))}).join('')}
 else{const u=nightRange(M,q,a,z),b=u&&D.band(u,u.m),T=30,B=H-46,[lo,hi]=span(ok.concat(b?[b.lo,b.hi]:[]),{h:12,b:8}[q],0),y=z=>B-(z-lo)/(hi-lo)*(B-T);
  if(b){o+=`<rect x="0" width="${R}" y="${y(b.hi)}" height="${Math.max(2,y(b.lo)-y(b.hi))}" rx="8" fill="rgba(var(--white),.09)"/>`+ends(W,b,y)}
  /* The night the page is about, or the latest one of the month, is always named. */
  const at=v.findLastIndex(z=>z!=null),X=x(at),Y=y(v[at]),s=b?D.band(u,v[at]).out:0,up=s?s>0:at<1||v[at-1]==null||v[at-1]<=v[at],t=D.rd(v[at],0),w=String(t).length*4+2,c=shade(D.outs(v,q,u),at),L={x:Math.min(X,R-w+8),y:up?Y-13:Y+24,w};
  o+=nights(v.map((z,i)=>[x(i),z]),u,y,q,2.4,{mark:1,num:1,at,boxes:[L],W:R})+`<circle cx="${X}" cy="${Y}" r="4.5" fill="${c}" stroke="var(--sheet)" stroke-width="2.5" paint-order="stroke"/>`+txt(L.x,L.y,t,'middle',`font-size:15px;font-weight:600;fill:${c};paint-order:stroke;stroke:var(--halo);stroke-width:4px;stroke-linejoin:round`)}
 o+=dates(ds,x,H,R,few?z:M.today,z===M.today||!few?'Today':D.short(z),HERE);
 pick(el,svg(el,W,H,`${MET[q][0]}, ${n} nights`,o),n,0,st,B,i=>`${D.short(ds[i])}: ${ds[i]>M.today?'still to come':v[i]==null?'no data':q==='s'?D.hm(v[i]):D.rd(v[i],MET[q][2])+(MET[q][1]==='%'?'%':' '+MET[q][1])}`,i=>ds[i]>M.today||ds[i]<M.start&&v[i]==null?null:ds[i])}
/* The usual range a graph shades: from the 30 nights before its last night, or for a month from the six months before it. */
const nightRange=(M,q,a,z)=>D.diff(z,a)<20?D.usualNight(M,q,z):D.usualMonth(M,q,a.slice(0,7));
/* A week of HRV or resting HR: every night has its number, over the same seven columns as the rows below it. */
function wline(el,M,arg){
 const [q,m]=arg.split(':'),W=el.clientWidth,H=170;if(!W)return;const ds=D.range(m,D.add(m,6)),v=ds.map(d=>M.get(d)[q]),ok=v.filter(z=>z!=null);if(!ok.length)return nothing(el,'No nights yet this week');
 const u=D.usualNight(M,q,D.monday(M.today)===m?M.today:m),b=u&&D.band(u,u.m),[lo,hi]=span(ok.concat(b?[b.lo,b.hi]:[]),{h:12,b:8}[q],0),T=30,B=H-32,y=z=>B-(z-lo)/(hi-lo)*(B-T),st=W/7,x=i=>(i+.5)*st,R=D.outs(v,q,u),P=v.map((z,i)=>[x(i),z]),runs=[];
 P.forEach(([a,z],i)=>{if(z==null)return;if(i&&v[i-1]!=null)runs[runs.length-1].push([a,y(z)]);else runs.push([[a,y(z)]])});
 let o=b?`<rect x="0" width="${W}" y="${y(b.hi)}" height="${Math.max(2,y(b.lo)-y(b.hi))}" rx="8" fill="rgba(var(--white),.09)"/>`+(el.closest('.wkn7')?.clientWidth-W>60?ends(-10,b,y):''):'';o+=nights(P,u,y,q,2.4);
 v.forEach((z,i)=>{if(z==null)return;const Y=y(z),t=D.rd(z,0),w=String(t).length*3.9+1,l=over(runs,x(i),w),c=shade(R,i),hit=y0=>l?Math.max(0,Math.min(l[1],y0+3)-Math.max(l[0],y0-11)):0,R0=R.find(r=>r.a<=i&&r.b>=i),A=hit(Y-12),C=hit(Y+22),down=A===C?R0?.s<0:C<A;
  o+=`<circle cx="${x(i)}" cy="${Y}" r="4" fill="${c}"/>`+txt(x(i),down?Y+22:Y-12,t,'middle',`font-size:14px;font-weight:600;fill:${c}${hit(down?Y+22:Y-12)?';paint-order:stroke;stroke:var(--halo);stroke-width:4px;stroke-linejoin:round':''}`)});
 const G=svg(el,W,H,`${MET[q][0]} each night of the week`,o);G.style.overflow='visible';pick(el,G,7,0,st,H,()=>'',i=>canOpen(M,ds[i]),1)}

/* One night in words. The line above the Month rows shows its date, and a screen reader hears all of it. */
const nightLine=(M,d)=>{const x=M.get(d),t=D.WDL[D.dow(d)].slice(0,3)+' '+D.short(d),v=[x.s==null?'':D.hm(x.s)+' sleep',x.r==null?'':Math.round(x.r)+MET.r[1]+' '+MET.r[0],x.h==null?'':MET.h[0]+' '+Math.round(x.h)+' ms',x.b==null?'':Math.round(x.b)+' bpm'].filter(Boolean);return t+': '+(v.join(', ')||(d>M.today?'still to come':'no night recorded'))};
/* The month, one measure per row. Every row shares the same days and week lines, so days line up from section to section. */
function month(el,M,arg){
 const [q,m,last]=arg.split(':'),W=el.clientWidth;if(!W)return;const J=D.monthDays(m).map(d=>({...M.get(d),d,st:M.st(d)})),N=J.length,nar=W<520,R=W-(nar?28:38),st=R/N,x=i=>(i+.5)*st,bw=Math.min(16,Math.max(4,st-(nar?3:7))),h=52,T=8,B=T+h,H=B+(last?26:8),val=J.map(v=>v[q]),ok=val.filter(v=>v!=null),now=J.findIndex(v=>v.d===M.today);let o='';
 const bars=(hi,fill)=>J.map((v,i)=>{if(v[q]==null)return v.d>M.today||v.d<M.start&&q!=='r'?'':box(x(i)-bw/2,B-2,bw,2,NONE);const b=Math.max(3,Math.min(h,v[q]/hi*h));return box(x(i)-bw/2,B-b,bw,b,fill(v))}).join('');
 if(!ok.length)return nothing(el,'No nights this month');
 if(q==='s'){const hi=Math.max(9,...ok);o+=bars(hi,v=>tint('s',v.s))+dots(0,R,B-SLEEP/hi*h)+txt(W,B-SLEEP/hi*h+4,SLEEP+' h','end')}
 if(q==='r')o+=bars(100,v=>tint('r',v.r));
 if(q==='h'||q==='b'){const u=nightRange(M,q,J[0].d,J[N-1].d),b=u&&D.band(u,u.m),[lo,hi]=span(ok.concat(b?[b.lo,b.hi]:[]),q==='h'?8:5),Y=z=>B-4-(z-lo)/(hi-lo)*(h-8);
  if(u)o+=`<rect x="0" width="${R}" y="${Y(b.hi)}" height="${Math.max(2,Y(b.lo)-Y(b.hi))}" rx="6" fill="rgba(var(--white),.08)"/>`+ends(W,b,Y);o+=nights(J.map((v,i)=>[x(i),v[q]]),u,Y,q,nar?1.6:2,{mark:1,W:R})}
 /* Weeks start on Monday, marked by the same faint line in every row. Dates: every day where there is room, else the first of each week. */
 const all=st>=17,wk=J.map((v,i)=>i&&!D.dow(v.d)?i:0).filter(Boolean),near=i=>!all&&now>=0&&i!==now&&Math.abs(i-now)*st<26;
 o=wk.map(i=>`<line x1="${(i*st).toFixed(1)}" x2="${(i*st).toFixed(1)}" y1="0" y2="${B+(last?4:8)}" stroke="rgba(var(--white),.1)"/>`).join('')+o;
 if(last)o+=J.map((v,i)=>!(all||!i||i===now||wk.includes(i))||near(i)||!i&&wk[0]*st<24?'':txt(Math.min(x(i),W-9),H-5,i+1,'middle',i===now?HERE:v.d>M.today?'opacity:.5':'')).join('');
 pick(el,svg(el,W,H,MET[q][0]+' for each day of the month',o),N,0,st,last?H:B,i=>nightLine(M,J[i].d),i=>canOpen(M,J[i].d),0,el.closest('.grp'))}

/* Month, food: the average day of each week, so a change shows as bars that climb or fall. A bar opens its week.
   Each week has its own goal mark, because the goal can change from one week to the next. */
/* Weight over a finished month, with the plan as a dotted line. The two labels at the end keep clear of each other. */
function rweight(el,M,mo){const ds=D.monthDays(mo),w=Recap.working(M,ds[0],ds[ds.length-1]).w;if(!w)return;const W=el.clientWidth,H=150,l=2,r=W-86,v=[...w.pts.map(p=>p.w),...(w.plan==null?[]:[w.plan])],lo=Math.min(...v),hi=Math.max(...v),X=d=>l+D.diff(d,w.d0)/w.span*(r-l),Y=k=>96-(k-lo)/Math.max(.6,hi-lo)*62;
 let a=Y(w.e),b=w.plan==null?null:Y(w.plan);if(b!=null&&Math.abs(a-b)<17){const c=(a+b)/2,up=b<=a?1:-1;a=c+8.5*up;b=c-8.5*up}
 const start=Y(w.s),fall=w.e<w.s,mid=D.add(w.d0,Math.round(w.span/2));
 svg(el,W,H,`Weight went from ${D.wtu(w.s)} to ${D.wtu(w.e)}${w.plan==null?'':`. The plan was ${D.wtu(w.plan)}`}`,`<line x1="${l}" x2="${r}" y1="124" y2="124" stroke="rgba(var(--white),.18)"/>${w.plan==null?'':`<line x1="${l}" x2="${r}" y1="${start}" y2="${Y(w.plan)}" stroke="rgba(var(--white),.55)" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>`+txt(r+8,b+4,D.wt(w.plan)+' plan')}${line(w.pts.map(p=>[X(p.d),Y(p.w)]),.95,2.6)}${txt(r+8,a+4,D.wtu(w.e),'start','fill:var(--ink);font-weight:600')}${txt(l,Math.max(12,start-(fall?10:18)),D.wtu(w.s),'start','fill:var(--ink);font-weight:600')}${txt(l,143,D.short(w.d0))}${txt((l+r)/2,143,D.short(mid),'middle')}${txt(r,143,D.short(w.d1),'end')}`)}
function mfood(el,M,m){
 const W=el.clientWidth;if(!W)return;const ds=D.monthDays(m),a=ds[0],z=ds[ds.length-1],wk=[];for(let d=D.monday(a);d<=z;d=D.add(d,7)){const s=d<a?a:d,e=D.add(d,6)>z?z:D.add(d,6),S=D.stats(M,s,e),now=s<=M.today&&M.today<=e,t=now?M.get(M.today).k:null;wk.push({d,s,e,now,k:S.k??t,part:S.k==null&&t!=null,g:M.target(d)})}
 const n=wk.length,nar=W<420,R=W-(nar?38:46),st=R/n,x=i=>(i+.5)*st,bw=Math.min(56,st-12),T=8,H=196,B=H-46,hi=Math.max(...wk.map(w=>w.k||0),...wk.map(w=>w.g||0),wk.some(w=>w.g)?0:2200)*1.04,h=v=>v/hi*(B-T),goal=wk.some(w=>w.g),ov=nar?0:3;let o='';
 for(let v=1000;v<hi;v+=1000)o+=`<line x1="0" x2="${R}" y1="${B-h(v)}" y2="${B-h(v)}" stroke="rgba(var(--white),.07)"/>`+txt(W,B-h(v)+4,f(v),'end');
 o+=`<line x1="0" x2="${R}" y1="${B}" y2="${B}" stroke="rgba(var(--white),.16)"/>`;
 wk.forEach((w,i)=>{o+=txt(x(i),H-6,w.s===w.e?+w.s.slice(8):+w.s.slice(8)+'–'+ +w.e.slice(8),'middle',(w.now?'fill:var(--mark)':w.s>M.today?'opacity:.6':'')+(st<48?';font-size:12px':''));if(w.k==null)return;
  const b=Math.max(3,h(w.k)),X=x(i)-bw/2,c=Math.min(8,b,bw/2);o+=col(X,B,bw,b,c,w.part?NOW:!w.g?null:M.hit(w.d,w.k)?GO:OFF)});
 wk.forEach((w,i)=>{if(!w.g||w.s>M.today)return;for(const [c,q] of [['var(--halo)',6],[INK,2]])o+=`<line x1="${x(i)-bw/2-ov}" x2="${x(i)+bw/2+ov}" y1="${B-h(w.g)}" y2="${B-h(w.g)}" stroke="${c}" stroke-width="${q}" stroke-linecap="round"/>`});
 /* The average stands under its bar, so it never sits on a goal mark. */
 wk.forEach((w,i)=>{if(w.k!=null)o+=txt(x(i),B+17,f(w.k),'middle','fill:var(--ink);font-weight:600')});
 pick(el,svg(el,W,H,'Average calories a day for each week of the month'+(goal?', each with a mark at its goal':''),o),n,0,st,B,()=>'',i=>wk[i].s>M.today||wk[i].e<M.start?null:'week-'+wk[i].d,1)}

/* One day in a month calendar. Protein: a ring that closes at the goal. Training: a disc. A yellow dot marks today. */
function day(M,q,d){
 const x=M.get(d),now=d===M.today,st=d>M.today||d<M.start?null:M.st(d),c=(fill,s='')=>`<circle cx="18" cy="18" r="15.5" fill="${fill}" ${s}/>`;let o='',ink='var(--ink2)';
 if(d<=M.today&&d>=M.start){
  if(q==='p'&&x.k!=null){const a=M.protein(x.d)?Math.max(0,x.p/M.protein(x.d)):0,C=2*Math.PI*14.5,r=(s,e='')=>`<circle cx="18" cy="18" r="14.5" fill="none" stroke="${s}" stroke-width="3" ${e}/>`;ink=INK;o=r('rgba(var(--white),.1)')+(a>.01?r(a>=1?GO:now?NOW:WARN,`stroke-linecap="round" stroke-dasharray="${a>=1?C:a*C} ${C}" transform="rotate(-90 18 18)"`):'')}
  if(q==='t'){if(st==='T'){o=c(GO);ink='var(--on)'}else if(st==='R'){o=c(OFF);ink='rgb(var(--white))'}else if(st==='M'){o=c(LOW);ink='rgb(var(--white))'}else if(st==='?')o=`<circle cx="18" cy="18" r="14.8" fill="none" stroke="var(--ink3)" stroke-width="1.4" stroke-dasharray="4 3.75"/>`}}
 return `<svg viewBox="0 0 36 42" aria-hidden="true">${o}<text x="18" y="22.5" text-anchor="middle" style="font-size:13px;font-weight:${o?600:400};fill:${ink}">${+d.slice(8)}</text>${now?`<circle cx="18" cy="39" r="2" fill="${NOW}"/>`:''}</svg>`}
const wkAxis=(M,ds,x,H,mark='fill:var(--mark)')=>ds.map((d,i)=>txt(x(i),H-4,D.WDL[i].slice(0,1),'middle',d===M.today?mark:'')).join('');
/* Week, food. Calories: one plain bar per day against the goal line; the day itself lists what was eaten.
   Protein: a ring per day that closes at the daily minimum, so it reads as done or not done yet. */
function wfood(el,M,arg){
 const [q,m]=arg.split(':'),W=el.clientWidth;if(!W)return;const nar=W<560,ds=D.range(m,D.add(m,6)),v=ds.map(M.get),R=W-(nar?38:52),st=R/7,x=i=>(i+.5)*st,open=i=>ds[i]>M.today||ds[i]<M.start?null:ds[i];let o='';
 /* On a phone the rings use the full width, so they get day letters of their own. */
 if(q==='p'){const st=(nar?W:R)/7,x=i=>(i+.5)*st,r=Math.min(26,st/2-(nar?5:4)),w=nar?4:5,h=2*r+w+4,H=h+(nar?24:0),Y=h/2,C=2*Math.PI*r;if(nar)o+=wkAxis(M,ds,x,H);
  v.forEach((z,i)=>{if(z.k==null){o+=ds[i]<M.today&&ds[i]>=M.start?txt(x(i),Y+4.5,'–','middle'):`<circle cx="${x(i)}" cy="${Y}" r="${r}" fill="none" stroke="rgba(var(--white),.07)" stroke-width="${w}"/>`;return}
   const a=M.protein(ds[i])?Math.min(1,Math.max(0,z.p/M.protein(ds[i]))):0,c=a>=1?GO:ds[i]===M.today?NOW:WARN;
   o+=`<circle cx="${x(i)}" cy="${Y}" r="${r}" fill="none" stroke="rgba(var(--white),.1)" stroke-width="${w}"/>`+(a>.01?`<circle cx="${x(i)}" cy="${Y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${a>=1?C:a*C} ${C}" transform="rotate(-90 ${x(i)} ${Y})"/>`:'')+txt(x(i),Y+(nar?4.5:5),Math.round(z.p),'middle',`fill:var(--ink);font-weight:600;font-size:${nar?13:15}px`)});
  return pick(el,svg(el,W,H,`Protein for each day of the week${M.protein(ds[0])?`, as rings that close at ${M.protein(ds[0])} g`:' in grams'}`,o),7,0,st,H,()=>'',open,1)}
 const g=M.target(m),bw=Math.min(52,st-(nar?12:20)),T=22,H=nar?230:250,B=H-26,hi=Math.max(g||0,...v.map(z=>z.k||0),g?0:2200)*1.04,h=z=>z/hi*(B-T);
 for(let z=1000;z<hi;z+=1000)if(!g||Math.abs(h(z)-h(g))>16)o+=`<line x1="0" x2="${R}" y1="${B-h(z)}" y2="${B-h(z)}" stroke="rgba(var(--white),.07)"/>`+txt(W,B-h(z)+4,f(z),'end');
 o+=`<line x1="0" x2="${R}" y1="${B}" y2="${B}" stroke="rgba(var(--white),.16)"/>`;
 v.forEach((z,i)=>{const d=ds[i],now=d===M.today;o+=txt(x(i),H-6,(nar?D.WDL[i].slice(0,1):D.WDL[i].slice(0,3)+' '+ +d.slice(8)),'middle',now?'fill:var(--mark)':d>M.today?'opacity:.6':'');
  if(z.k==null){if(d<M.today&&d>=M.start)o+=nar?txt(x(i),B-22,'Not','middle','font-size:12px')+txt(x(i),B-8,'logged','middle','font-size:12px'):txt(x(i),B-10,'Not logged','middle');return}const a=Math.max(3,h(z.k)),X=x(i)-bw/2,c=Math.min(nar?7:10,a,bw/2);
  o+=col(X,B,bw,a,c,M.met(d)?GO:now?NOW:g?OFF:null)});
 if(g)o+=dots(0,R,B-h(g))+txt(W,B-h(g)+4,f(g),'end','fill:var(--ink)');
 v.forEach((z,i)=>{if(z.k==null)return;const L=B-h(g||0);let y=B-Math.max(3,h(z.k))-8;if(g&&L>y-14&&L<y+4)y=L-7;o+=txt(x(i),y,f(z.k),'middle','fill:var(--ink);font-weight:600'+(st<40?';font-size:12px;letter-spacing:-.04em':''))});
 pick(el,svg(el,W,H,'Calories for each day of the week'+(g?', with a line at the goal':''),o),7,0,st,B,()=>'',open,1)}
/* Week, sleep: hours each night against the 7 h line */
function wsleep(el,M,m){
 const W=el.clientWidth,H=Math.max(190,Math.min(320,el.clientHeight));if(!W)return;const ds=D.range(m,D.add(m,6)),v=ds.map(d=>M.get(d).s),ok=v.filter(z=>z!=null);if(!ok.length)return nothing(el,'No nights yet this week');
 const L=30,st=(W-L)/7,x=i=>L+(i+.5)*st,T=8,B=H-26,hi=Math.max(9,...ok),bw=Math.min(42,st-6),h=z=>Math.max(4,z/hi*(B-T));
 pick(el,svg(el,W,H,'Hours of sleep each night, with a line at 7 hours',ds.map((d,i)=>{const z=v[i];if(z==null)return d<=M.today&&d>=M.start?box(x(i)-bw/2,B-2,bw,2,NONE):'';const a=h(z),low=a<48;return box(x(i)-bw/2,B-a,bw,a,tint('s',z))+D.hm(z).split(' ').map((t,k)=>txt(x(i),(low?B-a-20:B-22)+k*14,t,'middle',`fill:${!low&&z>=SLEEP?'var(--on)':'rgb(var(--white))'}`+(k?'':';font-weight:600'))).join('')}).join('')+dots(L,W,B-h(SLEEP))+txt(0,B-h(SLEEP)+4,'7 h')+wkAxis(M,ds,x,H,HERE)),7,L,st,H-20,()=>'',i=>canOpen(M,ds[i]),1)}
/* Week, recovery: each morning sits in its zone */
function wrec(el,M,m){
 const W=el.clientWidth,H=Math.max(190,Math.min(320,el.clientHeight));if(!W)return;const ds=D.range(m,D.add(m,6)),v=ds.map(d=>M.get(d).r);if(!v.some(z=>z!=null))return nothing(el,'No nights yet this week');
 const L=0,st=W/7,x=i=>(i+.5)*st,T=0,B=H-24,rr=Math.min(17,st/2-3),y=z=>B-rr-3-z/100*(B-T-2*rr-6),zone=(a,b,c)=>`<rect x="0" width="${W}" y="${a===0?y(b):b===100?T:y(b)}" height="${(a===0?B:y(a))-(b===100?T:y(b))-3}" rx="10" fill="${c}" opacity=".13"/>`;let s=[],ln='';const e=()=>{ln+=line(s,.3,2);s=[]};v.forEach((z,i)=>z==null?e():s.push([x(i),y(z)]));e();
 pick(el,svg(el,W,H,MET.r[0]+' each morning in its zone',Device.zones().map(([a,b,t])=>zone(a,b,{g:GO,m:MID,l:LOW}[t])).join('')+ln+v.map((z,i)=>z==null?'':`<circle cx="${x(i)}" cy="${y(z)}" r="${rr}" fill="${tint('r',z)}"/>`+txt(x(i),y(z)+4.5,Math.round(z),'middle',`font-weight:600;fill:${Device.tone(z)==='l'?'rgb(var(--white))':'var(--on)'}`)).join('')+wkAxis(M,ds,x,H,HERE)),7,L,st,H-20,()=>'',i=>canOpen(M,ds[i]),1)}
return {avg7,foodDays,day,mini,weight,food,sleep,wline,nightRange,month,mfood,rweight,wdays,wfood,wsleep,wrec,dayLine,MET,tint,SLEEP}
})();
