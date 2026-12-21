import {hedge} from './hedge.js';
import assert from 'node:assert/strict';
let count=0;
for(const desk of ['A','B'])for(const n of [1,5,12,29])for(const deadline of [1,12,45,100])for(const delay of [0,5,25,100])for(const a of [0,2,14]){
 const d={a,b:4,x:2,y:3,delay,desk};
 function countCalls(i,late){
  let hits=0;
  for(let j=1;j<=i;j++)hits+=Number((a+j)*2+(late==='A'?delay:0)<=deadline);
  for(let j=1;j<=n-i;j++)hits+=Number((4+j)*3+(late==='B'?delay:0)<=deadline);
  return hits;
 }
 const scores=Array.from({length:n+1},(_,i)=>{
  const A=countCalls(i,'A'),B=countCalls(i,'B');
  return Array.from({length:101},(_,p)=>desk==='A'?A*p+B*(100-p):A*(100-p)+B*p)
 });
 const opt=scores[0].map((_,k)=>Math.max(...scores.map(v=>v[k])));
 for(let p=0;p<=100;p++){
  const s=hedge(d,n,deadline,0,p).sensitivity;
  assert.equal(s.expected,opt[p]/100);
  const values=scores[s.split.toA];
  const valid=values.map((v,i)=>v===opt[i]);
  assert(valid[p]);assert.deepEqual(s.optimalPercentInclusive,[valid.indexOf(true),valid.lastIndexOf(true)]);count++
 }
}
console.log(count,'weighted splits and inclusive ranges passed');
