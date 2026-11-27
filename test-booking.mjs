// Run on a disposable local database. Creates two students and one dated interview.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { recommend } from './ui/practice.mjs';

const base = process.env.TEST_BASE || 'http://localhost:8081/api';
const suffix = randomUUID().slice(0,8);
const password = randomUUID();
function browser() {
  let cookie = '';
  return async (path, method = 'GET', body) => {
    const response = await fetch(base + path, {
      method, headers:{'Content-Type':'application/json','X-Portal-Request':'1',Cookie:cookie},
      body:body ? JSON.stringify(body) : undefined
    });
    const next = response.headers.get('set-cookie');
    if (next) cookie = next.split(';')[0];
    return response;
  };
}
const admin = browser(), first = browser(), second = browser();
assert.equal((await first('/slots')).status,401);
assert.equal((await admin('/login','POST',{username:'coordinator',password:process.env.COORDINATOR_PASSWORD || 'CampusDemo-Local21'})).status,200);
for (const [i,client] of [first,second].entries())
  assert.equal((await client('/register','POST',{username:'tester'+i+suffix,password})).status,201);
const opening = {company:'Test '+suffix,role:'Software intern',start:new Date(Date.now()+7*86400000).toISOString().slice(0,16)};
assert.equal((await first('/slots','POST',opening)).status,403);
assert.equal((await admin('/slots','POST',opening)).status,201);
assert.equal((await admin('/slots','POST',opening)).status,409);
const all = await (await first('/slots')).json();
const slot = all.find(s=>s.company === opening.company);
const path = '/slots/'+slot.id+'/booking';
const responses = await Promise.all([first(path,'POST'),second(path,'POST')]);
assert.deepEqual(responses.map(r=>r.status).sort(),[201,409]);
const [owner,other] = responses[0].status===201 ? [first,second] : [second,first];
assert.equal((await other(path,'DELETE')).status,409);
assert.equal((await owner(path,'DELETE')).status,204);
assert.equal((await other(path,'POST')).status,201);
assert.equal((await other(path,'DELETE')).status,204);
assert.equal((await first('/logout','POST')).status,204);
assert.equal((await first('/slots')).status,401);
assert.equal((await first('/login','POST',{username:'tester0'+suffix,password})).status,200);
assert.ok(recommend('SQL database transaction')[0].question.includes('same slot'));
console.log('Passed: permissions, registration, sign-in, publication, duplicate slot, competing bookings, cancellation, rebooking and practice matching.');
