// Things that must stay in step.  Run: node --test src/tests/*.test.js
const test=require('node:test'),A=require('node:assert/strict'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const at=p=>path.join(__dirname,'../..',p),read=p=>fs.readFileSync(at(p),'utf8');
test('docs/prompts.md matches src/app/prompts.js',()=>A.equal(read('docs/prompts.md'),require('../make-prompts.js')()));
test('whoop.js only runs the whoop.py in this repository',()=>A.equal(/PIN='([0-9a-f]{64})'/.exec(read('src/app/addons/whoop/whoop.js'))[1],crypto.createHash('sha256').update(fs.readFileSync(at('src/app/addons/whoop/whoop.py'))).digest('hex')));
test('the standard app runs nothing on the computer',()=>{A(!/whoop\.js|full-access/.test(read('src/app/index.html')));A(!/childProcess\.exec/.test(read('src/app/app.js')))});
test('profile.js is blank',()=>{const PROFILE=new Function(read('src/app/profile.js')+';return PROFILE')();A.deepEqual([PROFILE.goal.kg,PROFILE.goal.by,PROFILE.startKg,PROFILE.where,PROFILE.eats,PROFILE.about,PROFILE.presets.length],[null,null,0,'','','',0])});
