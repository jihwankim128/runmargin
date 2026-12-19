# From a 3.5¢ AI attempt to a 22.5¢ resolution

A support vendor bills only for AI-resolved tickets. Human escalations bring in no revenue. What should the vendor quote for a target margin of 70%?

[Run the 60% case](https://runmargin.minihippo9.chatgpt.site/support?src=github#s1,10000,60,0.99,0.035,0.15,400,70) · [Stress-test 45%](https://runmargin.minihippo9.chatgpt.site/support?src=github#s1,10000,45,0.99,0.035,0.15,400,70)

Ten thousand tickets at $0.035 per ticket cost $350 in AI usage including retries. If the AI resolves 60%, another 4,000 tickets go to humans. At $0.15 extra per handoff, that costs $600. Add $400 of allocated overhead. The total is $1,350, spread over only 6,000 billable outcomes.

| Resolution rate | Handoffs | Total cost | Cost per resolution | Margin at $0.99 | Price floor at 70% |
|---|---:|---:|---:|---:|---:|
| 45% | 5,500 | $1,575 | $0.350 | 64.65% | $1.17 |
| 60% | 4,000 | $1,350 | $0.225 | 77.27% | $0.75 |
| 75% | 2,500 | $1,125 | $0.150 | 84.85% | $0.50 |

**Decision.** At $0.99, at least 5,034 out of 10,000 tickets must be resolved by AI to clear the target. On a dashboard using tenths of a percentage point, set a 50.4% threshold. If the pilot delivers only 45%, price at $1.17 or revisit the cost structure before committing.

These are illustrated assumptions. Use the same window for incoming and resolved tickets, include reopens consistently, and charge only expenses your business bears. Some contracts also pay for handoffs. Those need a different revenue model.

## Reproduce offline

Node.js 22.14 or newer. No dependencies. Use rates in percentage points and costs in USD. A dash or n/a means the calculation is undefined or unattainable.

```sh
node --experimental-strip-types support-example.mjs
node --experimental-strip-types support-example.mjs --tickets 10000 --rate 45 --price 0.99 --perTry 0.035 --handoff 0.15 --fixed 400 --target 70
node --experimental-strip-types support.test.mjs
```

For a written analysis of one plan across three workloads, [request a $249 pricing review](https://runmargin.minihippo9.chatgpt.site/?src=github#support-review). The calculators and code are free to try. No charge or booking is made on inquiry.
