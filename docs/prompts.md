# Prompts

The standard version is the starting point. Each prompt below changes one thing. Open the BaseLine folder in Claude Code, paste a prompt, and Claude makes the change in your own copy.

The same prompts are in the app under **Settings → Customize**.

## Start here

### Set it up

Puts the standard version in your own Claude account.

```text
Set up BaseLine for me from this folder.

1. Read README.md and all the code first. Tell me in plain words what the app can access and where my data is kept.
2. Create a new private artifact called "BaseLine" from the files in app/. Declare only these capabilities:
   {"db":{"rules":[{"path":"","read":"owner","write":"owner"}]},"sample":{},"downloads":{}}
3. Compare the SHA-256 of every uploaded file with the local one, then give me the link.
```

## Sleep and recovery

### Type it in

One number each morning. No device needed.

```text
Let me type my sleep in by hand in my BaseLine app.

- Replace the device options in the Sleep card with one number box for hours slept last night. "7.5", "7h 30m" and "7:30" should all work.
- Save it through saveNights in app.js, as {s: hours}. Leave recovery, HRV and resting heart rate out of every screen instead of showing dashes.
- Let me fix or delete a night from that day's page.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

### WHOOP

Syncs by itself through a Mac. The code is already in addons/whoop.

```text
Connect my WHOOP to my BaseLine app with the add-on in addons/whoop. It needs a Mac and an active WHOOP membership, so ask me about both first.

1. Read whoop.py and whoop.js. Tell me what they can access. The page needs full access to my Mac to run the script, so wait for my OK.
2. Copy whoop.js into app/ and load it in index.html before app.js. Add this line to the head: <script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access"]}</script>
3. Copy whoop.py to ~/Library/Application Support/BaseLine/. Set the folder to 700 and the file to 400, and check that its SHA-256 equals PIN in whoop.js.
4. Add the "desktop" capability to my artifact.
5. Walk me through making my own app on developer-dashboard.whoop.com, one step at a time. Redirect address: http://localhost:8765/callback. Scopes: read:recovery, read:sleep, read:workout, and offline if it is listed.
6. I run "python3 whoop.py setup" from that folder in Terminal and enter my Client ID and Secret there. Never ask me to paste them into this chat.
7. I install BaseLine as a Mac app from its Settings and press Sync now. Check that one real night came in.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

### Apple Watch

Not built yet. Claude plans it with you first.

```text
I want sleep, HRV and resting heart rate from my Apple Watch in my BaseLine app.

- First check what is possible today without a paid service: for example an iPhone Shortcut that saves Health data to a file, which the BaseLine Mac app then reads. Show me a short plan with the pros and cons, and wait for my OK.
- Build it as one new file that defines Source(api), like addons/whoop/whoop.js, and save every night through saveNights.
- Apple has no recovery score. Leave recovery out instead of making one up.
- My health data may only go to my own devices and my private artifact.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

### Another device

Oura, Garmin, Fitbit and others. Not built yet.

```text
I want sleep and recovery from my [device name] in my BaseLine app.

- First look up the maker's current official ways to get my own data: an API, or a file export. Don't use unofficial logins or scraping. Show me a short plan with the pros and cons, and wait for my OK.
- Build it as one new file that defines Source(api), like addons/whoop/whoop.js, and save every night through saveNights.
- Leave out any number the device doesn't measure instead of making one up.
- Keys and passwords stay in my computer's own password store, never in the code or this chat.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

### Leave it out

Removes the section, for food, training and weight only.

```text
Remove sleep and recovery from my BaseLine app.

- Take it out of Today, Week, Month, the day page and the intro page, and close the gaps it leaves in the layout.
- Take it out of what the app sends to Claude for the weekly and monthly reviews.
- Keep any nights that are already saved, so I can bring it back later.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

## Make it yours

### My food and routine

Better estimates, and goals that fit you.

```text
Fill in app/me.js of my BaseLine app. Ask me these in one message, then use my answers:

1. My weight now, my goal weight and the date I want to reach it.
2. What I eat and don't eat, and any allergies.
3. Where I usually eat, and in which country.
4. Training sessions a week.
5. Daily protein goal, or "you suggest".
6. Meals I have often, with calories and protein if I know them.
7. Anything that affects my eating or sleep, such as shifts or travel.

Pick a sensible maxKcal for my size and tell me why. If my goal looks unhealthy for my height, say so before changing anything.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

### Lose or keep weight

The standard version is built for gaining.

```text
Change my BaseLine app from gaining weight to [losing / keeping] weight.

- It now starts the calorie goal about 150 above my average and raises it, and green means "reached the goal or more". Change that in targets, need, path and the sentences in logic.js, in the weight page in app.js, and in the bar colors in charts.js.
- Use a range for calories, so eating too little never counts as a success.
- Keep changes gradual. If my goal looks unhealthy for my height, tell me first.
- Add tests for the new rules to tests/logic.test.js.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

### Pounds

Weight in lb on every screen.

```text
Show and accept weight in pounds in my BaseLine app.

- Keep saving kilograms, and convert only when showing or typing a number, so old entries stay right.
- Cover the weight box, the goal, charts, summary sentences, and the texts sent to Claude for reviews.
- The check for typing mistakes now warns when a number looks like pounds. Turn it around.
- Add tests to tests/logic.test.js.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

### A new look

Colors and background.

```text
Change the look of my BaseLine app to [describe it, or attach a picture].

- Change the colors at the top of style.css and charts.js, and the background picture. Don't move things around.
- Green, yellow and red carry meaning and were chosen for red-green color blindness. Check any new ones with a simulation, and keep text easy to read.
- Show me Today and Month at computer and phone size before updating my app.

For every change: read docs/how-it-works.md first, change only what this needs, and run "node --test tests/*.test.js". Then update my private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```
