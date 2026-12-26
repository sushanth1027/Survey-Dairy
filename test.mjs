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
await request(a,'PUT',{...record,notes:'a'.repeat(1500001)},413);
await request(a,'DELETE',{...record,version:2});assert.deepEqual((await request(a)).rows,[]);
assert.equal((await worker.fetch(new Request('https://example.org/api/status'),env)).status,200);
console.log('Passed D1-compatible SQLite tests including Kannada, sketch, isolation, conflicts, limits and deletion');
const file='data:application/pdf;base64,'+Buffer.from('%PDF-1.4\n'+'0'.repeat(930000)).toString('base64');
const doc={...record,id:crypto.randomUUID(),art:{file,kind:'pdf',name:'Survey.pdf',bytes:930009,lines:[]}};
await request(a,'PUT',doc);
const metadata=(await request(a)).rows[0];assert.equal(metadata.art.file,undefined);
await request(a,'PUT',{...metadata,done:true});
const readFile=key=>worker.fetch(new Request('https://example.org/api/surveys?file='+doc.id+'&v=2',{headers:{Authorization:'Bearer '+key}}),env);
assert.equal((await readFile(b)).status,404);assert.equal((await (await readFile(a)).json()).file,file);
await request(a,'PUT',{...metadata,version:2,art:null});
assert.equal((await request(a)).rows[0].art,null);
console.log('Verified PDF storage, original bytes, owner check and attachment removal');


const gps={...record,contacted:true,meeting:false,id:crypto.randomUUID(),gps:'12.9141, 74.8560'};
await request(a,'PUT',gps);
assert.equal((await request(a)).rows.find(x=>x.id===gps.id).gps,gps.gps);
await request(a,'PUT',{...gps,version:1,gps:'91, 74.8'},400);
await request(a,'PUT',{...gps,version:1,gps:'12.9, 181'},400);
assert.deepEqual((await request(b)).rows,[]);
console.log('Verified GPS field persistence, validation and account isolation');
for(const size of [10,15]){
 const id=crypto.randomUUID(),upload=crypto.randomUUID(),bytes=size*1048576;
 const data=randomBytes(bytes);data.write('%PDF-1.4');
 const raw=data.toString('base64');
 const send=(key,query,body)=>worker.fetch(new Request('https://example.org/api/surveys?'+new URLSearchParams(query),{method:body?'PUT':'GET',headers:{authorization:'Bearer '+key},body}),env);
 for(let i=0;i<raw.length;i+=1048576)assert.equal((await send(a,{upload,id,v:0,part:i/1048576},raw.slice(i,i+1048576))).status,200);
 assert.equal((await send(a,{upload,id,v:0,part:20},'AAAA')).status,413);
 await request(a,'PUT',{...record,id,upload,art:{kind:'pdf',name:'test.pdf',lines:[],bytes}});
 const meta=(await request(a)).rows.find(x=>x.id===id);
 await request(a,'PUT',{...meta,done:true});
 assert.equal((await send(b,{file:id,v:2})).status,404);
 let out='';
 for(let part=0;part<meta.art.parts;part++)out+=await (await send(a,{file:id,v:2,part})).text();
 assert.ok(out===raw);
 await request(a,'DELETE',{id,version:2});
 assert.equal(db.prepare('SELECT count(*) AS n FROM sketch_parts WHERE survey=?').get(id).n,0);
 console.log(size+' MiB round trip OK');
}
assert.equal((await request(a)).rows.find(x=>x.id===gps.id).contacted,true);
const measured={...record,id:crypto.randomUUID(),measuredOn:'2026-12-20'};
await request(a,'PUT',measured);
const backlog=async()=> (await request(a)).rows.filter(x=>!x.done&&x.measuredOn);
assert.equal((await backlog())[0].measuredOn,measured.measuredOn);
await request(a,'PUT',{...measured,version:1,measuredOn:'2026-02-31'},400);
await request(a,'PUT',{...measured,version:1,art:doc.art});
assert.equal((await backlog()).length,1);
await request(a,'PUT',{...(await backlog())[0],done:true});
assert.equal((await backlog()).length,0);
console.log('Nakshe status, dates, attachment and completion passed');
