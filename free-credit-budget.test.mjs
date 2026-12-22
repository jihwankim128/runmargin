import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compareCredits} from './free-credit-budget.mjs'
import {readFileSync} from 'node:fs'

const guide = readFileSync(new URL('./free-credit-budget.md',import.meta.url),'utf8')
const offerRows = guide.split('\n').filter(line => /^\| (Three|Four) credits/.test(line))
const samples = compareCredits()

test('published table matches fully and partly used signup grants', () => {
  assert.deepEqual(samples.map(r=>[r.credits,r.consumedPct,r.trialCost,r.trialSpend,r.net,r.breakEven,r.match]),[
    [3,100,.400,400,24.5,48,50],[4,80,.424,424,.5,50,53],[4,100,.520,520,-95.5,62,65],
  ])
  assert.equal(offerRows.length,samples.length)
  samples.forEach((row,i) => {
    const values = offerRows[i].split('|').slice(2,-1).map(s=>s.trim())
    assert.deepEqual(values,['$'+row.trialCost.toFixed(3),'$'+row.trialSpend,
      (row.net<0?'−':'+')+'$'+Math.abs(row.net).toFixed(2),String(row.breakEven),String(row.match)])
  })
})

test('one fewer payment misses each target, in integer cents', () => {
  for(const row of samples){
    const consumed = 1000 * row.credits * row.consumedPct/100
    const netCents = n => n * (999-150) - (1000*4 + consumed*12)
    for (const [buyers,goal] of [[row.breakEven,0],[row.match,2450]]){
      assert(netCents(buyers-1)<goal)
      assert(netCents(buyers)>=goal)
    }
    if(consumed===4000) assert.deepEqual([62,64,65].map(netCents),[638,2336,3185])
  }
})
