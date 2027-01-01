<div align="center">

<img src="docs/images/logo.svg" width="88" alt="">

# BaseLine

**A private daily log for food, training, weight and sleep, with a short recap every week.**<br>
You write what you ate in plain words. Claude estimates the calories and protein.

**[Open the live demo](https://nishkarsh-shah.github.io/baseline/)** &nbsp;·&nbsp; [Get your own copy](https://nishkarsh-shah.github.io/baseline/?own)

<picture>
<source media="(max-width: 600px)" srcset="docs/images/today-phone.jpg">
<img src="docs/images/today.jpg" alt="The Today page: calories and protein against the goal, the day's foods, one training question, and weight against the plan">
</picture>

<sub>The Today page. All screenshots show invented data.</sub>

</div>

> [!IMPORTANT]
> **A personal project, not production ready.** There is no support and no guarantee that it works for you. The numbers are estimates, not medical or nutrition advice.

<img src="docs/images/divider.svg" width="100%" alt="">

### Why it exists

It puts food, training and weight side by side, so it's clear whether the daily effort is adding up.

- **Accountability.** Every day is held against a goal that was set beforehand. Changing a goal never rewrites the weeks before it.
- **Visualization.** Progress is visible at a glance, and each chart answers one question.

### How it works

1. **Log the day.** Describe a meal in plain words, answer one training question, and weigh in a few times a week. Sleep is optional: type it in, or connect a watch, ring or band.
2. **See it next to your goal.** Choose lose or gain. The calorie goal then moves in small steps, based on your own weeks.
3. **Look back.** The recap shows whether the week or month went to plan, and what to try next. Monthly insights show what was different in your sleep and recovery, and which patterns keep coming back.

<img src="docs/images/divider.svg" width="100%" alt="">

### A week, summed up

<div align="center">

<picture>
<source media="(max-width: 600px)" srcset="docs/images/recap-phone.png">
<img src="docs/images/recap.png" width="600" alt="The recap for 7 to 13 December. Weight: up 0.5 kg, to 65.7 from 65.2. Training: goal met, with 3 sessions. Food: one snack short of the goal on 3 days, 2,210 against 2,400 calories. Your one thing for December, have a filling snack every day: 5 of 7 days.">
</picture>

<sub>Weight, training and food, then the one thing picked for the month.</sub>

</div>

<img src="docs/images/divider.svg" width="100%" alt="">

### Why it works this way

- **The app does the math, not Claude.** A language model can get numbers wrong. So Claude estimates the food, and the recaps are worked out from the log itself.
- **One weigh-in is not a trend.** Weight shifts from one morning to the next, so a month compares averages, not two single mornings.
- **Eating far too little never counts as a good day.** When losing, the goal also goes back up if weight drops too fast.

**Built with Claude.** Claude wrote the code. The concept, rules and design were directed and reviewed by hand, version by version.

<img src="docs/images/divider.svg" width="100%" alt="">

### Get your own

You need a paid Claude plan and Claude Code. [Follow the three steps](https://nishkarsh-shah.github.io/baseline/?own). Your copy is private to your Claude account. The setup also installs it as an app on your computer (Mac, Windows or Linux) and puts the same log on your phone.

Already have one? Press **Check for updates** in Settings, or use the [update page](https://nishkarsh-shah.github.io/baseline/update.html).

### Read more

- [How it works](docs/how-it-works.md): the rules, the full Month page, the code and the tests
- [Decisions](docs/decisions.md): the reasons behind the choices
- [Prompts](docs/prompts.md): setting it up, and connecting a sleep device
- [What's new](https://nishkarsh-shah.github.io/baseline/update.html#all): the changes in each version

<sub>[MIT license](LICENSE). Not affiliated with Anthropic or any other company named in this repository.</sub>
