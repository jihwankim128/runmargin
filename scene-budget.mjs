// Offline estimate for a fixed-quality storyboard trial. All first drafts
// come before redraws. Finish each correction before starting the next.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export const example = {
  credits:20, setupCredits:4, frameCredits:3, shots:5, fixes:2, redrawsPerFix:2,
  setupUSD:null, renderUSD:null
}

export function sceneBudget(inputs) {
  if(!inputs || typeof inputs!=='object' || Array.isArray(inputs) ||
     Object.keys(inputs).some(k=>!Object.hasOwn(example,k))) throw Error('Use only the documented scenario fields.')
  const {credits,setupCredits,frameCredits,shots,fixes,redrawsPerFix,setupUSD=null,renderUSD=null}=inputs
  for (const [k,n] of Object.entries({credits,setupCredits,frameCredits,shots,fixes,redrawsPerFix})) {
    if(!Number.isSafeInteger(n)||n<0||n>100000) throw Error('Expected a whole number from 0 to 100000 for '+k)
  }
  if(!shots||!frameCredits||fixes>shots||(fixes>0&&!redrawsPerFix))
    throw Error('Check the shot count, credits per frame and required corrections.')
  const priced=setupUSD!==null||renderUSD!==null
  if(priced&&![setupUSD,renderUSD].every(n=>Number.isFinite(n)&&n>=0&&n<=100000))
    throw Error('Supply both nonnegative USD costs or omit both.')
  const capacity=Math.max(0,Math.floor((credits-setupCredits)/frameCredits))
  const firstPass=setupCredits+shots*frameCredits
  const desired=shots+fixes*redrawsPerFix
  const required=setupCredits+desired*frameCredits
  const used=Math.min(desired,capacity)
  const canStart=credits>=setupCredits
  const usedCredits=canStart?setupCredits+used*frameCredits:0
  const solved=redrawsPerFix?Math.floor(Math.max(0,used-shots)/redrawsPerFix):0
  // If the cap stops drafting, the order of difficult shots is unknown.
  const usable=used>=shots?shots-fixes+solved:null
  const cost=renders=>priced?Number((setupUSD+renders*renderUSD).toFixed(9)):null
  const billed=!priced?null:canStart?cost(used):0
  return {
    capacity,firstPassCredits:firstPass,completeCredits:required,
    extraCreditsNeeded:Math.max(0,required-credits),
    atCap:{renders:used,creditsLeft:credits-usedCredits,usableFrames:usable,
      complete:used===desired,costUSD:billed,
      costPerUsableUSD:priced&&usable?Number((billed/usable).toFixed(9)):null},
    firstPassUSD:cost(shots),completeUSD:cost(desired),completeRenders:desired
  }
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const input=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):example
    console.log(JSON.stringify(sceneBudget(input),null,2))
  }catch{console.error('Check the local JSON file and input rules in scene-budget.md.'); process.exitCode=1}
}
