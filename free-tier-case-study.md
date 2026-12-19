# Can a $19 AI plan cover 20 free users?

[Reproduce the 20-account case](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,20,10,1.2,0,4000,800,1,0,2,10) · [Try the six-run cap](https://runmargin.minihippo9.chatgpt.site/?src=github#v1,19,70,150,20,6,1.2,0,4000,800,1,0,2,10)

**Illustrative AI writing tool · $19 monthly plan · 70% target margin**

**Keep the $19 plan and test six free runs per active user each month, with 150 paid runs included.** At 20 free users per paid account, that costs $5.52 per paid account and leaves a 70.95% modeled margin. The buffer is only $0.18.

## How the numbers work

The monthly cost budget is $19 × 30% = **$5.70** per paid account. Each run costs **$0.016**, using 4,000 input tokens at $2 per million and 800 output tokens at $10 per million. Other costs are fixed at $1.20 per paid account. No additional charges are assumed.

| Monthly scenario | Paid runs | Free users × runs each | Cost per paid account | Margin | Price needed for 70% |
|---|---:|---:|---:|---:|---:|
| Current usage | 150 | 8 × 10 | $4.88 | 74.32% | $16.27 |
| More free users | 150 | 20 × 10 | $6.80 | 64.21% | $22.67 |
| Paid usage doubles | 300 | 8 × 10 | $7.28 | 61.68% | $24.27 |

Each stress test changes one assumption. All amounts are monthly USD per paid account. Margin equals the plan price minus modeled costs, divided by the plan price.

## What to watch

At 20 free users, a seventh run for each adds $0.32, pushing cost to $5.84. At 300 paid runs, even zero free runs cost $6.00. If buyers need 300 runs with the original eight free users using ten runs each, test a higher tier at $24.27 or above. Recheck costs if the token mix or free-to-paid ratio changes.

*Illustrative rates and usage. Actual results depend on customer behavior and costs. No profit is guaranteed. The $249 one-time review covers one product, three scenarios and a recommendation. The website takes inquiries only.*

## Reproduce all three scenarios offline

Run these commands with Node.js 22.14 or newer from the [repository root](./). No API requests are made.

```sh
node --experimental-strip-types cli.mjs quote
node --experimental-strip-types cli.mjs quote --people 20
node --experimental-strip-types cli.mjs quote --paid 300
node --experimental-strip-types cli.mjs quote --people 20 --free 6
```

For model assumptions and rate sources see the [calculator notes](./README.md#reading-the-results).
