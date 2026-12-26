# How it works

Plain HTML, CSS and JavaScript. No framework, no build step, no packages.

| File | What it holds |
|---|---|
| `src/app/logic.js` | All rules: days, goals, trends, sentences. No page code, so Node can test it. |
| `src/app/app.js` | Screens and actions |
| `src/app/charts.js` | Charts, drawn as SVG |
| `src/app/store.js` | Saving and syncing |
| `src/app/prompts.js` | The setup prompt, and one prompt for each sleep source |
| `src/app/profile.js` | Optional details about the person. Blank here. |
| `src/app/addons/` | Optional device add-ons. Not loaded by default. |
| `src/demo/` | A stand-in for Claude with invented data |
| `src/make-prompts.js` | Writes `docs/prompts.md` from `src/app/prompts.js` |

The web page around the live demo is on the `gh-pages` branch, with a copy of `src/app/` and `src/demo/`.

## Saving

Entries live in the artifact's own private database, which only its owner can read or write. Every change goes into a small queue in the browser first, shows at once, and is sent again if the connection drops.

| Collection | One record |
|---|---|
| `foods` | One entry: day, text, calories, protein, range |
| `days` | Training answer: `T` trained, `M` missed, `R` planned rest |
| `weights` | One weigh-in, in kg |
| `nights` | `s` hours slept, `r` recovery %, `h` HRV in ms, `b` resting heart rate |
| `reviews` | Written recaps |
| `config` | Settings |

A day runs until 4 am, so a midnight snack belongs to the evening before.

Weights are always saved and calculated in kilograms, whatever unit is chosen in Settings (`unit` in `config/main`). `wt`, `wtu` and `goalText` in `logic.js` turn them into text, and `toKg` reads what was typed. Use these for any new weight on a page, and never write "kg" by hand.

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

`saveNights` keeps only those four numbers, within sensible ranges, plus weightlifting sessions. The app calls `sync` by itself only inside the installed Mac app. A source that works without it has to start itself.

## Security

- The standard app runs nothing on the computer and asks for no access to it.
- What is typed, saved or received is escaped before it is shown. A second filter then removes any element or attribute that could run code or load something.
- An add-on for a device may need more access. The one included explains what it uses in [its own notes](../src/app/addons/whoop/README.md).
