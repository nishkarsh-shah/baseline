/* The page around the demo. It sends nothing and loads nothing from other sites. */
(()=>{
const $=id=>document.getElementById(id),all=(q,r=document)=>[...r.querySelectorAll(q)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const frame=$('demo'),set={plan:'gain',unit:'kg',sleep:'none',size:'computer'},wide=matchMedia('(min-width:821px)');
const JUMPS=[['today','Today'],['eat','Log some food'],['week','Week'],['month','Month'],['weight','Weight'],['setup','Settings'],['custom','Customize']];
const HINT={eat:'A meal is filled in for you. Press the arrow, then click the entry to correct it by hand.',today:'Answer whether you trained, or add a weigh-in.',week:'Click a day or a title to see more.',month:'Click a day, a week’s bar or a title to see more.',weight:'The dotted line is the path to the goal.',setup:'Switch between losing and gaining, or kg and lb.',custom:'Each option shows a prompt you can copy.'};
const SLEEP={none:'No sleep data. Everything else works without it.',typed:'Preview: only the hours you type in each morning.',watch:'Preview: how it would look with an Apple Watch, which has no recovery score. This connection isn’t built yet.',band:'Preview: a band that also gives a recovery score.'};
const url=()=>{const q=[];if(set.plan==='lose')q.push('lose');if(set.unit==='lb')q.push('unit=lb');if(set.sleep!=='none')q.push('sleep='+set.sleep);q.push('reset');return 'demo/index.html?'+q.join('&')};
const inside=()=>{try{const w=frame.contentWindow,d=frame.contentDocument;return d&&d.getElementById('view')?{w,d}:null}catch{return null}};
const press=()=>{for(const g of all('[data-set]'))for(const b of all('button',g))b.setAttribute('aria-pressed',b.dataset.v===set[g.dataset.set]);$('win').classList.toggle('phone',set.size==='phone');$('full').href=url()};
const mark=()=>{const p=inside(),h=(p?.w.location.hash.slice(1)||'today').split('-')[0];for(const b of all('#jumps button'))b.setAttribute('aria-pressed',b.dataset.to===h)};
function go(to){
 const p=inside();if(!p)return;p.w.location.hash=to==='eat'?'today':to;$('hint').textContent=HINT[to]||'';
 if(to==='eat')setTimeout(()=>{const i=p.d.getElementById('eat');if(i){i.value='chicken rice bowl and a banana';i.dispatchEvent(new p.w.Event('input',{bubbles:true}));i.focus({preventScroll:true})}},120)}
/* Every switch starts the demo again with matching data, on the page that was open. */
function load(keep=true){const h=keep&&inside()?.w.location.hash.slice(1)||'';frame.src=url()+(h&&!/^(about|setup|custom)/.test(h)?'#'+h:'');press()}
frame.addEventListener('load',()=>{const p=inside();if(p)p.w.addEventListener('hashchange',mark);mark()});
$('jumps').innerHTML=JUMPS.map(([k,n])=>`<button type="button" data-to="${k}" aria-pressed="false">${n}</button>`).join('');
$('jumps').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.to)});
for(const g of all('[data-set]'))g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||set[g.dataset.set]===b.dataset.v)return;set[g.dataset.set]=b.dataset.v;if(g.dataset.set==='size')return press();
 $('hint').textContent=g.dataset.set==='sleep'?SLEEP[b.dataset.v]:g.dataset.set==='plan'?(b.dataset.v==='lose'?'Green now means at the goal or a little under it.':'Green now means at the goal or above it.'):'';load()});
$('again').addEventListener('click',()=>{$('hint').textContent='Everything is back to the start.';load(false)});
/* The app loads only when its window is close, and never on a small screen. */
$('controls').hidden=false;press();const start=()=>{if(wide.matches&&!frame.getAttribute('src'))load(false)};
if('IntersectionObserver' in window){const o=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting))start()},{rootMargin:'600px'});o.observe($('live'))}else start();wide.addEventListener('change',start);
/* Prompts: the same list the app shows on its Customize page */
const SEE={manual:'typed',watch:'watch',whoop:'band',nosleep:'none'},list=PROMPTS.filter(x=>x.g);let cur='me';$('own').hidden=false;
$('picks').innerHTML=[...new Set(list.map(x=>x.g))].reverse().map(g=>`<h3>${esc(g)}</h3><div class="chips">${list.filter(x=>x.g===g).map(x=>`<button type="button" data-id="${esc(x.id)}">${esc(x.n)}</button>`).join('')}</div>`).join('');
const text=x=>typeof promptText==='function'?promptText(x):x.p;
function show(){const x=list.find(p=>p.id===cur);for(const b of all('#picks button'))b.setAttribute('aria-pressed',b.dataset.id===cur);
 $('prompt').innerHTML=`<div class="hd"><h4>${esc(x.n)}</h4><button type="button" class="btn">Copy prompt</button></div><p>${esc(x.s)}</p><pre tabindex="0">${esc(text(x))}</pre>${SEE[cur]?'<p class="see wide-only"><button type="button" class="link">See how it looks in the demo</button></p>':''}`;
 $('prompt').querySelector('.see button')?.addEventListener('click',()=>{const b=document.querySelector(`[data-set=sleep] [data-v=${SEE[cur]}]`);$('live').scrollIntoView();b.click();b.focus({preventScroll:true})});
 const b=$('prompt').querySelector('.btn');b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text(x));b.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents($('prompt').querySelector('pre'));const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected, now copy'}setTimeout(()=>b.textContent='Copy prompt',2500)})}
$('picks').addEventListener('click',e=>{const b=e.target.closest('button');if(b){cur=b.dataset.id;show()}});show();
})();
