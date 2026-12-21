import {replay,header} from './audit.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
let content=fs.readFileSync(new URL('sample.csv',import.meta.url),'utf8');
const s=replay(content).summary;
assert.deepEqual([s.calls,s.prior,s.possible,s.improvement,s.unavoidableLate],[62,40,53,13,9]);
for(const row of ['2,4,4,3,A,25,12,45,13','x,0,4,3,A,25,12,45,6','2,4,4,3,C,25,12,45,6','2,4,4,3,A,25,12,45,6,extra','2,4,0,3,A,25,12,45,6',''])assert.throws(()=>replay(header+'\n'+row));
const text=header+'\n'+'2,4,4,3,A,25,500,45,6\n'.repeat(500);
assert.equal(replay(text).summary.calls,250000);
assert.throws(()=>replay(text+'2,4,4,3,A,25,500,45,6'));
console.log('Audit validation passed')
