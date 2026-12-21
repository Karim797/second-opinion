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
