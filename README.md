<div align="center">

<img src="docs/images/logo.svg" width="96" alt="">

# BaseLine

**A private daily log for food, training, weight and sleep, with a short recap every week.**<br>
You write what you ate in plain words. Claude estimates the calories and protein.

**[Open the live demo](https://nishkarsh-shah.github.io/baseline/)**

<picture>
<source media="(max-width: 600px)" srcset="docs/images/today-phone.jpg">
<img src="docs/images/today.jpg" alt="The Today page: calories and protein against the goal, the day's foods, one training question, and weight against the plan">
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
| **Saved meals** | Save what you eat often and add it with one click. For foods you count, such as eggs or slices of bread, choose how many. A meal logged four times in a month is offered for saving. |
| **Sleep and recovery** | Optional. Off until you turn it on in Settings. |
| **Week and month** | What changed, in one sentence and a few charts. [See a full month](docs/how-it-works.md#the-month-page). |
| **Recaps** | A short summary after each week and month: what stood out, and one thing to try next. |
| **Past days** | Forgot to log something? Pick the day from the calendar and add it. |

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

## A week, summed up

<div align="center">

<picture>
<source media="(max-width: 600px)" srcset="docs/images/recap-phone.png">
<img src="docs/images/recap.png" width="600" alt="The recap for 7 to 13 December. Food: days with a chicken rice bowl had more calories, 2,268 against 2,041. Training: goal met, with 3 sessions. Sleep and recovery: 81% after 7 hours or more, 57% after less.">
</picture>

<sub>Two of the three findings come with something to try. The training goal was met, so there is nothing to add.</sub>

</div>

A log is only useful if it leads somewhere. After each week, the app compares your own days and shows what stood out: what you ate on the days that reached the goal, or how recovery changed after short nights. Each finding comes with its numbers and, where it fits, one thing to try. When there isn't enough to go on, it shows less.

A month works the same way. It also checks whether weight is moving as planned, and ends with one thing for the next month.

## Why it works this way

- **The app does the math, not Claude.** A language model can get numbers wrong and pick a different finding each time. So the recaps are worked out from the log itself. Claude estimates food and suggests a few things to eat.
- **One weigh-in is not a trend.** Weight shifts from one morning to the next. The monthly change waits for weigh-ins on six different days, then compares averages instead of two single mornings.
- **Logging should fit the food.** A bowl of soup is one click. Eggs or slices of bread are counted, so you choose how many.
- **Updates work around your copy.** You may have changed the app to suit you. So you see what's new first, then Claude updates your copy, keeps your log and your own changes, and asks if something clashes.

More in [docs/decisions.md](docs/decisions.md).

## Settings

- **Goals:** lose or gain, calories, target weight and training days.
- **Saved meals:** the foods you add with one click.
- **Devices and data:** backups, updates, and optional sleep tracking. Type the numbers in, or have Claude connect your watch, ring or band with [a ready-made prompt](docs/prompts.md).

## Try it

**Look around:** the [live demo](https://nishkarsh-shah.github.io/baseline/) runs in your browser with made-up data.

**Get your own:** you need a paid Claude plan and Claude Code. [Follow the three steps](https://nishkarsh-shah.github.io/baseline/?own). Your copy is private to your Claude account.

**Update your copy:** in Settings, press **Check for updates**. If you don't see that button, use the [update page](https://nishkarsh-shah.github.io/baseline/update.html).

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
