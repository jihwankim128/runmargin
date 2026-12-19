import {base,calculate,normalize,encode,restore,prices} from './engine.ts';
import assert from 'node:assert/strict';
assert.deepEqual(restore(encode(base)),base);
assert.deepEqual(restore('#fake'),base);
assert.equal(normalize('input',999999),100000);
assert.equal(normalize('price',0),0.01);
const c=calculate(base);
assert.equal(c.unit,.016); assert.equal(c.margin.toFixed(2),'74.32'); assert.equal(c.minPrice,16.27);
assert.equal(c.maxFree,13); assert.equal(c.quota,16);assert.equal(c.maxPaid,201);
assert.equal(calculate({...base,people:20}).quota,6);
assert.equal(calculate({...base,people:20}).margin.toFixed(2),'64.21');
assert.equal(calculate({...base,paid:300}).margin.toFixed(2),'61.68');
assert.equal(calculate({...base,paid:300}).maxFree,-1);
assert.equal(calculate({...base,free:0}).maxFree,Infinity);
assert.equal(calculate({...base,people:0}).quota,Infinity);
assert.equal(calculate({...base,model:prices.length,cin:0,cout:0,tools:.03}).unit,.03);
assert.equal(calculate({...base,attempts:1.5,tools:.001}).unit,.025);
let tested=0;
for(let model=0;model<=prices.length;model++)for(let paid=0;paid<=500;paid+=25)for(let target=0;target<100;target+=5){
const p={...base,model,paid,target}; const r=calculate(p);
for (const [k,cap] of [['people',r.maxFree],['free',r.quota],['paid',r.maxPaid]]){
 if(cap>=0) assert(calculate({...p,[k]:cap}).onTarget);
 assert(!calculate({...p,[k]:cap+1}).onTarget);tested++;
}
assert(calculate({...p,price:r.minPrice}).onTarget)
}
console.log(tested,'limit checks passed plus scenario, rounding, precision and URL tests')

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

function run(args, expectedStatus = 0) {
  const cli = fileURLToPath(new URL('./cli.mjs', import.meta.url));
  const task = spawnSync(process.execPath, ['--experimental-strip-types', cli, ...args], {
    encoding: 'utf8'
  });
  assert.equal(task.status, expectedStatus, task.stderr);
  return expectedStatus ? task.stderr : task.stdout;
}
const defaultQuote = run([]);
assert.match(defaultQuote, /74\.32%\s+met\s+16\s+\$16\.27/);
assert.match(run(['quote', '--model', 'Claude Sonnet 5.5', '--people', '20']), /64\.21%\s+missed\s+6/);
assert.match(run(['quote', '--people', '0']), /no cap/);
assert.match(run(['quote', '--paid', '300']), /infeasible/);
const comparison = run(['compare', '--people', '20', '--cin', '0.15', '--cout', '0.6']);
const links = comparison.match(/https:\/\/[^\s]+/g);
assert.equal(links.length, prices.length + 1);
for (const [model, link] of links.entries()) {
  const plan = { ...base, people: 20, model, cin: 0.15, cout: 0.6 };
  assert.equal(link, 'https://runmargin.minihippo9.chatgpt.site/?src=github#' + encode(plan));
  assert.deepEqual(restore(new URL(link).hash), plan);
}
for (const args of [
  ['--price', '0'], ['--paid', '0.5'], ['--people', 'NaN'], ['--model', 'unknown'],
  ['--cin', '0.15'], ['compare', '--model', 'Claude Sonnet 5.5'], ['--input', '100001']
]) assert.match(run(args, 1), /RunMargin/);
console.log('CLI examples, validation and scenario links passed');
