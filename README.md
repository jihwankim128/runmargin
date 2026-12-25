# RunMargin · free-tier calculator for AI apps

Can you offer 10 free runs a month and keep a 70% contribution margin on a $19 plan?

[Open the $19 plan](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,8,10,1.2,0,4000,800,1,0,2,10) and select **Try 14 free users**. Look at **Max free runs**. You can now afford **9 runs per free user** each month.

Why 14? If everyone uses all 10 runs, 13 free users per subscriber leave a **70.1%** margin. The 14th brings it down to **69.3%**.

## What if you already promised 10 runs?

Keep 10 runs for the first eight accounts and offer **four runs each** to the next twelve. At full usage, that leaves a 70.27% margin. Six runs for each newcomer would require a monthly price of at least $20.11.

[Compare four, five and six runs for new accounts](free-tier-case-study.md) · [Test six runs for all twenty](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,20,6,1.2,0,4000,800,1,0,2,10)

**Giving new users a fourth free credit?** In a 1,000-signup example, the extra credit needs 15 more buyers to pay for itself if everyone uses it. If only one in five uses it, three more buyers suffice. [Compare the offers in your browser](https://runmargin.minihippo9.chatgpt.site/trial?src=sample&example=fourth) or [get the free spreadsheet](free-credit-budget.md).

[![RunMargin showing a 74.3% margin on a $19 example plan](runmargin.jpg)](https://runmargin.minihippo9.chatgpt.site/?src=github)

## Can you afford a fifth weekly refill?

Give 200 free users one run every Monday. With ten $9 subscribers and a cost of $0.016 per run, the margin drops from **62.44%** in a four-Monday month to **58.89%** in a five-Monday month.

[Check the assumptions and see what happens before the first sale](weekly-credits.md) or [enter your cost per task and compare refill dates](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,9,60,100,20,1,0.5,9,0,0,1,0.016,0,0).

## What would you change in a $29 plan?

A subscriber funds 30 free accounts. At two cents per task, five free tasks each leave a 71.55% contribution margin. Reducing the free limit to three gets the same plan above 75%. What if five tasks are essential to onboarding?

[Compare four scenarios and suggest a pricing question](https://github.com/jihwankim128/runmargin/issues/1). Anyone can read the examples. Comments are public, so use fictional numbers and leave out personal or customer information.

## Is a profitable plan losing money on heavy users?

[Compare customer groups in the browser](https://runmargin.minihippo9.chatgpt.site/segments?src=github) · [Download the offline calculator](https://github.com/jihwankim128/runmargin/releases/download/v1.1.0/plan-margin.html) · [Inspect the single HTML file](plan-margin.html)

Take a $19 plan with 100 paid accounts. In this example the combined margin is **72.1%**, above a 70% target. Ten heavy users still lose $70 a month.

| Monthly totals | Regular | Heavy |
|---|---:|---:|
| Accounts | 90 | 10 |
| Subscription revenue | $1,710 | $190 |
| AI costs including retries | $180 | $250 |
| Other service costs | $90 | $10 |
| Completed outputs | 9,000 | 5,000 |
| Contribution | +$1,440 | −$70 |

Heavy users average 500 outputs at $0.05 each. One $19 subscription has $5.70 available for costs at a 70% target. After $1 in fixed costs, $4.70 covers **94 outputs**. To keep 500 at the same cost, a separate tier needs at least **$86.67**. Test whether a limit affects renewals or whether a cheaper workflow can keep quality high. The figures are hypothetical.

The downloadable file reads no usage logs and makes no background requests. Open it in a browser and enter aggregate figures for the same month. The method assumes constant cost per successful output and fixed other costs per group.

## Do 320 observations mean 320 finished tasks?

A single completed job can involve several model calls. In this [Langfuse Metrics API v2 example](langfuse-limit.md), using the count of observations would suggest 30 free tasks per month. Dividing the same spend by 230 delivered results gives a limit of 16. Run the synthetic example offline with Node.js 22.14 or later.

```sh
node --experimental-strip-types langfuse-limit.mjs --demo
```

[Try the $0.016 cost per delivered task in the browser](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,8,16,1.2,9,0,0,1,0.016,0,0). The link contains only the example numbers.

## Use this with a coding agent

[Download the pricing skill ZIP](https://github.com/jihwankim128/runmargin/releases/download/v1.0.0/runmargin-pricing.zip)

[RunMargin Pricing](skills/runmargin-pricing/SKILL.md) is a self-contained Agent Skill for subscription and per-resolution pricing. It uses Python 3's standard library. The calculation helper reads aggregate JSON on stdin and makes no network requests. Your agent's own data settings still apply.

To try it, inspect [the small Python helper](skills/runmargin-pricing/scripts/price.py) and install the skill in a compatible client. Pick the clients and scope you intend to use.

```sh
npx skills add jihwankim128/runmargin --skill runmargin-pricing
```

Try this scenario with example rates. Replace them with your actual costs before using a result.

> Use runmargin-pricing to check a $29 plan at 75% contribution margin. Every paid account uses 200 tasks per month. It supports 15 free users doing 20 tasks each. Both tiers use 5,000 input and 1,000 output tokens per call. Paid calls cost $2/$10 per million tokens with 1.2 calls per task plus one $0.002 search per task. Free calls cost $0.10/$0.50 per million tokens with one call and no search. Other costs are $1.80 per paid account. How many free tasks can I include?

The example misses the target by **$0.05 per paid account**. The paid task costs $0.026, including a single search. A free task costs $0.001. With costs of $7.30 per account, the margin is 74.83%. Offer up to 16 free tasks or test a price of $29.20 at the original quota. These assume full utilization and constant costs.

You can also run the calculation directly using any of the three example JSON objects in [SKILL.md](skills/runmargin-pricing/SKILL.md). Save one as `plan.json` first.

```sh
python3 skills/runmargin-pricing/scripts/price.py < plan.json
```

Need a second look before changing a plan? In a [one-time $249 review](https://runmargin.minihippo9.chatgpt.site/?src=github#review), we check billed costs against aggregate usage and account for limits you’ve already promised. You get a one-page comparison of three scenarios for one plan with a recommended price and usage limits. The skill works independently. Feedback about the calculations is welcome in [Issues](https://github.com/jihwankim128/runmargin/issues). Use fictional figures in public reports.

## Can trials pay for themselves in month one?

[Can 20 credits finish a five-shot scene?](scene-budget.md) Try a storyboard trial with and without redraws. The offline example separates credit limits from the cost of usable frames.

[Read the $9.99 subscription example](trial-example.md) or [test your own figures](https://runmargin.minihippo9.chatgpt.site/trial?src=github). See how many first payments you need to cover everyone who tried the product, including people who never paid.

## Charging per resolved ticket?

[Check the support pricing calculator](https://runmargin.minihippo9.chatgpt.site/support?src=github) or [reproduce the cost-per-resolution example offline](support-example.md). See how a $0.035 AI attempt can turn into a $0.225 billable resolution after escalations and overhead.

## Try a monthly plan

The CLI requires Node.js 22.14 or newer. It runs offline without packages, keys or an account. Run these commands from the directory containing `engine.ts` and `cli.mjs`.

```sh
node --experimental-strip-types cli.mjs quote
node --experimental-strip-types cli.mjs quote --people 20 --model "Claude Sonnet 5.5"
node --experimental-strip-types cli.mjs compare --people 20
node --experimental-strip-types cli.mjs quote --cin 0.15 --cout 0.6 --attempts 1.25 --tools 0.001
```

The first quote uses GPT-6.2 Sol. Each run takes 4,000 input tokens and 800 output tokens at $2 and $10 per million respectively. One attempt costs $0.016. The second quote uses the same rates and a larger free audience.

| Monthly cost per paying account | 8 free accounts | 20 free accounts |
|---|---:|---:|
| 150 paid runs | $2.40 | $2.40 |
| 10 runs per free account | $1.28 | $3.20 |
| Other costs | $1.20 | $1.20 |
| Total cost | $4.88 | $6.80 |
| Contribution margin at $19 | 74.32% | 64.21% |
| Maximum free runs per free account at 70% | 16 | 6 |
| Minimum price at 70% with 10 free runs | $16.27 | $22.67 |

A $19 plan with a 70% target has a $5.70 cost budget. After $2.40 of paid usage and $1.20 of other costs, $2.10 remains for free users. Divide by the number of free accounts and the cost per run, then round down. The CLI reports `infeasible` if even zero free runs would miss the target. It reports `no cap` if free usage adds no cost under the assumptions.

## Change the inputs

| Flag | Meaning |
|---|---|
| `--price`, `--target` | Monthly USD revenue per paying account and target margin in percent |
| `--paid`, `--free` | Monthly runs per paying account and per active free account |
| `--people` | Active free accounts divided by paying accounts, such as 500 / 100 = 5 |
| `--fixed` | Other monthly costs allocated to one paying account, including any payment fees you estimate |
| `--input`, `--output` | Average billed text tokens per attempt, up to 100,000 each. Include billable reasoning tokens in output |
| `--attempts`, `--tools` | Mean attempts per completed run including retries, and additional USD per completed run charged once |
| `--model` | Built-in name for a single quote. Run with `--help` to see names and defaults |
| `--cin`, `--cout` | Custom input and output USD per million tokens. Set both for a custom quote or an extra row in `compare` |

## Reading the results

- The model uses the same average run cost for free and paid accounts. Test a heavy-use case as well as your average. Quotas assume everyone uses the full allowance. For expected costs, enter observed usage.
- Margin equals revenue less the costs you enter, divided by revenue. Overhead, taxes and labor are excluded unless you allocate them. The minimum price holds these costs constant, so recheck any percentage-based fees.
- Rates in `engine.ts` are a snapshot from 19 December 2026 UTC. Check [OpenAI](https://developers.openai.com/api/docs/pricing), [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) and [Google](https://aistudio.google.com/docs/pricing) before quoting a plan. Standard text rates omit caching, batch discounts, volume tiers, regional differences and media generation. Actual token counts, retries and quality vary across models.
- Each link contains the scenario in readable form. Anyone with the link can recover those values. Built-in models use the web calculator's rate table when opened. Use custom rates to preserve a specific quote and avoid sharing confidential costs.

## Sponsor the calculator

We offer [one sponsored placement for $49 USD for 30 days](https://runmargin.minihippo9.chatgpt.site/?src=github#sponsor). A developer tool gets a labeled link between the subscription calculator and the model comparison. Sponsorship leaves all calculations and rankings unchanged.

[See the placement and terms in a one-page PDF](sponsor.pdf). RunMargin has no verified audience size yet. There is no guaranteed reach. The form requests availability, and we confirm dates and copy by email before payment.

## Run the checks

```sh
node --experimental-strip-types tests.mjs
node --experimental-strip-types support.test.mjs
node --experimental-strip-types --test trial.test.mjs
node --experimental-strip-types --test langfuse-limit.test.mjs
node --experimental-strip-types --test free-credit-budget.test.mjs
node --test scene-budget.test.mjs
node --test segments.test.mjs
node --experimental-strip-types skill.test.mjs
```

Tests cover quota boundaries, price rounding, validation, link decoding and parity between the skill and both calculators. The skill tests also require Python 3.
