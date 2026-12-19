---
name: runmargin-pricing
description: Estimate AI SaaS unit economics using supplied rates, including multi-model pipelines, retries, separate free and paid models, usage caps and outcome-based support pricing. Use when evaluating a plan price, margin target or free allowance.
---

# RunMargin pricing

Work from aggregate costs in USD. Identify the billable unit first. Keep user-supplied rates separate from illustrative assumptions. Ask only for missing decision-critical inputs or present a clearly labeled sensitivity range. Do not invent current market rates.

Use the bundled Python 3 script `scripts/price.py` relative to this skill folder. Pass a JSON object or up to 50 scenarios on standard input, with numeric values as JSON numbers. It returns an ordered array. Supply aggregates only. The script has no third-party dependencies or network calls.

## Subscription

Enter amounts per paying account per month. The free ratio equals active free accounts divided by paying accounts. Rates are per million tokens. One stage represents one API or tool operation. Count expected calls including retries. A routing stage invoked 30% of the time has `calls` of 0.3. A fee charged once per task belongs in its own single-call stage with zero tokens. Include reasoning tokens billed as output.

```json
{
  "mode":"subscription","price":19,"target_pct":70,"fixed":1.2,
  "paid_runs":150,"free_ratio":20,"free_runs":10,
  "stages":[{"input_tokens":4000,"output_tokens":800,"input_per_m":2,"output_per_m":10,"calls":1,"per_call_fee":0}]
}
```

Use `free_stages` when the free tier uses a different pipeline. It replaces the full stage list for free runs. Calls default to one and per-call fees to zero. Include other monthly service costs in `fixed`. Allocate percentage fees at the tested price and recheck them when changing price.

For a paid task with 1.2 average LLM calls, a single $0.002 search and a cheaper free tier, use these arrays in place of the example's stages.

```json
{
  "mode":"subscription","price":29,"target_pct":75,"fixed":1.8,
  "paid_runs":200,"free_ratio":15,"free_runs":20,
  "stages":[
    {"input_tokens":5000,"output_tokens":1000,"input_per_m":2,"output_per_m":10,"calls":1.2},
    {"input_tokens":0,"output_tokens":0,"input_per_m":0,"output_per_m":0,"per_call_fee":0.002}
  ],
  "free_stages":[{"input_tokens":5000,"output_tokens":1000,"input_per_m":0.1,"output_per_m":0.5}]
}
```

Each quota holds all other inputs fixed. Change one limit at a time, then recompute the combined proposal. A zero marginal cost can leave a limit unbounded. An infeasible quota means no positive revenue or the other costs already exceed the target budget.

## Support paid per resolution

Use this mode when AI processes every ticket, only resolved tickets earn revenue, and all other tickets incur one handoff cost. Use monthly totals for tickets and fixed costs. Set handoff to the incremental cost borne by the vendor.

```json
{
  "mode":"support","price":0.99,"target_pct":70,"fixed":400,
  "tickets":10000,"resolved_pct":60,"handoff":0.15,
  "stages":[{"input_tokens":0,"output_tokens":0,"input_per_m":0,"output_per_m":0,"per_call_fee":0.035}]
}
```

Use separate cases for changed resolution rates. Report the minimum whole number of resolutions as a count. A null margin means zero sales. At zero resolutions, the current price floor is undefined. Contracts paying for handoffs need a different revenue model.

## Decision

Give the task cost, revenue, contribution after entered expenses, margin, price floor and one actionable threshold. Use the user’s language. Explain omitted costs and compare an adverse case where useful. Round prices up to cents and quotas down to whole tasks. Use the script’s exact target flag before rounding the displayed margin. Model quality, demand and churn require separate evidence.
