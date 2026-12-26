"""A page on another origin (:8001) calls verify_plan on this site (:8000) through the action bridge."""
from playwright.sync_api import sync_playwright
JS='''async()=>{const P='nsdeploy-actions-v1',O='http://127.0.0.1:8000';const f=document.createElement('iframe');f.src=O+'/bridge/action-bridge.html';
const ready=new Promise((ok,no)=>{setTimeout(()=>no('no bridge'),15000);addEventListener('message',e=>{if(e.origin===O&&e.data?.protocol===P&&e.data.type==='ready')ok()})});document.body.append(f);await ready;
const c=new MessageChannel();let id=0;const ask=m=>new Promise(ok=>{c.port1.onmessage=e=>ok(e.data);c.port1.postMessage({id:++id,...m})});f.contentWindow.postMessage({protocol:P,type:'connect'},O,[c.port2]);
const cat=await ask({type:'catalog'});const run=(a,r)=>ask({type:'execute',name:'verify_plan',args:a,requestId:r});
const base={ahead_a:2,ahead_b:4,minutes_a:2,minutes_b:3,calls:12,deadline:45,delay:25,send_a:4};
return {names:cat.value.map(x=>x.name),good:await run(base,'r1'),replay:await run(base,'r1'),extra:await run({...base,x:1},'r2'),other:await ask({type:'execute',name:'audit_totals',args:{},requestId:'r3'})}}'''
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto('http://127.0.0.1:8001/links.json');r=g.evaluate(JS)
    assert r['names']==['verify_plan'],r
    assert r['good']['ok'] and r['good']['value']['verdict']=='REFUTED' and r['good']['value']['worst_case_on_time']==6,r
    assert not r['replay']['ok'] and not r['extra']['ok'] and not r['other']['ok'],r
    print('cross-origin: only verify_plan shared; verdict returned; replayed ID, extra field and private action refused');b.close()
