# Should new users get a fourth free AI credit?

Your app gives each new user three credits. Someone runs out just before they get a useful result. Would you pay for one more attempt?

**If all 1,000 signups use that extra credit, you need 15 more buyers to recover its cost. If only 200 use it, you need three.** That difference is worth measuring before you roll out the change.

[Compare all three cases in your browser](https://runmargin.minihippo9.chatgpt.site/trial?src=sample&example=fourth) or [download the editable spreadsheet](https://github.com/jihwankim128/runmargin/releases/download/v1.2.0/free-credit-budget.xlsx).

## What the next credit costs

The [Open SaaS starter](https://github.com/wasp-lang/open-saas/blob/a6e074f71c8ac68b3551f8ef54e04522dffb5ac1/template/app/schema.prisma) sets the initial credit balance to three. The founder of [CoverLetterGPT](https://docs.opensaas.sh/blog/2023-11-21-coverlettergpt/#how-i-monetized-it) also described using three credits before asking people to pay. This example uses invented costs and conversions for a one-time signup grant.

Suppose each signup costs $0.04 to onboard and every credit used costs $0.12, including retries. A $9.99 first payment leaves $8.49 after $1.50 of paid service. Start with 50 buyers out of 1,000 signups. Everyone uses the first three credits.

| Offer | Trial cost per signup | Total trial cost | Contribution at 50 buyers | Buyers to break even | Buyers to match or beat the original offer |
|---|---:|---:|---:|---:|---:|
| Three credits | $0.400 | $400 | +$24.50 | 48 | 50 |
| Four credits, one in five uses the fourth | $0.424 | $424 | +$0.50 | 50 | 53 |
| Four credits, everyone uses the fourth | $0.520 | $520 | −$95.50 | 62 | 65 |

The last row shows why the two thresholds differ. At 62 buyers, the four-credit offer covers its costs with $6.38 left. The original offer left $24.50. At 64 buyers you still fall short by $1.14. At 65 you have $31.85 left.

## Use your own numbers

1. Start with two equally sized signup groups and the same time to convert. Enter the cost of a completed credit including the failed attempts needed to deliver it.
2. For each offer, divide all credits consumed by all credits granted. In the middle row, users spend 3,200 of the 4,000 credits available. Enter **80%** for that offer and **100%** for the original.
3. Enter the share of all signups that paid in each group. Compare the first-month contributions. If the extra attempt helps people finish their first task, check whether those buyers renew too.

The browser example opens with **1 in 5** using the fourth credit. That means 200 extra credits and an average cost of $0.424 per signup. Choose **Everyone** to see why 62 buyers cover costs but it takes 65 to keep the original $24.50. Choose **Nobody** to return to three credits.

Change the price or fees to compare the same three offers for your product. The conversion rate applies to every row, including the original offer. To compare two groups with different observed conversion rates, use the spreadsheet.

Contribution here means first payments less paid service, processing fees and trial costs for all signups. The example assumes zero fees and excludes taxes, refunds, overhead and renewals. A difference of a few buyers in one small test can be noise.

## Reproduce the numbers offline

From the repository root with Node.js 22.14 or newer, run the following commands.

```sh
node --experimental-strip-types free-credit-budget.mjs
node --experimental-strip-types --test free-credit-budget.test.mjs
```

For a written comparison of three scenarios with a recommended trial budget and monthly price, [ask about the optional $249 review](https://runmargin.minihippo9.chatgpt.site/?src=sample&offer=trial#review). The spreadsheet is free. Keep private numbers out of public issues.
