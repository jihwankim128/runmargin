import {estimate,initial,pack,scenarios,valid,keys} from './support.ts'
import {parseArgs} from 'node:util'
const {values}=parseArgs({options:Object.fromEntries(keys.map(key=>[key,{type:'string'}]))})
const plan={...initial}
for (const [key,value] of Object.entries(values)){
  if(!/^(?:\d+\.?\d*|\.\d+)$/.test(value)||!valid(key,Number(value)))throw new Error('Check --'+key+' against the limits in support.ts')
  plan[key]=Number(value)
}
const cost=n=>n==null?'n/a':'$'+n.toFixed(3)
const pct=n=>n==null?'n/a':n.toFixed(2)+'%'
console.log('Expected monthly volume',plan.tickets,' | price',cost(plan.price),' | target',pct(plan.target))
console.table(scenarios(plan).map(r=>({resolution:pct(r.rate),handoffs:+r.escalated.toFixed(3),costPerResolution:cost(r.unit),margin:pct(r.margin),priceFloor:cost(r.requiredPrice)})))
console.log('Minimum AI resolution rate:',pct(estimate(plan).requiredRate))
console.log('The following link contains your inputs. Only share it with intended recipients.')
console.log('https://runmargin.minihippo9.chatgpt.site/support?src=github#'+pack(plan))
