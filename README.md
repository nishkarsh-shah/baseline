<div align="center">

<img src="docs/images/logo.svg" width="96" alt="">

# BaseLine

**A private daily log for food, training, weight and sleep.**<br>
You write what you ate in plain words. Claude estimates the calories and protein.

**[Open the live demo](https://nishkarsh-shah.github.io/baseline/)**

<picture>
<source media="(max-width: 600px)" srcset="docs/images/today-phone.jpg">
<img src="docs/images/today.jpg" alt="The Today page: calories and protein against the goal, five foods, one training question, and weight against the plan">
</picture>

<sub>The Today page: food, training and weight, each next to its goal. All screenshots show invented data.</sub>

</div>

> [!IMPORTANT]
> **A personal project, not production ready.** There is no support and no guarantee that it works for you. The numbers are estimates, not medical or nutrition advice.

## Why it exists

BaseLine puts food, training and weight side by side, so it's clear whether the daily effort is adding up. It is built around two ideas:

- **Accountability.** Every day is held against a goal that was set beforehand, and changing a goal never rewrites the weeks before it.
- **Visualization.** Progress should be visible at a glance, without reading through a table. Each chart answers one question: is the food on target, is the training getting done, and is the weight moving in the right direction?

Both depend on a complete record, so logging is quick: describe a meal in plain words, and Claude estimates the calories and protein.

**Built with Claude.** Claude wrote the code. The concept, rules and design were directed and reviewed by hand, version by version.

## How it works

| | |
|---|---|
| **Food** | Rough words in, calories and protein out, with a likely range. You can change any estimate or enter your own numbers. |
| **Training** | One question a day: trained, missed or planned rest. |
| **Weight** | A few weigh-ins a week, with one bar that shows where you started, where you are and what is left. Kilograms or pounds. |
| **Saved meals** | Save what you eat often and add it with one click. A meal logged four times in a month is offered for saving. |
| **Sleep and recovery** | Optional. Off until you turn it on in Settings. |
| **Week and month** | What changed, in one sentence and a few charts. [See a full month](docs/how-it-works.md#the-month-page). |

## Lose or gain

You choose one in Settings. It decides how the calorie goal moves, what counts as a good day, and what Claude may suggest.

<picture>
<source media="(max-width: 600px)" srcset="docs/images/plans-phone.svg">
<img src="docs/images/plans.svg" width="100%" alt="Two weeks of calorie bars against a dotted goal line. Gain: days at the goal or above it are green. Lose: days at the goal or a little under it are green, and a day far under it stays gray.">
</picture>

<sub>Which days count as good. When losing, look at Friday: far under the goal stays gray.</sub>

- **Gain** starts a little above your own average and goes up in small steps.
- **Lose** starts a little below it. It goes down only when weigh-ins show that's needed, at most every second week, and goes back up if weight drops too fast. By itself it never goes below a set minimum.

You can switch at any time. Earlier weeks keep the rules they had.

## A missed day stays on the record

<div align="center">

<img src="docs/images/training.png" width="380" alt="The Training calendar for December: 10 sessions, 1 missed, 1 not answered. Day 11 is a red disc for missed, and day 7 is an empty dashed circle for not answered.">

<sub>The 11th was missed, so it is red. The 7th was never answered, so it stays an empty circle.</sub>

</div>

## Decisions worth a look

- **Estimates instead of exact amounts.** Asking for grams would be more precise, but few people keep that up. Every entry shows a likely range, and the right number can be typed in when one looks off.
- **Unanswered days stay unanswered.** "Missed" has to be chosen. A day nobody logged stays open and can be answered later.
- **Eating too little never counts as a good day.** When losing weight, a day far under the goal is not green, and the goal rises again if weight falls too fast.

The rest are in [docs/decisions.md](docs/decisions.md).

## Settings

Three sections: **Goals**, **Saved meals**, and **Devices and data**.

Sleep and recovery is off by default. Once it is on, pick your watch, ring or band from a list, or type the numbers in by hand. The app then uses that device's own names and levels, such as Training Readiness on a Garmin or Energy Score on a Samsung watch. Each device has a prompt to copy, and Claude uses it to build that connection in your copy, so expect to check the result. One device add-on is [already written](src/app/addons/whoop).

This keeps the app small: nobody has to carry code for a device they don't own. All prompts are in [docs/prompts.md](docs/prompts.md).

## Try it

The [live demo](https://nishkarsh-shah.github.io/baseline/) is a short walkthrough with made-up data. After it, or if you skip it, you can click around freely.

To run it on your own computer, download the repository and open `src/demo/guided.html` in a browser. `src/demo/index.html` is the same app without the walkthrough.

The real app runs as a private [Claude artifact](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them), so it needs a Claude account, and a paid plan to set it up with Claude Code. [Get your own copy](https://nishkarsh-shah.github.io/baseline/?own) shows the three steps, or open this folder in Claude Code and paste the **Set it up** prompt from [docs/prompts.md](docs/prompts.md).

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
