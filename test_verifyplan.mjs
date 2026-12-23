import {verifyPlan,nearestStart} from './verify-plan.js';
import {handoff20} from './hedge.js';
import assert from 'node:assert/strict';
let count=0;
for(const batch of [1,4,12,31,500])for(const deadline of [1,15,45,1440])for(const delay of [0,25,75])for(const k of [0,1,batch])for(const t of [0,deadline-1,deadline]){
 const inputs={a:2,b:4,x:2,y:3,delay};
 const handoff=handoff20(inputs,batch,deadline,k,t),p={inputs,batch,deadline,handoff};
 const check=verifyPlan(p);assert(check.verified);
 if(batch<=31){
  const wrong=handoff.latest===null?0:handoff.latest+1;
  assert(!verifyPlan({...p,handoff:{...handoff,latest:wrong}}).verified)
 }
 const opt=check.outcomes.filter(x=>x.floor===check.best);
 for(const x of check.outcomes){
  const fix=nearestStart(check,x.start);
  assert.equal(fix.gain,check.best-x.floor);
  assert.equal(fix.targetA+fix.targetB,batch);
  assert.equal(Math.abs(fix.changeA),Math.min(...opt.map(o=>Math.abs(o.start-x.start))));
  assert.equal(check.outcomes[fix.targetA].floor,check.best)
 }
 handoff.A.onTime++;
 assert(!nearestStart(verifyPlan(p),0).verified);
 assert(!verifyPlan(p).verified);count++
}
console.log(count,'plans and deliberately altered branch results verified')

{
 const inputs={a:2,b:4,x:2,y:3,delay:25};
 const handoff=handoff20(inputs,12,45,1,3);
 for(const patch of [{minutes:-1},{minutes:46},{minutes:0.5},{budget:-1},{budget:13},{budget:1.5},{sum:999},{moves:999}]){
  const check=verifyPlan({inputs,batch:12,deadline:45,handoff:{...handoff,...patch}});
  assert.equal(check.verified,false);
  assert.equal(nearestStart(check,0).verified,false)
 }
}
