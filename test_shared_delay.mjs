import assert from 'node:assert/strict';
import {handoff20} from './hedge.js';
import {sharedDelay26,sharedScenario26} from './shared-delay.js';
// Independent discrete event simulation, all splits and all delay pairs
// da + db <= total (including the interior, not just the boundary).
function brute(p,T=p.deadline){
 const {inputs:d,batch:n,handoff:h}=p;
 function result(start,end,da,db){
  let done=0;
  for(const [q,s,lag,init,final] of [[d.a,d.x,da,start,end],[d.b,d.y,db,n-start,n-end]]){
   let time=q*s+lag;
   for(let i=0;i<final;i++){
    if(i===init)time=Math.max(time,h.minutes);
    time+=s;if(time<=T)done++;
   }
  }
  return done
 }
 function count(i,da,db){
  let best=0;
  for(let end=Math.max(0,i-h.budget);end<=Math.min(n,i+h.budget);end++)best=Math.max(best,result(i,end,da,db));
  return best
 }
 const floors=[];
 for(let i=0;i<=n;i++){
  let f=n;for(let da=0;da<=d.delay;da++)for(let db=0;db<=d.delay-da;db++)f=Math.min(f,count(i,da,db));
  floors.push(f)
 }
 return {floor:Math.max(...floors),floors,count}
}
let count=0;
for(const batch of [1,4,8])for(const deadline of [5,12,21])for(const delay of [0,1,6,11])for(const k of [0,1,batch])for(const t of [0,deadline-1,deadline]){
 const inputs={a:2,b:1,x:2,y:3,delay},handoff=handoff20(inputs,batch,deadline,k,t),p={inputs,batch,deadline,handoff};
 const r=sharedDelay26(p),b=brute(p);
 assert(r.verified);assert.equal(r.best.floor,b.floor);assert.equal(r.edge.floor,b.floors[handoff.toA]);
 assert.equal(r.best.floor,b.floors[r.best.toA]);assert(r.best.floor<=r.ceiling);
 for(let da=0;da<=delay;da++){
  const x=sharedScenario26(p,r,da);
  assert.equal(x.edge.onTime,b.count(r.edge.toA,da,delay-da));
  assert.equal(x.robust.onTime,b.count(r.best.toA,da,delay-da))
 }
 if(r.target!==null){
  assert.equal(brute(p,r.target).floor,batch);
  if(r.target>deadline)assert(brute(p,r.target-1).floor<batch)
 }
 const misses=Array.from({length:delay+1},(_,a)=>batch-b.count(r.best.toA,a,delay-a));
 assert.equal(r.exposure.missed,misses.filter(Boolean).length);
 assert.equal(r.exposure.peak,Math.max(...misses));
 for(const bin of r.exposure.bins)assert.equal(misses[bin.at],Math.max(...misses.slice(bin.from,bin.to+1)));
 const f=r.fixedDeadline;
 assert.equal(f.accepted+f.overflow,batch);
 assert.equal(f.toA+f.toB,f.accepted);
 for(let n=1;n<=batch;n++){
  const answer=brute({...p,batch:n});
  assert.equal(answer.floor===n,n<=f.accepted);
  if(n===f.accepted){
   assert.equal(answer.floors[f.toA],n);
   assert.deepEqual(f.rangeA,[answer.floors.indexOf(n),answer.floors.lastIndexOf(n)])
  }
 }
 count++
}
const inputs={a:0,b:0,x:3,y:3,delay:24},batch=12,deadline=30, handoff=handoff20(inputs,batch,deadline,4,3);
const p={inputs,batch,deadline,handoff},r=sharedDelay26(p);
assert.equal(r.edgeGuarantee,12);assert.equal(r.best.floor,11);assert.equal(r.ceiling,11);assert.equal(r.target,31);
assert.equal(r.best.worst.delayA,1);assert.equal(r.best.worst.delayB,23);assert.equal(brute(p).floor,11);
assert.equal(brute(p,31).floor,12);
console.log(count,'shared-delay plans checked against independent event simulation; endpoint 12, joint delay 11, +1 min restores 12');
for(const delay of [25,26,60,99,720,1440]){
 const inputs={a:4,b:7,x:2,y:5,delay},batch=500,deadline=900;
 const p={inputs,batch,deadline,handoff:handoff20(inputs,batch,deadline,75,25)};
 const r=sharedDelay26(p),bins=r.exposure.bins;
 assert(bins.length<=25);let pos=0,missed=0;
 for(const bin of bins){
  assert.equal(bin.from,pos);let worst=0;
  for(;pos<=bin.to;pos++){
   const loss=batch-sharedScenario26(p,r,pos).robust.onTime;
   if(loss)missed++;
   worst=Math.max(worst,loss)
  }
  assert.equal(worst,bin.late);
  assert.equal(batch-sharedScenario26(p,r,bin.at).robust.onTime,worst)
 }
 assert.equal(pos,delay+1);assert.equal(missed,r.exposure.missed);
}
console.log('6 grouped maps checked through 1441 distributions')
