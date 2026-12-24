<div align="center">

<img src="docs/images/logo.svg" width="96" alt="">

# BaseLine

**A private daily log for food, training, weight and sleep.**<br>
You write what you ate in plain words. Claude estimates the calories and protein.

<img src="docs/images/intro.jpg" width="720" alt="The intro page: what you do each day, what happens automatically, and a choice between losing and gaining weight">

<sub>All screenshots show invented data.</sub>

</div>

> [!IMPORTANT]
> **A personal project, not a finished product.** I made BaseLine because I wanted to track my food, training, weight and sleep in one place and be more consistent with them. It is not production ready: there is no support and no guarantee that it works for you. The numbers are estimates, not medical or nutrition advice.

## Why I built it

I wanted to be more consistent, and to see whether what I was doing was working. For me, tracking only helps if it becomes a habit, and that only happens if it takes about a minute a day.

Food was the hard part. I usually don't know how many calories are in what I eat, least of all in a restaurant or a shared meal. But I can always say roughly what was on the plate, so that is all BaseLine asks for.

I also wanted the numbers to tell me something. I went through many versions and took out every chart that needed explaining. What stayed is meant to answer a simple question: am I eating enough or too much, am I training as often as I planned, and is my weight going the right way?

**Built with Claude.** I decided what it should do and how it should look, reviewed each version and sent back what didn't work. Claude wrote the code.

## How it works

<img src="docs/images/flow.svg" width="100%" alt="You write what you ate, Claude estimates it, and every Monday the calorie goal is checked against your weigh-ins">

| | |
|---|---|
| **Food** | Rough words in, calories and protein out, with a likely range. You can change any estimate or enter your own numbers. |
| **Training** | One question a day: trained, missed or planned rest. |
| **Weight** | A few weigh-ins a week, shown against the path to your goal. Kilograms or pounds. |
| **Sleep and recovery** | Optional. Off until you choose a source. |
| **Week and month** | What changed, in one sentence and a few charts. |

<img src="docs/images/today.jpg" alt="The Today page: food, training, weight and the options for sleep">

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

**Estimates instead of exact amounts.**
Every entry is an estimate, and the app says so by showing a likely range. Asking for grams would be more precise, but I wouldn't keep doing it. When an estimate looks off, I can open the entry and type the right number.

**Unanswered days stay unanswered.**
"Missed" is something I choose, for a day I meant to train and didn't. If I just forget to log, the day stays open, and I can go back and answer it later.

**Eating too little never counts as a good day.**
When losing weight, a day far under the goal is not green, and Claude is told never to suggest skipping meals. The goal also rises again if weight falls too fast.

**A new goal only counts from that week on.**
This goes for the calorie goal, the gym goal and the plan. Earlier weeks are still judged by what I was aiming for then.

**Colors that work with red-green color blindness.**
The green, yellow and red were picked so they stay apart, and checked in simulations. Goal lines, rings and labels back them up.

**No pep talk.**
Claude is told to write recaps in plain sentences, use only the numbers in the log, and say when there is too little data.

## Make it your own

<table>
<tr>
<td width="50%" valign="top"><img src="docs/images/settings.jpg" alt="Settings: lose or gain, weight goal, kilograms or pounds, calorie goal, height and gym goal"></td>
<td width="50%" valign="top"><img src="docs/images/customize.jpg" alt="Customize: options at the top, the prompt to copy below"></td>
</tr>
<tr>
<td align="center"><b>Settings</b> for what most people change</td>
<td align="center"><b>Customize</b> for everything else</td>
</tr>
</table>

This version has no diet, device or personal goal in it. For bigger changes, the **Customize** page has prompts: pick one, copy it, and Claude makes that change in your copy. There are prompts for your food and routine, keeping your weight, a new look, and sleep:

| Where sleep data comes from | What you get |
|---|---|
| You type it in | A prompt that adds it |
| A watch, ring or band | A prompt that plans it with you first. One add-on is [already written](app/addons/whoop). |
| Nowhere | A prompt that removes the section |

Claude still has to build what a prompt asks for, so expect to check the result. All of them are in [docs/prompts.md](docs/prompts.md).

I chose prompts over building everything in because it keeps the app small. There is one version to maintain, and nobody has to carry code for a device they don't own.

## Try it

**[Open the live demo](https://nishkarsh-shah.github.io/baseline/)**. It has made-up data and three things to try, including switching between losing and gaining, kg and lb, and sleep sources.

To run it on your own computer, download the repository and open `demo/index.html` in a browser. It uses 60 invented days and a short built-in list of food estimates. Add these to the end of the address:

| | |
|---|---|
| `?lose` | Someone losing weight. The default is gaining. |
| `?unit=lb` | Pounds |
| `?sleep` | With sleep data. `?sleep=typed` shows hours only, `?sleep=watch` has no recovery score. |
| `?lose&unit=lb&sleep&reset` | All of them, starting fresh. Add `reset` whenever you switch. |

The real app runs as a private [Claude artifact](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them), so it needs a Claude account. To set one up, open this folder in Claude Code and paste the **Set it up** prompt from [docs/prompts.md](docs/prompts.md).

## Known limits

- The starting numbers, such as the lowest automatic goal of 1,500 kcal, are general and don't suit everyone. They can be changed in `app/me.js`.
- "Too fast" is 0.75 kg (1.7 lb) a week for everyone, whatever their size.
- Calorie estimates can be well off, most of all for restaurant or shared food. If one looks wrong, you can correct it by hand.
- Written recaps keep the weight unit they were written in.

## Tests

```bash
node --test tests/*.test.js
```

Needs Node 22 or newer. They cover the rules. The page tests are started by hand, see the top of [tests/page-checks.js](tests/page-checks.js).

---

<sub>Not affiliated with Anthropic or any other company named in this repository.</sub>
