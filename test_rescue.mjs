import assert from 'node:assert/strict';
import {contingency} from './hedge.js';
let cases=0;
for(let n=1;n<=10;n++)for(let a=0;a<4;a++)for(let b=0;b<4;b++)
for(const delay of [0,4,12,24])for(const deadline of [1,9,15,28]){
 const d={a,b,x:2,y:3,delay};
 const scores=['A','B'].map(side=>Array.from({length:n+1},(_,i)=>{
  let hits=0;
  for(let j=1;j<=n;j++){
   const t=j<=i?(a+j)*2+(side==='A'?delay:0):(b+j-i)*3+(side==='B'?delay:0);
   hits+=Number(t<=deadline)
  }
  return hits
 }));
 const oracle=Array.from({length:n+1},(_,k)=>Math.max(...scores[0].map((_,i)=>
  Math.min(...scores.map(row=>Math.max(...row.slice(Math.max(0,i-k),i+k+1)))))));
 for(let k=0;k<=n;k++){
  const r=contingency(d,n,deadline,n,k);
  assert.equal(r.floor,oracle[k]);assert.equal(r.minimumMoves,oracle.indexOf(oracle[n]));
  assert.equal(Math.min(r.A.onTime,r.B.onTime),r.floor);
  for(const [s,row] of [[r.A,scores[0]],[r.B,scores[1]]]){
   assert.equal(s.toA+s.toB,n);assert.equal(row[s.toA],s.onTime);
   assert.ok(Math.abs(s.toA-r.toA)<=k);
   assert.equal(Math.abs(s.changeA),s.onTime-row[r.toA])
  }
  cases++
 }
}
console.log(cases,'two-stage plans verified against exhaustive search')
