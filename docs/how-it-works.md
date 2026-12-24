# How it works

Plain HTML, CSS and JavaScript. No framework, no build step, no packages.

| File | What it holds |
|---|---|
| `app/logic.js` | All rules: days, goals, trends, sentences. No page code, so Node can test it. |
| `app/app.js` | Screens and actions |
| `app/charts.js` | Charts, drawn as SVG |
| `app/store.js` | Saving and syncing |
| `app/prompts.js` | The prompts on the Customize page |
| `app/me.js` | Optional details about the person. Blank here. |
| `addons/whoop/` | The WHOOP add-on. Not loaded by default. |
| `demo/` | A stand-in for Claude with invented data |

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

1. After a week with at least 4 logged days, the goal starts about 150 kcal above that week's average.
2. It is checked every Monday. If the week came within 150 kcal of the goal, it goes up by 150.
3. It stays the same if weight already rises fast enough, or if too few days were logged.
4. It stops at a limit, and a goal set by hand always wins.

## Adding a sleep source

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
- With the WHOOP add-on, the page needs full access to the Mac. It reads the script once, compares it with a fingerprint in the code, and runs that same text, so a swapped file is refused. The script sends the WHOOP login only to WHOOP, and follows no redirects.
