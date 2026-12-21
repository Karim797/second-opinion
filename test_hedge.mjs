import assert from 'node:assert/strict';
import {hedge} from './hedge.js';
import {allocate} from './surge.js';
let cases=0;
for(let x of [1,2,5])for(let y of [1,3,6])for(let a of [0,2,5])for(let b of [0,1,4])for(let n of [1,5,12])for(let deadline of [2,10,24])for(let delay of [0,3,8])for(let desk of ['A','B']){
 let d={a,b,x,y,desk,delay},f=allocate(d,n,deadline).stress.best.toA;
 let result=hedge(d,n,deadline,f),oracle=[];
 for(let i=0;i<=n;i++){
  let min=n;
  for(let lag=0;lag<=delay;lag++)for(let side of ['A','B']){
   let made=0;
   for(let j=0;j<n;j++)made+=Number((j<i?(a+j+1)*x+(side==='A'?lag:0):(b+j-i+1)*y+(side==='B'?lag:0))<=deadline);
   min=Math.min(min,made)
  }
  oracle.push(min)
 }
 assert.equal(result.protected.floor,Math.max(...oracle));
 assert.equal(result.protected.floor,oracle[result.protected.toA]);
 assert.equal(result.forecast.floor,oracle[f]);cases++
}
console.log(cases,'worst-case plans verified');
