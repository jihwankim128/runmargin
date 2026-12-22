// Reproduce the worked example using the same first-month model as /trial.
import {estimate} from './trial.ts'
import {pathToFileURL} from 'node:url'

const plan = {trials:1000, conversion:5, price:9.99, paidCost:1.50, fee:0, flat:0, target:0}
const onboardingCents = 4
const creditCents = 12
const offers = [
  {credits:3, consumedPct:100},
  {credits:4, consumedPct:80},
  {credits:4, consumedPct:100},
]

export function compareCredits() {
  const results = offers.map(({credits,consumedPct}) => {
    const trialCost = (onboardingCents * 100 + credits * consumedPct * creditCents) / 10000
    const {trialSpend,net,unit,requiredCustomers} = estimate({...plan, trialCost})
    return {credits,consumedPct,trialCost,trialSpend,net,unit,breakEven:requiredCustomers}
  })
  return results.map(row => {
    // These examples use whole cents for the payment, baseline and cohort spend.
    const cost = Math.round(row.trialSpend*100) + Math.round(results[0].net*100)
    const match = Math.ceil(cost / Math.round(row.unit*100))
    return {...row, match}
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.table(compareCredits())
}
