# Can 20 credits finish a five-shot scene?

Suppose your trial charges four credits for setup and three for each frame, including redraws. Five first drafts cost 19 credits. The one credit left cannot pay for a single correction.

This worked example follows a [developer question about storyboard trials](https://github.com/orgs/aicostbudget/discussions/70#discussioncomment-20202964). It uses the example rates on [StoryBirdie's pricing page](https://storybirdie.com/#pricing) as checked on December 23, 2026. Image quality can change the price. The retry paths below are hypothetical.

| Same five shots | Render attempts | Credits used | Usable frames | Complete scene |
|---|---:|---:|---:|---|
| Every first draft works | 5 | 19 | 5 | Yes |
| Two need fixes and the trial stops at 20 | 5 | 19 | 3 | No |
| Both fixes succeed on the second redraw | 9 | 31 | 5 | Yes |

The third row requires **11 more credits** than the starting allowance. A 22-credit plan buys one redraw. If a fix takes two redraws, the first additional usable frame arrives at 25 credits. That is a useful breakpoint to test before raising the limit for everyone.

## A smaller trial to test

Let people choose between five first drafts and a three-shot sequence with two attempts left for corrections. Either option can use the same 19 credits. The shorter version can absorb one redraw on each of two shots or two on one shot. It cannot absorb two on each.

Compare the share of signups who save a complete sequence, the number of usable frames, and the cost per completion. Keep the image quality and trial window fixed. For the last measure, divide the entire cohort's cost, including abandoned attempts, by the number of completed sequences. Leave it undefined if nobody finishes.

## Work out the cost to the app

Let setup cost **S** dollars once and each render cost **R** dollars. The first draft costs S + 5R, and the full retry path costs S + 9R. With only three usable frames at the cap, cost per usable frame is (S + 5R) / 3. The credit price alone cannot tell you S or R.

Try the [offline estimator](scene-budget.mjs) with Node.js 22. No key, package install or network request is needed.

```sh
node scene-budget.mjs
node --test scene-budget.test.mjs
```

For a different scenario, save this as `scene.json` and run `node scene-budget.mjs scene.json`. These dollar costs are fictional.

```json
{"credits":20,"setupCredits":4,"frameCredits":3,"shots":5,"fixes":2,"redrawsPerFix":2,"setupUSD":0.02,"renderUSD":0.05}
```

In this example the app spends $0.27 for the drafts and $0.47 if it covers all four redraws. Remove both USD fields to leave costs unknown. Counts are whole numbers from 0 to 100,000. Shots and credits per frame must be positive. Fixes cannot exceed shots. Each fix takes the same positive number of redraws. The model drafts all shots first, then corrects one shot at a time. If the cap cuts off drafting, usable frames are unknown because shot order matters.

Once you have actual average spend across all signups, [check the first-month break-even point](https://runmargin.minihippo9.chatgpt.site/trial?src=github). Include idle accounts and any extra fees in the right cost category.
