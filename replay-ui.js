import {header,replay,storeAudit} from './audit.js';
const el=id=>document.getElementById(id);
let revision=0,rows=[],cases15=[];
function score15(){
 const i=+el('rowSelect').value,r=rows[i],c=cases15[i];if(!r||!c)return;
 const qty=el('my15').valueAsNumber;
 el('ratio15').textContent='Desk A · '+qty+'   /   Desk B · '+(r.batch-qty);
 if(!el('reveal').hidden)return;
 const mine=c.actual(qty),gap=mine-r.fixed;
 el('bars15').replaceChildren();
 for(const [name,n] of [['Your split',mine],['Locked plan',r.fixed],['Best with hindsight',r.after]]){
  const m=document.createElement('meter');m.max=r.batch;m.value=n;m.setAttribute('aria-label',name);
  el('bars15').append(document.createTextNode(name+' · '+n+' / '+r.batch+' on time'),m)
 }
 el('out15').textContent='Desk '+c.desk+' delayed '+c.delay+' min. '+(gap?Math.abs(gap)+(gap>0?' more':' fewer')+' on time than the locked plan.':'Same on-time count as the locked plan.')+' Move the slider to explore alternatives.'
}
el('my15').oninput=score15;
function learning19(s){
 el('score19').textContent=s.learned+' / '+s.calls+' on time';
 const diff=s.learned-s.blind;
 el('vs19').textContent=(diff>0?'+':'')+diff+' vs fixed protection · '+s.wins+' shifts ahead, '+s.losses+' behind, '+(s.shifts-s.wins-s.losses)+' tied.';
 const box=el('trace19');box.replaceChildren();
 rows.forEach((r,i)=>{
  const b=document.createElement('button'),gain=r.learnedHits-r.fixed;
  b.textContent='#'+(i+1)+' · '+(gain>0?'+':'')+gain;
  b.onclick=()=>{
   for(const t of box.children)t.setAttribute('aria-pressed',String(t===b));
   el('detail19').textContent='Shift '+(i+1)+' · '+Math.min(i,20)+' earlier observations. Learned A '+r.predictedA+' / B '+(r.batch-r.predictedA)+' → '+r.learnedHits+' on time. Fixed A '+r.fixedA+' / B '+(r.batch-r.fixedA)+' → '+r.fixed+'.'
  };box.append(b)
 });
 box.children[Math.max(0,rows.findIndex(r=>r.fixed!==r.learnedHits))].click()
}
function clear(){
 el('trace19').replaceChildren();
 for(const id of ['score19','vs19','detail19'])el(id).textContent='';
 el('rowSelect').replaceChildren();
 for(const id of ['balance','variance','lockedPlan','actualShift'])el(id).textContent='';
 for(const id of ['prior','possible','normal','blind']){el(id).value=0;el(id+'Count').textContent=''}
 revision++;storeAudit(null);rows=[];cases15=[];
 el('bars15').replaceChildren();el('my15').value=0;el('my15').max=0;
 for(const id of ['known15','ratio15','out15'])el(id).textContent='';
 el('consent').checked=false;el('consent').disabled=true;
 el('results').hidden=true;el('insight').textContent='';el('auditTable').replaceChildren()
}
for(const [id,n] of [['early19',3],['late19',6]]){
 el(id).onclick=()=>{
  el('historyFile').value='';
  const sample=[header,...Array.from({length:12},(_,i)=>'2,4,2,3,'+(i<n?'A':'B')+',25,12,45,4')];
  load(null,sample.join('\n'),n)
 }
}
async function load(file,sample,change){
 clear();const v=revision;
 try{
 if(file&&file.size>64000)throw Error('Maximum file size is 64 KB.');
 const data=sample?sample:file?await file.text():await fetch('./sample.csv').then(r=>{if(!r.ok)throw Error('Sample unavailable.');return r.text()});
 if(v!==revision)return;
 const validRows=[];
 const report=replay(data,r=>validRows.push(r)),s=report.summary;
 cases15=validRows;
 storeAudit(report);rows=report.plans;learning19(s);el('results').hidden=false;el('consent').disabled=false;
 el('insight').textContent=(file?'Uploaded scenarios':sample?'Synthetic switch after '+change+' shifts':'Synthetic example')+' · '+s.shifts+' shifts · '+s.calls+' calls. The ceiling uses the actual delay. It is not a forecast.';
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
 el('actualShift').hidden=true;el('actualShift').textContent='';el('reveal').hidden=false;
 const c=cases15[+el('rowSelect').value];
 el('known15').textContent='A · '+c.a+' ahead at '+c.x+' min each. B · '+c.b+' ahead at '+c.y+' min each. Deadline '+c.deadline+' min.';
 el('my15').max=r.batch;el('my15').value=Math.ceil(r.batch/2);
 el('bars15').replaceChildren();el('out15').textContent='Choose an allocation, then reveal the outcome.';score15()
}
el('rowSelect').onchange=inspect;
el('reveal').onclick=()=>{
 const r=rows[+el('rowSelect').value];if(!r)return;
 el('actualShift').textContent='On time: '+r.fixed+' of '+r.batch+' with the locked split, '+r.before+' originally, '+r.after+' with hindsight.';
 el('actualShift').hidden=false;el('reveal').hidden=true;score15()
};
el('example').onclick=()=>{el('historyFile').value='';load()};
el('historyFile').onchange=e=>{if(e.target.files[0])load(e.target.files[0])};
el('forget').onclick=()=>{clear();el('historyFile').value=''};
el('auditExport').onclick=()=>{
 if(!rows.length)return;
 const csv=['source_row,batch,original_on_time,hindsight_on_time,hindsight_a,hindsight_b,hindsight_gain,prior_delay_cap,nominal_a,nominal_on_time,locked_a,locked_on_time,locked_gain,learned_a,learned_on_time',...rows.map(r=>[r.row,r.batch,r.before,r.after,r.sendA,r.sendB,r.gain,r.cap,r.normalA,r.plain,r.fixedA,r.fixed,r.delta,r.predictedA,r.learnedHits].join(','))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='replay.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
