// Node.js 22.14+ with --experimental-strip-types. All figures are illustrative.
import { estimate, initial, keys } from './trial.ts'
import { readFileSync } from 'node:fs'

try {
  if (process.argv.length > 3) throw new Error('Pass at most one JSON file, or - for stdin.')
  const file=process.argv[2]
  const plan=file ? JSON.parse(readFileSync(file==='-'?0:file,'utf8')) : initial
  if (!plan || typeof plan !== 'object' || Array.isArray(plan) ||
      Object.keys(plan).length!==keys.length || keys.some(k=>!Object.hasOwn(plan,k))) {
    throw new Error('Supply exactly these numeric fields: '+keys.join(', '))
  }
  estimate(plan)
  const variants=[
    ['Entered plan',plan],
    ['Half the trial cost',{...plan,trialCost:Number((plan.trialCost/2).toFixed(4))}],
    ['Twice the conversion',{...plan,conversion:Math.min(100,Number((plan.conversion*2).toFixed(2)))}]
  ]
  const scenarios=variants.map(([name,p])=>({name,plan:p,...estimate(p)}))
  console.log(JSON.stringify({firstMonthOnly:true,scenarios},null,2))
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Invalid JSON input.' : error.message)
  process.exitCode=1
}
