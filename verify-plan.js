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

// The optimized cutoff is a separate claim. Recompute guarantees independently
// at the proposed boundary and one minute beyond, using the exhaustive scorer.
export function verifyPlan(p){
 const h=p.handoff,t=h.latest;
 // Reject impossible transfer constraints before enumerating splits.
 if(!Number.isInteger(h.minutes)||h.minutes<0||h.minutes>p.deadline||
    !Number.isInteger(h.budget)||h.budget<0||h.budget>p.batch)
  return {verified:false,checked:0,outcomes:[],ties:0};
 const result=verifyAt(p);
 const floorAt=(minutes,budget=h.budget)=>verifyAt({...p,handoff:{...h,minutes,budget}}).best;
 const instant=floorAt(0),fixed=floorAt(0,0);
 const valid=Number.isInteger(t)&&t>=0&&t<p.deadline;
 const before=valid?floorAt(t):null,after=valid?floorAt(t+1):null;
 result.boundary={minute:t,before,after,instant,fixed};
 result.verified=result.verified&&h.sum===h.A.onTime+h.B.onTime&&
  h.moves===Math.max(Math.abs(h.A.changeA),Math.abs(h.B.changeA))&&
  h.instant===instant&&h.fixed===fixed&&
  (t===null?instant===fixed:valid&&instant>fixed&&before===instant&&after<instant);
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
