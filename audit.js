import {hedge} from './hedge.js';
// Only information available at dispatch. No current delay, affected desk or original assignment.
export function precommit({a,b,x,y,batch,deadline},cap){
 const known={a,b,x,y,desk:'A',delay:0};
 const normal=allocate(known,batch,deadline).baseline.best;
 const fixed=hedge({...known,delay:cap},batch,deadline,normal.toA).protected;
 return {normalA:normal.toA,fixedA:fixed.toA,cap}
}
import {allocate} from './surge.js';
export const header='ahead_a,ahead_b,minutes_a,minutes_b,delayed_desk,delay_min,batch,deadline_min,sent_a';
export function replay(text,observe){
 const rows=text.trim().split(/\r?\n/);
 if(rows.shift()!==header||!rows.length||rows.length>500)throw Error('Use the sample header and 1–500 data rows.');
 const history=[];let learned=0,wins=0,losses=0;
 let cap=0,blind=0,normal=0,better=0,worse=0,overruns=0;
 let calls=0,prior=0,possible=0,changed=0;
 const plans=rows.map((row,i)=>{
  const fields=row.split(',');
  if(fields.length!==9||fields.some((v,j)=>j===4?!/^[AB]$/.test(v):!/^\d{1,4}$/.test(v)))throw Error('Invalid fields at row '+(i+2));
  const [a,b,x,y,desk,delay,batch,deadline,sent]=fields.map((v,j)=>j===4?v:Number(v));
  let best,decision;
  try{decision=precommit({a,b,x,y,batch,deadline},cap);best=allocate({a,b,x,y,desk,delay},batch,deadline).stress.best;if(sent>batch)throw Error()}
  catch{throw Error('Check bounds at row '+(i+2))}
  const slots=(n,waiting,mins,d)=>Math.min(n,Math.max(0,Math.floor((deadline-(desk===d?delay:0))/mins)-waiting));
  const before=slots(sent,a,x,'A')+slots(batch-sent,b,y,'B');
  const actual=i=>slots(i,a,x,'A')+slots(batch-i,b,y,'B');
  if(typeof observe==='function')observe({a,b,x,y,deadline,desk,delay,actual});
  const fixed=actual(decision.fixedA),plain=actual(decision.normalA);
  const predictedA=learnSplit({a,b,x,y,batch,deadline},history,decision.fixedA);
  const learnedHits=actual(predictedA);
  learned+=learnedHits;wins+=Number(learnedHits>fixed);losses+=Number(learnedHits<fixed);
  history.push([desk,delay]);
  blind+=fixed;normal+=plain;better+=Number(fixed>before);worse+=Number(fixed<before);
  overruns+=Number(delay>cap);cap=Math.max(cap,delay);
  calls+=batch;prior+=before;possible+=best.onTime;
  if(before<best.onTime)changed++;
  return {row:i+2,predictedA,learnedHits,batch,before,after:best.onTime,sendA:best.toA,sendB:best.toB,gain:best.onTime-before,cap:decision.cap,normalA:decision.normalA,plain,fixedA:decision.fixedA,fixed,delta:fixed-before}
 });
 return {summary:{learned,wins,losses,shifts:plans.length,calls,prior,normal,blind,better,worse,overruns,net:blind-prior,possible,hindsightGap:possible-blind,improvement:possible-prior,improvedShifts:changed,unavoidableLate:calls-possible},plans}
}
let current=null;
export function readAudit(){
 return current&&document.getElementById('consent').checked?{ok:true,simulation:true,...current.summary}:{ok:false,reason:'No shared audit. Ask the visitor to load a file and allow totals.'}
}
export function storeAudit(value){current=value}

// Empirical risk minimization. Only completed shifts enter the training window.
// Each past shock is replayed against today's queue. Prefer the robust split on ties.
export function learnSplit(d,history,fallback){
 const recent=history.slice(-20);
 if(!recent.length)return fallback;
 const caps=recent.map(([desk,lag])=>[
  Math.max(0,Math.floor((d.deadline-(desk==='A'?lag:0))/d.x)-d.a),
  Math.max(0,Math.floor((d.deadline-(desk==='B'?lag:0))/d.y)-d.b)
 ]);
 let best=-1,pick=fallback;
 for(let i=0;i<=d.batch;i++){
  let total=0;
  for(const [a,b] of caps)total+=Math.min(i,a)+Math.min(d.batch-i,b);
  if(total>best||total===best&&Math.abs(i-fallback)<Math.abs(pick-fallback)){best=total;pick=i}
 }
 return pick
}
