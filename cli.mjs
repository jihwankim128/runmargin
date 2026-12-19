import { parseArgs } from 'node:util';
import { base, bounds, calculate, encode, fields, normalize, prices } from './engine.ts';

const homepage = 'https://runmargin.minihippo9.chatgpt.site/?src=github';
const options = Object.fromEntries(fields.map(key => [key, { type: 'string' }]));
options.help = { type: 'boolean', short: 'h' };

function help() {
  console.log(`RunMargin · monthly costs per paying account (USD)
node --experimental-strip-types cli.mjs [quote|compare] [options]

quote     Show one model. Select with --model "Claude Sonnet 5.5".
compare   Evaluate every built-in model with the same workload.
Supply --cin and --cout together for a custom quote or an extra comparison row.

--price     Monthly subscription (USD)
--target    Target contribution margin (%)
--paid      Runs per paying account per month
--people    Active free accounts per paying account
--free      Runs per free account per month
--fixed     Other monthly costs per paying account (USD)
--input     Input tokens per attempt
--output    Billed output tokens per attempt
--attempts  Mean attempts per run, including the first
--tools     Extra USD per run, added once
--cin       Custom input USD per million tokens
--cout      Custom output USD per million tokens

Model names: ${prices.map(p => p.name).join(', ')}
Defaults: ${fields.filter(k => !['cout', 'cin', 'model'].includes(k)).map(k => k + '=' + base[k]).join(' ')}, model="${prices[base.model].name}"`);
}

function scenarios(command, values) {
  if (command !== 'quote' && command !== 'compare') throw Error('Use quote or compare.');
  const custom = values.cin !== undefined || values.cout !== undefined;
  if (custom && (values.cin === undefined || values.cout === undefined))
    throw Error('Specify both --cin and --cout.');
  if (values.model !== undefined && (custom || command === 'compare'))
    throw Error('Use --model only for a single built-in quote.');

  const plan = { ...base };
  for (const [key, raw] of Object.entries(values)) {
    if (key === 'model') continue;
    const number = Number(raw);
    const [min, max, decimals] = bounds[key];
    if (!/^(?:\d+\.?\d*|\.\d+)$/.test(raw) || !Number.isFinite(number) ||
        normalize(key, number) !== number) {
      throw Error(`--${key} requires a number from ${min} to ${max} with up to ${decimals} decimal places.`);
    }
    plan[key] = number;
  }
  if (values.model !== undefined) {
    plan.model = prices.findIndex(p => p.name.toLowerCase() === values.model.toLowerCase());
    if (plan.model < 0) throw Error('Unknown model. Use --help for the available names.');
  }
  const plans = command === 'compare'
    ? prices.map((_, model) => ({ ...plan, model }))
    : [];
  if (custom) plans.push({ ...plan, model: prices.length });
  else if (command === 'quote') plans.push(plan);
  return plans;
}

const limit = n => n < 0 ? 'infeasible' : n === Infinity ? 'no cap' : String(n);
const money = n => '$' + n.toFixed(2);
const perRun = n => n > 0 && n < 1e-6 ? '$' + n.toExponential(3) : '$' + n.toFixed(6);

function print(plans) {
  const first = plans[0];
  console.log(`${money(first.price)}/month · target ${first.target}% · ${first.paid} paid runs + ${first.people} free accounts × ${first.free} runs`);
  const rows = [['Model', 'USD/run', 'Cost/mo', 'Margin', 'Target', 'Free cap', 'Min price']];
  const links = [];
  for (const plan of plans) {
    const r = calculate(plan);
    rows.push([r.spec.name, perRun(r.unit), money(r.total), r.margin.toFixed(2) + '%',
      r.onTarget ? 'met' : 'missed', limit(r.quota), money(r.minPrice)]);
    links.push(`${r.spec.name}  ${homepage}#${encode(plan)}`);
    if (plans.length === 1) {
      console.log(`Paid usage ${money(r.paidCost)} · free usage ${money(r.freeCost)} · other ${money(plan.fixed)} · contribution ${money(r.net)}\n`);
    }
  }
  const widths = rows[0].map((_, i) => Math.max(...rows.map(row => row[i].length)));
  for (const row of rows) {
    console.log(row.map((v, i) => i ? v.padStart(widths[i]) : v.padEnd(widths[i])).join('  '));
  }
  console.log('\nFree cap = maximum runs per free account per month at target margin.');
  console.log('Links include your scenario values. Review before sharing.\n' + links.join('\n'));
}

try {
  const { values, positionals } = parseArgs({ options, allowPositionals: true });
  if (positionals.length > 1) throw Error('Only one command is allowed.');
  if (values.help) help();
  else print(scenarios(positionals[0] ?? 'quote', values));
} catch (error) {
  console.error('RunMargin:', error.message);
  process.exitCode = 1;
}
