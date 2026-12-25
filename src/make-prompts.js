// Writes docs/prompts.md from src/app/prompts.js.  Use: node src/make-prompts.js
const fs=require('fs'),path=require('path'),{PROMPTS,promptText}=require('./app/prompts.js');
const make=()=>{let o='# Prompts\n\nThe standard version is the starting point. Each prompt below changes one thing. Open the BaseLine folder in Claude Code, paste a prompt, and Claude makes the change in your own copy.\n\nThe same prompts are in the app under **Settings → Customize**.\n',g;
 for(const x of PROMPTS){if(x.g!==g){g=x.g;o+=`\n## ${g||'Start here'}\n`}o+=`\n### ${x.n}\n\n${x.s}\n\n\`\`\`text\n${promptText(x)}\n\`\`\`\n`}return o};
if(require.main===module)fs.writeFileSync(path.join(__dirname,'../docs/prompts.md'),make());
module.exports=make;
