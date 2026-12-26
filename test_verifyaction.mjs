import assert from 'node:assert/strict';
import {verifyPlan as v} from './verify-action.js';
const base={ahead_a:2,ahead_b:4,minutes_a:2,minutes_b:3,calls:12,deadline:45,delay:25,send_a:4};
const r=v(base);assert.equal(r.verdict,'REFUTED');console.log(r.branches,r.counter_proposal,r.safe_deadline);
let seed=7,n=0;const rnd=(a,b)=>a+(seed=(seed*48271)%2147483647)%(b-a+1);
for(let k=0;k<4000;k++){
 const p={ahead_a:rnd(0,6),ahead_b:rnd(0,6),minutes_a:rnd(1,6),minutes_b:rnd(1,6),calls:rnd(1,14),deadline:rnd(1,60),delay:rnd(0,30),send_a:0};p.send_a=rnd(0,p.calls);
 // oracle: explicit list of finish times
 const score=(a,d,late)=>[[a,p.ahead_a,p.minutes_a,'A'],[p.calls-a,p.ahead_b,p.minutes_b,'B']].reduce((t,[c,h,s,x])=>t+Array.from({length:c},(_,i)=>(h+i+1)*s+(x===late?p.delay:0)).filter(f=>f<=d).length,0);
 const worst=(a,d)=>Math.min(score(a,d,'A'),score(a,d,'B'));
 const top=d=>Math.max(...Array.from({length:p.calls+1},(_,a)=>worst(a,d)));
 let need=1;while(top(need)<p.calls)need++;
 const o=v(p);assert.equal(o.worst_case_on_time,worst(p.send_a,p.deadline));assert.equal(o.counter_proposal.worst_case_on_time,top(p.deadline));assert.equal(o.safe_deadline.minutes,need);assert.equal(o.verdict==='HOLDS',o.worst_case_on_time===p.calls);n++;
}
for(const bad of [{},{...base,calls:0},{...base,send_a:13},{...base,delay:1.5},{...base,deadline:'45'}])assert.equal(v(bad).ok,false);
console.log(n+' random plans match an independent oracle; 5 invalid inputs rejected');
