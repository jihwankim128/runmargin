// Optional integration check. Use a throwaway folder with @langfuse/client
// installed. The real client talks only to a local mock, never a live project.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {LangfuseClient} from '@langfuse/client'
import {budgetFromLangfuse,examplePlan} from './langfuse-limit.mjs'

const period = {fromTimestamp:'2026-11-01T00:00:00.000Z',toTimestamp:'2026-11-30T23:59:59.999Z',environment:'production'}
// Each finished task uses either one or two observations.
// Abandoned attempts still cost money but never reach a customer.
const jobs=[
  ...Array(180).fill({observations:1,completed:true}),
  ...Array(50).fill({observations:2,completed:true}),
  ...Array(40).fill({observations:1,completed:false})
]
const completed=jobs.filter(job=>job.completed).length
const count=jobs.reduce((sum,job)=>sum+job.observations,0)
const aggregate={sum_totalCost:count*11500/1e6,count_count:count}
const requests=[]
const server=createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1')
  requests.push({method:req.method,path:url.pathname,query:url.searchParams.get('query')})
  res.writeHead(200,{'content-type':'application/json'})
  res.end(JSON.stringify({data:[aggregate]}))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
try{
  const client=new LangfuseClient({
    baseUrl:'http://127.0.0.1:'+server.address().port,
    publicKey:'offline-example',secretKey:'offline-example'
  })
  const result=await budgetFromLangfuse(client,period,{...examplePlan,completed})
  assert.equal(requests.length,1)
  const [request]=requests
  assert.equal(request.method,'GET')
  assert.equal(request.path,'/api/public/v2/metrics')
  assert.deepEqual(JSON.parse(request.query),{
    view:'observations',dimensions:[],
    metrics:[{measure:'totalCost',aggregation:'sum'},{measure:'count',aggregation:'count'}],
    filters:[{column:'environment',operator:'=',type:'string',value:'production'}],
    fromTimestamp:period.fromTimestamp,toTimestamp:period.toTimestamp
  })
  assert.equal(completed,230)
  assert.deepEqual(aggregate,{sum_totalCost:3.68,count_count:320})
  assert.equal(result.perTask.quota,16)
  assert.equal(result.perObservation.quota,30)
  console.log('Local SDK check passed. 320 observations, 230 completed tasks, $3.68.')
}finally{
  server.close()
  server.closeAllConnections()
}
