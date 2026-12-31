/* The prompts for setting the app up and for connecting a sleep source. Settings shows the sleep ones, and
   docs/prompts.md is made from this file (node src/make-prompts.js), so there is only one copy to edit. */
const PROMPTS=[
{id:'start',g:'',n:'Set it up',s:'Puts the standard version in your own Claude account.',p:
`Set up BaseLine for me from this folder.

1. Read README.md and all the code first. Tell me in plain words what the app can access and where my data is kept. If I already have a BaseLine artifact, stop and ask me before you make a second one.
2. Create a new private artifact called "BaseLine" from the files in src/app/, leaving out src/app/addons/. Declare only these capabilities:
   {"db":{"rules":[{"path":"","read":"owner","write":"owner"}]},"sample":{},"downloads":{}}
3. Compare the SHA-256 of every uploaded file with the local one, then give me the link.
4. Don't ask me about goals and don't fill any in. Tell me to open Settings, then Goals, and set my own there. If I want sleep in the app, Settings has a prompt for my device under Devices and data.`},

{id:'manual',g:'Sleep and recovery',n:'Type it in',s:'One number each morning. No device needed.',p:
`Let me type my sleep in by hand in my BaseLine app.

- Add one number box for hours slept last night to the Sleep and recovery card on Today. "7.5", "7h 30m" and "7:30" should all work.
- Save it through saveNights in app.js, as {s: hours}. The app hides recovery, HRV and resting heart rate by itself when they were never saved. Set sleepFrom in profile.js to 'Typed in'.
- Let me fix or delete a night from that day's page.`},

{id:'watch',g:'Sleep and recovery',n:'Apple Watch',s:'Not built yet. Claude plans it with you first.',p:
`I want sleep, HRV and resting heart rate from my Apple Watch in my BaseLine app, and my Sleep Score if Apple lets apps read it.

- First check what is possible today without a paid service: for example an iPhone Shortcut that saves Health data to a file, which the BaseLine Mac app then reads. Show me a short plan with the pros and cons, and wait for my OK.
- Build it as one new file that defines Source(api), like src/app/addons/whoop/whoop.js, and save every night through saveNights. Name the source 'Apple Watch', so the app uses Apple's words from src/app/devices.js.
- Bring in past nights too: at least a year if I have them, up to three. After that, only read the new ones.
- Apple has no recovery score. Leave it out instead of making one up. The app hides it by itself when it was never saved.
- My health data may only go to my own devices and my private artifact.`},

{id:'whoop',g:'Sleep and recovery',n:'WHOOP',s:'Syncs by itself through a Mac. The code is already in src/app/addons/whoop.',p:
`Connect my WHOOP to my BaseLine app with the add-on in src/app/addons/whoop. It needs a Mac and an active WHOOP membership, so ask me about both first.

1. Read whoop.py and whoop.js. Tell me what they can access. The page needs full access to my Mac to run the script, so wait for my OK.
2. Copy whoop.js into src/app/ and load it in index.html before app.js. Add this line to the head: <script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access"]}</script>
3. Copy whoop.py to ~/Library/Application Support/BaseLine/. Set the folder to 700 and the file to 400, and check that its SHA-256 equals PIN in whoop.js.
4. Add the "desktop" capability to my artifact.
5. Walk me through making my own app on developer-dashboard.whoop.com, one step at a time. Redirect address: http://localhost:8765/callback. Scopes: read:recovery, read:sleep, read:workout, and offline if it is listed.
6. I run "python3 whoop.py setup" from that folder in Terminal and enter my Client ID and Secret there. Never ask me to paste them into this chat.
7. I install BaseLine as a Mac app, open it and press Sync now in Settings. Tell me to keep its window visible and out of full screen, because Claude can't show its permission question there. Then I press Allow.
8. Check that last night came in. The first sync goes on to load at least a year of older nights, in parts, so tell me to leave the app open for a few minutes.`},

{id:'device',g:'Sleep and recovery',n:'Another device',s:'Put its name where the prompt says [device name]. Claude plans it with you first.',p:
`I want sleep and recovery from my [device name] in my BaseLine app.

- First look up the maker's current official ways to get my own data: an API, or a file export. Don't use unofficial logins or scraping. Show me a short plan with the pros and cons, and wait for my OK.
- Build it as one new file that defines Source(api), like src/app/addons/whoop/whoop.js, and save every night through saveNights.
- Use the maker's own names and levels, like Readiness or Energy Score. src/app/devices.js has them for the common devices: name the source exactly as it is listed there, check the entry against the maker's help pages, or add one.
- Bring in past nights too: at least a year if the maker has them, up to three. Load them in parts, within the maker's limits. After that, only read the new ones.
- Leave out any number the device doesn't measure instead of making one up.
- Keys and passwords stay in my computer's own password store, never in the code or this chat.`},
];
/* Added to every change, so each prompt stays short and still ends in a checked app. */
const PROMPT_END=`

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test src/tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.`;
/* Devices that use the prompt above, with the name filled in. */
const DEVICES=['Fitbit or Pixel Watch','Garmin','Oura','Samsung Galaxy Watch'];
const SOURCES=(()=>{const f=i=>PROMPTS.find(p=>p.id===i),d=f('device');return [f('whoop'),f('watch'),...DEVICES.map(n=>({...d,s:'Not built yet. Claude plans it with you first.',id:'device-'+n.split(' ')[0].toLowerCase(),n,p:d.p.replace('[device name]',n)})),d,{...f('manual'),n:'No device, I type it in'}]})();
const promptText=x=>x.p+(x.g?PROMPT_END:'');
if(typeof module!=='undefined')module.exports={PROMPTS,SOURCES,promptText};
