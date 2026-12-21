# Can a $19 plan afford ten free runs a month?

Suppose each paying subscriber supports 20 active free accounts. At $0.016 per run, **six runs per free account** keep the plan above a 70% contribution margin. The seventh brings it below target.

[Try the $19 plan in your browser](https://runmargin.minihippo9.chatgpt.site/?src=skill#v1,19,70,150,20,10,1.2,9,4000,800,1,0,2,10) and change **Runs / free user** from 10 to 6. Then replace **Free users / paid** with your own ratio. No sign-up required.

| Monthly runs per free account | Cost per subscriber | Contribution margin |
| ---: | ---: | ---: |
| 10 | $6.80 | 64.21% |
| 7 | $5.84 | 69.26% |
| 6 | $5.52 | 70.95% |

If onboarding takes ten runs, keeping the full allowance would require **$22.67 a month** at the same costs. Whether customers would pay that price is a separate question.

## Check the math

The monthly cost budget is $19 × 30% = $5.70. Subtract $1.20 of other costs and $2.40 for the subscriber’s 150 runs. That leaves $2.10 for all 20 free accounts. One more run for each costs $0.32.

These illustrative rates assume one call per run with 4,000 input tokens at $2 per million and 800 output tokens at $10 per million. Everyone uses the full allowance.

## Use the agent skill offline

For retries, tool fees or a cheaper model on the free tier, see the [skill instructions and examples](SKILL.md). You can also run this from the repository root with Python 3. The [calculation script](scripts/price.py) uses only the standard library.

```sh
python3 skills/runmargin-pricing/scripts/price.py <<'JSON'
{
  "mode": "subscription",
  "price": 19, "target_pct": 70, "fixed": 1.2,
  "paid_runs": 150, "free_ratio": 20, "free_runs": 10,
  "stages": [
    {"input_tokens": 4000, "output_tokens": 800, "input_per_m": 2, "output_per_m": 10}
  ]
}
JSON
```

Look for `free_runs_each_cap` and `minimum_price_usd` in the result.

Choosing between a price change and a usage cap? [See a one-page sample](https://runmargin.minihippo9.chatgpt.site/review-sample.pdf) or [ask about a $249 written review of three scenarios](https://runmargin.minihippo9.chatgpt.site/?src=skill#review). The calculator and the skill are free.
