// Things that must stay in step.  Run: node --test src/tests/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const at=p=>path.join(__dirname,'../..',p),read=p=>fs.readFileSync(at(p),'utf8');
test('docs/prompts.md matches src/app/prompts.js',()=>A.equal(read('docs/prompts.md'),require('../make-prompts.js')()));
/* Every device follows the same shape: a short file on sync.js, its name from devices.js, and the fingerprint of the script beside it. */
test('every device add-on is built the same way',()=>{const dir=at('src/app/addons'),DEV=require('../app/devices.js').DEVICE,sync=read('src/app/addons/sync.js'),all=fs.readdirSync(dir).filter(d=>fs.statSync(path.join(dir,d)).isDirectory());A(all.includes('whoop'));
 for(const d of all){const js=read(`src/app/addons/${d}/${d}.js`);let o;const src=new Function(sync+js+';return Source')()({changed(){}});new Function('Sync',js+';return Source')((_,x)=>{o=x})({});
  A(src.name===o.name&&DEV[o.name],d+' has a name from devices.js');A.match(o.has,/^s?[rzhb]*$/);A.equal(typeof src.sync,'function');A.doesNotMatch(js,/fetch\(|childProcess|eval\(/,d+' leaves the work to sync.js');
  A.equal(o.pin,crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,d,o.file))).digest('hex'),d+' runs only the script in this repository')}});
test('every device in the app has a prompt, and the list on the page leads to it',()=>{const {SOURCES}=require('../app/prompts.js'),page=read('docs/prompts.md'),n=SOURCES.map(x=>x.n);for(const d of Object.keys(require('../app/devices.js').DEVICE))A(n.includes(d),d);
 const ids=[...page.matchAll(/^#+ (.+)$/gm)].map(m=>m[1].toLowerCase().replace(/ /g,'-'));for(const [,a] of page.matchAll(/\]\(#([^)]+)\)/g))A(ids.includes(a),a)});
test('the standard app runs nothing on the computer',()=>{A(!/whoop\.js|sync\.js|full-access/.test(read('src/app/index.html')));A(!/childProcess\.exec/.test(read('src/app/app.js')))});
test('profile.js is blank',()=>{const PROFILE=new Function(read('src/app/profile.js')+';return PROFILE')();A.deepEqual([PROFILE.goal.kg,PROFILE.goal.by,PROFILE.startKg,PROFILE.where,PROFILE.eats,PROFILE.about,PROFILE.presets.length,PROFILE.plan,PROFILE.proteinMin,PROFILE.sessions],[null,null,0,'','','',0,'',0,0])});
test('no style name is used for two different things',()=>{const css=read('src/app/style.css'),i=css.indexOf('/* Saved meals in Settings */'),end=css.indexOf('/* Recovery compared',i),names=c=>new Set(c.match(/\.[a-z][\w-]*/gi)||[]),old=names(css.slice(0,i)),shared=['.nm','.on','.pill','.setup','.sh3','.srow','.sub'];A(i>0&&end>i);A.deepEqual([...names(css.slice(i,end))].filter(n=>old.has(n)&&!shared.includes(n)&&!/^\.\d/.test(n)),[])});
/* On a phone vh counts the space behind the browser's address bar, so anything placed with it lands in the wrong spot. */
test('the walkthrough places nothing with vh',()=>{A.doesNotMatch(read('src/demo/guide.css').replace(/\/\*[^]*?\*\//g,''),/\dvh/)});
test('no page starts with an empty Today, Week and Month switch',()=>{for(const p of ['src/app/index.html','src/demo/index.html','src/demo/guided.html'])A.equal(read(p).match(/data-tab="(today|week|month)"/g)?.length,6,p)});
test('the update page starts with the version the app shows',()=>{const v=/const VERSION='([\d.]+)'/.exec(read('src/app/charts.js'))[1],page=read('src/demo/update.html');A.equal(/\{v:'([\d.]+)'/.exec(page)[1],v);A.doesNotMatch(page,/fetch\(|XMLHttpRequest|localStorage|<script src|<link/)});
test('the update page reads and orders versions such as 1.2 and 1.2.1',()=>{const page=read('src/demo/update.html'),line=n=>page.match(new RegExp('^const '+n+'=.*$','m'))[0],{cmp,at}=new Function(`let location;${line('cmp')}\n${line('hash')}\nreturn{cmp,at:h=>{location={hash:h};return hash()}}`)();
 const order=['1.0','1.1','1.2','1.2.1','1.2.2','1.2.10','1.3','1.10','2.0'];for(let i=0;i<order.length;i++)for(let j=0;j<order.length;j++)A.equal(Math.sign(cmp(order[i],order[j])),Math.sign(i-j),order[i]+' and '+order[j]);A.equal(cmp('1.2','1.2.0'),0);
 for(const v of order)A.equal(at('#'+v),v);for(const h of ['','#all','#1','#1.','#1.2.','#1.2.3.4','#1.2.x','#1.2<b>'])A.equal(at(h),'',h);
 const REL=[...page.matchAll(/^\{v:'([\d.]+)'/gm)].map(m=>m[1]);A(REL.length>1);REL.forEach((v,i)=>A(!i||cmp(REL[i-1],v)>0,v+' is in order'))});
