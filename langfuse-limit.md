# When 320 Langfuse observations buy 230 finished tasks

Suppose one credit gets a customer a finished transcript. A first pass can fail. Some transcripts need a second pass. A few jobs never finish.

In this synthetic example, each observed call costs $0.0115. Each delivered transcript earns one charge against the user's allowance. The project covers only this workload.

| Path | Jobs | Observations | Delivered transcripts |
| --- | ---: | ---: | ---: |
| One pass | 180 | 180 | 180 |
| Two passes | 50 | 100 | 50 |
| Abandoned after one pass | 40 | 40 | 0 |
| Total | 270 | 320 | 230 |

The same **$3.68** buys 320 observations or 230 results. Budgeting per result gives **$0.016**. The total already includes both passes and abandoned jobs.

Consider a $19 monthly plan with a 70% contribution margin target. One paying account uses 150 tasks and supports eight active free accounts. Other monthly costs come to $1.20 per paying account. Assume everyone spends their full allowance and both tiers cost the same per delivered task.

| Monthly free tasks per free account | How you get there | Margin using $0.016 per finished task |
| ---: | --- | ---: |
| 16 | Largest whole allowance at $0.016 | 70.27% |
| 17 | One more task each | 69.60% |
| 30 | Treat each $0.0115 observation as a finished task | 60.84% |

The total cost budget is $5.70. Paid use takes $2.40 and other costs take $1.20. That leaves $2.10 for eight free accounts. Divide by eight and then by $0.016 to get 16.40625 tasks per account. Round down.

## Try the example offline

Run from the repository root with Node.js 22.14 or later. These commands need no installed packages, API key or network connection.

```sh
node --experimental-strip-types langfuse-limit.mjs --demo
node --experimental-strip-types --test langfuse-limit.test.mjs
```

To run a different cohort, save the following example outside the repository as a local JSON file. Replace the metrics object with the single aggregate from your project. Change the plan fields, including the number of delivered tasks. Pipe the file to the script.

```json
{
  "metrics": { "data": [{ "sum_totalCost": 3.68, "count_count": 320 }] },
  "plan": { "completed": 230, "price": 19, "target": 70, "paid": 150, "people": 8, "fixed": 1.20 }
}
```

```sh
node --experimental-strip-types langfuse-limit.mjs < /path/to/local-cohort.json
```

Use `perTask.quota` for the allowance. A result of 0 means paid use fits exactly or leaves too little room for one free task each. A result of -1 means paid and fixed costs alone miss the target. The tool rounds the price per unit **up** to the next millionth of a dollar if needed. `perObservation` is a diagnostic comparison. `marginIfUsingObservationQuota` shows what the comparison's allowance costs at the delivered-task rate. Margins are percentages.

## Connect an existing Langfuse client

The [helper](langfuse-limit.mjs) accepts an initialized server-side JS client. It calls the [v2 Metrics API](https://langfuse.com/docs/metrics/features/metrics-api) for two numbers in a single row. It requests no prompts, user identifiers or trace details. Only the SDK path makes a network request. Keep credentials in your existing application.

```js
import {budgetFromLangfuse} from './langfuse-limit.mjs'

// Supply your initialized client, your own reporting period and a count
// of unique delivered tasks for the same cohort from your application.
export async function quota(client, completed) {
  const result = await budgetFromLangfuse(client, {
    fromTimestamp: '2026-11-01T00:00:00.000Z',
    toTimestamp: '2026-11-30T23:59:59.999Z',
    environment: 'production'
  }, {completed, price:19, target:70, paid:150, people:8, fixed:1.20})
  return result.perTask.quota
}
```

The query uses the observations view, no grouping and an environment filter. It sums totalCost and counts observations. These [costs](https://langfuse.com/docs/observability/features/token-and-cost-tracking) may come from model pricing or values you recorded. Check them against your provider statement. Missing prices, sampling, nested observations with the same cost recorded twice and unrelated workloads all distort the estimate.

* Use a complete UTC period that your account can query. Allow time for ingestion and late completions. Match jobs that span the cutoff to the same cohort on both sides.
* Count each delivered task once in the application. Traces and observations can represent very different units. An environment with several workflows needs a narrower filter before using this example.
* Include external service costs once. If paid tasks use a more expensive model, estimate the tiers separately.
* The helper refuses empty or zero totals and grouped results. It cannot check whether a positive total covers every call. Keep private metrics out of public issues.

## Reproduce the SDK check

The [optional test](langfuse-sdk-check.mjs) uses the official client with a local HTTP fixture. It checks the outgoing method, path and query, the returned aggregate and both allowances. It does not test a live Langfuse account or the server's aggregation.

To reproduce it, copy `engine.ts`, `langfuse-limit.mjs` and `langfuse-sdk-check.mjs` to an empty temporary directory. Run these commands there.

```sh
npm install --ignore-scripts --no-save @langfuse/client@6.2.0
node --experimental-strip-types langfuse-sdk-check.mjs
```
