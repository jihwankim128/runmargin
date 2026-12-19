"""Exact pricing arithmetic on an aggregate JSON document from stdin."""
import json
import sys
from decimal import Decimal
from fractions import Fraction as F


def validate(row, required, optional=()):
    if not isinstance(row, dict):
        raise ValueError("Expected a JSON object")
    for key in required:
        if key not in row:
            raise ValueError("Missing field: " + key)
    if set(row).difference(required, optional):
        raise ValueError("Unexpected fields. Supply aggregate inputs only.")


def number(row, key, default=0):
    v = row.get(key, default)
    if type(v) not in (int, Decimal):
        raise ValueError(key + " must be numeric")
    if isinstance(v, Decimal) and (not v.is_finite() or abs(v.as_tuple().exponent) > 18):
        raise ValueError("Unsupported precision in " + key)
    if not 0 <= v <= 10**12:
        raise ValueError(key + " must be between zero and 1 trillion")
    return F(v)


def ceil(x):
    return -(-x.numerator // x.denominator)


def display(x):
    if x is None:
        return None
    if isinstance(x, F):
        return round(float(x), 10)
    return x


def cost(stages):
    if not isinstance(stages, list) or not 1 <= len(stages) <= 100:
        raise ValueError("Supply 1 to 100 stages per workflow")
    total = F(0)
    for s in stages:
        validate(s, ["input_tokens", "output_tokens", "input_per_m", "output_per_m"],
                 ["calls", "per_call_fee"])
        tokens = (number(s, "input_tokens") * number(s, "input_per_m") +
                  number(s, "output_tokens") * number(s, "output_per_m"))
        total += number(s, "calls", 1) * (tokens / 1000000 + number(s, "per_call_fee"))
    return total


def compute(p):
    common = ["mode", "price", "target_pct", "fixed", "stages"]
    if not isinstance(p, dict) or p.get("mode") not in ("subscription", "support"):
        raise ValueError("Use subscription or support mode")
    sub = p["mode"] == "subscription"
    extra = ["paid_runs", "free_ratio", "free_runs"] if sub else ["tickets", "resolved_pct", "handoff"]
    validate(p, common + extra, ["free_stages"] if sub else [])
    price, target, fixed = [number(p, k) for k in ("price", "target_pct", "fixed")]
    if target >= 100:
        raise ValueError("target_pct must be below 100")
    room = 1 - target / 100
    unit = cost(p["stages"])
    out = {"usd_per_task": unit}
    if sub:
        free_unit = cost(p["free_stages"]) if "free_stages" in p else unit
        paid, ratio, free = [number(p, k) for k in ("paid_runs", "free_ratio", "free_runs")]
        paid_cost, free_cost = paid * unit, ratio * free * free_unit
        units = F(1)
        spend = fixed + paid_cost + free_cost

        def limit(other, step):
            space = price * room - fixed - other
            if not price or space < 0:
                return "infeasible"
            return space // step if step else "no marginal limit"

        out.update(usd_per_free_task=free_unit, paid_cost=paid_cost, free_cost=free_cost,
                   paid_run_cap=limit(free_cost, unit), free_runs_each_cap=limit(paid_cost, ratio * free_unit),
                   free_accounts_cap=limit(paid_cost, free * free_unit))
    else:
        n, pct, handoff = [number(p, k) for k in ("tickets", "resolved_pct", "handoff")]
        if n < 1 or n.denominator != 1 or pct > 100:
            raise ValueError("tickets must be a positive integer and resolved_pct at most 100")
        units = n * pct / 100
        spend = fixed + n * unit + (n - units) * handoff
        needed = (fixed + n * (unit + handoff))
        minimum = max(1, ceil(needed / (price * room + handoff))) if price else None
        out.update(billable=units, handoffs=n-units, cost_per_resolution=spend / units if units else None,
                   min_whole_resolutions=minimum if price and minimum <= n else "infeasible")
    sales = units * price
    margin = (sales-spend) * 100 / sales if sales else None
    floor = max(1, ceil(spend * 100 / (units * room))) if units else None
    out.update(revenue=sales, total_cost=spend, contribution=sales-spend, margin_pct=margin,
               meets_target=margin is not None and margin >= target,
               minimum_price_usd=F(floor,100) if units else None)
    return {k: display(v) for k,v in out.items()}


def main():
    try:
        data = sys.stdin.read(100001)
        if len(data) > 100000:
            raise ValueError("Use a compact aggregate input")
        doc = json.loads(data, parse_float=Decimal, parse_int=Decimal)
        batch = doc if isinstance(doc, list) else [doc]
        if not 1 <= len(batch) <= 50:
            raise ValueError("Use 1 to 50 scenarios")
        print(json.dumps([compute(p) for p in batch], indent=2, allow_nan=False))
    except (ValueError, RecursionError, ArithmeticError) as exc:
        sys.exit("Invalid pricing data: " + str(exc))


if __name__ == "__main__":
    main()
