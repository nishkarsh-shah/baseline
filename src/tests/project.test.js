// Things that must stay in step.  Run: node --test src/tests/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const at=p=>path.join(__dirname,'../..',p),read=p=>fs.readFileSync(at(p),'utf8');
test('docs/prompts.md matches src/app/prompts.js',()=>A.equal(read('docs/prompts.md'),require('../make-prompts.js')()));
test('whoop.js only runs the whoop.py in this repository',()=>A.equal(/PIN='([0-9a-f]{64})'/.exec(read('src/app/addons/whoop/whoop.js'))[1],crypto.createHash('sha256').update(fs.readFileSync(at('src/app/addons/whoop/whoop.py'))).digest('hex')));
test('the standard app runs nothing on the computer',()=>{A(!/whoop\.js|full-access/.test(read('src/app/index.html')));A(!/childProcess\.exec/.test(read('src/app/app.js')))});
test('profile.js is blank',()=>{const PROFILE=new Function(read('src/app/profile.js')+';return PROFILE')();A.deepEqual([PROFILE.goal.kg,PROFILE.goal.by,PROFILE.startKg,PROFILE.where,PROFILE.eats,PROFILE.about,PROFILE.presets.length,PROFILE.plan,PROFILE.proteinMin,PROFILE.sessions],[null,null,0,'','','',0,'',0,0])});
test('no style name is used for two different things',()=>{const css=read('src/app/style.css'),i=css.indexOf('/* Saved meals in Settings */'),end=css.indexOf('/* Recovery compared',i),names=c=>new Set(c.match(/\.[a-z][\w-]*/gi)||[]),old=names(css.slice(0,i)),shared=['.nm','.on','.pill','.setup','.sh3','.srow','.sub'];A(i>0&&end>i);A.deepEqual([...names(css.slice(i,end))].filter(n=>old.has(n)&&!shared.includes(n)&&!/^\.\d/.test(n)),[])});
/* On a phone vh counts the space behind the browser's address bar, so anything placed with it lands in the wrong spot. */
test('the walkthrough places nothing with vh',()=>{A.doesNotMatch(read('src/demo/guide.css').replace(/\/\*[^]*?\*\//g,''),/\dvh/)});
test('no page starts with an empty Today, Week and Month switch',()=>{for(const p of ['src/app/index.html','src/demo/index.html','src/demo/guided.html'])A.equal(read(p).match(/data-tab="(today|week|month)"/g)?.length,6,p)});
test('the update page starts with the version the app shows',()=>{const v=/const VERSION='([\d.]+)'/.exec(read('src/app/charts.js'))[1],page=read('src/demo/update.html');A.equal(/\{v:'([\d.]+)'/.exec(page)[1],v);A.doesNotMatch(page,/fetch\(|XMLHttpRequest|localStorage|<script src|<link/)});
