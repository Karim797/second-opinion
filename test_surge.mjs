import {allocate} from './surge.js';
import assert from 'node:assert/strict';
let count=0;
for(let a=0;a<5;a++)for(let b=0;b<5;b++)for(let x of [1,4,6])for(let y of [1,3,7])for(let batch of [1,3,10,25])for(let deadline of [1,10,40])for(let desk of ['A','B']){
 const inputs={a,b,x,y,desk,delay:9};
 const plan=allocate(inputs,batch,deadline);
 for(const key of ['baseline','stress']){
 const lag=key==='stress'?9:0;
 const slots=[];
 for(let i=1;i<=batch;i++)slots.push((a+i)*x+(desk==='A'?lag:0),(b+i)*y+(desk==='B'?lag:0));
 const expected=slots.sort((l,r)=>l-r).slice(0,batch);
 const s=plan[key].best;
 assert.equal(s.onTime,expected.filter(t=>t<=deadline).length);
 assert.equal(s.lastMinute,expected.at(-1));
 assert.equal(s.totalMinutes,expected.reduce((sum,t)=>sum+t,0));
 assert.equal(s.toA+s.toB,batch);count++
 }
}
console.log(count,'comparisons passed');
console.log(allocate({a:2,b:4,x:4,y:3,desk:'A',delay:5},12,30).stress);
