// Writes docs/prompts.md from src/app/prompts.js.  Use: node src/make-prompts.js
const fs=require('fs'),path=require('path'),{PROMPTS,promptText}=require('./app/prompts.js');
const make=()=>{let o='# Prompts\n\nOne prompt sets the app up. The others connect a source for sleep and recovery. Open the BaseLine folder in Claude Code and paste the one you need.\n\nThe sleep prompts are also in the app: turn on **Sleep and recovery** in Settings and pick a source.\n',g;
 for(const x of PROMPTS){if(x.g!==g){g=x.g;o+=`\n## ${g||'Start here'}\n`}o+=`\n### ${x.n}\n\n${x.s}\n\n\`\`\`text\n${promptText(x)}\n\`\`\`\n`}return o};
if(require.main===module)fs.writeFileSync(path.join(__dirname,'../docs/prompts.md'),make());
module.exports=make;
