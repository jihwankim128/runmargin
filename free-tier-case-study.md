# Can a $19 AI plan cover 20 free users?

[Try ten runs for all twenty](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,20,10,1.2,0,4000,800,1,0,2,10) · [Try six runs for all twenty](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,20,6,1.2,0,4000,800,1,0,2,10)

**Illustrative AI writing tool · $19 monthly plan · 70% target margin**

**If eight free accounts keep ten monthly runs each, cap each of the twelve new accounts at four.** If all twenty can switch to a common limit, offer six runs each. Both cases assume one paying subscriber uses 150 runs and every free account uses its full allowance.

[Try four runs for newcomers with 80 existing runs reserved](https://runmargin.minihippo9.chatgpt.site/?src=github#v2,19,70,150,12,4,1.2,9,4000,800,1,0,2,10,80). Change the token price or retry rate to reprice all three groups.

## How the numbers work

The monthly cost budget is $19 × 30% = **$5.70** per subscriber. Each run costs **$0.016** for 4,000 input tokens at $2 per million and 800 output tokens at $10 per million. Paid usage costs $2.40 and other costs total $1.20. That leaves $2.10 for free accounts.

The first eight accounts use 80 runs and cost $1.28. The remaining **$0.82 covers 51 whole runs**. Twelve newcomers need 48 runs at four each or 60 at five each.

| Runs per new account | Total free runs | Monthly cost per subscriber | Margin at $19 | Minimum price for 70% |
|---:|---:|---:|---:|---:|
| **4** | 128 | $5.648 | **70.27%** | $18.83 |
| 5 | 140 | $5.840 | 69.26% | $19.47 |
| 6 | 152 | $6.032 | 68.25% | $20.11 |

With six runs for **all twenty**, free usage falls to 120 runs. Total cost is $5.52 and margin reaches 70.95%. Margin equals revenue less modeled costs, divided by revenue. Minimum prices round up to the next cent when needed.

## What to watch

Four runs per newcomer leave only **5.2 cents** per subscriber. If the cost per run rises to $0.0162, the 150 paid runs and 128 free runs cost $5.7036 including overhead. That misses the target at 69.98% even though the displayed cost rounds to $5.70.

The one-time $249 review checks billed costs against aggregate usage. You get a one-page comparison of three scenarios for one plan and a recommendation that accounts for existing commitments. These figures are illustrative. An inquiry carries no charge.

## Reproduce all three scenarios offline

Run these commands with Node.js 22.14 or newer from the [repository root](./). The first quote gives everyone six runs. The next three count only the twelve newcomers in `--people`. At $0.016 per run, `--fixed 2.48` includes $1.20 in overhead and $1.28 for the original 80 runs.

```sh
node --experimental-strip-types cli.mjs quote --cin 2 --cout 10 --people 20 --free 6 --fixed 1.20
node --experimental-strip-types cli.mjs quote --cin 2 --cout 10 --people 12 --free 4 --fixed 2.48
node --experimental-strip-types cli.mjs quote --cin 2 --cout 10 --people 12 --free 5 --fixed 2.48
node --experimental-strip-types cli.mjs quote --cin 2 --cout 10 --people 12 --free 6 --fixed 2.48
```

**When the rate changes, reprice the original 80 runs too.** The CLI accepts only two decimals for `--fixed`. To keep full precision at a shared rate, put 150 + 80 runs in `--paid` and leave only $1.20 in `--fixed`. Here the extra $0.0002 per run applies to all 278 runs. The CLI groups the original accounts with paid usage for this check.

```sh
node --experimental-strip-types cli.mjs quote --cin 2 --cout 10 --people 12 --free 4 --paid 230 --fixed 1.20 --tools 0.0002
```

Count retries once. Use tokens per attempt with the average `--attempts`, or enter billed tokens per completed run and leave `--attempts` at 1. The CLI displays monthly cost to cents and checks the target before rounding.

For model assumptions and rate sources see the [calculator notes](./README.md#reading-the-results).
