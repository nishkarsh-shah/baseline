# How it works

Plain HTML, CSS and JavaScript. No framework, no build step, no packages.

| File | What it holds |
|---|---|
| `src/app/logic.js` | All rules: days, goals, trends, sentences. No page code, so Node can test it. |
| `src/app/recap.js` | The weekly and monthly recaps: which comparisons to show, and their wording |
| `src/app/insights.js` | Monthly insights: what was different in a month, and the rules for when an answer is clear enough to show |
| `src/app/questions.js` | The 24 questions Monthly insights asks, six for each number. Change or add one here. |
| `src/app/app.js` | Screens and actions |
| `src/app/charts.js` | Charts, drawn as SVG |
| `src/app/devices.js` | What each device maker calls its scores, and where their levels start |
| `src/app/daylight.js` | The background: one color, with a soft light that stands in five places through the day |
| `src/app/style.css` | The look. Every color is in one list at the top, which the charts, the background and the app icon read too. |
| `src/app/motion.js` | Small movements, such as numbers counting up. The app works without it, and it is off when the system asks for less motion. |
| `src/app/store.js` | Saving and syncing |
| `src/app/prompts.js` | The setup prompt, and one prompt for each sleep source |
| `src/app/profile.js` | Optional details about the person. Blank here. |
| `src/app/addons/` | Optional device add-ons, and `sync.js`, the part they share. Not loaded by default. |
| `src/demo/` | A stand-in for Claude with invented data, and the walkthrough (`guided.html`, `guide.js`, `guide.css`) and the update page (`update.html`) |
| `src/make-prompts.js` | Writes `docs/prompts.md` from `src/app/prompts.js` |

To run the demo from a download, open `src/demo/guided.html` in a browser. `src/demo/index.html` is the same app without the walkthrough.

The live demo is on the `gh-pages` branch: `guided.html` as its first page, with a copy of `src/app/` and `src/demo/`, and the update page as `update.html`.

## Tests

```bash
node --test src/tests/*.test.js
```

Needs Node 22 or newer. They cover the rules. The page tests are started by hand, see the top of [src/tests/page-checks.js](../src/tests/page-checks.js).

## Saving

Entries live in the artifact's own private database, which only its owner can read or write. Every change goes into a small queue in the browser first, shows at once, and is sent again if the connection drops.

| Collection | One record |
|---|---|
| `foods` | One entry: day, text, calories, protein, range, kind of food |
| `days` | Training answer: `T` trained, `M` missed, `R` planned rest |
| `weights` | One weigh-in, in kg |
| `nights` | `s` hours slept, `r` the device's morning score (recovery, readiness or energy), `z` its sleep score, `h` HRV in ms, `b` resting heart rate, `nd` hours of sleep needed, if the device says so |
| `reviews` | Three suggested foods for the week after, from Claude |
| `config` | Settings, and the kinds of food chosen by hand |

A day runs until 4 am, so a midnight snack belongs to the evening before.

Weights are always saved and calculated in kilograms, whatever unit is chosen in Settings (`unit` in `config/main`). `wt`, `wtu` and `goalText` in `logic.js` turn them into text, and `toKg` reads what was typed. Use these for any new weight on a page, and never write "kg" by hand.

## Backups

**Download** saves every record as one JSON file, including foods older than the 14 months the app loads (`Store.all`). **Restore a backup** reads such a file on the device and first shows what it would add. `restore` in `logic.js` keeps only plain values of the expected kind and leaves out anything damaged.

A restore only fills gaps. A record that already exists stays as it is, and goals come back only if none are set. Something deleted after the backup does come back. The records wait in the same queue as everything else, behind anything typed meanwhile, so a restore continues after a lost connection or a reload.

## Which numbers are compared

