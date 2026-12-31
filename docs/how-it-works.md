# How it works

Plain HTML, CSS and JavaScript. No framework, no build step, no packages.

| File | What it holds |
|---|---|
| `src/app/logic.js` | All rules: days, goals, trends, sentences. No page code, so Node can test it. |
| `src/app/recap.js` | The weekly and monthly recaps: which comparisons to show, and their wording |
| `src/app/app.js` | Screens and actions |
| `src/app/charts.js` | Charts, drawn as SVG |
| `src/app/devices.js` | What each device maker calls its scores, and where their levels start |
| `src/app/daylight.js` | The background: one color, with a soft light that stands in five places through the day |
| `src/app/style.css` | The look. Every color is in one list at the top, which the charts, the background and the app icon read too. |
| `src/app/motion.js` | Small movements, such as numbers counting up. The app works without it, and it is off when the system asks for less motion. |
| `src/app/store.js` | Saving and syncing |
| `src/app/prompts.js` | The setup prompt, and one prompt for each sleep source |
| `src/app/profile.js` | Optional details about the person. Blank here. |
| `src/app/addons/` | Optional device add-ons. Not loaded by default. |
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
- The cards on a month’s sleep pages compare that month with the one before, and up to six whole months of nights by sleep, training and food, such as July to December. They say “No clear difference” when the gap is small, or no larger than chance would make it.
- The usual range comes from the last 30 nights. One night outside it is marked, and two or more in a row are filled in.
- Today, Weight and Food say if the goal is on track with one calculation, `standing` in `logic.js`: the date the goal is reached at the pace of the last four weeks, against the goal date. Without enough weigh-ins it is left out. A weigh-in older than 7 days is shown with its date, not as today's weight.
- A change from last week or last month only shows when both sides have enough days.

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

`meets` in `logic.js` decides whether a day was good. Every page and chart asks it through `M.met` or `M.hit`, so use those and never compare calories with the goal by hand.

The protein goal works the same way: it is saved with the week it starts (`protein` in `config/main`), so earlier weeks keep theirs. Ask `M.protein(day)` for it.

## Kinds of food

Claude names one of four kinds with each estimate: meal, snack, sweet, or shake and bar (`kd` on the entry). The Food page shows how the calories split between them. It counts calories, not servings, so a black coffee changes nothing. A kind changed by hand is kept by food name in `config/kinds` and wins over the estimate. Foods without a kind are sorted by name in one request.

## The recaps

`recap.js` works out both recaps from the log, with no request to Claude. The same log always gives the same recap, and a late entry changes it.

Both cover three topics in a fixed order: food (calories and protein together), training, then sleep and recovery. Within a topic, the clearest difference between two groups of days is shown, such as nights of 7 hours or more against nights under 7. For food while gaining, days that ended one snack under the goal come first, with a snack from the log that would have closed the gap. If a topic has nothing clear to say, a backup takes its place. If nothing holds up, less is shown. A comparison shows that two things happened together, not that one caused the other.

- **Week:** opened from the button beside the arrows on Week. Each insight has a headline, its numbers and, where it fits, one thing to try.
- **Month:** opened from the button beside the arrows on Month, once the month is over and has at least 7 logged days. It sets weight against the plan, checks the training goal week by week, and ends with one thing for the next month.

A week counts towards the month that holds most of its days, and one that runs into the next month joins once it is over. A week of only planned rest is shown but not counted. Training days without an answer are never called missed. A month needs weigh-ins on at least six days, two weeks or more from first to last, before it says whether the plan is working.

Claude is asked for one thing after a week: three foods for the Suggestion card on Today. Their calories and protein are Claude's estimates.

## The Month page

Every measure for one month. Each has its own kind of chart, so they are easy to tell apart. The change in weight is the average of the first three weigh-ins against the last three, and shows after weigh-ins on six days. Sleep and recovery shows only when it is turned on. **Monthly insights** on that card opens what the month's nights went with.

<img src="images/month.jpg" alt="The full Month page: food, weight, protein, training, sleep, recovery, HRV and resting heart rate">

## Adding a sleep source

Sleep and recovery is off until someone turns it on in Settings, or a source is added. While it is off, the pages leave it out, nothing is sent to Claude about it and the device is not read. Nights that were already saved are kept.

A source is one file, loaded in `index.html` before `app.js`, that defines one function:

```js
function Source({Store, D, saveNights, changed}) {
  const state = {busy: 0, bad: 0, t: ''};          // t is the short status shown in Settings
  async function sync(desk, ask) {                 // desk: the Mac app's tools, or null. ask: the person pressed Sync now
    saveNights({'2026-12-23': {s: 7.4, r: 61, h: 58, b: 55}});
    changed();                                     // draws the page again
  }
  return {name: 'My device', state, sync};
}
```

`name` picks the maker's own words and levels from `devices.js`, so spell it as it is there. Garmin's morning score is Training Readiness, Samsung's is Energy Score, and an Apple Watch has none. A name that isn't in the file gets plain words. Makers change their scales, so check an entry against their help pages before relying on it.

`saveNights` keeps only `s`, `r`, `z`, `h`, `b` and `nd`, within sensible ranges, plus weightlifting sessions. It takes nights from up to about three years back, so a source can hand over all it has. A year of nights draws as fast as a month. The app calls `sync` by itself only inside the installed Mac app. A source that works without it has to start itself.

## Updates

The app never looks for a new version by itself. **Check for updates** in Settings, under Devices and data, opens the update page on the demo website. The only thing it passes on is the version number, in the address. The page lists what changed and has a prompt to copy, which updates the same artifact and keeps the log and anything customized.

For a new version, change `VERSION` in `charts.js` and add an entry to `REL` in `src/demo/update.html`. A test checks that the two match.

## Security

- The standard app runs nothing on the computer and asks for no access to it.
- What is typed, saved or received is escaped before it is shown. A second filter then removes any element or attribute that could run code or load something. The app has one link, to the update page, and its address is fixed in the code.
- An add-on for a device may need more access. The one included explains what it uses in [its own notes](../src/app/addons/whoop/README.md).
