// The CLI reads just one aggregate on stdin. Only the optional SDK helper
// uses a client, provided by the calling application.
import {pathToFileURL} from 'node:url'
import {base, bounds, calculate, prices} from './engine.ts'

export const examplePlan = Object.freeze({
  completed:230, price:19, target:70, paid:150, people:8, fixed:1.20
})
export const exampleMetrics = {data:[{sum_totalCost:3.68,count_count:320}]}

const shape = (value, fields) => value !== null && typeof value === 'object' &&
  !Array.isArray(value) && Object.keys(value).length === fields.length &&
  fields.every(k=>Object.hasOwn(value,k))
const positiveInt = n => Number.isSafeInteger(n) && n > 0

function checkPlan(plan){
  if(!shape(plan,Object.keys(examplePlan)) || !positiveInt(plan.completed))
    throw Error('Supply a complete plan and a positive count of completed tasks.')
  for (const key of ['price','target','paid','people','fixed']){
    const [low,high,places]=bounds[key]
    const n=plan[key]
    if(!Number.isFinite(n) || n<low || n>high || n!==Number(n.toFixed(places)) ||
       (key==='people' && n===0)) throw Error('Check the plan field '+key+'.')
  }
}

// Preserve a decimal string through division, including sub-microdollar
// totals. Round the unit cost up exactly once to RunMargin's precision.
function unitMicros(raw, count){
  const value=typeof raw==='number'?String(raw):raw
  const match=typeof value==='string' && value.length<=64 &&
    /^(0|[1-9][0-9]*)(?:\.([0-9]+))?(?:[eE]([+-]?[0-9]{1,3}))?$/.exec(value)
  if(!match) throw Error('Expected a positive USD total. Check cost tracking.')
  const fraction=match[2] || ''
  const exponent=6+Number(match[3] || '0')-fraction.length
  const top=BigInt(match[1]+fraction)*10n**BigInt(Math.max(exponent,0))
  const bottom=BigInt(count)*10n**BigInt(Math.max(-exponent,0))
  const cost=(top+bottom-1n)/bottom
  if(cost<=0n || cost>1000000000n) throw Error('Check cost coverage and units. Expected up to $1,000 per unit.')
  return cost
}

function marginAt({price,target,paid,people,fixed},unit,free){
  return free<0?null:calculate({...base,price,target,paid,people,fixed,free,model:prices.length,
    input:0,output:0,attempts:1,tools:unit,cin:0,cout:0}).margin
}

function compareRate(plan, micros){
  const {price,target,paid,people,fixed}=plan
  const unit=Number(micros)/1e6
  // Price and fixed cost use cents, target uses tenths of a percent.
  const room=BigInt(Math.round(price*100)) * BigInt(1000-Math.round(target*10))*10n
    - BigInt(Math.round(fixed*100))*10000n - BigInt(paid)*micros
  const hundredths=BigInt(Math.round(people*100))
  const quota=room<0n?-1:Number(room*100n/(hundredths*micros))
  return {unit,quota,marginAtQuota:marginAt(plan,unit,quota),
    marginAtNext:quota<0?null:marginAt(plan,unit,quota+1)}
}

export function compareBudget(response,plan){
  checkPlan(plan)
  if(!shape(response,['data']) || !Array.isArray(response.data) || response.data.length!==1 ||
    !shape(response.data[0],['sum_totalCost','count_count']))
    throw Error('Use one ungrouped row with sum_totalCost and count_count only.')
  const {sum_totalCost,count_count}=response.data[0]
  const observations=typeof count_count==='string' && /^[1-9][0-9]{0,15}$/.test(count_count)?
    Number(count_count):count_count
  if(!positiveInt(observations))throw Error('Check observation count and coverage.')
  const perTask=compareRate(plan,unitMicros(sum_totalCost,plan.completed))
  const perObservation=compareRate(plan,unitMicros(sum_totalCost,observations))
  const marginIfUsingObservationQuota=marginAt(plan,perTask.unit,perObservation.quota)
  return {perTask,perObservation,marginIfUsingObservationQuota}
}

export function metricsQuery(window){
  if(!shape(window,['fromTimestamp','toTimestamp','environment']))
    throw Error('Provide a UTC window and an environment.')
  const {fromTimestamp,toTimestamp,environment}=window
  const utc=s=>typeof s==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s) &&
    Number.isFinite(Date.parse(s)) && new Date(s).toISOString()===s
  if(!utc(fromTimestamp)||!utc(toTimestamp)||fromTimestamp>=toTimestamp||
    typeof environment!=='string'||!environment.trim()||environment.length>128)
    throw Error('Use ascending ISO UTC timestamps with milliseconds and a valid environment.')
  return {view:'observations',dimensions:[],metrics:[
    {measure:'totalCost',aggregation:'sum'},{measure:'count',aggregation:'count'}
  ],filters:[{column:'environment',operator:'=',type:'string',value:environment}],
  fromTimestamp,toTimestamp}
}

export async function budgetFromLangfuse(client,window,plan){
  checkPlan(plan)
  const query=JSON.stringify(metricsQuery(window))
  let response
  try{response=await client.api.metrics.metrics({query},{maxRetries:0})}
  catch{throw Error('Metrics request failed. Check API access, time window and SDK version.')}
  return compareBudget(response,plan)
}

async function main(){
  const args=process.argv.slice(2)
  const demo=args.length===1&&args[0]==='--demo'
  let payload
  if(demo)payload={metrics:exampleMetrics,plan:examplePlan}
  else {
    if(args.length||process.stdin.isTTY)throw Error('Run with --demo or pipe JSON with metrics and plan.')
    let json=''
    process.stdin.setEncoding('utf8')
    for await(const part of process.stdin){
      if(json.length+part.length>16384)throw Error('Input too large. Use a single aggregate.')
      json+=part
    }
    try{payload=JSON.parse(json)}catch{throw Error('Expected valid JSON.')}
    if(!shape(payload,['metrics','plan'])) throw Error('Send only metrics and plan.')
  }
  const result=compareBudget(payload.metrics,payload.plan)
  console.log(JSON.stringify({demo,...result},null,2))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  main().catch(e=>{console.error(e.message);process.exitCode=1})
