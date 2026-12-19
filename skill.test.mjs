import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {calculate,base,prices} from './engine.ts'
import {estimate,initial} from './support.ts'
const skill=new URL('./skills/runmargin-pricing/',import.meta.url)
const script=new URL('scripts/price.py',skill)
const invoke=payload=>spawnSync('python3',['-I','-B',fileURLToPath(script)],{input:JSON.stringify(payload),encoding:'utf8'})
function run(payload){
  const res=invoke(payload)
  assert.equal(res.status,0,res.stderr)
  return JSON.parse(res.stdout)
}
const example=[...readFileSync(new URL('SKILL.md',skill),'utf8').matchAll(/```json\n([\s\S]*?)\n```/g)].map(m=>JSON.parse(m[1]))
const demo=run(example)
assert.equal(demo[0].free_runs_each_cap,6)
assert.equal(demo[2].min_whole_resolutions,5034)
let checks=0
const cap=q=>q===Infinity?'no marginal limit':q<0?'infeasible':q
for (const [model,rates] of prices.entries()){
 const group=[0,1,8,20,50].flatMap(people=>[0,15,70,95].flatMap(target=>[1,1.25].map(attempts=>({...base,people,target,attempts,model,tools:.002}))))
 const cases=group.map(p=>({mode:'subscription',price:p.price,target_pct:p.target,fixed:p.fixed,free_ratio:p.people,paid_runs:p.paid,free_runs:p.free,stages:[{input_tokens:p.input,output_tokens:p.output,input_per_m:rates.input,output_per_m:rates.output,calls:p.attempts},{input_tokens:0,output_tokens:0,input_per_m:0,output_per_m:0,per_call_fee:p.tools}]}))
 run(cases).forEach((e,i)=>{
  const r=calculate(group[i])
  assert(Math.abs(e.total_cost-r.total)<1e-8)
  assert.equal(e.minimum_price_usd,r.minPrice)
  assert.equal(e.free_runs_each_cap,cap(r.quota))
  assert.equal(e.free_accounts_cap,cap(r.maxFree))
  assert.equal(e.paid_run_cap,cap(r.maxPaid))
  assert.equal(e.meets_target,r.onTarget)
  checks++
 })
}
for(const handoff of [0,.15,1]){
 const group=[0,45,60,75,100].flatMap(rate=>[0,70,95].flatMap(target=>[0,.99,2].map(price=>({...initial,handoff,rate,target,price}))))
 const cases=group.map(p=>({...example[2],handoff,resolved_pct:p.rate,target_pct:p.target,price:p.price}))
 run(cases).forEach((e,i)=>{
  const r=estimate(group[i])
  assert.equal(e.total_cost,r.expense)
  assert.equal(e.minimum_price_usd,r.requiredPrice)
  assert.equal(e.meets_target,r.meets)
  checks++
 })
}
const both={...example[0],price:29,target_pct:75,fixed:1.8,paid_runs:200,free_ratio:15,free_runs:20,stages:[{input_tokens:5000,output_tokens:1000,input_per_m:2,output_per_m:10,calls:1.2},{input_tokens:0,output_tokens:0,input_per_m:0,output_per_m:0,per_call_fee:.002}],free_stages:[{input_tokens:5000,output_tokens:1000,input_per_m:.1,output_per_m:.5}]}
assert.deepEqual(both,example[1])
const [s]=run(both)
assert.equal(s.total_cost,7.3)
assert.equal(s.free_runs_each_cap,16)
assert.equal(s.minimum_price_usd,29.2)
assert.equal(s.meets_target,false)
assert.equal(run({...both,free_runs:16})[0].meets_target,true)
assert.equal(run({...both,free_runs:17})[0].meets_target,false)
for(const invalid of [[],{}, {...both,price:-1},{...both,price:true},{...both,target_pct:100},{...both,stages:[]},{...both,notes:"unexpected"},{...example[2],tickets:1.3},{...example[2],resolved_pct:130}])assert.notEqual(invoke(invalid).status,0)
console.log(checks,'web parity cases, two workflow tiers, threshold tests and invalid input handling passed')
