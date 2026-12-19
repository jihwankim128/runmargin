export const initial={tickets:10000,rate:60,price:0.99,perTry:0.035,handoff:0.15,fixed:400,target:70};
export type Inputs=typeof initial;
export const keys=Object.keys(initial) as (keyof Inputs)[];
export const limits:Record<keyof Inputs,[number,number,number]>={
 tickets:[1,10000000,0],rate:[0,100,1],price:[0,1000,2],perTry:[0,1000,5],
 handoff:[0,1000,4],fixed:[0,10000000,2],target:[0,99.9,1]
};
export function valid(k:keyof Inputs,n:number) {
 const [lo,hi,places]=limits[k];
 return Number.isFinite(n)&&n>=lo&&n<=hi&&+n.toFixed(places)===n
}
export function unpack(h:string){
 const [version,...values]=h.replace(/^#/,"").split(",");
 if(version!=="s1"||values.length!==keys.length||values.some((s,i)=>!s||!valid(keys[i],Number(s))))return {...initial};
 return Object.fromEntries(keys.map((k,i)=>[k,Number(values[i])])) as Inputs;
}
export const pack=(p:Inputs)=>"s1,"+keys.map(k=>p[k]).join(",");
// Only resolved tickets generate revenue. Every incoming ticket uses AI once or more.
export function estimate(p:Inputs){
 const n=p.tickets, resolved=n*p.rate/100, escalated=n*(100-p.rate)/100;
 const revenue=resolved*p.price, ai=n*p.perTry, labor=escalated*p.handoff;
 const expense=ai+labor+p.fixed, contribution=revenue-expense;
 // Work in units of 0.00001 USD and tenths of a percent, preserving exact limits.
 const asInt=(v:number,factor:number)=>BigInt(Math.round(v*factor));
 const k=BigInt(1000),count=BigInt(n),q=asInt(p.rate,10),room=k-asInt(p.target,10);
 const attempt=asInt(p.perTry,100000),handoff=asInt(p.handoff,100000);
 const price=asInt(p.price,100000),fixed=asInt(p.fixed,100000);
 const base=count*(attempt+handoff)+fixed;
 const total=k*base-count*q*handoff;
 const denominator=count*(price*room+k*handoff);
 const ceil=(a:bigint,b:bigint)=>Number((a+b-BigInt(1))/b);
 const requiredPrice=!q?null:Math.max(1,ceil(total,count*q*room))/100;
 const requiredRate=!price||k*base>denominator?null:Math.max(1,ceil(k*k*base,denominator))/10;
 const unit=resolved?expense/resolved:null;
 const margin=revenue?100*contribution/revenue:null;
 const meets=margin!==null&&total*k<=count*q*price*room;
 return {resolved,escalated,revenue,ai,labor,expense,contribution,unit,requiredPrice,requiredRate,margin,meets};
}
export function scenarios(p:Inputs){
 return [...new Set([Math.max(0,p.rate-15),p.rate,Math.min(100,p.rate+15)])].map(rate=>({rate,...estimate({...p,rate})}));
}