- Food trends go by full weeks, Monday to Sunday.
- A night is compared with nights like it from the 60 before: the same kind of day before, and the same side of 7 hours of sleep. With fewer than 5 of them, one of those conditions is dropped.
- A month’s sleep pages compare that month with the six before it, so a past month never changes. Cards show what was different: unusual nights, how steady a number was, and the longest run on the good side of the average. Each has one line on what the difference goes with, never advice.
- Your patterns is a page of its own, for each month. It answers the questions in `questions.js` from the year of nights up to the end of that month, never from later ones. Two are shown large: new answers first, then the clearest. The rest are small cards with a sentence, what was measured and its two numbers. An answer that something made no difference is never counted as a pattern and has its own group. The headline holds only the finding, and a tip or a count is one quiet line under it. A page has one tip at most, and only when the nights say something a person wouldn’t guess. Bars are drawn for three values or more, or for one clear gap of a quarter or more; other pairs are written as two numbers. A question without a clear answer is left out.
- An answer shows when the difference is large enough to matter and larger than chance would make it. A pattern must also point the same way in both halves of the nights, and a question that tries more things is held to a stricter limit. It is still a pattern, not proof, and now and then one will be chance.
- The smaller of two groups needs twice the square root of the known nights: 11 of 30, 20 of 100, 39 of 365. A day without a training answer is unknown, never a day without training. A month needs nights on at least half its days.
- The first pattern can show after 15 nights, as one card marked “Early sign”. From 30 nights the mark goes. Questions about food start after 30 logged days.
- For the first seven days of a month, the insights button on Month opens the month before.
- The usual range comes from the last 30 nights. For a month it comes from the six months before it, so a bad month can’t make itself look normal. HRV and resting HR count the nights that were usual or better, and the two ends of the range stand in gray on the graphs. One night on the worse side is marked, and two or more in a row are filled in. A night is saved under the morning it ended, and in words it belongs to the evening it started.
- Today, Weight and Food say if the goal is on track with one calculation, `standing` in `logic.js`: the date the goal is reached at the pace of the last four weeks, against the goal date. Without enough weigh-ins it is left out. A weigh-in older than 7 days is shown with its date, not as today's weight.
- A change from last week or last month only shows when both sides have enough days. On Month, a change under a quarter of the usual spread reads as the same.

## Saved meals

Saved meals are in `presets` in `config/main`, 13 at most. Adding one writes an ordinary food entry, so changing a saved meal never changes days already logged.

Foods that come in pieces, such as eggs or slices of toast, show − and + once they are added. Other meals are added whole. The first guess comes from the name, then from whether the log often has two or more. The "Choose how many" switch on a saved meal overrules it (`c` on the preset). Every meal starts at 1.

`habits` in `app.js` finds meals logged at least 4 times in the last 30 days that aren't saved yet. Only those are offered: one at a time on Today, up to three in Settings. A meal that was turned down is kept in `noSave` and never offered again.

## How many

A food has one entry a day. Typing the same words again, or the name of a saved meal, adds one to it instead of making a second row. Spacing, word order and small words don't matter, so "200ml latte" and "1 latte, 200 ml" are the same, while "large latte" stays apart from "latte". Foods typed in other words are also joined when Claude gives them the same name and amount, and on another day they get the calories they had before.

The count is `mul` on the entry, and `k` and `p` are for everything in it. `k1` and `p1` keep one portion, so going to half and back gives the same number. Claude's estimates and the offer to save a meal go by one portion, and the list of what is eaten most counts every portion.

## The calorie goal

The plan, lose or gain, is saved with the week it starts (`plans` in `config/main`), so earlier weeks keep their rules. A weight goal belongs to the plan it was set for. After a switch it is ignored until a new one is entered.

A new copy has no plan and no goals: `plan`, `proteinMin` and `sessions` in `profile.js` are blank. Until one is set, `M.plan` is null, `M.protein(day)` and `trainGoal` give 0, nothing is counted as reached or missed, and the cards link to Settings (`setGoal` in `app.js`).

Both plans start after a week with at least 4 logged days, are checked every Monday, and stay the same if too few days were logged. A goal set by hand always wins.

