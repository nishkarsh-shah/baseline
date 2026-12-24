/* The page around the demo. It sends nothing and loads nothing from other sites. */
(()=>{
const $=id=>document.getElementById(id),all=(q,r=document)=>[...r.querySelectorAll(q)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const frame=$('demo'),set={plan:'gain',unit:'kg',sleep:'none',size:'computer'},wide=matchMedia('(min-width:821px)');
const SAY={start:'Start with 1, or click anywhere in the app.',meal:'A meal is typed in for you. Press the arrow next to it to add it.',added:'Added. Click the meal to see it or correct the number. Next, try 2.',week:'Each bar is a day, and the dotted line is the calorie goal. Click any day to open it.',own:'Pick an option and the app changes below. The demo starts fresh each time.',
 gain:'Set to gain weight: a day turns green when it reaches the goal.',lose:'Set to lose weight: a day turns green at the goal or a little under it.',kg:'Weight now shows in kilograms.',lb:'Weight now shows in pounds.',
 none:'Sleep is off. Everything else works without it.',typed:'Preview: only the hours you type in each morning.',watch:'Preview: how an Apple Watch would look. This connection isn’t built yet.',band:'Preview: a band that also gives a recovery score.'};
const ORDER=['meal','week','own'],done=new Set(),step=k=>document.querySelector(`[data-step=${k}]`),say=k=>{$('hint').textContent=SAY[k]};let ring=null;
/* The next thing to try is the white button. Finished ones get a check mark. */
const marks=()=>{const n=ORDER.find(k=>!done.has(k));ORDER.forEach((k,i)=>{const b=step(k),d=done.has(k);b.classList.toggle('done',d);b.classList.toggle('next',k===n);b.querySelector('b').textContent=d?'✓':i+1;b.setAttribute('aria-label',b.lastChild.textContent+(d?', done':''))})};
const finish=k=>{done.add(k);marks()},calm=matchMedia('(prefers-reduced-motion:reduce)');
const options=on=>{$('options').hidden=!on;step('own').setAttribute('aria-expanded',on)};
const unring=()=>{ring?.cancel();ring=null};
const url=()=>{const q=[];if(set.plan==='lose')q.push('lose');if(set.unit==='lb')q.push('unit=lb');if(set.sleep!=='none')q.push('sleep='+set.sleep);q.push('reset');return 'demo/index.html?'+q.join('&')};
const inside=()=>{try{const w=frame.contentWindow,d=frame.contentDocument;return d&&d.getElementById('view')?{w,d}:null}catch{return null}};
const press=()=>{for(const g of all('[data-set]'))for(const b of all('button',g))b.setAttribute('aria-pressed',b.dataset.v===set[g.dataset.set]);$('win').classList.toggle('phone',set.size==='phone');$('full').href=url()};
/* Bring the whole window into view, so the buttons and what they change are seen together */
const see=()=>{const r=$('win').getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)$('win').scrollIntoView({block:'center'})};
const STEP={
 meal(p){options(false);p.w.location.hash='today';say('meal');setTimeout(()=>{const i=p.d.getElementById('eat'),b=i?.form.querySelector('[type=submit],button:not([type=button])');if(!i)return;i.value='chicken rice bowl and a banana';i.dispatchEvent(new p.w.Event('input',{bubbles:true}));i.focus({preventScroll:true});unring();
  if(b)ring=b.animate([{boxShadow:'0 0 0 0 rgba(255,225,77,.9)'},{boxShadow:`0 0 0 ${calm.matches?4:14}px rgba(255,225,77,${calm.matches?.9:0})`}],{duration:calm.matches?1:1300,iterations:calm.matches?1:Infinity,fill:'forwards'})},120)},
 week(p){options(false);unring();p.w.location.hash='week';say('week');finish('week')},
 own(){const on=$('options').hidden;options(on);unring();say(on?'own':'start')}};
/* Every option starts the demo again with matching data, on the page that was open. */
function load(keep=true){unring();const h=keep&&inside()?.w.location.hash.slice(1)||'';frame.src=url()+(h&&!/^(about|setup|custom)/.test(h)?'#'+h:'');press()}
function choose(g,v){if(set[g]===v)return;set[g]=v;if(g==='size')return press();say(v);finish('own');toSleep=g==='sleep'&&v!=='none';load()}
/* The sleep card is further down, so show it after its option changes. Only the app scrolls, not this page. */
let toSleep=false;
function showSleep(p,n=0){const c=(p.d.querySelector('#view .slp,#view [data-go^=sleep]')||all('#view h2',p.d).find(h=>/^Sleep/.test(h.textContent)))?.closest('section');if(!c)return n<20?setTimeout(showSleep,100,p,n+1):0;let s=c.parentElement;while(s&&!(s.scrollHeight>s.clientHeight+4&&/auto|scroll/.test(p.w.getComputedStyle(s).overflowY)))s=s.parentElement;s??=p.d.scrollingElement;const r=c.getBoundingClientRect();s.scrollBy({top:r.top-Math.max(80,(p.w.innerHeight-r.height)/2-30),behavior:calm.matches?'auto':'smooth'})}
frame.addEventListener('load',()=>{const p=inside();if(!p)return;if(toSleep&&p.w.location.search.includes('sleep='+set.sleep)){toSleep=false;setTimeout(showSleep,300,p)}p.d.getElementById('eat')?.form.addEventListener('submit',()=>{if(p.d.getElementById('eat').value.trim()){unring();say('added');finish('meal')}},true);p.w.addEventListener('hashchange',()=>{if(p.w.location.hash.startsWith('#week')&&!done.has('week')){say('week');finish('week')}})});
for(const k of ORDER)step(k).addEventListener('click',()=>{const p=inside();if(p){see();STEP[k](p)}});
for(const g of all('[data-set]'))g.addEventListener('click',e=>{const b=e.target.closest('button');if(b)choose(g.dataset.set,b.dataset.v)});
$('again').addEventListener('click',()=>{Object.assign(set,{plan:'gain',unit:'kg',sleep:'none'});done.clear();marks();options(false);say('start');load(false);see()});
/* The app loads only when its window is close, and never on a small screen. */
$('bar').hidden=false;press();marks();say('start');const start=()=>{if(wide.matches&&!frame.getAttribute('src'))load(false)};
if('IntersectionObserver' in window){const o=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting))start()},{rootMargin:'600px'});o.observe($('live'))}else start();wide.addEventListener('change',start);
/* Prompts: the same list the app shows on its Customize page */
const SEE={manual:'typed',watch:'watch',whoop:'band',nosleep:'none'},list=PROMPTS.filter(x=>x.g);let cur='me';$('own').hidden=false;
$('picks').innerHTML=[...new Set(list.map(x=>x.g))].reverse().map(g=>`<h3>${esc(g)}</h3><div class="chips">${list.filter(x=>x.g===g).map(x=>`<button type="button" data-id="${esc(x.id)}">${esc(x.n)}</button>`).join('')}</div>`).join('');
const text=x=>typeof promptText==='function'?promptText(x):x.p;
function show(){const x=list.find(p=>p.id===cur);for(const b of all('#picks button'))b.setAttribute('aria-pressed',b.dataset.id===cur);
 $('prompt').innerHTML=`<div class="hd"><h4>${esc(x.n)}</h4><button type="button" class="btn">Copy prompt</button></div><p>${esc(x.s)}</p><pre tabindex="0">${esc(text(x))}</pre>${SEE[cur]?'<p class="see wide-only"><button type="button" class="link">See how it looks in the demo</button></p>':''}`;
 $('prompt').querySelector('.see button')?.addEventListener('click',()=>{options(true);$('win').scrollIntoView({block:'center'});set.sleep===SEE[cur]?say(SEE[cur]):choose('sleep',SEE[cur])});
 const b=$('prompt').querySelector('.btn');b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text(x));b.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents($('prompt').querySelector('pre'));const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected, now copy'}setTimeout(()=>b.textContent='Copy prompt',2500)})}
$('picks').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cur=b.dataset.id;show()}});show();
})();
