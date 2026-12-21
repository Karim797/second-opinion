import {recovery} from './hedge.js';
import assert from 'node:assert/strict';
let count=0;
for(const a of [0,2,99])for(const b of [0,4,80])for(const x of [1,2,50])for(const y of [1,3,120])for(const delay of [0,25,1440])for(const n of [1,2,12,500])for(const deadline of [1,45,1440]){
 const result=recovery({a,b,x,y,delay},n,deadline);
 const slots=[];
 for(let i=1;i<=n;i++)slots.push((a+i)*x,(b+i)*y);
 const min=slots.sort((u,v)=>u-v)[n-1];
 assert.equal(result.target,min+delay);
 assert.equal(result.tolerableDelay,min>deadline?null:deadline-min);
 assert.equal(result.toA+result.toB,n);
 for(const side of ['A','B']){
  if(result.toA)assert((a+result.toA)*x+(side==='A'?delay:0)<=result.target);
  if(result.toB)assert((b+result.toB)*y+(side==='B'?delay:0)<=result.target);
 }
 count++;
}
console.log(count,'recovery scenarios passed');
console.log(recovery({a:2,b:4,x:2,y:3,delay:25},12,45))
