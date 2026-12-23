// Exhaustive second implementation. Every feasible final split is scored
// from its retained and transferred work, independently of the optimizer.
function verifyAt(p){
 const {inputs:d,batch:n,deadline:T,handoff:r}=p;
 let checked=0,best=-1,ties=0,valid=true;
 const outcomes=[];
 for(let start=0;start<=n;start++){
  const counts=[];
  for(const side of ['A','B']){
   const openA=d.a*d.x+(side==='A'?d.delay:0),openB=d.b*d.y+(side==='B'?d.delay:0);
   function completed(initial,final,open,service){
    const kept=Math.min(initial,final);
    const done=Math.min(kept,Math.max(0,Math.floor((T-open)/service)));
    const arrival=Math.max(open+kept*service,r.minutes);
    return done+Math.min(final-kept,Math.max(0,Math.floor((T-arrival)/service)))
   }
   let max=-1,found=false;
   for(let end=Math.max(0,start-r.budget);end<=Math.min(n,start+r.budget);end++){
    const done=completed(start,end,openA,d.x)+completed(n-start,n-end,openB,d.y);
    checked++;max=Math.max(max,done);
    if(start===r.toA&&end===r[side].toA){
     found=done===r[side].onTime&&end-start===r[side].changeA&&n-end===r[side].toB
    }
   }
   if(start===r.toA&&(!found||max!==r[side].onTime))valid=false;
   counts.push(max)
  }
  const floor=Math.min(...counts);
  if(floor>best){best=floor;ties=0}
  if(floor===best)ties++;
  outcomes.push({start,A:counts[0],B:counts[1],floor})
 }
 return {verified:valid&&best===r.floor&&outcomes[r.toA]?.floor===best&&r.toA+r.toB===n,best,ties,checked,outcomes}
}

// Build a concrete, synthetic service trace for the chosen branches.
// Step each retained call, then each arriving transfer, in FIFO order.
function replaySchedule(p){
 const {inputs:d,batch:n,deadline,handoff:h}=p;
 return ['A','B'].map(delayed=>{
  const desks=['A','B'].map(desk=>{
   const initial=desk==='A'?h.toA:h.toB,final=h[delayed][desk==='A'?'toA':'toB'];
   const kept=Math.min(initial,final),incoming=final-kept;
   const service=desk==='A'?d.x:d.y;
   const open=(desk==='A'?d.a:d.b)*service+(desk===delayed?d.delay:0);
   let clock=open,onTime=0,firstLate=null,lastOnTime=null,transferFinish=null;
   for(let i=0;i<final;i++){
    const moved=i>=kept;
    if(i===kept&&incoming)clock=Math.max(clock,h.minutes);
    clock+=service;
    if(moved)transferFinish=clock;
    if(clock<=deadline){onTime++;lastOnTime=clock}
    else if(!firstLate)firstLate={minute:clock,kind:moved?'transfer':'retained',minutesLate:clock-deadline};
   }
   return {desk,initial,final,retained:kept,transferredIn:incoming,transferredOut:initial-kept,
    availableAt:open,onTime,late:final-onTime,firstLate,lastOnTime,lastFinish:final?clock:null,transferFinish}
  });
  return {delayed,onTime:desks.reduce((s,d)=>s+d.onTime,0),late:desks.reduce((s,d)=>s+d.late,0),desks}
 })
}

// The optimized cutoff is a separate claim. Recompute guarantees independently
// at the proposed boundary and one minute beyond, using the exhaustive scorer.
export function verifyPlan(p){
 const h=p.handoff,t=h.latest;
 // Reject impossible transfer constraints before enumerating splits.
 if(!Number.isInteger(h.minutes)||h.minutes<0||h.minutes>p.deadline||
    !Number.isInteger(h.budget)||h.budget<0||h.budget>p.batch)
  return {verified:false,checked:0,outcomes:[],ties:0};
 const result=verifyAt(p);
 // Each distinct time/budget pair needs at most one exhaustive pass.
 const floors=new Map([[h.minutes+':'+h.budget,result.best]]);
 const floorAt=(minutes,budget=h.budget)=>{
  const key=minutes+':'+budget;
  if(!floors.has(key))floors.set(key,verifyAt({...p,handoff:{...h,minutes,budget}}).best);
  return floors.get(key)
 };
 const instant=floorAt(0),fixed=floorAt(0,0);
 const valid=Number.isInteger(t)&&t>=0&&t<p.deadline;
 const before=valid?floorAt(t):null,after=valid?floorAt(t+1):null;
 result.boundary={minute:t,before,after,instant,fixed};
 result.verified=result.verified&&h.sum===h.A.onTime+h.B.onTime&&
  h.moves===Math.max(Math.abs(h.A.changeA),Math.abs(h.B.changeA))&&
  h.instant===instant&&h.fixed===fixed&&
  (t===null?instant===fixed:valid&&instant>fixed&&before===instant&&after<instant);
 if(result.verified){
  const branches=replaySchedule(p);
  result.verified=branches.every(b=>b.onTime===h[b.delayed].onTime&&b.onTime+b.late===p.batch);
  if(result.verified)result.schedule={deadline:p.deadline,arrival:h.minutes,startA:h.toA,startB:h.toB,branches};
 }
 return result
}

// Change the initial assignment only. The later transfer budget stays fixed.
export function nearestStart(check,start){
 if(!check.verified||!Number.isInteger(start)||!check.outcomes[start])return {verified:false};
 const rows=check.outcomes,initial=rows[start];
 const target=rows.filter(o=>o.floor===check.best).reduce((a,b)=>
   Math.abs(b.start-start)<Math.abs(a.start-start)?b:a);
 return {verified:true,startA:start,startB:rows.length-1-start,currentFloor:initial.floor,
  targetA:target.start,targetB:rows.length-1-target.start,changeA:target.start-start,
  bestFloor:target.floor,gain:target.floor-initial.floor,checked:check.checked}
}
