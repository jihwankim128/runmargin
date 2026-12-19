import {estimate,initial,pack,unpack,scenarios,valid} from "./support.ts"
import assert from 'node:assert/strict'
const r=estimate(initial);
assert.equal(r.requiredRate,50.4);
assert.equal(r.requiredPrice,.75);
assert.equal(r.unit,.225);
assert.equal(r.contribution,4590);
assert.deepEqual(scenarios(initial).map(x=>[x.rate,x.requiredPrice,x.margin.toFixed(2),x.expense]),[[45,1.17,"64.65",1575],[60,.75,"77.27",1350],[75,.5,"84.85",1125]]);
assert.equal(estimate({...initial,rate:0}).requiredPrice,null);
assert.equal(estimate({...initial,price:0}).margin,null);
assert.equal(estimate({...initial,price:0}).requiredRate,null);
assert.equal(estimate({...initial,fixed:11000}).requiredRate,null);
assert.deepEqual(unpack(pack(initial)),initial);
assert.deepEqual(unpack('#s1,0,100,0,0,0,0,100'),initial);
assert(!valid('tickets',0));assert(!valid('rate',100.1));
let i=0;
for(const rate of [0,0.1,2,29.9,45,60,90,100])for(const price of [0,.01,.1,.99,1,3,9])for(const perTry of [0,.0001,.035,1])for(const target of [0,50,70,90,99.9])for(const handoff of [0,.15,2])for(const fixed of [0,400]){
 const p={...initial,rate,price,perTry,target,handoff,fixed},c=estimate(p);
 if(c.requiredPrice!==null){
  assert(estimate({...p,price:c.requiredPrice}).meets);
  assert(!estimate({...p,price:+(c.requiredPrice-.01).toFixed(2)}).meets)
 }
 if(c.requiredRate===null)assert(!estimate({...p,rate:100}).meets);
 else{
  assert(estimate({...p,rate:c.requiredRate}).meets);
  assert(!estimate({...p,rate:+(c.requiredRate-.1).toFixed(1)}).meets,JSON.stringify({p,c}));
 }
 i++
}
console.log(i,'support pricing scenarios passed')
