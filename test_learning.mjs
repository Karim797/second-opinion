import {replay,header,learnSplit} from './audit.js';
import assert from 'node:assert/strict';
const row=(side,lag)=>'2,4,2,3,'+side+','+lag+',12,45,4';
let checks=0;
for(let n=0;n<=25;n++)for(let j=0;j<=10;j++){
 const history=Array.from({length:n},(_,i)=>[i%11<j?'A':'B',10+i%18]);
 const prefix=[header,...history.map(h=>row(...h))].join('\n');
 const pick=learnSplit({a:2,b:4,x:2,y:3,batch:12,deadline:45},history,6);
 const scores=Array.from({length:13},(_,a)=>history.slice(-20).reduce((s,[d,l])=>{
  for(let i=1;i<=12;i++)s+=Number((i<=a?(2+i)*2+(d==='A'?l:0):(4+i-a)*3+(d==='B'?l:0))<=45);
  return s
 },0));
 assert.equal(scores[pick],Math.max(...scores));
 const choices=['A','B'].map(d=>replay(prefix+'\n'+row(d,d==='A'?0:99)).plans.at(-1).predictedA);
 assert.equal(choices[0],choices[1]);checks++
}
console.log(checks,'history-only policy and leakage checks passed')