| | Gain | Lose |
|---|---|---|
| Starts at | Your average plus 150 | Your average minus 250 |
| Moves | Up 150 after a week that came within 150 of it | Down 100, at most every second week, only if weight isn't falling as fast as needed |
| Holds | If weight rises fast enough | If weight falls fast enough, if there are too few weigh-ins, or if the week was far under the goal |
| Safety | Stops at `maxKcal` (3,200) | Stops at the lowest goal from Settings (1,500 unless changed, never under 1,200), and goes up 150 if weight falls too fast, but not two weeks in a row |
| A good day | At the goal or above | Between 80% of the goal and the goal, once the day is over |

<picture>
<source media="(max-width: 600px)" srcset="images/plans-phone.svg">
<img src="images/plans.svg" width="100%" alt="Two weeks of calorie bars against a dotted goal line. Gain: days at the goal or above it are green. Lose: days at the goal or a little under it are green, and a day far under it stays gray.">
</picture>

"Too fast" depends on body weight: 1% of it a week, and never more than 0.9 kg (2 lb). For someone at 60 kg that is 0.6 kg. This follows common advice of 0.5 to 1% of body weight, or 1 to 2 lb, a week.

"Fast enough" when losing never means more than 0.5 kg a week, whatever the goal date asks for. The form also refuses a goal weight under the healthy range (BMI 18.5) for the height in Settings. That is all height is used for, so Settings only asks for it while losing.

Settings shows how much a week the goal needs from the weight now. A goal that needs more than `fastest` in `app.js` isn’t saved, and the form offers the nearest date that works: 0.75 kg a week when gaining, and when losing the same limit as the weekly check, 1% of body weight and at most 0.9 kg (`maxPace` in `logic.js`).

`meets` in `logic.js` decides whether a day was good. Every page and chart asks it through `M.met` or `M.hit`, so use those and never compare calories with the goal by hand.

The protein goal works the same way: it is saved with the week it starts (`protein` in `config/main`), so earlier weeks keep theirs. Ask `M.protein(day)` for it.

## Kinds of food

Claude names one of four kinds with each estimate: meal, snack, sweet, or shake and bar (`kd` on the entry). The Food page shows how the calories split between them. It counts calories, not servings, so a black coffee changes nothing. A sweet is a dessert or something with added sugar, so fruit, dried fruit and nuts are snacks. The kind says what a food is, not whether it is healthy.

Every food on that page can be moved to another kind. The list includes today’s foods, while the averages wait until the day is over. A kind changed by hand is kept by food name in `config/kinds` (with `h`), wins over the estimate, and goes to Claude as an example for similar foods. Foods without a kind are sorted by name in one request.

## Unanswered training days

The Training page asks about the days of the open month only, one card at a time. `firstDay` in `logic.js` finds the day someone began: one or two entries on an old date, with more than two weeks of nothing after them, are kept but don’t count. Otherwise one late entry would make every day since look forgotten.

## The recaps

`recap.js` works out both recaps from the log, with no request to Claude. The same log always gives the same recap, and a late entry changes it.

Both answer one question, whether the plan was followed, in a fixed order: weight, training, then food (calories and protein together). How the body responded is left to the insights on the sleep pages. Within food, the clearest difference between two groups of days is shown, such as days that reached the goals and days that didn’t. Days are never grouped by how much was eaten, because the days with the most calories had more food by definition. For food while gaining, days that ended one snack under the goal come first, with a snack from the log that would have closed the gap. Two numbers are written side by side, without bars. If nothing holds up, less is shown. A comparison shows that two things happened together, not that one caused the other.

- **Week:** opened from the button beside the arrows on Week. Each card has a headline, its numbers and, where it fits, one short line under it. One card at most has something to try. The last card shows how the week went on the one thing the monthly recap picked. It is left out when that was training, which has its own card.
- **Month:** opened from the button beside the arrows on Month, once the month is over and has at least 7 logged days. It sets weight and calories against the plan, checks the training goal week by week, and then picks one thing for the next month. What the food shows and the best week come last.

