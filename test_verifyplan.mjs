import {verifyPlan} from './verify-plan.js';
import {handoff20} from './hedge.js';
import assert from 'node:assert/strict';
let count=0;
for(const batch of [1,4,12,31,500])for(const deadline of [1,15,45,1440])for(const delay of [0,25,75])for(const k of [0,1,batch])for(const t of [0,deadline-1,deadline]){
 const inputs={a:2,b:4,x:2,y:3,delay};
 const handoff=handoff20(inputs,batch,deadline,k,t),p={inputs,batch,deadline,handoff};
 const check=verifyPlan(p);assert(check.verified);
 handoff.A.onTime++;
 assert(!verifyPlan(p).verified);count++
}
console.log(count,'plans and deliberately altered branch results verified')
