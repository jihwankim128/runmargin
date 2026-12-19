# Can a $9.99 subscription pay for a $1 AI trial?

A team offers a free trial to 1,000 people. Each signup costs $1 in onboarding and AI usage. Fifty people pay $9.99 for the next month, and serving each subscriber costs $1.50. How much of the trial budget comes back with that first payment?

The team collects $499.50 and spends $75 on those subscribers. The remaining $424.50 must cover **all 1,000 trials**. The first month comes up $575.50 short.

[Open the free trial calculator](https://runmargin.minihippo9.chatgpt.site/trial?src=github) to change any of these assumptions. The example excludes payment fees, refunds, taxes and later renewals. The calculator lets you enter a percentage and a flat fee per sale.

## Three ways to test a change

| Scenario | Cost per trial | Paying users | Contribution after trials |
|---|---:|---:|---:|
| Current plan | $1.00 | 50 | −$575.50 |
| Half the trial cost | $0.50 | 50 | −$75.50 |
| Double conversion | $1.00 | 100 | −$151.00 |
| Cap the trial at $0.40 | $0.40 | 50 | +$24.50 |

**Start by checking whether a cheaper trial still gets people to the result they came for.** At $0.40 per signup, the experiment stays above break-even with 48 conversions. At 47 conversions it loses $0.97. That leaves room to lose just two buyers if first-month payback is essential.

Try keeping the first useful output intact and limiting expensive retries. Compare cohorts that have both finished the same trial window. Record the cost of all attempts, including failed jobs, third-party lookups and signups that never paid. Also check retention. A first-month shortfall can be recovered by later payments.

## Reproduce it locally

Node.js 22.14 or newer can run the calculation without a key or package install.

```sh
node --experimental-strip-types trial-example.mjs
node --experimental-strip-types --test trial.test.mjs
```

For another plan, save the following numbers as `cohort.json` and run `node --experimental-strip-types trial-example.mjs cohort.json`. Use percentages from 0 to 100 and amounts in USD. Set the target to zero for break-even.

```json
{"trials":1000,"conversion":5,"trialCost":0.40,"price":9.99,"paidCost":1.50,"fee":0,"flat":0,"target":0}
```

The output shows expected buyers, the whole number of buyers needed to reach the target, and the maximum cost per trial if the conversion rate stays fixed. A null threshold means it is undefined or infeasible under those inputs. A fixed payment fee applies to each sale.

For a second set of eyes, RunMargin offers an optional [written comparison of three scenarios for one product](https://runmargin.minihippo9.chatgpt.site/?src=github&offer=trial#review) for $249. Keep your private business figures out of public issues.