Weeks are cut at the ends of the month, so every day is in one row, in its own month. Training counts every session of the month against four weeks of the goal, such as 12 for 3 a week. Every month has each weekday at least four times, so any choice of training days can reach it. A part of a week at the edge counts only its own days: it has a tick when those days reached the goal, and otherwise shows how many sessions it had. A week of only planned rest is shown but not counted. Training days without an answer are never called missed. A month needs weigh-ins on at least six days, two weeks or more from first to last, before it says whether the plan is working.

Claude is asked for one thing after a week: three foods for the Suggestion card on Today. Their calories and protein are Claude's estimates.

## The Month page

Every measure for one month. Each has its own kind of chart, so they are easy to tell apart. The change in weight is the average of the first three weigh-ins against the last three, and shows after weigh-ins on six days. With a weight goal, it is shown against the change planned for the month. Sleep and recovery shows only when it is turned on. **Monthly insights** on that card compares the month with the six before it, and leads on to **Your patterns**.

<img src="images/month.jpg" alt="The full Month page: food, weight, protein, training, sleep, recovery, HRV and resting heart rate">

## On your computer and phone

The installed app, the phone and the private link all open the same artifact, so they show the same log.

### Install it on a computer

It needs the Claude desktop app, up to date and signed in to the account that holds the artifact.

1. Open BaseLine in the main window of the Claude desktop app.
2. Open the menu at its title, or right-click it, and choose **Install as app**. It may be under **Details**.
3. Choose **Install**. BaseLine then opens in its own window.

| Computer | Where the app is | Keep it close |
| --- | --- | --- |
| Mac | Applications, in the Claude Apps folder | Right-click its icon in the Dock, then Options, Keep in Dock |
| Windows | The Start menu, in the Claude Apps folder | Pin it to the taskbar |
| Linux | With your other apps. This differs by system | Add it to your favorites or panel |

- **No Install as app?** Update Claude first: **Check for Updates** is in the Claude menu on a Mac and in the Help menu on Windows. In a Team or Enterprise account, an admin may have to turn it on.
- **Still not there?** Bookmark the private link in the browser. Everything works there except syncing a device.
- **Access:** the standard app asks for none. Only a device that syncs needs it, and only on a Mac.

### Open it on a phone

Claude can’t install apps on a phone, so this is a shortcut to the private link.

1. Send the private link to yourself and open it in the phone’s browser.
2. Sign in to the same Claude account.
3. **iPhone:** in Safari, Share, then Add to Home Screen. **Android:** in Chrome, the menu, then Add to home screen.
4. Open it from the home screen, add a food and wait for its calories. Allow Claude if it asks.

Use the browser and not the Claude app, where asking Claude from inside an artifact may not work yet.

## Adding a sleep source

Sleep and recovery is off until someone turns it on in Settings, or a source is added. While it is off, the pages leave it out, nothing is sent to Claude about it and the device is not read. Nights that were already saved are kept.

Without a device, hours of sleep are typed in on Today. A device needs only its own small part. The cards, the charts, the syncing and the checks are the same for all of them.

### The format of a night

Every source gives the same thing: a date, and the numbers of that night.

```json
{"2026-12-23": {"s": 7.4, "r": 61, "z": 82, "h": 58, "b": 55, "nd": 8.1}}
```

| Field | What it is | Unit |
| --- | --- | --- |
| `s` | Time asleep, without time awake in bed | Hours, 0 to 24 |
| `r` | The morning score, such as Recovery, Readiness or Energy Score | 0 to 100 |
| `z` | The sleep score | 0 to 100 |
| `h` | Average heart rate variability of the night | Milliseconds, 0 to 400 |
| `b` | Resting heart rate, or the one asleep if the maker uses that | Beats a minute, 20 to 200 |
| `nd` | Sleep the maker says the night needed | Hours, 0 to 24 |

- **Date:** the day you woke up, in local time. A day runs until 4 am.
- **Naps:** left out. The longest sleep of a day is the night.
- **Missing numbers:** left out, never estimated and never 0.
- **Anything else:** not saved. After a sync, **Check** in Settings says what didn’t fit, such as sleep sent in minutes.
- **Different makers:** HRV and scores are measured in different ways, so compare them only with nights from the same device.

