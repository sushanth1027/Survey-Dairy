import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes,createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import worker from './dist/_worker.js';
const db=new DatabaseSync(':memory:');db.exec(readFileSync('schema.sql','utf8'));
const env={SURVEY_DB:{prepare(sql){const q=db.prepare(sql);let params=[];return {bind(...p){params=p;return this},first(){return q.get(...params)},all(){return {results:q.all(...params)}},run(){return {meta:q.run(...params)}}}}}};
function account(name){
 const key=randomBytes(32).toString('hex');
 db.prepare('INSERT INTO diary_access(key_hash,owner_id) VALUES (?,?)').run(createHash('sha256').update(key).digest('hex'),name);
 return key;
}
async function request(key,method='GET',record=null,status=200){
 const req=new Request('https://example.org/api/surveys',{method,headers:{authorization:'Bearer '+key,'content-type':'application/json'},body:record?JSON.stringify(record):undefined});
 const res=await worker.fetch(req,env);assert.equal(res.status,status);return res.json();
}
const a=account('one'),b=account('two');
const record={id:crypto.randomUUID(),version:0,date:'2026-12-26',time:'15:30',village:'ಉಡುಪಿ',done:false,purpose:'boundary',art:{lines:[{ink:'black',p:[[10,30],[88,91]]}]}};
await request('','GET',null,401);await request(randomBytes(32).toString('hex'),'GET',null,401);
await request(a,'PUT',record);assert.deepEqual((await request(a)).rows,[{...record,version:1}]);
assert.deepEqual((await request(b)).rows,[]);
await request(b,'DELETE',{...record,version:1},409);
await request(a,'PUT',{...record,version:1,done:true});
await request(a,'PUT',{...record,version:1},409);
await request(a,'PUT',{...record,notes:'a'.repeat(131072)},413);
await request(a,'DELETE',{...record,version:2});assert.deepEqual((await request(a)).rows,[]);
assert.equal((await worker.fetch(new Request('https://example.org/api/status'),env)).status,200);
console.log('Passed D1-compatible SQLite tests including Kannada, sketch, isolation, conflicts, limits and deletion');
