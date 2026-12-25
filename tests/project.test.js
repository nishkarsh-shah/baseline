// Things that must stay in step.  Run: node --test tests/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const at=p=>path.join(__dirname,'..',p),read=p=>fs.readFileSync(at(p),'utf8');
test('docs/prompts.md matches app/prompts.js',()=>A.equal(read('docs/prompts.md'),require('../tools/make-prompts.js')()));
test('whoop.js only runs the whoop.py in this repository',()=>A.equal(/PIN='([0-9a-f]{64})'/.exec(read('app/addons/whoop/whoop.js'))[1],crypto.createHash('sha256').update(fs.readFileSync(at('app/addons/whoop/whoop.py'))).digest('hex')));
test('the standard app runs nothing on the computer',()=>{A(!/whoop\.js|full-access/.test(read('app/index.html')));A(!/childProcess\.exec/.test(read('app/app.js')))});
test('me.js is blank',()=>{const ME=new Function(read('app/me.js')+';return ME')();A.deepEqual([ME.goal.kg,ME.goal.by,ME.startKg,ME.where,ME.eats,ME.about,ME.presets.length],[null,null,0,'','','',0])});