### A device that syncs

It takes two files in `src/app/addons/<device>/`, with WHOOP as the example:

1. **A script for the Mac**, like `whoop.py`. `<file> sync <days> <back>` prints `{"days": {…}}` in the format above for that many nights, ending `back` days ago, or `{"error": "…"}` in plain words. Keep what `whoop.py` does for safety: the maker’s address is fixed in the code, redirects are not followed, and the login stays in the Keychain.
2. **A short file for the page**, like `whoop.js`:

```js
function Source(api) {
  return Sync(api, {name: 'Garmin', has: 'shb', file: 'garmin.py', pin: '<SHA-256 of garmin.py>', part: 60, pause: 7000, years: 3});
}
```

`has` lists the numbers a finished night has on that model. The app checks every hour until they are all in. `part` and `pause` are the nights in one request and the wait between requests, for the maker’s limits. `sync.js` does the rest: permission, the hourly check, older nights and messages.

To connect it, load `sync.js` and then the device’s file in `index.html` before `app.js`. The page also needs full access and the `desktop` capability, as the [WHOOP prompt](prompts.md#whoop) shows. The script goes into the same folder on the Mac, with the same permissions.

### A device that syncs through your phone

Some makers don’t offer their data online, but the phone has it. The phone saves a small file to a cloud folder, and the Mac reads it from there. No key or password is needed.

| Phone | How the file gets out | Where the Mac finds it |
| --- | --- | --- |
| iPhone | A Shortcut reads the Health app. An automation runs it when a certain app is opened | iCloud Drive |
| Android 14 or later | Health Connect exports everything once a day, to a `Health Connect.zip` | The Google Drive app’s folder |

It takes the same two files as above. The script reads the newest file instead of asking a website. These points are different:

- **Save the last 7 nights each time,** so a day the phone skipped fills itself in.
- **Last night not there yet:** print the nights there are. The app looks again until it comes.
- **Older nights:** keep the one big download beside the script and read them from there, so nothing has to be added by hand.
- **Only the needed file:** its folder is fixed in the script, and nothing else there is opened. The Mac may ask once for access to it.
- **`has`:** list only what the phone really shares. Scores often stay in the maker’s own app.

### A device that gives you a file

This is for people without a Mac, and for makers that share nothing else. It doesn’t update by itself. Each new file holds every night so far, so one now and then fills the gap, and hours can be typed in between.


1. Read the maker’s file on the computer and turn it into the format above.
2. Write it as a BaseLine backup that holds only nights: `{"app": "BaseLine", "nights": {…}}`.
3. Set `sleepFrom` in `profile.js` to the device’s name, so its own words and levels are used.
4. Add the file in Settings, under **Restore a backup**. It fills in missing nights and replaces nothing, so a night typed in by hand stays as it is.

### Names and levels

The name picks the maker’s own words and levels from `devices.js`, so spell it as it is there. Garmin’s morning score is Training Readiness, Samsung’s is Energy Score, and an Apple Watch has none. A name that isn’t in the file gets plain words. Makers change their scales, so check an entry against their help pages before relying on it.

## Updates

The app never looks for a new version by itself. **Check for updates** in Settings, under Devices and data, opens the update page on the demo website. The only thing it passes on is the version number, in the address. The page lists what changed and has a prompt to copy, which updates the same artifact and keeps the log and anything customized.

For a new version, change `VERSION` in `charts.js` and add an entry to `REL` in `src/demo/update.html`. A test checks that the two match.

## Security

- The standard app runs nothing on the computer and asks for no access to it. Its `desktop` capability only lets it be installed as an app.
- What is typed, saved or received is escaped before it is shown. A second filter then removes any element or attribute that could run code or load something. The app has one link, to the update page, and its address is fixed in the code.
- An add-on for a device may need more access. The one included explains what it uses in [its own notes](../src/app/addons/whoop/README.md).
