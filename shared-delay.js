// A total incident-minute budget may be split across both desks.
// Integer delays. Any interior point da+db<D is dominated by at least one
// boundary point; with fixed retained work and parallel transfers, less delay
// cannot make any feasible allocation worse.
function check(p){
 const {inputs:d,batch:n,deadline:T,handoff:h}=p;
 if(!d||!h||![d.a,d.b,d.x,d.y,d.delay,n,T,h.budget,h.minutes,h.toA].every(Number.isSafeInteger)||
   d.a<0||d.b<0||d.a>999||d.b>999||d.x<1||d.y<1||d.x>120||d.y>120||d.delay<0||d.delay>1440||
   n<1||n>500||T<1||T>1440||h.budget<0||h.budget>n||h.minutes<0||h.minutes>T||h.toA<0||h.toA>n)
  throw Error('Invalid simulation parameters');
}
function caps(d,T,da,db){
 return [Math.max(0,Math.floor((T-da)/d.x)-d.a),Math.max(0,Math.floor((T-db)/d.y)-d.b)]
}
function outcome(n,i,a,b,k,reachA,reachB){
 const j=n-i;
 const moveA=Math.max(0,Math.min(j-b,a-i,k,reachA));
 const moveB=Math.max(0,Math.min(i-a,b-j,k,reachB));
 const changeA=moveA-moveB;
 return {onTime:Math.min(i,a)+Math.min(j,b)+Math.abs(changeA),changeA,toA:i+changeA,toB:j-changeA}
}
function solve(d,n,T,k,t,edgeStart){
 const reachA=Math.floor((T-t)/d.x),reachB=Math.floor((T-t)/d.y);
 const worlds=Array.from({length:d.delay+1},(_,da)=>caps(d,T,da,d.delay-da));
 let ceiling=n;
 for(const [a,b] of worlds)ceiling=Math.min(ceiling,a+b);
 const score=i=>{
  let floor=n,sum=0,worst=null;
  for(let da=0;da<worlds.length;da++){
   const [a,b]=worlds[da],j=n-i;
   const moveA=Math.max(0,Math.min(j-b,a-i,k,reachA)),moveB=Math.max(0,Math.min(i-a,b-j,k,reachB));
   const onTime=Math.min(i,a)+Math.min(j,b)+moveA+moveB;
   sum+=onTime;
   // Allocate proof objects only when the current worst witness changes.
   if(onTime<floor||worst===null||onTime===floor&&(worst.delayA===0||worst.delayB===0)&&da>0&&da<d.delay){
    floor=onTime;worst={delayA:da,delayB:d.delay-da,capacityA:a,capacityB:b,onTime,
      changeA:moveA-moveB,toA:i+moveA-moveB,toB:j-moveA+moveB}
   }
  }
  return {toA:i,toB:n-i,floor,sum,worst}
 };
 const edge=score(edgeStart);
 let best=edge;
 for(let i=0;i<=n;i++)if(i!==edgeStart){
  const r=score(i);
  if(r.floor>best.floor||r.floor===best.floor&&(r.sum>best.sum||
    r.sum===best.sum&&Math.abs(i-edgeStart)<Math.abs(best.toA-edgeStart)))best=r
 }
 return {edge,best,ceiling,distributions:worlds.length,checked:worlds.length*(n+1)}
}
// For full coverage, each scenario gives an interval of feasible initial A
// assignments: final A must be in [n-capB, capA], then expand by permitted
// moves in each direction (including service slots after the arrival time).
// Intersect those intervals. This removes the start-split scan from the
// minimum-deadline binary search without relying on the chosen witness.
function feasibleStart(d,n,T,k,t){
 const moveA=Math.min(k,Math.floor((T-t)/d.x)),moveB=Math.min(k,Math.floor((T-t)/d.y));
 let low=0,high=n;
 for(let da=0;da<=d.delay;da++){
  const [a,b]=caps(d,T,da,d.delay-da);
  const finalLow=Math.max(0,n-b),finalHigh=Math.min(n,a);
  if(finalLow>finalHigh)return null;
  low=Math.max(low,finalLow-moveA);high=Math.min(high,finalHigh+moveB);
  if(low>high)return null
 }
 return {low,high}
}
function canCoverAll(...args){return feasibleStart(...args)!==null}
// Removing one call from a feasible plan preserves feasibility. Search the
// largest admissible subset without extending the service deadline.
function fixedDeadline(d,n,T,k,t){
 let lo=0,hi=n;
 while(lo<hi){
  const mid=Math.ceil((lo+hi)/2);
  if(canCoverAll(d,mid,T,k,t))lo=mid;else hi=mid-1
 }
 const {low,high}=feasibleStart(d,lo,T,k,t);
 const toA=Math.min(high,Math.max(low,Math.floor(lo/2)));
 return {accepted:lo,overflow:n-lo,toA,toB:lo-toA,deadline:T,
  transferLimit:Math.min(k,lo),arrival:t,rangeA:[low,high]}
}
// Independent discrete-time scorer: enumerate every feasible final split and
// simulate retained/arriving calls with a separate service-slot expression.
function verifyWitness(p,start,w){
 const {inputs:d,batch:n,deadline:T,handoff:h}=p;
 function completions(initial,final,waiting,service,delay){
  const kept=Math.min(initial,final),open=waiting*service+delay;
  const retained=Math.min(kept,Math.max(0,Math.floor((T-open)/service)));
  const transfer=Math.min(final-kept,Math.max(0,Math.floor((T-Math.max(open+kept*service,h.minutes))/service)));
  return retained+transfer
 }
 let best=-1,chosen=-1;
 for(let end=Math.max(0,start-h.budget);end<=Math.min(n,start+h.budget);end++){
  const count=completions(start,end,d.a,d.x,w.delayA)+completions(n-start,n-end,d.b,d.y,w.delayB);
  best=Math.max(best,count);if(end===w.toA)chosen=count
 }
 return best===w.onTime&&chosen===w.onTime&&w.toB===n-w.toA&&w.changeA===w.toA-start
}
// Count exact failures across all boundary distributions. Counts are not probabilities.
export function exposure28(p,review){
 check(p);
 if(!review.verified)return null;
 const bins=[],d=p.inputs.delay,size=Math.ceil((d+1)/25);
 let missed=0,peak=0,first=null;
 for(let a=0;a<=d;a++){
  const x=sharedScenario26(p,review,a),late=p.batch-x.robust.onTime;
  if(a%size===0)bins.push({from:a,to:a,at:a,late:0});
  const bin=bins.at(-1);bin.to=a;
  if(late>bin.late){bin.late=late;bin.at=a}
  if(late){missed++;first??=a}
  peak=Math.max(peak,late)
 }
 return {missed,total:d+1,peak,first,bins}
}
export function sharedDelay26(p){
 check(p);
 const {inputs:d,batch:n,deadline:T,handoff:h}=p;
 const r=solve(d,n,T,h.budget,h.minutes,h.toA);
 const verified=verifyWitness(p,r.edge.toA,r.edge.worst)&&verifyWitness(p,r.best.toA,r.best.worst)&&
  canCoverAll(d,n,T,h.budget,h.minutes)===(r.best.floor===n);
 let target=null;
 if(r.best.floor===n)target=T;
 else if(T<1440&&canCoverAll(d,n,1440,h.budget,h.minutes)){
  let lo=T+1,hi=1440;
  while(lo<hi){const mid=Math.floor((lo+hi)/2);if(canCoverAll(d,n,mid,h.budget,h.minutes))hi=mid;else lo=mid+1}
  target=lo
 }
 const review={...r,verified,fixedDeadline:verified?fixedDeadline(d,n,T,h.budget,h.minutes):null,edgeGuarantee:h.floor,target,extra:target===null?null:target-T,
  delayBudget:d.delay,deadline:T,batch:n,moveLimit:h.budget,arrival:h.minutes,
  assumption:'Synthetic whole-minute delay allocations with delay A + delay B <= incident budget; known before service; parallel transfers arrive at the given time. Tie-break uses sum, not probabilities.'}
 review.exposure=exposure28(p,review);
 return review
}
export function sharedScenario26(p,review,da){
 check(p);
 const d=p.inputs,h=p.handoff,n=p.batch,T=p.deadline;
 if(!review.verified||!Number.isInteger(da)||da<0||da>d.delay)throw Error('Invalid shared-delay scenario');
 const [a,b]=caps(d,T,da,d.delay-da),ra=Math.floor((T-h.minutes)/d.x),rb=Math.floor((T-h.minutes)/d.y);
 return {delayA:da,delayB:d.delay-da,edge:outcome(n,review.edge.toA,a,b,h.budget,ra,rb),robust:outcome(n,review.best.toA,a,b,h.budget,ra,rb)}
}
