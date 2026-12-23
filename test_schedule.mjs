import assert from 'node:assert/strict';
import {handoff20} from './hedge.js';
import {verifyPlan} from './verify-plan.js';
let n=0;
for(const batch of [1,4,12,31,500])for(const deadline of [1,15,45,1440])for(const delay of [0,25,75])for(const k of [0,1,batch])for(const t of [0,deadline-1,deadline]){
 const inputs={a:2,b:4,x:2,y:3,delay};
 const handoff=handoff20(inputs,batch,deadline,k,t),p={inputs,batch,deadline,handoff};
 const check=verifyPlan(p);
 assert(check.verified);
 assert.equal(check.schedule.deadline,deadline);
 for(const branch of check.schedule.branches){
  const expected=handoff[branch.delayed];
  assert.equal(branch.onTime,expected.onTime);
  assert.equal(branch.onTime+branch.late,batch);
  assert.equal(branch.desks.reduce((s,d)=>s+d.initial,0),batch);
  assert.equal(branch.desks.reduce((s,d)=>s+d.final,0),batch);
  assert.equal(branch.desks.reduce((s,d)=>s+d.transferredIn,0),Math.abs(expected.changeA));
  for(const d of branch.desks){
   assert.equal(d.onTime+d.late,d.final);
   assert.equal(d.retained+d.transferredIn,d.final);
   assert.equal(d.retained+d.transferredOut,d.initial);
   assert(d.lastOnTime===null||d.lastOnTime<=deadline);
   assert.equal(Boolean(d.firstLate),Boolean(d.late));
   if(d.firstLate)assert(d.firstLate.minute>deadline);
   if(d.transferFinish!==null)assert(d.transferFinish>=handoff.minutes+(d.desk==='A'?inputs.x:inputs.y))
  }
 }
 n++
}
const inputs={a:2,b:4,x:2,y:3,delay:25},batch=12,deadline=45;
const at=t=>verifyPlan({inputs,batch,deadline,handoff:handoff20(inputs,batch,deadline,1,t)});
assert.deepEqual(at(42).schedule.branches.map(b=>b.onTime),[12,12]);
const failed=at(43).schedule.branches.find(b=>b.late);
assert.equal(failed.delayed,'B');
assert.equal(failed.desks.find(d=>d.late).firstLate.minute,46);
const p={inputs,batch,deadline,handoff:handoff20(inputs,batch,deadline,1,42)};
p.handoff.B.onTime--;
assert(!verifyPlan(p).schedule);
console.log(n,'verified synthetic completion schedules; minute 42: 12/12; minute 43: first late call at 46');
