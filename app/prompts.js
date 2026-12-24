/* The prompts that turn this standard version into someone's own. The Customize page shows them, and
   docs/prompts.md is made from this file (node tools/make-prompts.js), so there is only one copy to edit. */
const PROMPTS=[
{id:'start',g:'',n:'Set it up',s:'Puts the standard version in your own Claude account.',p:
`Set up BaseLine for me from this folder.

1. Read README.md and all the code first. Tell me in plain words what the app can access and where my data is kept.
2. Create a new private artifact called "BaseLine" from the files in app/. Declare only these capabilities:
   {"db":{"rules":[{"path":"","read":"owner","write":"owner"}]},"sample":{},"downloads":{}}
3. Compare the SHA-256 of every uploaded file with the local one, then give me the link.`},

{id:'manual',g:'Sleep and recovery',n:'Type it in',s:'One number each morning. No device needed.',p:
`Let me type my sleep in by hand in my BaseLine app.

- Replace the device options in the Sleep card with one number box for hours slept last night. "7.5", "7h 30m" and "7:30" should all work.
- Save it through saveNights in app.js, as {s: hours}. Leave recovery, HRV and resting heart rate out of every screen instead of showing dashes.
- Let me fix or delete a night from that day's page.`},

{id:'whoop',g:'Sleep and recovery',n:'WHOOP',s:'Syncs by itself through a Mac. The code is already in addons/whoop.',p:
`Connect my WHOOP to my BaseLine app with the add-on in addons/whoop. It needs a Mac and an active WHOOP membership, so ask me about both first.

1. Read whoop.py and whoop.js. Tell me what they can access. The page needs full access to my Mac to run the script, so wait for my OK.
2. Copy whoop.js into app/ and load it in index.html before app.js. Add this line to the head: <script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access"]}</script>
3. Copy whoop.py to ~/Library/Application Support/BaseLine/. Set the folder to 700 and the file to 400, and check that its SHA-256 equals PIN in whoop.js.
4. Add the "desktop" capability to my artifact.
5. Walk me through making my own app on developer-dashboard.whoop.com, one step at a time. Redirect address: http://localhost:8765/callback. Scopes: read:recovery, read:sleep, read:workout, and offline if it is listed.
6. I run "python3 whoop.py setup" from that folder in Terminal and enter my Client ID and Secret there. Never ask me to paste them into this chat.
7. I install BaseLine as a Mac app from its Settings and press Sync now. Check that one real night came in.`},

{id:'watch',g:'Sleep and recovery',n:'Apple Watch',s:'Not built yet. Claude plans it with you first.',p:
`I want sleep, HRV and resting heart rate from my Apple Watch in my BaseLine app.

- First check what is possible today without a paid service: for example an iPhone Shortcut that saves Health data to a file, which the BaseLine Mac app then reads. Show me a short plan with the pros and cons, and wait for my OK.
- Build it as one new file that defines Source(api), like addons/whoop/whoop.js, and save every night through saveNights.
- Apple has no recovery score. Leave recovery out instead of making one up.
- My health data may only go to my own devices and my private artifact.`},

{id:'device',g:'Sleep and recovery',n:'Another device',s:'Oura, Garmin, Fitbit and others. Not built yet.',p:
`I want sleep and recovery from my [device name] in my BaseLine app.

- First look up the maker's current official ways to get my own data: an API, or a file export. Don't use unofficial logins or scraping. Show me a short plan with the pros and cons, and wait for my OK.
- Build it as one new file that defines Source(api), like addons/whoop/whoop.js, and save every night through saveNights.
- Leave out any number the device doesn't measure instead of making one up.
- Keys and passwords stay in my computer's own password store, never in the code or this chat.`},

{id:'nosleep',g:'Sleep and recovery',n:'Leave it out',s:'Removes the section, for food, training and weight only.',p:
`Remove sleep and recovery from my BaseLine app.

- Take it out of Today, Week, Month, the day page and the intro page, and close the gaps it leaves in the layout.
- Take it out of what the app sends to Claude for the weekly and monthly reviews.
- Keep any nights that are already saved, so I can bring it back later.`},

{id:'me',g:'Make it yours',n:'My food and routine',s:'Better estimates, and goals that fit you.',p:
`Fill in app/me.js of my BaseLine app. Ask me these in one message, then use my answers:

1. My weight now, my goal weight and the date I want to reach it.
2. What I eat and don't eat, and any allergies.
3. Where I usually eat, and in which country.
4. Training sessions a week.
5. Daily protein goal, or "you suggest".
6. Meals I have often, with calories and protein if I know them.
7. Anything that affects my eating or sleep, such as shifts or travel.

Pick a sensible maxKcal for my size and tell me why. If my goal looks unhealthy for my height, say so before changing anything.`},

{id:'goal',g:'Make it yours',n:'Lose or keep weight',s:'The standard version is built for gaining.',p:
`Change my BaseLine app from gaining weight to [losing / keeping] weight.

- It now starts the calorie goal about 150 above my average and raises it, and green means "reached the goal or more". Change that in targets, need, path and the sentences in logic.js, in the weight page in app.js, and in the bar colors in charts.js.
- Use a range for calories, so eating too little never counts as a success.
- Keep changes gradual. If my goal looks unhealthy for my height, tell me first.
- Add tests for the new rules to tests/logic.test.js.`},

{id:'pounds',g:'Make it yours',n:'Pounds',s:'Weight in lb on every screen.',p:
`Show and accept weight in pounds in my BaseLine app.

- Keep saving kilograms, and convert only when showing or typing a number, so old entries stay right.
- Cover the weight box, the goal, charts, summary sentences, and the texts sent to Claude for reviews.
- The check for typing mistakes now warns when a number looks like pounds. Turn it around.
- Add tests to tests/logic.test.js.`},

{id:'look',g:'Make it yours',n:'A new look',s:'Colors and background.',p:
`Change the look of my BaseLine app to [describe it, or attach a picture].

- Change the colors at the top of style.css and charts.js, and the background picture. Don't move things around.
- Green, yellow and red carry meaning and were chosen for red-green color blindness. Check any new ones with a simulation, and keep text easy to read.
- Show me Today and Month at computer and phone size before updating my app.`},
];
/* Added to every change, so each prompt stays short and still ends in a checked app. */
const PROMPT_END=`

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.`;
const promptText=x=>x.p+(x.g?PROMPT_END:'');
if(typeof module!=='undefined')module.exports={PROMPTS,promptText};
