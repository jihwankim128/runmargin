import assert from 'node:assert/strict'
import test from 'node:test'
import {compareBudget,budgetFromLangfuse,metricsQuery} from './langfuse-limit.mjs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const plan = {completed:230, price:19, target:70, paid:150, people:8, fixed:1.20}
const metrics = (sum_totalCost, count_count) => ({data:[{sum_totalCost, count_count}]})
const fixture = metrics(3.68, 320)
const window = {environment:'production',fromTimestamp:'2026-11-01T00:00:00.000Z',toTimestamp:'2026-11-30T23:59:59.999Z'}
test('send only the aggregate query, with no plan, prompts or IDs',async()=>{
  const sent=[]
  const client={api:{metrics:{metrics:async args=>{sent.push(args);return fixture}}}}
  assert.deepEqual(await budgetFromLangfuse(client,window,plan),compareBudget(fixture,plan))
  assert.deepEqual(sent,[{query:JSON.stringify(metricsQuery(window))}])
  const q=JSON.parse(sent[0].query)
  assert.deepEqual(q.dimensions,[])
  assert.deepEqual(q.filters,[{column:'environment',operator:'=',type:'string',value:'production'}])
  for(const extra of [{userId:'private-marker'},{fromTimestamp:window.toTimestamp},
    {toTimestamp:'2026-11-31T00:00:00.000Z'},{environment:''}]){
    await assert.rejects(budgetFromLangfuse(client,{...window,...extra},plan))
  }
  await assert.rejects(budgetFromLangfuse(client,window,{...plan,completed:0}))
  assert.equal(sent.length,1)
  client.api.metrics.metrics=async()=>{throw Error('private-marker')}
  await assert.rejects(budgetFromLangfuse(client,window,plan),err=>!String(err).includes('private-marker'))
})
test('stdin and demo agree, reject malformed files without echoing values',()=>{
  const path=fileURLToPath(new URL('./langfuse-limit.mjs',import.meta.url))
  const run=(input,...args)=>spawnSync(process.execPath,['--experimental-strip-types',path,...args],{input,encoding:'utf8'})
  const demo=JSON.parse(run('','--demo').stdout)
  assert.deepEqual(JSON.parse(run(JSON.stringify({metrics:fixture,plan})).stdout),{...demo,demo:false})
  for(const payload of ['{private-marker',JSON.stringify({metrics:fixture,plan,extra:'private-marker'}),'private-marker'.repeat(2000)]){
    const bad=run(payload)
    assert.equal(bad.status,1)
    assert.equal(bad.stdout,'')
    assert.doesNotMatch(bad.stderr,/private-marker/)
  }
})
function near(actual, expected) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) < 1e-9,
    `expected ${expected}, got ${actual}`)
}

test('320 observations for 230 completed tasks change the free quota from 30 to 16', () => {
  const r = compareBudget(fixture, plan)
  assert.deepEqual(compareBudget(metrics('3.68', '320'), plan), r)
  assert.equal(r.perObservation.unit, 0.0115)
  assert.equal(r.perObservation.quota, 30)
  assert.equal(r.perTask.unit, 0.016)
  assert.equal(r.perTask.quota, 16)
  // In tenths of a cent, $19 pays for $1.20 fixed and 16 per task.
  const margin = free => 100 * (19_000 - 1200 - (150 + 8 * free) * 16) / 19_000
  near(r.perTask.marginAtQuota, margin(16))
  near(r.perTask.marginAtNext, margin(17))
  near(r.marginIfUsingObservationQuota, margin(30))
  assert.ok(r.perTask.marginAtQuota >= 70 && r.perTask.marginAtNext < 70)
  assert.ok(r.marginIfUsingObservationQuota < 61)
})

test('round each cost up to a microdollar only after dividing', () => {
  const p = {completed:3, price:0.01, target:0, paid:0, people:1, fixed:0}
  for (const [total, unit, quota] of [
    ['0.0000029', 0.000001, 10_000],
    [0.000003, 0.000001, 10_000],
    ['0.0000031', 0.000002, 5000],
  ]) {
    const {perTask, perObservation} = compareBudget(metrics(total, 6), p)
    assert.equal(perTask.unit, unit)
    assert.equal(perTask.quota, quota)
    assert.equal(perObservation.unit, 0.000001)
    near(perTask.marginAtQuota, 0)
    assert.ok(perTask.marginAtNext < 0)
  }
})

