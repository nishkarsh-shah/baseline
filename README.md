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

## Why I built it

I wanted to see whether my food and training were working, without spending more than a minute a day on it.

Food was the hard part. I rarely know the calories in a meal, but I can always say roughly what was on the plate, so that is all BaseLine asks for. I also took out every chart that needed explaining. What stayed answers three questions: am I eating the right amount, am I training as often as I planned, and is my weight going the right way?

**Built with Claude.** I decided what it should do and how it should look, reviewed each version and sent back what didn't work. Claude wrote the code.

## How it works

<img src="docs/images/flow.svg" width="100%" alt="You write what you ate, Claude estimates it, and every Monday the calorie goal is checked against your weigh-ins">

| | |
|---|---|
| **Food** | Rough words in, calories and protein out, with a likely range. You can change any estimate or enter your own numbers. |
| **Training** | One question a day: trained, missed or planned rest. |
| **Weight** | A few weigh-ins a week, shown against the path to your goal. Kilograms or pounds. |
| **Sleep and recovery** | Optional. Off until you turn it on under Customize. |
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

## Decisions I'd point to

- **Estimates instead of exact amounts.** Asking for grams would be more precise, but I wouldn't keep doing it. Every entry shows a likely range, and I can type the right number when one looks off.
- **Unanswered days stay unanswered.** "Missed" is something I choose. If I just forget to log, the day stays open and I can answer it later.
- **Eating too little never counts as a good day.** When losing weight, a day far under the goal is not green, and the goal rises again if weight falls too fast.

The rest are in [docs/decisions.md](docs/decisions.md).

## Make it your own

<img src="docs/images/settings.jpg" alt="Settings on the left: weight plan, weight goal, unit, calorie goal and gym goal. Customize on the right: the switch for sleep and recovery, and other changes">

**Settings** has what most people change: lose or gain, the weight goal, kilograms or pounds, the calorie goal, gym days and preset meals.

**Customize** is for bigger changes. Pick one, copy its prompt, and Claude makes that change in your copy:

| Change | What it does |
|---|---|
| **My food and routine** | Asks what you eat, where and how often you train, so estimates and goals fit you |
| **Keep my weight** | Adds a third plan next to Lose and Gain |
| **A new look** | Changes the colors and background |
| **Sleep and recovery** | Off by default. Switch it on, then choose to type it in or use a watch, ring or band. One device add-on is [already written](src/app/addons/whoop). |

Claude still has to build what a prompt asks for, so expect to check the result. All of them are in [docs/prompts.md](docs/prompts.md).

I chose prompts over building everything in because it keeps the app small, and nobody has to carry code for a device they don't own.

## Try it

The [live demo](https://nishkarsh-shah.github.io/baseline/) has made-up data, so you can click around freely. Buttons above it switch the goal, the units and the sleep source.

To run it on your own computer, download the repository and open `src/demo/index.html` in a browser.

The real app runs as a private [Claude artifact](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them), so it needs a Claude account. To set one up, open this folder in Claude Code and paste the **Set it up** prompt from [docs/prompts.md](docs/prompts.md).

## Known limits

- The starting numbers, such as the lowest automatic goal of 1,500 kcal, are general and don't suit everyone. They can be changed in `src/app/me.js`.
- "Too fast" is 0.75 kg (1.7 lb) a week for everyone, whatever their size.
- Calorie estimates can be well off, most of all for restaurant or shared food. If one looks wrong, you can correct it by hand.
- Written recaps keep the weight unit they were written in.

## Tests

```bash
node --test src/tests/*.test.js
```

Needs Node 22 or newer. They cover the rules. The page tests are started by hand, see the top of [src/tests/page-checks.js](src/tests/page-checks.js).

## License

[MIT](LICENSE)

---

<sub>Not affiliated with Anthropic or any other company named in this repository.</sub>
