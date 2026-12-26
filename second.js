import {verifyPlan} from './verify-action.js';
const example={ahead_a:2,ahead_b:4,minutes_a:2,minutes_b:3,calls:12,deadline:45,delay:25,send_a:4};
const labels={ahead_a:'Waiting at A',ahead_b:'Waiting at B',minutes_a:'Min per call A',minutes_b:'Min per call B',calls:'New calls',deadline:'Deadline (min)',delay:'Possible delay',send_a:'Plan: send to A'};
const $=id=>document.getElementById(id),form=$('so-f');let last;
for(const k in labels){const l=document.createElement('label');l.textContent=labels[k];const i=document.createElement('input');i.type='number';i.name='so_'+k;i.step=1;l.append(i);form.append(l);}
const fill=v=>{for(const k in v)form.querySelector('[name=so_'+k+']').value=v[k];run();};
function run(){
 const p=Object.fromEntries(Object.keys(labels).map(k=>[k,form.querySelector('[name=so_'+k+']').value===''?NaN:Number(form.querySelector('[name=so_'+k+']').value)]));
 last=verifyPlan(p);const v=$('so-v'),d=$('so-d');d.replaceChildren();
 v.className=last.verdict==='HOLDS'?'ok':'';
 if(!last.ok){v.textContent='No verdict: '+last.reason;return;}
 v.textContent=last.verdict==='HOLDS'?`HOLDS: all ${last.calls} calls finish on time, whichever desk slips`:`REFUTED: only ${last.worst_case_on_time} of ${last.calls} calls are guaranteed on time`;
 for(const desk of ['A','B']){
  const b=last.branches['delay_'+desk],h=document.createElement('p'),row=document.createElement('div');row.className='b';row.setAttribute('aria-hidden','true');
  h.textContent=`If desk ${desk} slips: ${b.on_time} on time, ${last.calls-b.on_time} late`+(b.first_late_call?` · first miss: desk ${b.first_late_call.desk}, new call ${b.first_late_call.new_call}, done at minute ${b.first_late_call.finish_minute}`:'');
  for(let i=0;i<last.calls&&i<60;i++){const c=document.createElement('i');if(i>=b.on_time)c.className='late';row.append(c);}
  d.append(h,row);
 }
 const c=last.counter_proposal,s=last.safe_deadline,n=document.createElement('p');
 n.textContent=`Best split at this deadline: ${c.send_a} to A, ${c.send_b} to B (${c.worst_case_on_time} of ${last.calls} guaranteed). All ${last.calls} fit from minute ${s.minutes} with ${s.send_a} to A.`;d.append(n);
}
form.addEventListener('input',run);
$('so-go').onclick=run;$('so-reset').onclick=()=>fill(example);
$('so-fix').onclick=()=>last?.ok&&fill({...last.inputs,send_a:last.counter_proposal.send_a});
$('so-time').onclick=()=>last?.ok&&fill({...last.inputs,deadline:last.safe_deadline.minutes,send_a:last.safe_deadline.send_a});
$('so-copy').onclick=async e=>{try{await navigator.clipboard.writeText(JSON.stringify(last,null,2));e.target.textContent='Copied';}catch{e.target.textContent='Copy blocked by browser';}};
fill(example);
