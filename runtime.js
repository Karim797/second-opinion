import {verifyPlan,nearestStart} from './verify-plan.js';
import {sharedDelay26,sharedScenario26} from './shared-delay.js';
import {handoff20,hedge,recovery,contingency} from './hedge.js';
import {allocate} from './surge.js';
const $=id=>document.getElementById(id);
const local=['localhost','127.0.0.1','[::1]'];
function safe(url){
 if((url.protocol!=='https:'&&!(url.protocol==='http:'&&local.includes(url.hostname)))||url.username||url.password||url.search||url.hash)throw Error('Use HTTPS or local HTTP without credentials, query or fragment.');
 return url
}
async function artifact(url,reason){
 safe(url);
 if(url.origin!==location.origin&&!confirm('Read '+reason+' from '+url.href+'? No case data is sent.'))throw Error('Permission declined');
 let r=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw Error('Artifact unavailable');
 let text=await r.text();if(text.length>65536)throw Error('Artifact too large');return JSON.parse(text)
}
async function load(url){
 const name=url.pathname.split('/').pop(),base=new URL('.',url);
 const manifest=await artifact(new URL('agent-manifest.json',base),'manifest');
 const entries=manifest.networks.filter(n=>n.name===name);
 if(entries.length!==1||entries[0].front_man!=='dispatcher'||typeof entries[0].hocon!=='string')throw Error('Exact queue network unavailable');
 const path=new URL(entries[0].hocon,base);
 if(path.origin!==base.origin)throw Error('Unexpected origin');
 const net=await artifact(path,'network');
 if(net.tools?.length!==7||!['website_read_queues','website_plan_shift','website_audit_totals','website_verify_plan'].every(k=>net.tools.some(t=>t.name===k&&t.toolbox===k)))throw Error('Invalid action');const refs=net.tools.filter(t=>!['website_read_queues','website_plan_shift','website_audit_totals','website_verify_plan'].includes(t.name));
 if(!Array.isArray(refs)||refs.length!==3||new Set(refs.map(a=>a.name)).size!==3||net.coded_tools)throw Error('Invalid graph');
 for(const a of refs){
 if(!['dispatcher','planner','skeptic'].includes(a.name)||typeof a.instructions!=='string'||!a.function?.description||a.code||JSON.stringify(a.tools)!==JSON.stringify(a.name==='dispatcher'?['planner','skeptic','website_read_queues','website_plan_shift','website_audit_totals','website_verify_plan']:a.name==='skeptic'?['website_verify_plan','website_read_queues']:['website_read_queues']))throw Error('Unsupported graph');
 }
 return refs
}
const read={name:'read_queues',purpose:'Read desk inputs',effect:'read',schema:{type:'object',additionalProperties:false,properties:{}},handler(args){
 if(!args||Object.getPrototypeOf(args)!==Object.prototype||Object.keys(args).length||!$('caseform').checkValidity())throw Error('Check numeric inputs');
 const d=Object.fromEntries(new FormData($('caseform')));
 if(!['A','B'].includes(d.desk))throw Error('Unknown desk');
 for(let k of ['a','b','x','y','delay'])d[k]=Number(d[k]);return d
}};
export function run(net){
 const d=read.handler({}),trace=[read.name],agents=new Map(net.map(a=>[a.name,a]));
 function invoke(name){
 trace.push(name);if(trace.length>4)throw Error('Invocation limit');
 const agent=agents.get(name);
 if(name==='dispatcher'){
 const [p,s]=agent.tools.filter(t=>!t.startsWith('website_')).map(invoke);
 return {p,s,trace,change:p.pick!==s.pick}
 }
 let extra=name==='skeptic'?d.delay:0;
 let A=(1+d.a)*d.x+(d.desk==='A'?extra:0),B=(1+d.b)*d.y+(d.desk==='B'?extra:0);
 return {A,B,pick:A===B?'Tie':A<B?'Desk A':'Desk B'}
 }
 return invoke('dispatcher')
}
const fmt=o=>o.pick+'   ·   A '+o.A+' min / B '+o.B+' min';
// The deterministic queue calculation remains usable during discovery outages.
const localRules=[{name:'dispatcher',tools:['planner','skeptic']},{name:'planner'},{name:'skeptic'}];
let net=localRules,revision=0;
export function snapshot(){
 try{
 const inputs=read.handler({}),r=run(net),gap=Math.abs(r.p.A-r.p.B);
 return {ok:true,calculationSource:net===localRules?'local fallback':'validated graph with local rules',inputs,baseline:r.p,stress:r.s,tieAfterMinutesAtFasterDesk:gap,units:'minutes',assumptions:'One free operator per desk, FIFO, fixed service time. a,b are calls ahead and x,y are service times.'}
 }catch{return {ok:false,reason:'Check queue inputs and reload if necessary.'}}
}
function renderDecision(r){
 const out=$('report'),d=read.handler({});
 out.innerHTML='<small id="verdict"></small><h2 id="lead"></h2><div id="bars"></div><p id="explainGap"></p><label>Delay at desk '+d.desk+' · <output id="delayNow"></output> min<input id="sweep" type="range" min="0" max="'+Math.min(1440,Math.max(30,d.delay,Math.abs(r.p.A-r.p.B)+5))+'" value="'+d.delay+'"></label><button id="breakEven">Find the tie</button>';
 const gap=Math.abs(r.p.A-r.p.B);
 const tiePossible=(r.p.pick==='Desk '+d.desk||gap===0)&&gap<=1440;
 $('breakEven').disabled=!tiePossible;
 $('breakEven').textContent=tiePossible?'Show the tie at '+gap+' min':'No tie in this delay range';
 function update(){
  const result=run(net);
  $('verdict').textContent=result.change?'Decision changes':'Decision holds';
  $('lead').textContent=result.s.pick==='Tie'?'Tie at '+result.s.A+' min':result.s.pick+' finishes '+Math.abs(result.s.A-result.s.B)+' min sooner';
  $('delayNow').textContent=$('sweep').value;
  const max=Math.max(result.s.A,result.s.B);
  $('bars').replaceChildren();
  for(const [label,row] of [['Normal',result.p],['Delayed',result.s]]){
   const line=document.createElement('div');line.className='series';line.textContent=label;
   for(const key of ['A','B']){
    const cell=document.createElement('div');cell.className=row.pick==='Desk '+key?'winner':'';
    cell.innerHTML=key+' · '+row[key]+' min<div class="track"><i style="width:'+100*row[key]/max+'%"></i></div>';line.append(cell)
   }
   $('bars').append(line)
  }
  $('explainGap').textContent=gap===0?'The two desks start tied.':result.p.pick+' can absorb '+gap+' minutes of delay before a tie.';
 }
 function setLag(){
  document.querySelectorAll('#presets button').forEach(b=>b.setAttribute('aria-pressed','false'));
  revision++;$('peerResult').textContent='';$('caseform').elements.delay.value=$('sweep').value;
  update();refreshShift()
 }
 $('sweep').oninput=setLag;
 $('breakEven').onclick=()=>{$('sweep').value=gap;setLag()};
 update()
}

