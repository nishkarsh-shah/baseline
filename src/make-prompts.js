// Writes docs/prompts.md from src/app/prompts.js.  Use: node src/make-prompts.js
const fs=require('fs'),path=require('path'),{PROMPTS,promptText}=require('./app/prompts.js');
const HOW={ready:'Syncs by itself, ready to connect',sync:'Syncs by itself, Claude builds it with you',phone:'Syncs by itself through your phone, Claude builds it with you',either:'Claude finds the best way'};
const link=x=>`[${x.n}](#${x.n.toLowerCase().replace(/[^a-z0-9 -]/g,'').replace(/ /g,'-')})`;
/* GitHub doesn't wrap a prompt, so long lines are broken here. */
const wrap=t=>t.split('\n').map(l=>{const pad=' '.repeat(/^(\d+\. |- )?/.exec(l)[0].length),o=[];if(/[{<]/.test(l))return l;let c='';for(const w of l.split(' ')){if(c&&(c+' '+w).length>96){o.push(c);c=pad+w}else c=c?c+' '+w:w}return [...o,c].join('\n')}).join('\n');
const one=x=>`### ${x.n}\n\n${x.s}\n\n\`\`\`text\n${wrap(promptText(x))}\n\`\`\`\n`;
const make=()=>{const up='\n[Back to the list](#prompts)\n',dev=PROMPTS.filter(x=>x.g);
 return `# Prompts\n\nOpen the BaseLine folder in Claude Code and paste the prompt you need.\n\n**First:** ${PROMPTS.filter(x=>!x.g).map(link)}\n\n**Then, for sleep and recovery, pick your device:**\n\n| Device | How your nights get in |\n| --- | --- |\n${dev.map(x=>`| ${link(x)} | ${HOW[x.how]} |`).join('\n')}\n\nNo device? You don’t need a prompt. Turn on **Sleep and recovery** in Settings and type your hours on Today.\n\n## Start here\n\n${PROMPTS.filter(x=>!x.g).map(one).join('\n')}${up}\n## Devices\n\nThe app has these prompts too, in Settings under **Devices and data**. Only WHOOP is built so far, and none of the others has been tried on a real device yet. Syncing needs a Mac with BaseLine installed as an app. Without one, Claude can add your nights from a downloaded file instead.\n\n${dev.map(x=>one(x)+up).join('\n')}`};
if(require.main===module)fs.writeFileSync(path.join(__dirname,'../docs/prompts.md'),make());
module.exports=make;
