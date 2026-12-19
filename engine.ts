// Standard rates, USD per million text tokens, checked 19 Dec 2026 UTC.
export const prices=[
 {name:"GPT-6.2 Sol",provider:"OpenAI",input:2,output:10},
 {name:"GPT-6 Luna",provider:"OpenAI",input:0.1,output:0.5},
 {name:"GPT-6.1 Terra",provider:"OpenAI",input:1,output:5},
 {name:"GPT-6.3 Astra",provider:"OpenAI",input:8,output:40},
 {name:"Claude Haiku 5.5",provider:"Anthropic",input:0.1,output:0.5},
 {name:"Claude Sonnet 5.5",provider:"Anthropic",input:2,output:10},
 {name:"Claude Opus 5.5",provider:"Anthropic",input:4,output:20},
 {name:"Gemini 3.5 Flash-Lite",provider:"Google",input:0.3,output:2.5},
 {name:"Gemini Carbon",provider:"Google",input:4,output:20}
];
export const base={price:19,target:70,paid:150,people:8,free:10,fixed:1.2,model:0,input:4000,output:800,attempts:1,tools:0,cin:2,cout:10};
export type Plan=typeof base;
export const fields=Object.keys(base) as (keyof Plan)[];
export const bounds:Record<keyof Plan,[number,number,number]>={
 price:[0.01,100000,2],target:[0,99,1],paid:[0,1000000,0],people:[0,100000,2],free:[0,100000,0],
 fixed:[0,100000,2],model:[0,prices.length,0],input:[0,100000,0],output:[0,100000,0],
 attempts:[1,100,2],tools:[0,1000,6],cin:[0,10000,4],cout:[0,10000,4]
};
export function normalize(k:keyof Plan,n:number){
 const [lo,hi,d]=bounds[k];
 return Number.isFinite(n)?+Math.min(hi,Math.max(lo,n)).toFixed(d):base[k];
}
export function restore(hash:string){
 const [v,...values]=hash.replace(/^#/,"").split(",");
 if(v!=="v1"||values.length!==fields.length||values.some(x=>x===""||!Number.isFinite(+x)))return {...base};
 return Object.fromEntries(fields.map((k,i)=>[k,normalize(k,+values[i])])) as Plan;
}
export const encode=(p:Plan)=>"v1,"+fields.map(k=>p[k]).join(",");
const floorSafe=(budget:number,cost:number)=>budget< -1e-9?-1:cost===0?Infinity:Math.floor(Math.max(0,budget)/cost+1e-9);
export function calculate(p:Plan){
 const spec=prices[p.model]??{input:p.cin,output:p.cout,name:"Custom",provider:"Custom"};
 const unit=p.attempts*(p.input*spec.input+p.output*spec.output)/1e6+p.tools;
 const paidCost=p.paid*unit, freeCost=p.people*p.free*unit, total=paidCost+freeCost+p.fixed;
 const margin=(1-total/p.price)*100;
 const room=p.price*(1-p.target/100)-p.fixed;
 const freeBudget=room-paidCost;
 return {spec,unit,paidCost,freeCost,total,margin,net:p.price-total,
  onTarget:margin>=p.target-1e-9, maxFree:floorSafe(freeBudget,p.free*unit),
  quota:floorSafe(freeBudget,p.people*unit),maxPaid:floorSafe(room-freeCost,unit),
  minPrice:Math.ceil((total/(1-p.target/100))*100-1e-9)/100};
}
