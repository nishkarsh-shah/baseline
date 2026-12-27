<div align="center">

<img src="docs/images/logo.svg" width="96" alt="">

# BaseLine

**A private daily log for food, training, weight and sleep.**<br>
You write what you ate in plain words. Claude estimates the calories and protein.

**[Open the live demo](https://nishkarsh-shah.github.io/baseline/)**

<img src="docs/images/intro.jpg" width="720" alt="The intro page: what you do each day, what happens automatically, and a choice between losing and gaining weight">

<sub>All screenshots show invented data.</sub>

</div>

> [!IMPORTANT]
> **A personal project, not production ready.** There is no support and no guarantee that it works for you. The numbers are estimates, not medical or nutrition advice.

## Why it exists

BaseLine puts food, training and weight side by side, so it's clear whether the daily effort is adding up. It is built around two ideas:

- **Accountability.** Every day is held against a goal that was set beforehand. A missed session is recorded as missed, a day without an answer stays open, and changing a goal never rewrites the weeks before it.
- **Visualization.** Progress should be visible at a glance, without reading through a table. Each chart answers one question: is the food on target, is the training getting done, and is the weight moving in the right direction?

Both depend on a complete record, so logging is quick: describe a meal in plain words, and Claude estimates the calories and protein.

**Built with Claude.** Claude wrote the code. The concept, rules and design were directed and reviewed by hand, version by version.

## How it works

<img src="docs/images/flow.svg" width="100%" alt="You write what you ate, Claude estimates it, and every Monday the calorie goal is checked against your weigh-ins">

| | |
|---|---|
| **Food** | Rough words in, calories and protein out, with a likely range. You can change any estimate or enter your own numbers. |
| **Training** | One question a day: trained, missed or planned rest. |
| **Weight** | A few weigh-ins a week, shown against the path to your goal. Kilograms or pounds. |
| **Sleep and recovery** | Optional. Off until you turn it on in Settings. |
| **Week and month** | What changed, in one sentence and a few charts. |

<img src="docs/images/today.jpg" alt="The Today page: food, training, weight and a suggestion">

## Lose or gain

You choose one in Settings. It decides how the calorie goal moves, what counts as a good day, and what Claude may suggest.

<img src="docs/images/plans.svg" width="100%" alt="Gain: green means at the goal or above it. Lose: green means at the goal or a little under it, and eating far too little never counts">

- **Gain** starts a little above your own average and goes up in small steps.
- **Lose** starts a little below it. It goes down only when weigh-ins show that's needed, at most every second week, and goes back up if weight drops too fast. By itself it never goes below a set minimum.

You can switch at any time. Earlier weeks keep the rules they had.

<img src="docs/images/phones.jpg" alt="Losing weight on a phone, in pounds: today, last week and the weight page">

## The whole month on one page

<img src="docs/images/month.jpg" alt="The full Month page: food, weight, protein, training, sleep, recovery, HRV and resting heart rate">

## Decisions worth a look

- **Estimates instead of exact amounts.** Asking for grams would be more precise, but few people keep that up. Every entry shows a likely range, and the right number can be typed in when one looks off.
- **Unanswered days stay unanswered.** "Missed" has to be chosen. A day nobody logged stays open and can be answered later.
- **Eating too little never counts as a good day.** When losing weight, a day far under the goal is not green, and the goal rises again if weight falls too fast.

The rest are in [docs/decisions.md](docs/decisions.md).

## Settings

<div align="center">
<img src="docs/images/settings.jpg" width="640" alt="Settings: weight plan, weight goal, unit, calorie goal, gym goal, and sleep and recovery switched on with the sources to pick from">
</div>

Sleep and recovery is off by default. Once it is on, pick where the data comes from: typed in by hand, or a watch, ring or band. Each source has a prompt to copy, and Claude uses it to build that connection in your copy, so expect to check the result. One device add-on is [already written](src/app/addons/whoop).

This keeps the app small: nobody has to carry code for a device they don't own. All prompts are in [docs/prompts.md](docs/prompts.md).

## Try it

The [live demo](https://nishkarsh-shah.github.io/baseline/) has made-up data, so you can click around freely. Buttons above it switch the goal, the units and the sleep source.

To run it on your own computer, download the repository and open `src/demo/index.html` in a browser.

The real app runs as a private [Claude artifact](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them), so it needs a Claude account. To set one up, open this folder in Claude Code and paste the **Set it up** prompt from [docs/prompts.md](docs/prompts.md).

## Good to know

Calorie estimates can be well off, most of all for restaurant or shared food. If one looks wrong, you can correct it by hand.

## Tests

```bash
node --test src/tests/*.test.js
```

Needs Node 22 or newer. They cover the rules. The page tests are started by hand, see the top of [src/tests/page-checks.js](src/tests/page-checks.js).

## License

[MIT](LICENSE)

---

<sub>Not affiliated with Anthropic or any other company named in this repository.</sub>
