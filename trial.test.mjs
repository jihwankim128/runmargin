import assert from "node:assert/strict"
import test from "node:test"
import { estimate, initial, keys, limits, valid } from "./trial.ts"

const run = changes => estimate({ ...initial, ...changes })

test("default cohort pays for every trial and incurs paid costs only on conversions", () => {
  assert.deepEqual(run({}), {
    customers: 50, trialSpend: 1000, revenue: 499.5, net: -575.5,
    margin: -575.5 / 499.5 * 100, unit: 8.49, requiredCustomers: 118,
    requiredConversion: 11.8, maxTrialCost: 0.4245, requiredPrice: 21.5, meets: false,
  })
})

test("fees apply to gross receipts and each expected conversion, including fractions", () => {
  const p = { trials: 25, conversion: 10, trialCost: 0.1, price: 10,
    paidCost: 2, flat: 0.3, fee: 2.9, target: 60 }
  assert.deepEqual(estimate(p), {
    customers: 2.5, trialSpend: 2.5, revenue: 25, net: 16.025,
    margin: 64.1, unit: 7.41, requiredCustomers: 2, requiredConversion: 8,
    maxTrialCost: 0.141, requiredPrice: 8.9, meets: true,
  })
})

test("expected revenue can break even below the whole-customer threshold", () => {
  const p = { trials: 3, conversion: 10, trialCost: 0.02, price: 0.3, paidCost: 0.1 }
  const result = run(p)
  assert.equal(result.customers, 0.3)
  assert.equal(result.net, 0)
  assert.equal(result.meets, true)
  assert.equal(result.requiredCustomers, 1)
  assert.equal(result.requiredConversion, 100 / 3)
  assert.equal(result.maxTrialCost, 0.02)
  assert.equal(result.requiredPrice, 0.3)
  assert.equal(run({ ...p, conversion: 9.99 }).meets, false)
})

test("no revenue gives no margin, spend ceiling, price or success", () => {
  for (const trialCost of [0, 1]) {
    const result = run({ conversion: 0, trialCost })
    assert.equal(result.margin, null)
    assert.equal(result.maxTrialCost, null)
    assert.equal(result.requiredPrice, null)
    assert.equal(result.meets, false)
    assert.equal(result.net, trialCost ? -1000 : 0)
    assert.equal(result.requiredCustomers, trialCost ? 118 : 1)
  }
})

test("exactly 100% conversion is allowed, a one-microdollar shortfall is infeasible", () => {
  const p = { trials: 10_000_000, conversion: 100, trialCost: 0.01,
    price: 0.01, paidCost: 0 }
  assert.equal(run(p).requiredCustomers, p.trials)
  assert.equal(run(p).requiredConversion, 100)
  assert.equal(run(p).meets, true)
  const loss = run({ ...p, fee: 0.01 })
  assert.equal(loss.net, -10)
  assert.equal(loss.requiredCustomers, null)
  assert.equal(loss.requiredConversion, null)
  assert.equal(loss.maxTrialCost, 0.0099)
  assert.equal(loss.requiredPrice, 0.02)
  assert.equal(loss.meets, false)
})

test("a zero budget is distinct from an impossible target", () => {
  const p = { target: 97.1, fee: 2.9, trialCost: 0, paidCost: 0 }
  const exact = run(p)
  assert.equal(exact.requiredCustomers, 1)
  assert.equal(exact.requiredPrice, 0.01)
  assert.equal(exact.maxTrialCost, 0)
  assert.equal(exact.meets, true)
  assert.equal(run({ ...p, trialCost: 0.0001 }).requiredPrice, null)
  for (const extra of [{ fee: 2.91 }, { paidCost: 0.0001 }, { flat: 0.01 }]) {
    const result = run({ ...p, ...extra })
    assert.equal(result.requiredCustomers, null)
    assert.equal(result.requiredPrice, null)
    assert.equal(result.maxTrialCost, null)
    assert.equal(result.meets, false)
  }
})

test("bounds reject invalid fields and excess precision without rounding them", () => {
  assert.deepEqual(keys, Object.keys(limits))
  for (const key of keys) {
    const [min, max, digits] = limits[key]
    for (const value of [min, initial[key], max]) assert.ok(valid(key, value))
    for (const value of [NaN, Infinity, -1, max + 1, min + 10 ** (-digits - 1)]) {
      assert.equal(valid(key, value), false)
      assert.throws(() => run({ [key]: value }), RangeError)
    }
  }
  assert.equal(valid("trials", 0), false)
  assert.equal(valid("price", 0), false)
})

test("compare all three recommendations with direct cash flows in 2,160 scenarios", () => {
  const trials = 20
  const counts = Array.from({ length: trials }, (_, i) => i + 1)
  let checked = 0
  for (const conversion of [0, 5, 20, 75, 100])
  for (const trialCost of [0, 0.0001, 0.42, 10])
  for (const price of [0.01, 1.5, 9.99])
  for (const paidCost of [0, 0.01, 1.2123])
  for (const fee of [0, 2.9, 100])
  for (const target of [0, 70, 97.1, 100]) {
    const flat = paidCost ? 0.3 : 0
    const result = estimate({ trials, conversion, trialCost, price, paidCost, fee, flat, target })
    const customers = trials * conversion / 100
    function covers(count, amount, cost) {
      const receipts = count * amount
      const expenses = trials * cost + count * (paidCost + flat) + receipts * fee / 100
      return receipts > 0 && receipts - expenses >= receipts * target / 100 - 1e-10
    }
    assert.equal(result.meets, covers(customers, price, trialCost))
    assert.equal(result.requiredCustomers, counts.find(n => covers(n, price, trialCost)) ?? null)
    const cap = result.maxTrialCost
    if (cap === null) assert.ok(!covers(customers, price, 0))
    else {
      assert.ok(covers(customers, price, cap))
      assert.ok(!covers(customers, price, cap + 0.0001))
    }
    const min = result.requiredPrice
    if (min === null) assert.ok(!covers(customers, 100_000, trialCost))
    else {
      assert.ok(covers(customers, min, trialCost))
      assert.ok(!covers(customers, min - 0.01, trialCost))
    }
    checked++
  }
  assert.equal(checked, 2160)
})
