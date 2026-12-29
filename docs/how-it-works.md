# How it works

Plain HTML, CSS and JavaScript. No framework, no build step, no packages.

| File | What it holds |
|---|---|
| `src/app/logic.js` | All rules: days, goals, trends, sentences. No page code, so Node can test it. |
| `src/app/app.js` | Screens and actions |
| `src/app/charts.js` | Charts, drawn as SVG |
| `src/app/devices.js` | What each device maker calls its scores, and where their levels start |
| `src/app/daylight.js` | The background: a soft light that follows the time of day |
| `src/app/motion.js` | Small movements, such as numbers counting up. The app works without it, and it is off when the system asks for less motion. |
| `src/app/store.js` | Saving and syncing |
| `src/app/prompts.js` | The setup prompt, and one prompt for each sleep source |
| `src/app/profile.js` | Optional details about the person. Blank here. |
| `src/app/addons/` | Optional device add-ons. Not loaded by default. |
| `src/demo/` | A stand-in for Claude with invented data, and the walkthrough (`guided.html`, `guide.js`, `guide.css`) |
| `src/make-prompts.js` | Writes `docs/prompts.md` from `src/app/prompts.js` |

The live demo is on the `gh-pages` branch: `guided.html` as its first page, with a copy of `src/app/` and `src/demo/`.

## Saving

Entries live in the artifact's own private database, which only its owner can read or write. Every change goes into a small queue in the browser first, shows at once, and is sent again if the connection drops.

| Collection | One record |
|---|---|
| `foods` | One entry: day, text, calories, protein, range, kind of food |
| `days` | Training answer: `T` trained, `M` missed, `R` planned rest |
| `weights` | One weigh-in, in kg |
| `nights` | `s` hours slept, `r` the device's morning score (recovery, readiness or energy), `z` its sleep score, `h` HRV in ms, `b` resting heart rate |
| `reviews` | Written recaps. A weekly one holds findings and the facts behind them, not finished numbers |
| `config` | Settings, and the kinds of food chosen by hand |

A day runs until 4 am, so a midnight snack belongs to the evening before.

Weights are always saved and calculated in kilograms, whatever unit is chosen in Settings (`unit` in `config/main`). `wt`, `wtu` and `goalText` in `logic.js` turn them into text, and `toKg` reads what was typed. Use these for any new weight on a page, and never write "kg" by hand.

## Saved meals

Saved meals are in `presets` in `config/main`, 13 at most. Adding one writes an ordinary food entry, so changing a saved meal never changes days already logged.

`habits` in `app.js` finds meals logged at least 4 times in the last 30 days that aren't saved yet. Only those are offered: one at a time on Today, up to three in Settings. A meal that was turned down is kept in `noSave` and never offered again.

## How many

A food has one entry a day. Typing the same words again, or the name of a saved meal, adds one to it instead of making a second row. Spacing, word order and small words don't matter, so "200ml latte" and "1 latte, 200 ml" are the same, while "large latte" stays apart from "latte". Foods typed in other words are also joined when Claude gives them the same name and amount, and on another day they get the calories they had before.

The count is `mul` on the entry, and `k` and `p` are for everything in it. `k1` and `p1` keep one portion, so going to half and back gives the same number. Claude's estimates and the offer to save a meal go by one portion, and the list of what is eaten most counts every portion.

## The calorie goal

The plan, lose or gain, is saved with the week it starts (`plans` in `config/main`), so earlier weeks keep their rules. A weight goal belongs to the plan it was set for. After a switch it is ignored until a new one is entered.

Both plans start after a week with at least 4 logged days, are checked every Monday, and stay the same if too few days were logged. A goal set by hand always wins.

| | Gain | Lose |
|---|---|---|
| Starts at | Your average plus 150 | Your average minus 250 |
| Moves | Up 150 after a week that came within 150 of it | Down 100, at most every second week, only if weight isn't falling as fast as needed |
| Holds | If weight rises fast enough | If weight falls fast enough, if there are too few weigh-ins, or if the week was far under the goal |
| Safety | Stops at `maxKcal` (3,200) | Stops at the lowest goal from Settings (1,500 unless changed, never under 1,200), and goes up 150 if weight falls too fast, but not two weeks in a row |
| A good day | At the goal or above | Between 80% of the goal and the goal, once the day is over |

"Too fast" depends on body weight: 1% of it a week, and never more than 0.9 kg (2 lb). For someone at 60 kg that is 0.6 kg. This follows common advice of 0.5 to 1% of body weight, or 1 to 2 lb, a week.

"Fast enough" when losing never means more than 0.5 kg a week, whatever the goal date asks for. The form also refuses a goal weight under the healthy range (BMI 18.5) for the height in Settings. That is all height is used for, so Settings only asks for it while losing.

`meets` in `logic.js` decides whether a day was good. Every page and chart asks it through `M.met` or `M.hit`, so use those and never compare calories with the goal by hand.

## Kinds of food

Claude names one of four kinds with each estimate: meal, snack, sweet, or shake and bar (`kd` on the entry). The Food page shows how the calories split between them. It counts calories, not servings, so a black coffee changes nothing. A kind changed by hand is kept by food name in `config/kinds` and wins over the estimate. Foods without a kind are sorted by name in one request.

## The weekly recap

Claude chooses what is worth saying, and the app supplies the numbers. Claude's answer has up to four findings, each with the facts it uses, such as "protein, on these days, the highest", and a check for each comparison, such as "a is more than b". `finding` in `logic.js` works out every number from the log and tests every check. A finding is dropped if a check fails, a fact has no data, a weekday isn't in its facts, a number was typed by Claude, or a comparing word has no check at all. Up to three are shown.

The app can't tell whether a suggested cause is right, so Claude is told to word causes with "may". The calories and protein of the suggested foods are Claude's estimates.

Because only facts are saved, a late sync changes the numbers by itself. `weekSig` is a short record of what the week looked like when the recap was written. If it no longer matches, last week's recap is written again on the next visit, and older weeks get a button.

## The Month page

Every measure for one month. Each has its own kind of chart, so they are easy to tell apart. Sleep and recovery shows only when it is turned on.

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

`saveNights` keeps only `s`, `r`, `z`, `h` and `b`, within sensible ranges, plus weightlifting sessions. The app calls `sync` by itself only inside the installed Mac app. A source that works without it has to start itself.

## Security

- The standard app runs nothing on the computer and asks for no access to it.
- What is typed, saved or received is escaped before it is shown. A second filter then removes any element or attribute that could run code or load something.
- An add-on for a device may need more access. The one included explains what it uses in [its own notes](../src/app/addons/whoop/README.md).
