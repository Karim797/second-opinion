// Stateless plan verifier, shared read-only with any calling agent. No DOM, storage or network.
const F={ahead_a:[0,999],ahead_b:[0,999],minutes_a:[1,120],minutes_b:[1,120],calls:[1,500],deadline:[1,1440],delay:[0,1440],send_a:[0,500]};
export const schema={type:'object',properties:Object.fromEntries(Object.entries(F).map(([k,[minimum,maximum]])=>[k,{type:'integer',minimum,maximum}])),required:Object.keys(F),additionalProperties:false};
// Method 1: closed form count of new calls finishing on time at one desk.
const fits=(n,ahead,svc,late,d)=>Math.max(0,Math.min(n,Math.floor((d-late)/svc)-ahead));
const count=(p,a,desk,d)=>fits(a,p.ahead_a,p.minutes_a,desk==='A'?p.delay:0,d)+fits(p.calls-a,p.ahead_b,p.minutes_b,desk==='B'?p.delay:0,d);
// Method 2: walk each FIFO queue call by call. Shares no code with method 1.
function simulate(p,a,desk){
 let onTime=0,firstLate=null;
 for(const [name,n,ahead,svc] of [['A',a,p.ahead_a,p.minutes_a],['B',p.calls-a,p.ahead_b,p.minutes_b]]){
  let clock=name===desk?p.delay:0;
  for(let i=0;i<ahead;i++)clock+=svc;
  for(let i=1;i<=n;i++){clock+=svc;if(clock<=p.deadline)onTime++;else if(!firstLate||clock<firstLate.finish_minute)firstLate={desk:name,new_call:i,finish_minute:clock};}
 }
 return {onTime,firstLate};
}
function best(p,d){let top={send_a:0,worst:-1};for(let a=0;a<=p.calls;a++){const w=Math.min(count(p,a,'A',d),count(p,a,'B',d));if(w>top.worst)top={send_a:a,worst:w};}return top;}
export function verifyPlan(p){
 for(const [k,[lo,hi]] of Object.entries(F))if(!Number.isInteger(p?.[k])||p[k]<lo||p[k]>hi)return {ok:false,reason:`${k} must be a whole number from ${lo} to ${hi}.`};
 if(p.send_a>p.calls)return {ok:false,reason:'send_a cannot exceed calls.'};
 const branches={};
 for(const desk of ['A','B']){const s=simulate(p,p.send_a,desk);if(s.onTime!==count(p,p.send_a,desk,p.deadline))return {ok:false,reason:'The two calculations disagree. No verdict.'};branches['delay_'+desk]={on_time:s.onTime,first_late_call:s.firstLate};}
 const worst=Math.min(branches.delay_A.on_time,branches.delay_B.on_time),top=best(p,p.deadline);
 let lo=1,hi=200000;while(lo<hi){const m=(lo+hi)>>1;if(best(p,m).worst===p.calls)hi=m;else lo=m+1;}
 return {ok:true,verdict:worst===p.calls?'HOLDS':'REFUTED',worst_case_on_time:worst,calls:p.calls,branches,
  counter_proposal:{send_a:top.send_a,send_b:p.calls-top.send_a,worst_case_on_time:top.worst},
  safe_deadline:{minutes:lo,send_a:best(p,lo).send_a},inputs:{...p},
  assumptions:'One operator per FIFO desk, fixed service times, all calls arrive together, at most one desk is delayed. Synthetic check; no calls are moved.'};
}
export function registerActions(actions){
 actions.register({name:'verify_plan',description:'Independently check a proposed queue split from a person or another agent. send_a is the proposal. Returns HOLDS or REFUTED, the first late call for each delayed desk, a counter-proposal and the smallest deadline that fits all calls. Report only returned numbers.',effect:'read',availability:'bridge',callerOrigins:['*'],inputSchema:schema,execute:a=>verifyPlan(a)});
}
