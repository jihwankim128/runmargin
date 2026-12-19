export type Inputs = {
  trials: number
  conversion: number
  trialCost: number
  price: number
  paidCost: number
  fee: number
  flat: number
  target: number
}

export const initial: Inputs = {
  trials: 1000, conversion: 5, trialCost: 1, price: 9.99,
  paidCost: 1.5, fee: 0, flat: 0, target: 0,
}

export const limits: Record<keyof Inputs, [number, number, number]> = {
  trials: [1, 10_000_000, 0],
  conversion: [0, 100, 2],
  trialCost: [0, 100_000, 4],
  price: [0.01, 100_000, 2],
  paidCost: [0, 100_000, 4],
  fee: [0, 100, 2],
  flat: [0, 100_000, 2],
  target: [0, 100, 2],
}

export const keys = Object.keys(initial) as (keyof Inputs)[]

export function valid(k: keyof Inputs, v: number): boolean {
  const [min, max, digits] = limits[k]
  return Number.isFinite(v) && v >= min && v <= max && Number(v.toFixed(digits)) === v
}

// One cent times one basis point is one microdollar. Keep thresholds exact
// even when the final division lands just above or below a whole customer.
const zero = BigInt(0)
const one = BigInt(1)
const full = BigInt(10_000)
const microsPerTick = BigInt(100) // $0.0001
const bps = (percent: number) => BigInt(Math.round(percent * 100))
const micros = (cost: number) => BigInt(Math.round(cost * 1_000_000))
const ceilRatio = (n: bigint, d: bigint) => (n + d - one) / d

export function estimate(p: Inputs) {
  for (const k of keys) {
    if (!valid(k, p[k])) throw new RangeError(`Invalid ${k}`)
  }
  const n = BigInt(p.trials)
  const conversion = bps(p.conversion)
  const cents = BigInt(Math.round(p.price * 100))
  const trial = micros(p.trialCost)
  const paid = micros(p.paidCost) + micros(p.flat)
  const retained = full - bps(p.fee)
  const share = retained - bps(p.target)
  const unit = cents * retained - paid
  const room = cents * share - paid
  const spend = n * trial

  // Expected totals retain the conversion denominator until presentation.
  const converted = n * conversion
  const gross = converted * cents * full
  const net = converted * unit - spend * full
  const hasRevenue = gross > zero

  // For a realized cohort we need at least one paying customer, even if
  // trials are free and the target is met exactly on every conversion.
  const needed = spend === zero && room >= zero ? one
    : room > zero ? ceilRatio(spend, room) : null
  const requiredCustomers = needed !== null && needed <= n ? Number(needed) : null
  const maxTrialCost = hasRevenue && room >= zero
    ? Number((conversion * room) / (full * microsPerTick)) / 10_000 : null

  const costs = trial * full + paid * conversion
  let requiredPrice: number | null = null
  if (conversion > zero && share >= zero) {
    if (costs === zero) requiredPrice = 0.01
    else if (share > zero) requiredPrice = Number(ceilRatio(costs, conversion * share)) / 100
  }

  return {
    customers: Number(converted) / 10_000,
    trialSpend: Number(spend) / 1_000_000,
    revenue: Number(gross) / 1e10,
    net: Number(net) / 1e10,
    margin: hasRevenue ? Number(net * BigInt(100)) / Number(gross) : null,
    unit: Number(unit) / 1_000_000,
    requiredCustomers,
    requiredConversion: requiredCustomers === null ? null : requiredCustomers * 100 / p.trials,
    maxTrialCost,
    requiredPrice,
    meets: hasRevenue && converted * room >= spend * full,
  }
}
