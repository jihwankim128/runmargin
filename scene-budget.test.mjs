import test from 'node:test'
import assert from 'node:assert/strict'
import {sceneBudget,example} from './scene-budget.mjs'
const at=(opts={})=>sceneBudget({...example,...opts})

test('20 credits cover five clean frames but no paid redraw',()=>{
  const r=at()
  assert.equal(r.firstPassCredits,19)
  assert.equal(r.completeCredits,31)
  assert.equal(r.extraCreditsNeeded,11)
  assert.equal(r.completeRenders,9)
  assert.deepEqual(r.atCap,{renders:5,creditsLeft:1,usableFrames:3,complete:false,costUSD:null,costPerUsableUSD:null})
  assert.equal(r.completeUSD,null)
  assert.equal(at({fixes:0}).atCap.usableFrames,5)
})
test('one extra credit unlocks nothing, two unlock one more attempt',()=>{
  assert.equal(at({credits:21}).capacity,5)
  assert.equal(at({credits:22}).capacity,6)
  assert.equal(at({credits:22}).atCap.usableFrames,3)
  assert.equal(at({credits:25}).atCap.usableFrames,4)
  assert.equal(at({credits:30}).atCap.complete,false)
  assert.equal(at({credits:31}).atCap.complete,true)
})
test('conversion to dollars requires both explicit cost components',()=>{
  const p={setupUSD:0.02,renderUSD:0.05}
  assert.equal(at(p).completeUSD,0.47)
  assert.equal(at(p).firstPassUSD,0.27)
  assert.equal(at(p).atCap.costPerUsableUSD,0.09)
  assert.equal(at({...p,credits:31}).atCap.costPerUsableUSD,0.094)
  assert.equal(at({...p,fixes:5}).atCap.costPerUsableUSD,null)
  assert.equal(at({...p,credits:3}).atCap.costUSD,0)
  assert.equal(at({credits:3}).atCap.costUSD,null)
  assert.equal(at({...p,credits:16}).atCap.usableFrames,null)
  for(const invalid of [{setupUSD:1},{renderUSD:-1},{shots:0},{frameCredits:0},{fixes:6},{redrawsPerFix:0},{credits:20.4},{quality:'high'}])
    assert.throws(()=>at(invalid))
})
test('a three-frame preview can reserve one correction per difficult shot',()=>{
  const r=at({shots:3,redrawsPerFix:1})
  assert.equal(r.atCap.usableFrames,3)
  assert.equal(r.completeCredits,19)
  assert.equal(r.atCap.complete,true)
})
test('every cap conserves credits and usable frames stay in range',()=>{
  for(let credits=0;credits<=60;credits++)for(let shots=1;shots<=8;shots++)
    for(let fixes=0;fixes<=shots;fixes++)for(let redrawsPerFix=1;redrawsPerFix<=3;redrawsPerFix++){
      const {atCap:c,completeCredits,extraCreditsNeeded}=at({credits,shots,fixes,redrawsPerFix})
      assert.equal(c.complete,credits>=completeCredits)
      assert.equal(credits+extraCreditsNeeded,Math.max(credits,completeCredits))
      assert.equal(c.creditsLeft+(credits>=4?4:0)+c.renders*3,credits)
      if(c.usableFrames!==null)assert.ok(c.usableFrames>=0&&c.usableFrames<=shots)
      if(c.complete)assert.equal(c.usableFrames,shots)
    }
})
