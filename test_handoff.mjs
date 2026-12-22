import {handoff20} from './hedge.js';
import assert from 'node:assert/strict';
let count=0;
for(let n=1;n<=8;n++)for(const k of [0,1,3,n])for(const a of [0,2,5])for(const b of [0,3])for(const delay of [0,7,18]){
 const d={a,b,x:2,y:3,delay},end=21,limit=Math.min(n,k);
 const run=(start,finish,s,t)=>{
  let done=0;
  for(const side of ['A','B']){
   const init=side==='A'?start:n-start,final=side==='A'?finish:n-finish;
   const m=side==='A'?2:3;
   let at=(side==='A'?a:b)*m+(side===s?delay:0);
   for(let i=0;i<final;i++){
    if(i===init)at=Math.max(at,t);
    at+=m;done+=Number(at<=end)
   }
  }
  return done
 };
 let latest=null,first;
 for(let t=0;t<=end;t++){
  let best=0;
  for(let i=0;i<=n;i++){
   const outcomes=['A','B'].map(s=>{
    let hits=0;
    for(let j=Math.max(0,i-limit);j<=Math.min(n,i+limit);j++)hits=Math.max(hits,run(i,j,s,t));
    return hits
   });
   best=Math.max(best,Math.min(...outcomes))
  }
  const r=handoff20(d,n,end,limit,t);
  assert.equal(r.floor,best);
  for(const side of ['A','B']){
   assert.equal(run(r.toA,r[side].toA,side,t),r[side].onTime);
   assert(Math.abs(r[side].changeA)<=limit)
  }
  if(!t)first=r;
  if(best===first.floor&&best>first.fixed)latest=t;
  count++
 }
 assert.equal(first.latest,latest)
}
console.log(count,'handoff schedules verified by independent queue simulation')
