import {performance} from 'node:perf_hooks';
import {pathToFileURL} from 'node:url';
import {handoff20} from './hedge.js';
import {verifyPlan as current} from './verify-plan.js';
const refIndex=process.argv.indexOf('--reference');
const previous=refIndex>=0?(await import(pathToFileURL(process.argv[refIndex+1]).href)).verifyPlan:null;
const inputs={a:2,b:4,x:2,y:3,delay:25},batch=500,deadline=1200;
const cases=[0,1,100].map(budget=>({inputs,batch,deadline,handoff:handoff20(inputs,batch,deadline,budget,0)}));
const make=(budget,t)=>({inputs,batch,deadline,handoff:handoff20(inputs,batch,deadline,budget,t)});
for(const b of [50,500]){const x=make(b,0);cases.push(x,make(b,x.handoff.latest??deadline));}
function measure(fn){
 for(const p of cases)if(!fn(p).verified)throw Error('Verification failed');
 const times=[];
 for(const p of cases){const start=performance.now();if(!fn(p).verified)throw Error();times.push(performance.now()-start)}
 return times
}
const all=previous?{previous:[],current:[]}:{current:[]};
for(const order of [['previous','current'],['current','previous'],['previous','current'],['current','previous']]){
 for(const label of order){if(label in all)all[label].push(...measure(label==='previous'?previous:current))}
}
for(const [label,times] of Object.entries(all)){
 const a=times.sort((x,y)=>x-y),n=a.length,median=(a[Math.floor((n-1)/2)]+a[Math.floor(n/2)])/2;
 console.log(label,n,'p50',median.toFixed(2),'p95',a[Math.ceil(n*.95)-1].toFixed(2),'ms')
}