function review(){
 revision++;$('peerResult').textContent='';
 try{
 const r=run(net);$('trace').textContent=net===localRules?'Local calculation only. No network graph used.':'Local queue-rules-v1\n'+r.trace.join(' → ');
 renderDecision(r);
 }catch(e){$('report').textContent=e.message}
}
$('caseform').oninput=()=>{revision++;for(const id of ['trace','peerResult','report'])$(id).textContent='';$('report').textContent='Inputs changed. Compare again.'};
$('caseform').onsubmit=e=>{e.preventDefault();review()};
$('check').onclick=async()=>{
 const v=revision;$('check').disabled=true;
 try{let remote=await load(safe(new URL($('peer').value)));if(v===revision)$('peerResult').textContent='Peer graph / local rules\n'+JSON.stringify(run(remote),null,2)}
 catch(e){if(v===revision)$('peerResult').textContent=e.message}finally{$('check').disabled=false}
};
$('peer').oninput=()=>{revision++;$('peerResult').textContent=''};
async function discover(){
 const retry=$('retryGraph'),note=$('modeNote'),msg=$('modeText');
 retry.disabled=true;msg.textContent='Checking network files. Local calculations remain available.';
 try{
  net=await load(new URL('dispatch',location.href));
  note.hidden=true;
  if($('lead'))$('trace').textContent='Network files verified. Compare again to refresh the calculation trace.';
 }catch{
  net=localRules;note.hidden=false;
  msg.textContent='Calculator only · Agent network files unavailable. Your inputs and shift plan are preserved.';
 }finally{retry.disabled=false}
}
$('retryGraph').onclick=discover;
review();discover();
$('policy').onclick=async()=>{
 $('policy').disabled=true;
 try{
 let id=0;
 async function call(method,params){
 const payload={jsonrpc:'2.0',method,params};
 if(!method.startsWith('notifications'))payload.id=++id;
 const r=await fetch(globalThis.location?.hostname==='second-opinion-k797.e-shafea77.chatgpt.site'?'/queue-policy':'/mcp',{method:'POST',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(2500),headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream'},body:JSON.stringify(payload)});
 if(!r.ok)throw Error();
 if(!payload.id)return;
 const data=await r.json();if(data.id!==id||data.error)throw Error();return data.result
 }
 const init=await call('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'dispatch',version:'1.0'}});
 if(!init.capabilities.tools)throw Error();
 await call('notifications/initialized',{});
 const catalog=await call('tools/list',{});
 if(!catalog.tools.some(t=>t.name==='queue_policy'))throw Error();
 $('rules').textContent=(await call('tools/call',{name:'queue_policy',arguments:{}})).content[0].text
 }catch{$('rules').textContent='Policy service unavailable.'}finally{$('policy').disabled=false}
};
export function planShift(){
 try{
 const inputs=read.handler({});
 const plan=allocate(inputs,$('batch').valueAsNumber,$('deadline').valueAsNumber);
 return {ok:true,inputs,...plan,handoff:handoff20(inputs,plan.batch,plan.deadline,Math.min(plan.batch,$('budget18').valueAsNumber),$('lag20').valueAsNumber),contingency:contingency(inputs,plan.batch,plan.deadline,plan.stress.best.toA,Math.min(plan.batch,$('budget18').valueAsNumber)),recovery:recovery(inputs,plan.batch,plan.deadline),uncertainty:hedge(inputs,plan.batch,plan.deadline,plan.stress.best.toA,$('odds').valueAsNumber)}
 }catch{return {ok:false,reason:'Check the desk, batch and deadline inputs.'}}
}
export function checkedShift(){
 const p=planShift();
 if(!p.ok)return p;
 const check=verifyPlan(p);
 const selected=$('proof21').hidden?p.handoff.toA:$('split21').valueAsNumber;
 return {...p,startingReview:nearestStart(check,selected),scheduleReview:check.verified?check.schedule:null,
  sharedDelayReview:sharedDelay26(p)}
}
let pinned=null;
function plotSplits(plan){
 const box=$('frontier'), slider=$('trial');
 box.hidden=!plan.ok;
 if(!plan.ok)return;
 const rows=[],best=plan.stress.best;
 allocate(plan.inputs,plan.batch,plan.deadline,row=>rows.push(row));
 const x=i=>6+488*i/plan.batch,y=i=>86-78*rows[i].onTime/plan.batch;
 const line=rows.map((_,i)=>x(i)+','+y(i)).join(' ');
 $('curve').innerHTML='<path fill="#185c60" d="M6 90 L'+line+' L494 90Z"/><polyline stroke="#80dfd5" stroke-width="3" fill="none" points="'+line+'"/><circle cx="'+x(best.toA)+'" cy="'+y(best.toA)+'" r="5" fill="#cbff91"/><circle id="spot" r="5" stroke="white" stroke-width="2" fill="#0c5558"/>';
 function show(){
  const row=rows[slider.valueAsNumber];
  $('spot').setAttribute('cx',x(row.toA));$('spot').setAttribute('cy',y(row.toA));
  $('splitName').textContent='Desk A · '+row.toA+'    /    Desk B · '+row.toB;
  const gap=best.onTime-row.onTime,lag=row.lastMinute-best.lastMinute;
  const note=gap?gap+' fewer on time than recommended.':lag?'Same count, but finishes '+lag+' min later.':row.toA===best.toA?'Recommended split.':row.totalMinutes>best.totalMinutes?'Same finish, more total waiting.':'Equivalent outcome.';
  $('diff').textContent=row.onTime+' of '+plan.batch+' on time · last finish '+row.lastMinute+' min. '+note
 }
 function comparePin(){
  const panel=$('pinResult');
  panel.replaceChildren();
  $('forgetPin').hidden=!pinned;
  if(!pinned)return;
  if(pinned.batch!==plan.batch){
   panel.textContent='Pinned for '+pinned.batch+' calls. Restore that batch size or pin a new split.';
   return
  }
  const old=rows[pinned.toA];
  const delta=best.onTime-old.onTime,minutes=old.lastMinute-best.lastMinute;
  const title=document.createElement('strong');
  title.textContent=delta?delta+' more on time by switching':minutes?'Same on-time count · finish '+minutes+' min earlier':'Same on-time count and finish time';
  panel.append(title,document.createTextNode('Both plans use the current queues, delay and deadline.'));
  for(const [label,r] of [['Pinned',old],['Recommended',best]]){
   const item=document.createElement('div'),meter=document.createElement('meter');
   item.textContent=label+' · A '+r.toA+' / B '+r.toB+' · '+r.onTime+' on time · '+r.lastMinute+' min';
   meter.max=plan.batch;meter.value=r.onTime;meter.setAttribute('aria-label',label+' calls on time');
   item.append(meter);panel.append(item)
  }
 }
 $('pin').onclick=()=>{pinned={batch:plan.batch,toA:slider.valueAsNumber};comparePin();preview17()};
 $('forgetPin').onclick=()=>{pinned=null;comparePin();preview17()};
 comparePin();
 slider.max=plan.batch;slider.oninput=show;
 $('optimum').onclick=()=>{slider.value=best.toA;show()};
 $('optimum').onclick()
}
function refreshShift(){
 preview17();
 const plan=planShift(),box=$('allocation');
 plotSplits(plan);showRisk(plan,plan.ok?plan.inputs.desk:'A');
 box.replaceChildren();$('threshold').textContent='';$('download').disabled=!plan.ok;
 if(!plan.ok){$('delta').textContent=plan.reason;return}
 for(const key of ['baseline','stress']){
 const {best,even}=plan[key],card=document.createElement('div'),head=document.createElement('strong'),bar=document.createElement('meter');
 head.textContent=(key==='baseline'?'Normal':'Delayed')+'  /  Send '+best.toA+' to A and '+best.toB+' to B';
 bar.max=plan.batch;bar.value=best.onTime;bar.setAttribute('aria-label',key+' calls on time');
 card.append(head,bar,document.createTextNode(best.onTime+' of '+plan.batch+' on time · '+best.late+' late · last finish '+best.lastMinute+' min. Even split: '+even.onTime+' on time, last finish '+even.lastMinute+' min.'));
 box.append(card)
 }
 const r=plan.stress;
 $('threshold').textContent=r.best.late?'Earliest finish for all new calls is minute '+r.best.lastMinute+'. The current target is '+(r.best.lastMinute-plan.deadline)+' min short.':(plan.deadline===r.best.lastMinute?'The last call finishes exactly at the deadline.':'The last new call finishes '+(plan.deadline-r.best.lastMinute)+' min inside the target.');
 $('delta').textContent='With the delay, '+r.extraOnTime+' more on time than an even split. '+(r.best.late?'Even the best split misses the target for '+r.best.late+' calls.':'Every new call meets the target.')
}
for(const id of ['batch','deadline','caseform'])$(id).addEventListener('input',refreshShift);
$('caseform').addEventListener('submit',refreshShift);
// Explicit file exchange. Only validated numeric inputs and the desk selection cross sessions.
let staged14=null,previous14=null,reading14=0;
function scenario14(){
 const p=planShift();
 return p.ok?{version:1,...p.inputs,batch:p.batch,deadline:p.deadline,odds:$('odds').valueAsNumber,pin:pinned?.batch===p.batch?pinned.toA:null}:null
}
function validate14(d){
 const limits={a:[0,999],b:[0,999],x:[1,120],y:[1,120],delay:[0,1440],batch:[1,500],deadline:[1,1440],odds:[0,100]};
 if(!d||d.version!==1||!['A','B'].includes(d.desk)||Object.keys(d).length!==11)return false;
 for(const [key,[min,max]] of Object.entries(limits)){
  if(!Number.isSafeInteger(d[key])||d[key]<min||d[key]>max)return false
 }
 return d.pin===null||(Number.isSafeInteger(d.pin)&&d.pin>=0&&d.pin<=d.batch)
}
function apply14(d,restorePin){
 for(const k of ['a','b','x','y','delay','desk'])$('caseform').elements[k].value=d[k];
 for(const k of ['batch','deadline','odds'])$(k).value=d[k];
 pinned=restorePin===undefined?(d.pin===null?null:{toA:d.pin,batch:d.batch}):restorePin;
 document.querySelectorAll('#presets button').forEach(b=>b.setAttribute('aria-pressed','false'));
 review();refreshShift()
}
$('save14').onclick=()=>{
 const d=scenario14();
 if(!validate14(d)){$('status14').textContent='Correct the inputs before saving.';return}
 const a=document.createElement('a');a.download='second-opinion.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
};
$('open14').onclick=()=>$('file14').click();
function preview17(){
 const box=$('diff17');
 box.replaceChildren();box.hidden=!staged14;
 if(!staged14)return;
 const old=scenario14();
 if(!validate14(old)){
  box.textContent='Current settings are invalid. Importing will replace them without an undo snapshot.';return
 }
 const labels={a:'Queue A',b:'Queue B',x:'Minutes per call A',y:'Minutes per call B',desk:'Delayed desk',delay:'Delay (min)',batch:'Calls',deadline:'Deadline (min)',odds:'Forecast (%)',pin:'Pinned calls to A'};
 for(const [k,label] of Object.entries(labels)){
  if(old[k]===staged14[k])continue;
  const row=document.createElement('div'),values=document.createElement('strong');
  values.textContent=(old[k]??'None')+' → '+(staged14[k]??'None');
  row.append(label,values);box.append(row)
 }
 if(!box.childElementCount)box.textContent='All settings already match.'
}
$('file14').onchange=async()=>{
 const f=$('file14').files[0],seq=++reading14;
 $('file14').value='';staged14=null;preview17();$('apply14').hidden=true;
 try{
  if(!f||f.size>4096)throw Error();
  const d=JSON.parse(await f.text());
  if(seq!==reading14)return;
  if(!validate14(d))throw Error();
  const r=allocate(d,d.batch,d.deadline).stress.best;
  staged14=d;preview17();
  $('status14').textContent='Preview · '+d.batch+' calls / '+d.deadline+' min · '+d.desk+' delayed '+d.delay+' min ('+d.odds+'%)\nRecommended A '+r.toA+' / B '+r.toB+' · '+r.onTime+' on time. Current inputs unchanged.';
  $('apply14').hidden=false
 }catch{if(seq===reading14)$('status14').textContent='Invalid scenario. Use an exported JSON file up to 4 KB. Nothing changed.'}
};
$('apply14').onclick=()=>{
 if(!staged14)return;
 previous14=scenario14();if(previous14)previous14.suspended=pinned;apply14(staged14);staged14=null;preview17();$('apply14').hidden=true;
 $('undo14').hidden=!previous14;$('status14').textContent='Scenario loaded. Recommendations recalculated.'
};
$('undo14').onclick=()=>{
 if(!previous14)return;
 reading14++;staged14=null;preview17();$('apply14').hidden=true;apply14(previous14,previous14.suspended);previous14=null;$('undo14').hidden=true;$('status14').textContent='Previous settings restored.'
};
$('download').onclick=()=>{
 const p=planShift();if(!p.ok)return;
 const lines=['scenario,policy,ahead_a,ahead_b,minutes_a,minutes_b,delayed_desk,delay_min,deadline_min,send_a,send_b,on_time,late,last_min'];
 for(const k of ['baseline','stress'])for(const type of ['best','even']){
 const r=p[k][type],d=p.inputs;
 lines.push([k,type,d.a,d.b,d.x,d.y,d.desk,k==='stress'?d.delay:0,p.deadline,r.toA,r.toB,r.onTime,r.late,r.lastMinute].join(','))
 }
 for(const side of ['A','B'])for(const type of ['forecast','protected','recovery']){
  const r=type==='recovery'?p.recovery:p.uncertainty[type],d=p.inputs;
  const limit=type==='recovery'?r.target:p.deadline;
  const a=r.toA?(d.a+r.toA)*d.x+(side==='A'?d.delay:0):0;
  const b=r.toB?(d.b+r.toB)*d.y+(side==='B'?d.delay:0):0;
  const count=type==='recovery'?p.batch:r[side];
  lines.push(['fixed',type,d.a,d.b,d.x,d.y,side,d.delay,limit,r.toA,r.toB,count,p.batch-count,Math.max(a,b)].join(','))
 }
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}));link.download='shift-plan.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
};
refreshShift();
function explainSplit(p,side){
 const box=$('work16');
 box.replaceChildren();
 $('math16').hidden=!p.ok;
 if(!p.ok)return;
 const d=p.inputs;
 function line(tag,text){
  const node=document.createElement(tag);node.textContent=text;box.append(node);return node
 }
 line('p','Delay at '+side+' · deadline '+p.deadline+' min. Clear each queue first, then count only whole calls that fit.');
 const desks=[['A',d.a,d.x],['B',d.b,d.y]].map(([desk,q,minutes])=>{
  const delay=side===desk?d.delay:0;
  const free=q*minutes+delay;
  const left=Math.max(0,p.deadline-free);
  const slots=Math.floor(left/minutes);
  line('p',desk+' opens at '+free+' min ('+q+' × '+minutes+' + '+delay+'). '+left+' min left ÷ '+minutes+' min per call → '+slots+' slots.');
  return {desk,slots}
 });
 for(const [label,plan] of [['Forecast',p.uncertainty.forecast],['Protected',p.uncertainty.protected]]){
  const title=line('h3',label);
  let total=0;
  for(const {desk,slots} of desks){
   const sent=plan['to'+desk],done=Math.min(slots,sent);
   total+=done;
   const row=line('div',desk+' · '+sent+' assigned · '+slots+' slots');
   const result=document.createElement('strong');
   result.textContent=done+' on time · '+(sent-done)+' late';
   row.append(result)
  }
  title.textContent+= ' · '+total+' / '+p.batch+' on time'
 }
}
function drawSchedule25(schedule){
 const box=$('schedule25');box.replaceChildren();box.hidden=!schedule;
 if(!schedule)return;
 const h=document.createElement('h3');h.textContent='Verified completion trace';
 const p=document.createElement('p');p.textContent='Recommended split A '+schedule.startA+' / B '+schedule.startB+' · Synthetic FIFO · Deadline '+schedule.deadline+' min · Transfer arrives at '+schedule.arrival+' min.';
 box.append(h,p);
 const cards=document.createElement('div');cards.className='scheduleCards25';box.append(cards);
 for(const branch of schedule.branches){
  const panel=document.createElement('section'),title=document.createElement('strong');
  panel.dataset.delayed=branch.delayed;
  title.textContent='Delay '+branch.delayed+' · '+branch.onTime+' on time / '+branch.late+' late';
  panel.append(title);
  for(const desk of branch.desks){
   const row=document.createElement('div'),label=document.createElement('b'),detail=document.createElement('p');
   label.textContent='Desk '+desk.desk+' · '+desk.onTime+'/'+desk.final+' on time';
   const bar=document.createElement('progress');bar.max=Math.max(1,desk.final);bar.value=desk.onTime;
   bar.setAttribute('aria-label',label.textContent);
   const timing=[];
   if(desk.transferredIn)timing.push(desk.transferredIn+' in · last transfer finishes at '+desk.transferFinish+' min');
   if(desk.transferredOut)timing.push(desk.transferredOut+' out');
   if(desk.firstLate)timing.push('First late '+desk.firstLate.kind+' call at '+desk.firstLate.minute+' min (+'+desk.firstLate.minutesLate+' min)');
   else timing.push(desk.lastFinish===null?'No new calls':'All finish by '+desk.lastFinish+' min');
   detail.textContent=timing.join(' · ');if(desk.late)row.dataset.late='true';
   row.append(label,bar,detail);panel.append(row);
  }
  cards.append(panel);
 }
}
function showShared26(){
 const p=planShift();
 if(!p.ok)return;
 const r=sharedDelay26(p),panel=$('shared26');
 panel.hidden=false;
 $('sharedVerdict26').textContent=r.verified?'Endpoint guarantee '+r.edgeGuarantee+'/'+p.batch+' → joint-delay guarantee '+r.best.floor+'/'+p.batch:'Witness mismatch. Review inputs.';
 $('sharedProof26').textContent=r.checked+' start/distribution combinations · '+r.distributions+' full-budget distributions · best possible capacity bound '+r.ceiling+'/'+p.batch+'. '+(r.best.floor===r.ceiling?'The robust plan reaches the capacity bound.':'The transfer constraints may reduce the guarantee below capacity.');
 $('sharedRepair26').textContent=r.target===null?'No full guarantee within the 1,440-minute deadline limit.':r.extra?'Add '+r.extra+' min for a full guarantee across all distributions (deadline '+r.target+').':'All calls already fit every distribution.';
 const fixed=r.fixedDeadline;
 $('fixed27').hidden=!fixed;$('receipt27').hidden=true;
 $('preview27').onclick=null;
 if(fixed){
  $('intake27').textContent='Keep '+fixed.deadline+' min · accept '+fixed.accepted+'/'+p.batch+
   ' · overflow '+fixed.overflow+'. Start A '+fixed.toA+' / B '+fixed.toB+'. Overflow needs separate review. No calls moved.';
  $('preview27').hidden=!fixed.accepted||!fixed.overflow;
  $('preview27').onclick=()=>{
   // Re-run the full search on the smaller batch. Keep the original demand visible.
   const trial=sharedDelay26({...p,batch:fixed.accepted,handoff:{...p.handoff,toA:fixed.toA,budget:fixed.transferLimit}});
   $('receipt27').hidden=false;
   $('receipt27').textContent=trial.verified&&trial.edge.floor===fixed.accepted?
    'Confirmed '+trial.edge.floor+'/'+fixed.accepted+' within '+fixed.deadline+' min across '+trial.distributions+
    ' delay splits. '+fixed.overflow+' still outside this plan.':'Could not verify this allocation.'
  }
 }
 const slider=$('sharedSlider26');slider.max=r.delayBudget;slider.value=r.edge.worst.delayA;
 slider.disabled=!r.verified;
 const map=$('map28'),bins=$('bins28'),e=r.exposure;
 bins.replaceChildren();map.hidden=!e;$('next28').onclick=null;
 if(e){
  $('summary28').textContent=e.missed+' of '+e.total+' splits miss the deadline · up to '+e.peak+' late';
  $('axis28').replaceChildren(...(r.delayBudget?['All delay at B','All delay at A']:['No delay']).map(t=>{
   const s=document.createElement('span');s.textContent=t;return s
  }));
  for(const b of e.bins){
   const key=document.createElement('button');key.type='button';key.dataset.late=String(b.late>0);
   key.title='A '+b.from+(b.to===b.from?'':'–'+b.to)+' min · '+b.late+' late at A '+b.at+' min';
   key.setAttribute('aria-label',key.title);
   key.onclick=()=>{slider.value=b.at;draw()};bins.append(key)
  }
  $('next28').hidden=!e.missed;
  $('next28').onclick=()=>{
   for(let i=1;i<=e.total;i++){
    const a=(slider.valueAsNumber+i)%e.total;
    if(sharedScenario26(p,r,a).robust.onTime<p.batch){slider.value=a;draw();break}
   }
  }
 }

 function draw(){
  const x=sharedScenario26(p,r,slider.valueAsNumber);
  e.bins.forEach((b,i)=>bins.children[i].setAttribute('aria-pressed',String(x.delayA>=b.from&&x.delayA<=b.to)));
  slider.setAttribute('aria-valuetext','A '+x.delayA+' minutes, B '+x.delayB+' minutes, '+(p.batch-x.robust.onTime)+' late');
  $('sharedSplit26').textContent='Delay A '+x.delayA+' min · Delay B '+x.delayB+' min';
  const box=$('sharedBars26');box.replaceChildren();
  for(const [label,row,start] of [['Endpoint plan',x.edge,r.edge],['Shared-delay plan',x.robust,r.best]]){
   const card=document.createElement('div'),title=document.createElement('strong'),bar=document.createElement('progress'),detail=document.createElement('p');
   title.textContent=label+' · '+row.onTime+'/'+p.batch+' on time';
   bar.max=p.batch;bar.value=row.onTime;bar.setAttribute('aria-label',title.textContent);
   detail.textContent='Start A '+start.toA+' / B '+start.toB+'. '+(row.changeA?'Move '+Math.abs(row.changeA)+(row.changeA>0?' B → A':' A → B'):'No transfers')+'.';
   card.append(title,bar,detail);box.append(card)
  }
 }
 slider.oninput=r.verified?draw:null;if(r.verified)draw();else $('sharedBars26').replaceChildren();
 $('adoptShared26').hidden=!r.verified||!r.extra;
 $('adoptShared26').onclick=()=>{$('deadline').value=r.target;refreshShift();showShared26()};
}
$('checkShared26').onclick=showShared26;
$('runShared26').onclick=()=>{
 const fields=$('caseform').elements;
 for(const [k,v] of Object.entries({a:0,b:0,x:3,y:3,desk:'A',delay:24}))fields[k].value=v;
 document.querySelectorAll('#presets button').forEach(b=>b.setAttribute('aria-pressed','false'));
 $('batch').value=12;$('deadline').value=30;$('lag20').value=0;$('budget18').value=0;
 review();refreshShift();
 $('budget18').value=4;$('lag20').value=3;drawRescue(planShift());
 showShared26();$('shared26').scrollIntoView({block:'start'})
};
function drawHandoff(p){
 $('shared26').hidden=true;
 $('sharedSlider26').oninput=$('adoptShared26').onclick=null;
 $('proof21').hidden=true;
 drawSchedule25(null);
 $('split21').oninput=$('file21').onclick=null;
 $('check21').onclick=()=>{
  const plan=planShift();if(!plan.ok)return;
  const check=verifyPlan(plan),s=$('split21'),r=plan.handoff;
  $('proof21').hidden=false;
  $('verdict21').textContent=check.verified?'Verified · '+check.best+' / '+plan.batch+' in the worst case':'Mismatch · review inputs';
  $('counts21').textContent=check.checked+' branch outcomes tested across '+check.outcomes.length+' starting splits. '+check.ties+' reach the best guarantee.';
  if(check.verified&&check.boundary.minute!==null){
   const b=check.boundary;
   $('counts21').textContent+=' Independently checked · minute '+b.minute+' → '+b.before+' on time, minute '+(b.minute+1)+' → '+b.after+'.'
  }
  $('file21').disabled=!check.verified;
  drawSchedule25(check.verified?check.schedule:null);
  s.disabled=!check.outcomes.length;
  if(s.disabled){
   $('counts21').textContent='Check the transfer time and move limit.';
   $('compare21').textContent='';s.oninput=$('file21').onclick=null;return
  }
  s.max=plan.batch;s.value=r.toA;
  s.oninput=()=>{
   const x=check.outcomes[s.valueAsNumber],gap=check.best-x.floor;
   $('compare21').textContent='Start A '+x.start+' / B '+(plan.batch-x.start)+'\nDelay A → '+x.A+' on time\nDelay B → '+x.B+' on time\n'+(gap?gap+' below best in the worst case.':'Matches the best guarantee.')
   const fix=nearestStart(check,x.start);
   if(fix.verified&&fix.changeA){
    $('compare21').textContent+='\nBefore service, reassign '+Math.abs(fix.changeA)+(fix.changeA>0?' from B to A':' from A to B')+' → A '+fix.targetA+' / B '+fix.targetB+'. Fewest initial changes to reach '+fix.bestFloor+'. Later transfer limit stays '+r.budget+'.'
   }
  };s.oninput();
  $('file21').onclick=()=>{
   if(!check.verified)return;
   const d=plan.inputs,lines=['ahead_a,ahead_b,service_a,service_b,delay,batch,deadline,transfer_minutes,max_moves,start_a,start_b,delay_a_hits,delay_b_hits,worst_case,optimal'];
   for(const x of check.outcomes)lines.push([d.a,d.b,d.x,d.y,d.delay,plan.batch,plan.deadline,r.minutes,r.budget,x.start,plan.batch-x.start,x.A,x.B,x.floor,Number(x.floor===check.best)].join(','));
   const a=document.createElement('a');a.download='checked-splits.csv';a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
 };
 $('handoff20').hidden=!p.ok;
 if(!p.ok)return;
 const r=p.handoff,slider=$('lag20');
 slider.max=p.deadline;slider.value=r.minutes;
 $('time20').textContent=r.minutes+' min';
 $('stats20').replaceChildren();
 for(const [label,n] of [['Fixed',r.fixed],['Instant',r.instant],['Now',r.floor]]){
  const cell=document.createElement('div'),value=document.createElement('strong');
  value.textContent=n;cell.append(label,value);$('stats20').append(cell)
 }
 const edge=r.latest===null?100:100*r.latest/p.deadline;
 $('line20').style.background='linear-gradient(to right,#158472 '+edge+'%,#cd713d '+edge+'%)';
 const summary=[r.latest===null?'No worst-case gain at this move limit.':'Last minute matching instant transfers: '+r.latest+'.',
 r.floor+' of '+p.batch+' on time in the worst case. Start A '+r.toA+' / B '+r.toB+'.'];
 for(const s of ['A','B']){
  const delta=r[s].changeA;
  summary.push('Delay '+s+' · '+(delta?'Move '+Math.abs(delta)+(delta>0?' B → A':' A → B'):'Keep split')+' · '+r[s].onTime+' on time')
 }
 if(r.latest!==null){
  const delta=r.latest-r.minutes;
  summary.push(delta>0?delta+' min of slack before the guarantee drops.':delta===0?'At the limit. One more minute lowers the guarantee.':'Recover '+(-delta)+' min of transfer time to restore '+r.instant+' on time (+'+(r.instant-r.floor)+').')
 }
 $('story20').textContent=summary.join('\n');
 for(const [id,step] of [['edge20',0],['over20',1]]){
  $(id).hidden=r.latest===null;
  $(id).onclick=()=>{slider.value=r.latest+step;drawHandoff(planShift())}
 }
}
$('lag20').oninput=()=>drawHandoff(planShift());
$('run20').onclick=()=>{
 $('tryRisk').click();$('budget18').value=1;$('lag20').value=0;drawRescue(planShift());
 $('edge20').click();$('handoff20').scrollIntoView({block:'start'})
};
function drawRescue(p){
 drawHandoff(p);
 $('rescue18').hidden=!p.ok;
 if(!p.ok)return;
 const r=p.contingency,slider=$('budget18');
 slider.max=p.batch;slider.value=r.budget;
 $('value18').textContent='· '+r.budget;
 $('base18').textContent='Start with '+r.toA+' at A · '+r.toB+' at B';
 $('branches18').replaceChildren();
 for(const s of ['A','B']){
  const x=r[s],row=document.createElement('div'),count=document.createElement('strong');
  const change=x.changeA?'Move '+Math.abs(x.changeA)+(x.changeA>0?' from B to A':' from A to B'):'Keep the split';
  count.textContent=x.onTime+' / '+p.batch+' on time';
  row.append('Delay '+s+' · '+change,count,'A '+x.toA+' · B '+x.toB);
  $('branches18').append(row)
 }
 $('total18').textContent='Worst case with a fixed split: '+p.uncertainty.protected.floor+'. With this budget: '+r.floor+'. Best possible across both delays: '+r.ceiling+'.';
 $('optimal18').textContent=r.minimumMoves?'Use minimum budget · '+r.minimumMoves:'No reassignment needed';
 $('optimal18').disabled=r.budget===r.minimumMoves;
 $('optimal18').onclick=()=>{slider.value=r.minimumMoves;drawRescue(planShift())}
}
$('budget18').oninput=()=>drawRescue(planShift());
function showRisk(p,side){
 drawRescue(p);
 explainSplit(p,side);
 compareOdds(p);
 const box=$('outcomes');box.replaceChildren();
 $('safety').hidden=!p.ok;
 if(p.ok){
  const r=p.recovery;
  $('minimum').textContent=r.extra?'Add '+r.extra+' min to cover every call':'All calls fit the current target';
  $('buffer').textContent='Send '+r.toA+' to A and '+r.toB+' to B. The earliest deadline covering either delay is minute '+r.target+'. '+(r.tolerableDelay===null?'Even zero delay misses the current deadline.':'The current deadline can absorb up to '+r.tolerableDelay+' min at either desk with this split.');
  $('adopt').hidden=!r.extra||r.target>1440;
  $('adopt').textContent='Test a '+r.target+' min deadline';
  $('adopt').onclick=()=>{$('deadline').value=r.target;refreshShift();$('minimum').focus()};
 }
 $('leftRisk').disabled=$('rightRisk').disabled=!p.ok;
 if(!p.ok){$('limits').textContent='Check the planner inputs first.';$('floor').textContent='';return}
 const u=p.uncertainty,d=p.inputs;
 $('limits').textContent=p.batch+' calls · '+p.deadline+' min deadline · '+d.delay+' min delay forecast at '+d.desk+'. Choose which desk actually slows down.';
 $('leftRisk').setAttribute('aria-pressed',side==='A');
 $('rightRisk').setAttribute('aria-pressed',side==='B');
 for(const [label,s] of [['Forecast plan',u.forecast],['Protected plan',u.protected]]){
  const card=document.createElement('div');
  card.innerHTML='<strong>'+label+'</strong><b>'+s[side]+' / '+p.batch+' on time</b><progress max="'+p.batch+'" value="'+s[side]+'" aria-label="'+label+'"></progress><span>Desk A gets '+s.toA+' · Desk B gets '+s.toB+'</span>';
  box.append(card)
 }
 const cost=u.forecast[d.desk]-u.protected[d.desk];
 $('floor').textContent='Worst case: '+u.forecast.floor+' → '+u.protected.floor+' on time. '+(cost?'If the forecast is right, protection costs '+cost+' on-time '+(cost===1?'call.':'calls.'):'No loss if the forecast is right.')
}
$('leftRisk').onclick=()=>showRisk(planShift(),'A');
$('rightRisk').onclick=()=>showRisk(planShift(),'B');
$('loadRisk').onclick=$('tryRisk').onclick=()=>{
 const fields=$('caseform').elements;
 for(const [k,v] of Object.entries({a:2,b:4,x:2,y:3,desk:'A',delay:25}))fields[k].value=v;
 document.querySelectorAll('#presets button').forEach(b=>b.setAttribute('aria-pressed','false'));
 $('lag20').value=0;$('budget18').value=0;$('odds').value=80;$('batch').value=12;$('deadline').value=45;review();refreshShift();
 $('insurance').scrollIntoView({block:'start'});
}

function compareOdds(p){
 $('trade').hidden=!p.ok;
 if(!p.ok)return;
 const u=p.uncertainty,s=u.sensitivity,c=s.split,[low,high]=s.optimalPercentInclusive;
 $('oddsLabel').textContent=s.assumedPercent+'% chance of delay at '+s.forecastDesk+' · '+(100-s.assumedPercent)+'% at '+s.otherDesk;
 $('choice').textContent='Send '+c.toA+' to A and '+c.toB+' to B  ·  '+c.A+' on time if A slows, '+c.B+' if B slows.';
 const box=$('comparePlans');box.replaceChildren();
 for(const [name,count] of [['Forecast',s.originalExpected],['Protected',s.protectedExpected],['Weighted',s.expected]]){
  const row=document.createElement('div'),value=document.createElement('strong'),bar=document.createElement('progress');
  bar.max=p.batch;bar.value=count;bar.setAttribute('aria-label',name+' expected calls');value.textContent=count.toFixed(2);
  row.append(name,bar,value);box.append(row)
 }
 $('interval').textContent='This split maximizes expected on-time calls from '+low+'% through '+high+'% forecast confidence, including ties. You set the odds. The model does not estimate them.';
}
$('odds').oninput=()=>{compareOdds(planShift());preview17()};
$('brief').onclick=()=>{
 const p=planShift();if(!p.ok)return;
 const d=p.inputs,u=p.uncertainty,s=u.sensitivity;
 const lines=['SECOND OPINION  /  SIMULATION','No calls transferred.',
  'Batch '+p.batch+' | Deadline '+p.deadline+' min | Forecast '+d.desk+' +'+d.delay+' min',
  'Queue A/B '+d.a+'/'+d.b+' | Service A/B '+d.x+'/'+d.y+' minutes',
  'Assumed probability of forecast '+s.assumedPercent+'% | '+s.model,
  'Plan | To A/B | On time if A delayed | On time if B delayed | Expected | Worst finish (min)'];
 for(const [name,r,v] of [['Forecast',u.forecast,s.originalExpected],['Protected',u.protected,s.protectedExpected],['Weighted',s.split,s.expected]]){
  lines.push([name,r.toA+'/'+r.toB,r.A,r.B,v.toFixed(2),r.last].join(' | '))
 }
 lines.push($('interval').textContent,$('buffer').textContent,'Assume one FIFO worker per desk and fixed service times. No shift history included.');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain'}));a.download='decision-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
};
