import {replay,storeAudit} from './audit.js';
const el=id=>document.getElementById(id);
let revision=0,rows=[];
function clear(){
 el('rowSelect').replaceChildren();
 for(const id of ['balance','variance','lockedPlan','actualShift'])el(id).textContent='';
 for(const id of ['prior','possible','normal','blind']){el(id).value=0;el(id+'Count').textContent=''}
 revision++;storeAudit(null);rows=[];
 el('consent').checked=false;el('consent').disabled=true;
 el('results').hidden=true;el('insight').textContent='';el('auditTable').replaceChildren()
}
async function load(file){
 clear();const v=revision;
 try{
 if(file&&file.size>64000)throw Error('Maximum file size is 64 KB.');
 const data=file?await file.text():await fetch('./sample.csv').then(r=>{if(!r.ok)throw Error('Sample unavailable.');return r.text()});
 if(v!==revision)return;
 const report=replay(data),s=report.summary;
 storeAudit(report);rows=report.plans;el('results').hidden=false;el('consent').disabled=false;
 el('insight').textContent=(file?'Uploaded scenarios':'Synthetic example')+' · '+s.shifts+' shifts · '+s.calls+' calls. The ceiling uses the actual delay. It is not a forecast.';
 el('balance').textContent=(s.net>0?'+':'')+s.net+' on time vs original · '+s.better+' better, '+s.worse+' worse, '+(s.shifts-s.better-s.worse)+' tied';
 el('variance').textContent='Start with zero delay. For each new shift, protect against the largest delay seen earlier at either desk. The observed delay exceeded this limit '+s.overruns+' time(s). Gap to hindsight: '+s.hindsightGap+' calls.';
 rows.forEach((r,i)=>el('rowSelect').add(new Option('Shift '+(i+1)+' · '+r.batch+' calls',String(i))));
 inspect();
 for(const key of ['prior','normal','blind','possible']){
 const bar=el(key);bar.max=s.calls;bar.value=s[key];el(key+'Count').textContent=s[key]+' / '+s.calls+'  ('+Math.round(s[key]*100/s.calls)+'%)'
 }
 for(const r of rows.slice(0,5)){
 const tr=document.createElement('tr');
 for(const value of [r.row-1,r.before,r.fixed,r.after]){
 const td=document.createElement('td');td.textContent=value;tr.append(td)
 }
 el('auditTable').append(tr)
 }
 }catch(e){if(v===revision)el('insight').textContent=e.message}
}
function inspect(){
 const r=rows[+el('rowSelect').value];if(!r)return;
 el('lockedPlan').textContent='Prior delay limit '+r.cap+' min. Lock '+r.fixedA+' to desk A and '+(r.batch-r.fixedA)+' to B.';
 el('actualShift').hidden=true;el('actualShift').textContent='';el('reveal').hidden=false
}
el('rowSelect').onchange=inspect;
el('reveal').onclick=()=>{
 const r=rows[+el('rowSelect').value];if(!r)return;
 el('actualShift').textContent='On time: '+r.fixed+' of '+r.batch+' with the locked split, '+r.before+' originally, '+r.after+' with hindsight.';
 el('actualShift').hidden=false;el('reveal').hidden=true
};
el('example').onclick=()=>{el('historyFile').value='';load()};
el('historyFile').onchange=e=>{if(e.target.files[0])load(e.target.files[0])};
el('forget').onclick=()=>{clear();el('historyFile').value=''};
el('auditExport').onclick=()=>{
 if(!rows.length)return;
 const csv=['source_row,batch,original_on_time,hindsight_on_time,hindsight_a,hindsight_b,hindsight_gain,prior_delay_cap,nominal_a,nominal_on_time,locked_a,locked_on_time,locked_gain',...rows.map(r=>Object.values(r).join(','))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='replay.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