test('zero free tasks can hit the target while an infeasible plan has no quota', () => {
  const p = {completed:10, price:1, target:50, paid:5, people:1, fixed:0}
  const zero = compareBudget(metrics(1, 20), p)
  assert.equal(zero.perTask.quota, 0)
  near(zero.perTask.marginAtQuota, 50)
  near(zero.perTask.marginAtNext, 40)
  assert.equal(zero.perObservation.quota, 5)
  near(zero.marginIfUsingObservationQuota, 0)
  const bad = compareBudget(metrics(1, 20), {...p, fixed:0.51})
  for (const result of [bad.perTask, bad.perObservation]) {
    assert.equal(result.quota, -1)
    assert.equal(result.marginAtQuota, null)
    assert.equal(result.marginAtNext, null)
  }
  assert.equal(bad.marginIfUsingObservationQuota, null)
})

test('check the last affordable whole task using integer tenths of a cent', () => {
  // A $12 plan at 62.5% allows $4.50 of costs. A $6 aggregate costs
  // $0.030 per completed task and $0.015 per observation.
  for (const paid of [0, 20, 98, 130, 150]) {
    for (const people of [0.5, 1, 2.5, 8]) {
      const p = {completed:200, price:12, target:62.5, paid, people, fixed:0.60}
      const r = compareBudget(metrics(6, 400), p)
      for (const [unit, result] of [[30, r.perTask], [15, r.perObservation]]) {
        // Scale by two to represent half an account exactly.
        const spend = free => 1200 + unit * (2 * paid + 2 * people * free)
        let quota = -1
        while (spend(quota + 1) <= 9000) quota++
        assert.equal(result.quota, quota)
        if (quota >= 0) {
          near(result.marginAtQuota, 100 * (24_000 - spend(quota)) / 24_000)
          near(result.marginAtNext, 100 * (24_000 - spend(quota + 1)) / 24_000)
        }
      }
    }
  }
})

test('reject missing, ambiguous and invalid aggregates without echoing input', () => {
  const row = fixture.data[0]
  const rejects = response => assert.throws(() => compareBudget(response, plan),
    err => err instanceof Error && !String(err).includes('private-marker'))
  for (const response of [
    undefined, null, [], {}, {data:[]}, {data:[null]}, {data:[row, row]},
    {data:[{sum_totalCost:3.68}]}, {data:[{count_count:320}]},
    {...fixture, 'private-marker':'unexpected'},
    {data:[{...row, sessionId:'private-marker'}]},
  ]) rejects(response)
  for (const bad of [null, true, 0, -1, Infinity, NaN, '', '0', '-1', 'private-marker', [1]]) {
    rejects(metrics(bad, 320))
    rejects(metrics(3.68, bad))
  }
  for (const bad of [1.5, '1.5', Number.MAX_SAFE_INTEGER + 1]) rejects(metrics(3.68, bad))
})

test('require every plan field and reject rounding or clamping invalid assumptions', () => {
  const invalid = {
    completed:[0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1],
    price:[0, 0.001, 100001], target:[-1, 99.1, 62.51], paid:[-1, 1.5, 1000001],
    people:[0, -0.01, 0.001, 100001], fixed:[-1, 0.001, 100001],
  }
  for (const [field, values] of Object.entries(invalid)) {
    const incomplete = {...plan}
    delete incomplete[field]
    assert.throws(() => compareBudget(fixture, incomplete))
    for (const value of [...values, null, NaN, Infinity]) {
      assert.throws(() => compareBudget(fixture, {...plan, [field]:value}))
    }
  }
  assert.throws(() => compareBudget(fixture, {...plan, extra:'private-marker'}),
    err => err instanceof Error && !String(err).includes('private-marker'))
})
