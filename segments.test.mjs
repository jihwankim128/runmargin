import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext, Script } from "node:vm"

const html = readFileSync(new URL("./plan-margin.html",import.meta.url),"utf8")
const script = id => html.split('<script id="'+id+'">')[1].split("</script>")[0]
const {parseField,segment,combine,percent,dollars,perOutput} = runInNewContext(
  script("math")+"\n;({parseField,segment,combine,percent,dollars,perOutput})"
)
const base = {accounts:10n,price:1900n,ai:25000n,other:1000n,outputs:5000n}
const calc = (overrides = {}, target = 7000n) => segment({...base,...overrides},target)
test("example exposes a loss while revenue-weighted margin meets target",() => {
 const regular = calc({accounts:90n,ai:18000n,other:9000n,outputs:9000n})
 const heavy = calc()
 const total = combine(regular,heavy,7000n)
 assert.equal(regular.net,144000n)
 assert.equal(percent(regular),"84.2%")
 assert.equal(regular.unit,.02)
 assert.equal(regular.floor,1000n)
 assert.equal(regular.quota,235n)
 assert.equal(dollars(heavy.net),"−$70")
 assert.equal(percent(heavy),"−36.8%")
 assert.equal(perOutput(heavy.unit),"$0.05")
 assert.equal(dollars(heavy.floor),"$86.67")
 assert.equal(heavy.quota,94n)
 assert.equal(heavy.meets,false)
 assert.equal(total.meets,true)
 assert.equal(total.net,137000n)
 assert.equal(percent(total),"72.1%")
})
test("combination weights by revenue across different prices",() => {
 const a = calc({accounts:1n,price:1000n,ai:0n,other:0n})
 const b = calc({accounts:1n,price:9000n,ai:9000n,other:0n})
 assert.equal(percent(combine(a,b,7000n)),"10.0%")
})
test("the displayed minimum is sufficient and one cent less fails",() => {
 for(const target of [0n,2555n,7000n,9999n]) {
  const {floor} = calc({},target)
  assert.equal(calc({price:floor},target).meets,true)
  assert.equal(calc({price:floor-1n},target).meets,false)
 }
})
test("exact boundaries and fractional outputs round conservatively",() => {
 assert.equal(calc({ai:4700n}).meets,true)
 assert.equal(calc({ai:4700n}).floor,1900n)
 assert.equal(calc({ai:4701n}).meets,false)
 assert.equal(calc({ai:25001n}).quota,93n)
 assert.equal(calc({other:5700n}).quota,0n)
 assert.equal(calc({other:5701n}).quota,null)
 assert.match(calc({other:5701n}).reason,/exceed/)
})
test("avoid inventing output costs or quotas when there is no observation",() => {
 const none = calc({outputs:0n})
 assert.equal(none.unit,null)
 assert.equal(none.quota,null)
 assert.equal(none.floor,8667n)
 assert.equal(perOutput(none.unit),"Unknown")
 assert.equal(calc({ai:0n}).quota,null)
 assert.equal(calc({ai:0n,other:0n}).floor,1n)
 assert.equal(calc({},null).floor,null)
 assert.equal(calc({},null).quota,null)
 assert.equal(perOutput(0.00000001),"< $0.000001")
})
test("parse counts, dollars, and targets without implicit zero or truncation",() => {
 for (const key of ["price","accounts","ai","outputs","other","target"])
  for (const raw of [""," ","-1","NaN","Infinity","1e2","1.001","a"])
   assert.equal(parseField(key,raw),null)
 for (const key of ["price","accounts"]) assert.equal(parseField(key,"0"),null)
 for (const key of ["accounts","outputs"]) assert.equal(parseField(key,"1.5"),null)
 assert.equal(parseField("price",".01"),1n)
 assert.equal(parseField("ai","1.2"),120n)
 assert.equal(parseField("other","0"),0n)
 assert.equal(parseField("target","99.99"),9999n)
 assert.equal(parseField("target","100"),null)
})
test("offline document contains two explicit outgoing links and no network code",() => {
 new Script(script("interface"))
 assert.deepEqual([...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]),[
  "https://runmargin.minihippo9.chatgpt.site/?src=segments#review",
  "https://runmargin.minihippo9.chatgpt.site/review-sample.pdf"
 ])
 assert.doesNotMatch(html,/\bsrc=("|')|\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|url\(/)
})
