// The same allocation must be used in both worlds. A smaller delay cannot
// reduce the number of completions, so endpoint checks cover the interval.
export function hedge(d,n,deadline,forecast,p=50){
 const capacity=(waiting,service,lag)=>Math.max(0,Math.floor((deadline-lag)/service)-waiting);
 const caps=[0,d.delay].map(lag=>[capacity(d.a,d.x,lag),capacity(d.b,d.y,lag)]);
 function score(i){
  const j=n-i;
  const onTime=(u,v)=>Math.min(i,u)+Math.min(j,v);
  const A=onTime(caps[1][0],caps[0][1]),B=onTime(caps[0][0],caps[1][1]);
  const baseline=onTime(...caps[0]);
  const last=Math.max(i?(d.a+i)*d.x:0,j?(d.b+j)*d.y:0)+d.delay;
  return {toA:i,toB:j,A,B,baseline,floor:Math.min(A,B),last}
 }
 let best=score(0);
 for(let i=1;i<=n;i++){
  const c=score(i);
  if(c.floor>best.floor||c.floor===best.floor&&(c.baseline>best.baseline||
   c.baseline===best.baseline&&(c.last<best.last||c.last===best.last&&Math.abs(c.toA-forecast)<Math.abs(best.toA-forecast))))best=c
 }
 const original=score(forecast);
 // p is a user assumption, expressed in integer percentage points.
 const weighted=c=>c[d.desk]*p+c[d.desk==='A'?'B':'A']*(100-p);
 const preferred=(a,b)=>a.floor>b.floor||a.floor===b.floor&&a.last<b.last;
 const better=(a,b)=>weighted(a)>weighted(b)||weighted(a)===weighted(b)&&preferred(a,b);
 const options=Array.from({length:n+1},(_,i)=>score(i));
 let pick=options[0];
 for(const c of options)if(better(c,pick))pick=c;
 // Intersection of pairwise half-lines in the two-scenario model.
 let low=0,high=100;
 const other=d.desk==='A'?'B':'A';
 for(const c of options){
  const start=pick[other]-c[other],slope=pick[d.desk]-c[d.desk]-start;
  if(slope>0)low=Math.max(low,Math.ceil(-100*start/slope));
  if(slope<0)high=Math.min(high,Math.floor(-100*start/slope))
 }
 const sensitivity={assumedPercent:p,forecastDesk:d.desk,otherDesk:other,split:pick,
  expected:weighted(pick)/100,originalExpected:weighted(original)/100,protectedExpected:weighted(best)/100,
  optimalPercentInclusive:[low,high],
  model:'User assumption. Exactly one desk experiences the full delay. Expected counts can be fractional. Interval includes tied optima.'};
 return {sensitivity,forecast:original,protected:best,gain:best.floor-original.floor,assumption:'At most one desk delayed, by zero to the stated cap. Fixed service times. Counts are estimates.'}
}

// Minimize the worst final completion time for a fixed, precommitted assignment.
// A single delayed busy desk can always be the one that finishes last.
export function recovery(d,n,deadline){
 let best;
 for(let i=0;i<=n;i++){
  const finishA=i?(d.a+i)*d.x:0,finishB=i<n?(d.b+n-i)*d.y:0;
  const nominal=Math.max(finishA,finishB);
  if(!best||nominal<best.nominal||nominal===best.nominal&&Math.abs(2*i-n)<Math.abs(2*best.toA-n))
    best={toA:i,toB:n-i,nominal};
 }
 const target=best.nominal+d.delay;
 return {...best,target,extra:Math.max(0,target-deadline),
  tolerableDelay:best.nominal>deadline?null:deadline-best.nominal};
}

// Two-stage robust assignment. Before service starts, the actual delayed
// desk becomes known and at most k assignments can be changed at no time cost.
// At target t, i calls assigned to A can cover t iff t <= capA+capB and
// t-capB <= i <= n-t+capA. Expand both intervals by k before intersecting.
export function contingency(d,n,deadline,forecast,k){
 const cap=(q,m,lag)=>Math.max(0,Math.floor((deadline-lag)/m)-q);
 const worlds=['A','B'].map(side=>({
  side,a:cap(d.a,d.x,side==='A'?d.delay:0),b:cap(d.b,d.y,side==='B'?d.delay:0)
 }));
 const ceiling=Math.min(n,...worlds.map(w=>w.a+w.b));
 const a=Math.min(...worlds.map(w=>w.a)),b=Math.min(...worlds.map(w=>w.b));
 const minimumMoves=Math.max(0,ceiling-Math.floor((n+a+b)/2));
 const floor=Math.min(ceiling,Math.floor((n+a+b)/2)+k);
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
 const start=clamp(forecast,Math.max(0,floor-b-k),Math.min(n,n-floor+a+k));
 const result={budget:k,minimumMoves,ceiling,floor,toA:start,toB:n-start,
  assumption:'Full delay known before service. Reassign up to budget calls instantly. Fixed rates. Simulation only.'};
 for(const w of worlds){
  const current=Math.min(start,w.a)+Math.min(n-start,w.b);
  const best=Math.min(n,w.a+w.b,current+k);
  const end=clamp(start,best-w.b,n-best+w.a);
  result[w.side]={changeA:end-start,toA:end,toB:n-end,onTime:best,late:n-best}
 }
 return result
}

// Waiting calls and retained work start immediately. Moved calls arrive in
// parallel after t minutes, behind retained work. No service is preempted.
export function handoff20(d,n,deadline,budget,minutes){
 const capacity=(q,m,lag)=>Math.max(0,Math.floor((deadline-lag)/m)-q);
 const worlds=['A','B'].map(s=>[capacity(d.a,d.x,s==='A'?d.delay:0),capacity(d.b,d.y,s==='B'?d.delay:0)]);
 function solve(t,k){
  const reachA=Math.floor((deadline-t)/d.x),reachB=Math.floor((deadline-t)/d.y);
  function branch(i,[a,b]){
   const j=n-i;
   const toB=Math.max(0,Math.min(i-a,b-j,k,reachB));
   const toA=Math.max(0,Math.min(j-b,a-i,k,reachA));
   const move=toA-toB;
   return {toA:i+move,toB:j-move,changeA:move,onTime:Math.min(i,a)+Math.min(j,b)+Math.abs(move)}
  }
  let best=null;
  for(let i=0;i<=n;i++){
   const A=branch(i,worlds[0]),B=branch(i,worlds[1]);
   const floor=Math.min(A.onTime,B.onTime),moves=Math.max(Math.abs(A.changeA),Math.abs(B.changeA)),sum=A.onTime+B.onTime;
   if(!best||floor>best.floor||floor===best.floor&&(sum>best.sum||sum===best.sum&&(moves<best.moves||moves===best.moves&&Math.abs(n-2*i)<Math.abs(n-2*best.toA))))
    best={floor,moves,sum,toA:i,toB:n-i,A,B}
  }
  return best
 }
 const fixed=solve(0,0).floor,instant=solve(0,budget).floor;
 let lo=0,hi=deadline;
 if(instant>fixed){
  while(lo<hi){
   const mid=Math.ceil((lo+hi)/2);
   if(solve(mid,budget).floor>=instant)lo=mid;else hi=mid-1
  }
 }
 const t=Math.min(deadline,minutes);
 return {...solve(t,budget),minutes:t,instant,fixed,budget,latest:instant===fixed?null:lo,
  assumption:'Delay known before service. Parallel transfers arrive after the selected minutes, behind retained work. Two fixed-rate desks. Simulation only.'}
}
