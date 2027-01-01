/* Motion that shows what changed: pages settle in, charts grow from their base line, and a number counts only when it was changed.
   Uses the browser's own animations, so nothing is written into the page and a redraw can't break it. Off with reduced motion. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)'),EASE='cubic-bezier(.22,1,.36,1)',$=i=>document.getElementById(i);
const go=(e,frames,duration,delay=0,at=0)=>{const a=e.animate(frames,{duration,delay,easing:EASE,fill:'backwards'});if(at)a.currentTime=at;return a};
const page=()=>{const h=(location.hash.slice(1)||'today');return /^sleep-[a-z]-all/.test(h)?'patterns':h.startsWith('sleep')?'sleep':h};
/* A page opened from inside another one comes in from the right, and going back comes in from the left. The window grows or shrinks to fit along the way. */
let tall=0;const push=(back)=>{const x=back?-64:64,s=$('sheet'),h=s.offsetHeight;for(const e of [$('sbody'),$('stitle')])if(e)go(e,[{opacity:0,transform:`translateX(${x}px)`},{opacity:1,transform:'none'}],460);if(tall&&Math.abs(tall-h)>8)go(s,[{height:tall+'px'},{height:h+'px'}],460)};

/* ---- Cards and calendar days, once per page ---- */
function enter(root,filled){
 /* After loading, the empty cards are already there, so only what's inside them appears. */
 [...root.querySelectorAll('.pane')].slice(0,8).forEach((p,i)=>filled?[...p.children].forEach(c=>go(c,[{opacity:0},{}],320,i*30)):go(p,[{opacity:0,transform:'translateY(14px)'},{}],460,i*45));
 root.querySelectorAll('.mcg').forEach(g=>[...g.querySelectorAll('svg')].forEach((s,i)=>go(s,[{opacity:0,transform:'scale(.7)'},{}],320,120+i*9)));
 root.querySelectorAll('.track i').forEach(fillUp)}
const fillUp=e=>{e.style.transformOrigin='left';go(e,[{transform:'scaleX(0)'},{transform:'none'}],650,80)};

/* ---- Charts. The app draws them again on every save, so a chart that is still growing picks up where it was. ---- */
const started=new WeakMap();
function chart(el){
 const s=el.querySelector('svg.ch');if(!s||s.dataset.m)return;s.dataset.m=1;
 const key=location.hash+el.dataset.chart+el.dataset.arg,now=performance.now();let t=started.get(el);if(t?.key!==key)started.set(el,t={key,at:now});
 const past=now-t.at;if(past>1100)return;
 const bars=[...s.querySelectorAll('path,rect')].filter(b=>b.localName==='path'?/^M[\d.-]+ [\d.-]+V.*Q.*Z$/.test(b.getAttribute('d')):b.hasAttribute('rx')&&!b.classList.contains('cur')&&!b.hasAttribute('opacity')&&!/^rgba\(var\(--white\),\.0/.test(b.getAttribute('fill')));
 bars.forEach((b,i)=>{const y=b.localName==='path'?+b.getAttribute('d').match(/^M[\d.-]+ ([\d.-]+)/)[1]:+b.getAttribute('y')+ +b.getAttribute('height');b.style.transformOrigin=`0 ${y}px`;go(b,[{transform:'scaleY(0)'},{transform:'none'}],560,Math.min(i*12,360),past)});
 s.querySelectorAll('polyline:not([stroke-dasharray])').forEach(l=>{const n=l.getTotalLength();if(n)go(l,[{strokeDasharray:`0 ${n}`},{strokeDasharray:`${n} 0`}],900,60,past)});
 if(!bars.length)s.querySelectorAll('circle').forEach(c=>go(c,[{opacity:0},{}],300,Math.min(700,60),past))}

/* ---- Numbers that were changed ---- */
const last=new WeakMap(),busy=new WeakSet(),read=n=>{const m=n?.nodeType===3&&n.data.match(/^([\d,]+(?:\.\d+)?)(\D*)$/);return m?{v:+m[1].replace(/,/g,''),d:(m[1].split('.')[1]||'').length,u:m[2]}:null};
function count(el,quiet){
 const n=el.firstChild,x=read(n);if(busy.has(el))return;const old=last.get(el);last.set(el,x?.v??0);if(quiet||!x||old==null||old===x.v)return;
 busy.add(el);let on=1;const t0=performance.now(),f=v=>v.toLocaleString('en-US',{minimumFractionDigits:x.d,maximumFractionDigits:x.d})+x.u,end=n.data;
 /* n.want is what the app last wrote here. The count always ends on it, also when the browser stops drawing frames. */
 const stop=()=>{if(!on)return;on=0;clearTimeout(tm);busy.delete(el);n.data=n.want??end;last.set(el,read(n)?.v??0)},tm=setTimeout(stop,700);
 const step=t=>{if(!on)return;const q=Math.max(0,(t-t0)/600);if(q>=1||!el.isConnected||el.firstChild!==n||(n.want??end)!==end)return stop();
  n.data=f(old+(x.v-old)*(1-(1-q)**4));requestAnimationFrame(step)};step(t0)}

let was={},empty=false;
function look(list){
 if(calm.matches)return;if($('view').querySelector('.sk')){empty=true;return}
 for(const id of ['view','sbody']){const root=$(id),open=$('sheet').classList.contains('on');if(id==='sbody'&&!open){was.sbody='';continue}
  if(id==='view'&&open)continue;const k=page(),fresh=root.querySelector('.pane')&&was[id]!==k;
  if(fresh&&id==='sbody'&&(k==='patterns'&&was.sbody||was.sbody==='patterns')){push(k!=='patterns');was.sbody=k}
  else if(fresh){const back=id==='view'&&was.left===k;was[id]=k;if(id==='view')was.left=k;if(!back||id==='sbody')enter(root,empty&&id==='view');if(id==='view')empty=false}
  root.querySelectorAll('[data-chart]').forEach(chart);root.querySelectorAll('.big,.mid').forEach(e=>count(e,fresh));
  if(!fresh)for(const m of list)for(const n of m.addedNodes||[]){if(n.nodeType!==1)continue;if(n.matches('li.fi'))go(n,[{opacity:0,transform:'translateY(-8px)'},{}],380);if(n.matches('.track i'))fillUp(n);n.querySelectorAll('.track i').forEach(fillUp)}}
 if($('sheet').classList.contains('on')){const h=$('sheet').offsetHeight;requestAnimationFrame(()=>{tall=h})}else tall=0}
const seen=new MutationObserver(look);for(const i of ['view','sbody'])seen.observe($(i),{childList:true,subtree:true});addEventListener('hashchange',()=>look([]));

/* The day's mark answers the button that was pressed. */
document.addEventListener('click',e=>{if(calm.matches||!e.target.closest('[data-act=train]'))return;setTimeout(()=>{const s=document.querySelector('.days .now svg');if(s)go(s,[{transform:'scale(.4)'},{transform:'scale(1.16)',offset:.6},{transform:'none'}],420)},90)});
look([])})();
