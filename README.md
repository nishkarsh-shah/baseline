# BaseLine

A private daily log for food, training, weight and sleep. You type what you ate in plain words, and Claude estimates the calories and protein.

> [!IMPORTANT]
> **This is a personal learning project, not a finished product.** I built it to improve my own skills and to use it myself. It is not production ready: there is no support, no guarantee that it works for you, and no promise of updates. The numbers are estimates and not medical or nutrition advice.

![The Today page: food, training, weight, and the options for sleep](docs/images/today.jpg)

<sub>All screenshots show invented data.</sub>

## Why I built it

I wanted a daily log that takes less than a minute. Many trackers ask for exact amounts and many small decisions. BaseLine takes "chicken rice bowl and a banana", makes a reasonable estimate, and says how sure it is.

It was also a way to practice taking one idea through design, code, testing and security, and to get better at directing an AI model. **I built it with Claude:** I decided what it should do and how it should look, reviewed each version and sent back what didn't work. Claude wrote the code.

## What it does

| | |
|---|---|
| **Food** | Rough words in, calories and protein out. Repeated meals reuse the earlier number. |
| **Calorie goal** | Set from your own average, then moved in small steps once a week. |
| **Training** | One question a day: trained, missed or planned rest. |
| **Weight** | A trend line toward your goal, in kilograms or pounds. Catches typing mistakes, such as a number typed in the other unit. |
| **Week and month** | What changed, in one sentence and a few charts. |
| **Sleep and recovery** | Off until you choose a source. |

![The Month page with a sleep device connected](docs/images/month.jpg)

## Try it

Download the repository and open `demo/index.html` in a browser. It runs on its own with 60 invented days, and its food estimates are placeholders. Add `?sleep` to the address to see it with sleep data.

The real app runs as a private [Claude artifact](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them), so it needs a Claude account. To set one up, open this folder in Claude Code and paste the **Set it up** prompt from [docs/prompts.md](docs/prompts.md).

## Make it your own

The standard version has no device, no diet and no personal goals in it. Instead of a long settings page, the app has a **Customize** page: pick a change, copy its prompt, and Claude makes that change in your copy.

![The Customize page: options at the top, the prompt to copy below](docs/images/customize.jpg)

| Sleep and recovery | Status |
|---|---|
| Type it in | Prompt |
| WHOOP | Code included in [addons/whoop](addons/whoop), needs a Mac |
| Apple Watch | Prompt, not built yet |
| Another device | Prompt, not built yet |
| Leave it out | Prompt |

There are also prompts for your food and routine, losing or keeping weight, and a new look. All of them are in [docs/prompts.md](docs/prompts.md). "Prompt" means Claude still has to build that part, so expect to check the result.

**Why prompts?** I compared three setups:

1. **Every device built in.** Simple to use, but it would include code for devices I can't test, and everyone would have to give the page access to their computer.
2. **A separate version for each device.** Easy to download, but every fix would have to be made several times.
3. **One small app plus prompts.** One version to maintain, and you only add what you need. I chose this one.

## Decisions I'd point to

- **Unanswered is not failed.** A day without an entry stays open and never counts as missed.
- **A new goal doesn't rewrite the past.** Earlier weeks keep the goal they had.
- **Colors that work with red-green color blindness.** The green, yellow and red were picked with a contrast check and color blindness simulations.
- **Nothing is trusted just because it was saved.** Claude's answers, device data and stored entries are checked before they are used, and a test feeds the page deliberately harmful data.
- **The WHOOP script can't be swapped.** The page runs it only if its fingerprint matches, and the login stays in the Mac's Keychain.

More detail: [docs/how-it-works.md](docs/how-it-works.md)

## Known limits

- Built for gaining weight. Losing or keeping weight needs a change to the rules.
- Calorie estimates can be well off for restaurant or shared food.
- Written recaps keep the weight unit they were written in.
- Tested mainly in Chrome, at computer and phone width, with invented data. The WHOOP add-on here is a renamed copy of the one I use, and hasn't been run against a real account in this form.
- Only the tests in `tests/*.test.js` run on their own. The page tests are started by hand.

## Tests

```bash
node --test tests/*.test.js
```

Needs Node 22 or newer. For the page tests, see the top of [tests/page-checks.js](tests/page-checks.js).

---

Not affiliated with Anthropic, WHOOP, Apple or any other company named here.
