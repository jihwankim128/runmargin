# RunMargin · free-tier calculator for AI apps

How many free runs can a $19 subscription support? With eight active free accounts per subscriber, the example below allows **16 runs per free account each month** at a 70% contribution margin. With twenty free accounts, the limit drops to **6**.

[Open the default scenario in RunMargin](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,8,10,1.2,0,4000,800,1,0,2,10) or run the same calculation locally. The CLI requires Node.js 22.14 or newer. It runs offline without packages, keys or an account.

[Read the three-scenario walkthrough](free-tier-case-study.md) · [Test the six-run limit](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,20,6,1.2,0,4000,800,1,0,2,10)

[![RunMargin showing a 74.3% margin on a $19 example plan](runmargin.jpg)](https://runmargin.minihippo9.chatgpt.site/?src=github)

## Charging per resolved ticket?

[Check the support pricing calculator](https://runmargin.minihippo9.chatgpt.site/support?src=github) or [reproduce the cost-per-resolution example offline](support-example.md). See how a $0.035 AI attempt can turn into a $0.225 billable resolution after escalations and overhead.

## Try a monthly plan

Run these commands from the directory containing `engine.ts` and `cli.mjs`.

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

## Run the checks

```sh
node --experimental-strip-types tests.mjs
```

Tests cover quota boundaries, price rounding, validation and link decoding.
