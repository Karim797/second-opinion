// Constant service times, one FIFO worker per desk. All new calls arrive at t=0.
export function allocate({a,b,x,y,desk,delay},batch,deadline,observe=null){
 if(![a,b,x,y,delay,batch,deadline].every(Number.isSafeInteger)||a<0||b<0||a>999||b>999||x<1||y<1||x>120||y>120||!['A','B'].includes(desk)||delay<0||delay>1440||batch<1||batch>500||deadline<1||deadline>1440)throw Error('Invalid scenario');
 function solve(lag,collect=false){
  const A=a*x+(desk==='A'?lag:0),B=b*y+(desk==='B'?lag:0);
  function split(i){
   const j=batch-i;
   const onTime=Math.min(i,Math.max(0,Math.floor((deadline-A)/x)))+Math.min(j,Math.max(0,Math.floor((deadline-B)/y)));
   return {toA:i,toB:j,onTime,late:batch-onTime,lastMinute:Math.max(i?A+i*x:0,j?B+j*y:0),totalMinutes:i*A+x*i*(i+1)/2+j*B+y*j*(j+1)/2}
  }
  let best=split(0);if(collect)observe(best);
  for(let i=1;i<=batch;i++){
   const s=split(i);if(collect)observe(s);
   if(s.late<best.late||s.late===best.late&&(s.lastMinute<best.lastMinute||s.lastMinute===best.lastMinute&&s.totalMinutes<best.totalMinutes))best=s
  }
  const even=split(Math.ceil(batch/2));
  return {best,even,extraOnTime:best.onTime-even.onTime,minutesSaved:even.lastMinute-best.lastMinute}
 }
 return {batch,deadline,baseline:solve(0),stress:solve(delay,typeof observe==="function")}
}
