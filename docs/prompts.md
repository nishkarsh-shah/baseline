# Prompts

Open the BaseLine folder in Claude Code and paste the prompt you need.

**First:** [Set it up](#set-it-up)

**Then, for sleep and recovery, pick your device:**

| Device | How your nights get in |
| --- | --- |
| [WHOOP](#whoop) | Syncs by itself, ready to connect |
| [Apple Watch](#apple-watch) | Syncs by itself through your phone, Claude builds it with you |
| [Fitbit or Pixel Watch](#fitbit-or-pixel-watch) | Syncs by itself, Claude builds it with you |
| [Garmin](#garmin) | Syncs by itself, Claude builds it with you |
| [Oura](#oura) | Syncs by itself through your phone, Claude builds it with you |
| [Samsung Galaxy Watch](#samsung-galaxy-watch) | Syncs by itself through your phone, Claude builds it with you |
| [Another device](#another-device) | Claude finds the best way |

No device? You don’t need a prompt. Turn on **Sleep and recovery** in Settings and type your hours on Today.

## Start here

### Set it up

Puts the standard version in your own Claude account.

```text
Set up BaseLine for me from this folder.

1. Read README.md and all the code first. Tell me in plain words what the app can access and
   where my data is kept. If I already have a BaseLine artifact, stop and ask me before you make
   a second one. Also ask which computer I use (Mac, Windows or Linux) and which phone (iPhone,
   Android or none). Never assume.
2. Create a new private artifact called "BaseLine" from the files in src/app/, leaving out
   src/app/addons/. Declare only these capabilities:
   {"db":{"rules":[{"path":"","read":"owner","write":"owner"}]},"sample":{},"downloads":{},"desktop":{}}
"desktop" is there so I can install BaseLine as an app. Don't add a permissions tag, so it gets
no access to my computer.
3. Compare the SHA-256 of every uploaded file with the local one, then give me the link.
4. Don't ask me about goals and don't fill any in. Tell me to open Settings, then Goals, and set
   my own there. If I want sleep in the app, I turn it on in Settings under Devices and data. I
   can type it in, or copy a prompt for my device there.
5. Install BaseLine as an app on my computer with me, so I don't have to look for it inside
   Claude. Follow "On your computer and phone" in docs/how-it-works.md for my system, one step
   at a time, until it opens in its own window. Then show me how to keep it in the Dock or
   taskbar.
6. If I have a phone, put BaseLine on it with me, from the same section. It is the same log, so
   let me add a food on the phone and check that it shows on the computer.
```

[Back to the list](#prompts)

## Devices

The app has these prompts too, in Settings under **Devices and data**. Only WHOOP is built so far, and none of the others has been tried on a real device yet. Syncing needs a Mac with BaseLine installed as an app. Without one, Claude can add your nights from a downloaded file instead.

### WHOOP

Syncs by itself through a Mac. The code is already there.

```text
Connect my WHOOP to my BaseLine app with the add-on in src/app/addons/whoop. It needs a Mac and
an active WHOOP membership. Ask me first which computer I use and if I have the membership. On
Windows or Linux, tell me it can't sync there yet and that I can type my sleep in on Today.

1. Read whoop.py and whoop.js, and sync.js in the folder above. Tell me what they can access.
   The page needs full access to my Mac to run the script, so wait for my OK.
2. Copy sync.js and whoop.js into src/app/ and load them in index.html before app.js, sync.js
   first. Add this line to the head:
   <script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access"]}</script>
3. Copy whoop.py to ~/Library/Application Support/BaseLine/. Set the folder to 700 and the file
   to 400, and check that its SHA-256 equals pin in whoop.js.
4. Add the "desktop" capability to my artifact if it isn't there, and keep the others.
5. Walk me through making my own app on developer-dashboard.whoop.com, one step at a time.
   Redirect address: http://localhost:8765/callback. Scopes: read:recovery, read:sleep,
   read:workout, and offline if it is listed.
6. I run "python3 whoop.py setup" from that folder in Terminal and enter my Client ID and Secret
   there. Never ask me to paste them into this chat.
7. If BaseLine isn't an app on my Mac yet, install it with me: "On your computer and phone" in
   docs/how-it-works.md. Then I open it and press Sync now in Settings. Tell me to keep its
   window visible and out of full screen, because Claude can't show its permission question
   there. Then I press Allow.
8. Press Check in Settings with me and compare one night with the WHOOP app. The first sync goes
   on to load at least a year of older nights, in parts, so tell me to leave the app open for a
   few minutes. After that the nights show on my phone too.

Read docs/how-it-works.md first and run "node --test src/tests/*.test.js" after. Then update my
private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

[Back to the list](#prompts)

### Apple Watch

Syncs by itself through your phone and a Mac. Claude builds it with you.

```text
Connect my Apple Watch to my BaseLine app through my phone, so new nights arrive by themselves.
That needs a Mac, so ask me first which computer and phone I use. Never assume.

1. An iPhone Shortcut reads the last 7 nights of sleep, HRV and resting heart rate from the
   Health app and saves them as one small file in iCloud Drive. An automation runs it when I
   open an app I use every morning, without asking me. Health data may not be readable while the
   iPhone is locked, so don’t rely on a fixed time. Other apps can’t read the Sleep Score, and
   Apple has no recovery score, so leave both out. Check that this is still true. Then show me a
   short plan with the pros and cons and what it can access on my Mac, and wait for my OK.
2. Walk me through the phone part one step at a time. Test it with one real night before you
   build the rest.
3. Follow "A device that syncs through your phone" in docs/how-it-works.md. Write only the two
   small files it describes and use src/app/addons/sync.js as it is.
4. Past nights come from my picture in the Health app, then Export All Health Data. That is
   needed once.
5. If BaseLine isn't an app on my Mac yet, install it with me: "On your computer and phone" in
   docs/how-it-works.md. Syncing runs only in that app, and the nights then show on my phone
   too.
6. After the first sync, press Check in Settings with me and compare one night with the maker's
   app.

If I have Windows or Linux, or the phone part doesn't work, follow "A device that gives you a
file" in the same document instead.

Use only what the maker officially offers for my own data. No unofficial logins, no scraping, no
paid service. My health data may only go to my own devices, my private artifact, and my own
iCloud or Google Drive if a phone file needs it.
- Don't change the cards, the charts or how the app looks. They already work for every device.
- Name the source 'Apple Watch', as in src/app/devices.js. Check the score names and levels
  there against the maker's help pages.
- Save only the numbers my model measures, in the format from the docs. Leave the rest out,
  never make one up.
- Bring in past nights too: at least a year if there is one, up to three.

Read docs/how-it-works.md first and run "node --test src/tests/*.test.js" after. Then update my
private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

[Back to the list](#prompts)

### Fitbit or Pixel Watch

Syncs by itself through a Mac. Claude builds it with you.

```text
Connect my Fitbit or Pixel Watch to my BaseLine app, so it syncs by itself. That needs a Mac, so
ask me first which computer and phone I use. Never assume.

1. The way in is the Google Health API, because the old Fitbit one was turned off in November
   2026. Its data normally needs a security review by Google, so find out if my own account as a
   test user is enough. If not, see if it can share its nights with Health Connect or Apple
   Health and follow "A device that syncs through your phone". A file from Google Takeout is the
   last choice. Check that this is still true. Then show me a short plan with the pros and cons
   and what it can access on my Mac, and wait for my OK.
2. Follow "A device that syncs" in docs/how-it-works.md. Write only the two small files it
   describes and use src/app/addons/sync.js as it is.
3. I enter keys and passwords in Terminal myself. They stay in my Mac's Keychain, never in the
   code or this chat.
4. If BaseLine isn't an app on my Mac yet, install it with me: "On your computer and phone" in
   docs/how-it-works.md. Syncing runs only in that app, and the nights then show on my phone
   too.
5. After the first sync, press Check in Settings with me and compare one night with the maker's
   app.

If I have Windows or Linux, follow "A device that gives you a file" in the same document
instead.

Use only what the maker officially offers for my own data. No unofficial logins, no scraping, no
paid service. My health data may only go to my own devices, my private artifact, and my own
iCloud or Google Drive if a phone file needs it.
- Don't change the cards, the charts or how the app looks. They already work for every device.
- Name the source 'Fitbit or Pixel Watch', as in src/app/devices.js. Check the score names and
  levels there against the maker's help pages.
- Save only the numbers my model measures, in the format from the docs. Leave the rest out,
  never make one up.
- Bring in past nights too: at least a year if there is one, up to three.

Read docs/how-it-works.md first and run "node --test src/tests/*.test.js" after. Then update my
private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

[Back to the list](#prompts)

### Garmin

Syncs by itself through a Mac. Claude builds it with you.

```text
Connect my Garmin to my BaseLine app, so it syncs by itself. That needs a Mac, so ask me first
which computer and phone I use. Never assume.

1. Garmin has a Personal API for my own data. I make the key in Garmin Connect on the web, and
   it lasts up to a year. Look up if it includes sleep, HRV and Training Readiness, because not
   everything in the app may be there. Check that this is still true. Then show me a short plan
   with the pros and cons and what it can access on my Mac, and wait for my OK.
2. Follow "A device that syncs" in docs/how-it-works.md. Write only the two small files it
   describes and use src/app/addons/sync.js as it is.
3. I enter keys and passwords in Terminal myself. They stay in my Mac's Keychain, never in the
   code or this chat.
4. If BaseLine isn't an app on my Mac yet, install it with me: "On your computer and phone" in
   docs/how-it-works.md. Syncing runs only in that app, and the nights then show on my phone
   too.
5. After the first sync, press Check in Settings with me and compare one night with the maker's
   app.

If I have Windows or Linux, follow "A device that gives you a file" in the same document
instead.

Use only what the maker officially offers for my own data. No unofficial logins, no scraping, no
paid service. My health data may only go to my own devices, my private artifact, and my own
iCloud or Google Drive if a phone file needs it.
- Don't change the cards, the charts or how the app looks. They already work for every device.
- Name the source 'Garmin', as in src/app/devices.js. Check the score names and levels there
  against the maker's help pages.
- Save only the numbers my model measures, in the format from the docs. Leave the rest out,
  never make one up.
- Bring in past nights too: at least a year if there is one, up to three.

Read docs/how-it-works.md first and run "node --test src/tests/*.test.js" after. Then update my
private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

[Back to the list](#prompts)

### Oura

Syncs by itself through your phone and a Mac. Claude builds it with you.

```text
Connect my Oura to my BaseLine app through my phone, so new nights arrive by themselves. That
needs a Mac, so ask me first which computer and phone I use. Never assume.

1. Oura can share sleep and heart rate with my phone. On an iPhone they go to the Health app,
   and a Shortcut saves the last 7 nights to iCloud Drive when I open an app I use every
   morning. On Android they go to Health Connect, with HRV too, and its daily scheduled export
   saves them to Google Drive. Readiness and the Sleep Score aren’t shared this way, so tell me
   that before we start. Don’t use Oura’s API: its agreement from June 2026 doesn’t allow its
   data to go to an AI model, and BaseLine gives Claude sleep averages for reviews. Check that
   this is still true. Then show me a short plan with the pros and cons and what it can access
   on my Mac, and wait for my OK.
2. Walk me through the phone part one step at a time. Test it with one real night before you
   build the rest.
3. Follow "A device that syncs through your phone" in docs/how-it-works.md. Write only the two
   small files it describes and use src/app/addons/sync.js as it is.
4. Past nights, with their scores, come from a download in Oura’s Membership Hub. That is needed
   once.
5. If BaseLine isn't an app on my Mac yet, install it with me: "On your computer and phone" in
   docs/how-it-works.md. Syncing runs only in that app, and the nights then show on my phone
   too.
6. After the first sync, press Check in Settings with me and compare one night with the maker's
   app.

If I have Windows or Linux, or the phone part doesn't work, follow "A device that gives you a
file" in the same document instead.

Use only what the maker officially offers for my own data. No unofficial logins, no scraping, no
paid service. My health data may only go to my own devices, my private artifact, and my own
iCloud or Google Drive if a phone file needs it.
- Don't change the cards, the charts or how the app looks. They already work for every device.
- Name the source 'Oura', as in src/app/devices.js. Check the score names and levels there
  against the maker's help pages.
- Save only the numbers my model measures, in the format from the docs. Leave the rest out,
  never make one up.
- Bring in past nights too: at least a year if there is one, up to three.

Read docs/how-it-works.md first and run "node --test src/tests/*.test.js" after. Then update my
private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

[Back to the list](#prompts)

### Samsung Galaxy Watch

Syncs by itself through your phone and a Mac. Claude builds it with you.

```text
Connect my Samsung Galaxy Watch to my BaseLine app through my phone, so new nights arrive by
themselves. That needs a Mac, so ask me first which computer and phone I use. Never assume.

1. Samsung Health shares sleep and heart rate with Health Connect on my phone. Health Connect
   can export everything to Google Drive each day by itself (Android 14 or later: Manage data,
   Backup and restore, Scheduled export), and the Google Drive app puts that file on my Mac.
   Energy Score and HRV may not be shared this way, so tell me what is missing before we start.
   Check that this is still true. Then show me a short plan with the pros and cons and what it
   can access on my Mac, and wait for my OK.
2. Walk me through the phone part one step at a time. Test it with one real night before you
   build the rest.
3. Follow "A device that syncs through your phone" in docs/how-it-works.md. Write only the two
   small files it describes and use src/app/addons/sync.js as it is.
4. Past nights come from Samsung Health: More options, Settings, Download personal data. That is
   needed once.
5. If BaseLine isn't an app on my Mac yet, install it with me: "On your computer and phone" in
   docs/how-it-works.md. Syncing runs only in that app, and the nights then show on my phone
   too.
6. After the first sync, press Check in Settings with me and compare one night with the maker's
   app.

If I have Windows or Linux, or the phone part doesn't work, follow "A device that gives you a
file" in the same document instead.

Use only what the maker officially offers for my own data. No unofficial logins, no scraping, no
paid service. My health data may only go to my own devices, my private artifact, and my own
iCloud or Google Drive if a phone file needs it.
- Don't change the cards, the charts or how the app looks. They already work for every device.
- Name the source 'Samsung Galaxy Watch', as in src/app/devices.js. Check the score names and
  levels there against the maker's help pages.
- Save only the numbers my model measures, in the format from the docs. Leave the rest out,
  never make one up.
- Bring in past nights too: at least a year if there is one, up to three.

Read docs/how-it-works.md first and run "node --test src/tests/*.test.js" after. Then update my
private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

[Back to the list](#prompts)

### Another device

Put its name where the prompt says [device name]. Claude finds the best way with you.

```text
Connect my [device name] to my BaseLine app, so it syncs by itself. That needs a Mac, so ask me
first which computer and phone I use. Never assume.

1. Look up what the maker offers for my own data: an API I can use as one person, sharing with
   Apple Health or Health Connect on my phone, or a file to download. For the phone, follow "A
   device that syncs through your phone" instead. For a file, follow "A device that gives you a
   file". Check that this is still true. Then show me a short plan with the pros and cons and
   what it can access on my Mac, and wait for my OK.
2. Follow "A device that syncs" in docs/how-it-works.md. Write only the two small files it
   describes and use src/app/addons/sync.js as it is.
3. I enter keys and passwords in Terminal myself. They stay in my Mac's Keychain, never in the
   code or this chat.
4. If BaseLine isn't an app on my Mac yet, install it with me: "On your computer and phone" in
   docs/how-it-works.md. Syncing runs only in that app, and the nights then show on my phone
   too.
5. After the first sync, press Check in Settings with me and compare one night with the maker's
   app.

If I have Windows or Linux, follow "A device that gives you a file" in the same document
instead.

Use only what the maker officially offers for my own data. No unofficial logins, no scraping, no
paid service. My health data may only go to my own devices, my private artifact, and my own
iCloud or Google Drive if a phone file needs it.
- Don't change the cards, the charts or how the app looks. They already work for every device.
- Name the source '[device name]', as in src/app/devices.js. Check the score names and levels
  there against the maker's help pages, or add them if they are missing.
- Save only the numbers my model measures, in the format from the docs. Leave the rest out,
  never make one up.
- Bring in past nights too: at least a year if there is one, up to three.

Read docs/how-it-works.md first and run "node --test src/tests/*.test.js" after. Then update my
private BaseLine artifact, never a shared one, and tell me what you couldn't check.
```

[Back to the list](#prompts)
