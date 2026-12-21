import {header,replay} from './audit.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const sample=fs.readFileSync(new URL('sample.csv',import.meta.url),'utf8');
const s=replay(sample).summary;
assert.deepEqual([s.prior,s.normal,s.blind,s.possible,s.net,s.hindsightGap],[40,50,50,53,10,3]);
let count=0;
for(const cap of [0,5,20,60])for(const a of [0,4,20])for(const b of [0,2,8])for(const n of [1,6,12,51])for(const end of [5,20,45]){
 const past='0,0,3,3,A,'+cap+',3,30,1';
 const scenario=(side,delay,sent)=>[a,b,2,3,side,delay,n,end,sent].join(',');
 const done=(i,side,delay)=>{
  let hits=0;
  for(let k=1;k<=n;k++)hits+=Number((k<=i?(a+k)*2+(side==='A'?delay:0):(b+k-i)*3+(side==='B'?delay:0))<=end);
  return hits
 };
 const options=Array.from({length:n+1},(_,i)=>Math.min(done(i,'A',cap),done(i,'B',cap)));
 let locked;
 for(const side of ['A','B'])for(const delay of [0,7,30,120])for(const sent of [0,n]){
  const result=replay([header,past,scenario(side,delay,sent),scenario(side,1440-delay,n)].join('\n'));
  const r=result.plans[1];
  locked??=r.fixedA;
  assert.equal(r.cap,cap);
  assert.equal(r.fixedA,locked);
  assert.equal(options[r.fixedA],Math.max(...options));
  assert.equal(r.fixed,done(r.fixedA,side,delay));
  assert.equal(r.before,done(sent,side,delay));
  assert(r.fixed<=r.after&&r.plain<=r.after);
  count++
 }
}
console.log(count,'prior-only allocation checks passed');
