const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const fail=(status,error)=>json({error},status);
const utf8=new TextEncoder();
function valid(rec){
 if(!rec||typeof rec!=='object'||rec.sample||typeof rec.village!=='string'||!rec.village.trim()||rec.village.length>120||typeof rec.done!=='boolean')return false;
 if(!['boundary','division','measure','verification','other'].includes(rec.purpose))return false;
 if(typeof rec.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(rec.date)||!Number.isFinite(Date.parse(rec.date))||new Date(rec.date).toISOString().slice(0,10)!==rec.date)return false;
 if(typeof rec.time!=='string'||!/^([01]\d|2[03]):[0-5]\d$/.test(rec.time))return false;
 for(const k of ['notes','applicant','landmark','contact','sy'])if(rec[k]!=null&&typeof rec[k]!=='string')return false;
 if(rec.gps!=null&&rec.gps!==''){if(typeof rec.gps!=='string'||rec.gps.length>64)return false;const p=rec.gps.split(',').map(x=>x.trim());if(p.length!==2||p.some(x=>!x||!Number.isFinite(Number(x)))||Math.abs(Number(p[0]))>90||Math.abs(Number(p[1]))>180)return false}
 if(rec.measuredOn!=null&&(typeof rec.measuredOn!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(rec.measuredOn)||!Number.isFinite(Date.parse(rec.measuredOn))||new Date(rec.measuredOn).toISOString().slice(0,10)!==rec.measuredOn))return false;
 if(!rec.art)return true;
 const {photo,lines,plot,kind,file,name}=rec.art;
 if(kind){
 const prefix={jpeg:'data:image/jpeg;base64,/9j/',png:'data:image/png;base64,iVBORw0KGgo',pdf:'data:application/pdf;base64,JVBERi0'}[kind];
 if(typeof prefix!=='string'||typeof name!=='string'||name.length>200||!name.toLowerCase().match(kind==='jpeg'?/\.jpe?g$/:kind==='png'?/\.png$/:/\.pdf$/))return false;
 if(file!==undefined){
 if(typeof file!=='string'||!file.startsWith(prefix)||file.length>1398140)return false;
 try{if(atob(file.split(',')[1]).length>1048576)return false}catch{return false}
 }
 }else if(file!==undefined)return false;
 return !plot&&(!photo||typeof photo==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(photo))&&Array.isArray(lines)&&lines.every(l=>l&&['black','red','green','blue'].includes(l.ink)&&Array.isArray(l.p)&&l.p.length&&l.p.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)));
}
async function api(req,env,url){
 const db=env.SURVEY_DB;
 if(!db)return fail(503,'unavailable');
 if(url.pathname==='/api/status'&&req.method==='GET'){
  await db.prepare('SELECT id FROM surveys WHERE 0').all();
  await db.prepare('SELECT owner_id FROM diary_access WHERE 0').all();
  return json({database:'ready'});
 }
 if(req.headers.has('Origin')&&req.headers.get('Origin')!==url.origin)return fail(403,'denied');
 if(req.headers.has('Sec-Fetch-Site')&&!['same-origin','none'].includes(req.headers.get('Sec-Fetch-Site')))return fail(403,'denied');
 const user=await authenticate(req,db,url);
 if(user instanceof Response)return user;
 if(url.pathname!=='/api/surveys')return fail(404,'missing');
 const owner=user.owner_id;
 const idOK=id=>typeof id==='string'&&/^[0-9a-f-]{24,64}$/.test(id);
 const uploadOK=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x);
 const init=()=>db.prepare('CREATE TABLE IF NOT EXISTS sketch_parts(owner TEXT, survey TEXT, upload TEXT, revision INTEGER, part INTEGER, payload TEXT NOT NULL, created INTEGER DEFAULT (unixepoch()), PRIMARY KEY(owner,survey,upload,part))').run();
 const part=Number(url.searchParams.get('part')||0);
 if(!Number.isInteger(part)||part<0||part>=20)return fail(413,'large');
 if(req.method==='PUT'&&url.searchParams.has('upload')){
  const upload=url.searchParams.get('upload'),id=url.searchParams.get('id'),revision=Number(url.searchParams.get('v'));
  if(!uploadOK(upload)||!idOK(id)||!Number.isSafeInteger(revision)||revision<0)return fail(400,'bad');
  if(Number(req.headers.get('Content-Length'))>1048576)return fail(413,'large');
  const payload=await req.text();
  if(!payload.length||payload.length>1048576||payload.length%4||/[^A-Za-z0-9+/=]/.test(payload)||payload.slice(0,-2).includes('='))return fail(400,'bad');
  try{atob(payload)}catch{return fail(400,'bad')}
  if(!part){
   await init();
   await db.prepare('DELETE FROM sketch_parts WHERE owner=? AND created<unixepoch()-86400 AND NOT EXISTS (SELECT 1 FROM surveys WHERE owner_id=owner AND id=survey AND sketch_key=upload)').bind(owner).run();
  }
  const write=await db.prepare('INSERT OR IGNORE INTO sketch_parts(owner,survey,upload,revision,part,payload) VALUES(?,?,?,?,?,?)').bind(owner,id,upload,revision,part,payload).run();
  if(!write.meta.changes){
   const same=await db.prepare('SELECT 1 FROM sketch_parts WHERE owner=? AND survey=? AND upload=? AND revision=? AND part=? AND payload=?').bind(owner,id,upload,revision,part,payload).first();
   if(!same)return fail(409,'conflict');
  }
  return json({ok:true});
 }
 if(req.method==='GET'){
  const fileId=url.searchParams.get('file');
 if(fileId){
 if(!idOK(fileId))return fail(400,'bad');
 const row=await db.prepare("SELECT sketch_key,json_extract(details,'$.art.file') AS file FROM surveys WHERE owner_id=? AND id=? AND version=? AND deleted=0").bind(owner,fileId,Number(url.searchParams.get('v'))).first();
 if(row?.sketch_key){
  const chunk=await db.prepare('SELECT payload FROM sketch_parts WHERE owner=? AND survey=? AND upload=? AND part=?').bind(owner,fileId,row.sketch_key,part).first();
  return chunk?new Response(chunk.payload,{headers:{'Cache-Control':'private, no-store','Content-Type':'text/plain'}}):fail(404,'missing');
 }
 return row?.file?json(row):fail(404,'missing')
 }
 const cursor=url.searchParams.get('after')||'';
  if(cursor&&!idOK(cursor))return fail(400,'bad');
  const {results}=await db.prepare("SELECT id,json_remove(details, '$.art.file') AS details,version FROM surveys WHERE owner_id=? AND id>? AND deleted=0 ORDER BY id LIMIT 32").bind(owner,cursor).all();
  return json({rows:results.map(r=>({...JSON.parse(r.details),id:r.id,version:r.version})),after:results.length===32?results.at(-1).id:null});
 }
 if(!['PUT','DELETE'].includes(req.method))return fail(405,'bad');
 if(req.headers.get('Content-Type')!=='application/json')return fail(415,'bad');
 if(Number(req.headers.get('Content-Length'))>1500000)return fail(413,'large');
 const body=await req.text();
 if(utf8.encode(body).length>1500000)return fail(413,'large');
 let rec;try{rec=JSON.parse(body)}catch{return fail(400,'bad')}
 if(!idOK(rec?.id)||!Number.isSafeInteger(rec.version)||rec.version<0)return fail(400,'bad');
 const {id,version}=rec;
 let q,keyNext=null;
 const prev=version?await db.prepare('SELECT sketch_key FROM surveys WHERE owner_id=? AND id=? AND version=? AND deleted=0').bind(owner,id,version).first():null;
 if(version&&!prev)return fail(409,'conflict');
 if(req.method==='DELETE'){
 q=db.prepare("UPDATE surveys SET deleted=1,sketch_key=NULL,details='{}',version=version+1,updated_at=CURRENT_TIMESTAMP WHERE owner_id=? AND id=? AND version=? AND deleted=0").bind(owner,id,version);
 }else{
 if(!valid(rec))return fail(400,'bad');
 if(rec.art){delete rec.art.parts}
 if(rec.upload){
  if(!uploadOK(rec.upload)||!rec.art?.kind||rec.art.file)return fail(400,'bad');
  const {results}=await db.prepare("SELECT part,length(payload) AS n,substr(payload,1,12) AS start,substr(payload,-2) AS tail FROM sketch_parts WHERE owner=? AND survey=? AND upload=? AND revision=? ORDER BY part").bind(owner,id,rec.upload,version).all();
  const prefix={pdf:'JVBERi0',png:'iVBORw0KGgo',jpeg:'/9j/'}[rec.art.kind];
  if(!results.length||!results[0].start.startsWith(prefix)||results.some((r,i)=>r.part!==i||(i<results.length-1&&(r.n!==1048576||r.tail.includes('=')))))return fail(400,'bad');
  const bytes=results.reduce((n,r)=>n+r.n*3/4,0)-results.at(-1).tail.split('=').length+1;
  if(bytes>15728640)return fail(413,'large');
  if(bytes!==rec.art.bytes)return fail(400,'bad');
  rec.art.parts=results.length;
  keyNext=rec.upload;
 }else if(rec.art?.kind&&!rec.art.file){
 const old=await db.prepare("SELECT json_extract(details,'$.art') AS art FROM surveys WHERE owner_id=? AND id=? AND version=? AND deleted=0").bind(owner,id,version).first();
 if(!old?.art)return fail(409,'conflict');
 rec.art=JSON.parse(old.art);
 keyNext=prev?.sketch_key||null;
 if(!keyNext&&!rec.art.file)return fail(400,'bad')
 }
 const data={};
 for(const field of ['village','time','date','purpose','notes','contact','applicant','landmark','sy','gps','done','art','contacted','meeting','measuredOn'])data[field]=rec[field];
 const args=[rec.date,rec.time,JSON.stringify(data),keyNext,owner,id];
 q=version?db.prepare('UPDATE surveys SET visit_date=?,visit_time=?,details=?,sketch_key=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE owner_id=? AND id=? AND deleted=0 AND version=?').bind(...args,version):db.prepare('INSERT OR IGNORE INTO surveys(visit_date,visit_time,details,sketch_key,owner_id,id) VALUES(?,?,?,?,?,?)').bind(...args);
 }
 const result=await q.run();
 if(result.meta.changes&&prev?.sketch_key&&prev.sketch_key!==keyNext){
  await db.prepare('DELETE FROM sketch_parts WHERE owner=? AND survey=? AND upload=?').bind(owner,id,prev.sketch_key).run().catch?.(()=>{});
 }
 return result.meta.changes?json({version:version+1}):fail(409,'conflict');
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 try{return await api(req,env,url)}catch{return fail(503,'unavailable')}
}};


const authSchema=[
 "CREATE TABLE IF NOT EXISTS book_users(login TEXT PRIMARY KEY,access_id TEXT NOT NULL,salt TEXT NOT NULL,verifier TEXT NOT NULL)",
 "CREATE TABLE IF NOT EXISTS book_sessions(digest TEXT PRIMARY KEY,login TEXT NOT NULL,expires INTEGER NOT NULL)",
 "CREATE TABLE IF NOT EXISTS book_attempts(bucket TEXT PRIMARY KEY,hits INTEGER NOT NULL,expires INTEGER NOT NULL)",
 "CREATE TABLE IF NOT EXISTS book_resets(login TEXT PRIMARY KEY,code TEXT NOT NULL,expires INTEGER NOT NULL)",
 "CREATE TRIGGER IF NOT EXISTS book_password_changed AFTER UPDATE OF verifier ON book_users BEGIN DELETE FROM book_sessions WHERE login=NEW.login; DELETE FROM book_resets WHERE login=NEW.login; END"
];

const hexString=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
const randomToken=()=>hexString(crypto.getRandomValues(new Uint8Array(32)));
const digest=async value=>hexString(await crypto.subtle.digest('SHA-256',utf8.encode(value)));
async function verifier(password,salt){
 const key=await crypto.subtle.importKey('raw',utf8.encode(password),'PBKDF2',false,['deriveBits']);
 return hexString(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:utf8.encode(salt),iterations:100000},key,256));
}
const cookieName='__Host-survey';
function cookieResponse(login,token,age){
 const r=json({login});
 r.headers.set('Set-Cookie',cookieName+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict'+(age!=null?'; Max-Age='+age:''));
 return r;
}
async function authenticate(req,db,url){
 const token=(req.headers.get('Cookie')||'').match(/(?:^|; *)__Host-survey=([a-f0-9]{64})(?:;|$)/)?.[1];
 const hash=token?await digest(token):null;
 const now=Math.floor(Date.now()/1000);
 if(url.pathname==='/api/login'){
  if(req.method!=='POST'||req.headers.get('Content-Type')!=='application/json'||Number(req.headers.get('Content-Length'))>2048)return fail(400,'bad');
  let data;try{data=await req.json()}catch{return fail(400,'bad')}
  const login=String(data?.login||'').trim().toLowerCase(),pass=data?.password;
  if(!['sushanth','prashanth'].includes(login)||typeof pass!=='string'||!/^[a-f0-9]{64}$/.test(pass))return fail(401,'denied');
  for(const sql of authSchema)await db.prepare(sql).run();
  const bucket=await digest(login+'|'+(req.headers.get('CF-Connecting-IP')||'local')+'|'+Math.floor(now/600));
  const rate=await db.prepare('INSERT INTO book_attempts VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(bucket,now+600).first();
  if(rate.hits>12)return fail(429,'slow');
  const account=await db.prepare('SELECT invite,access FROM book_invites WHERE login=?').bind(login).first();
  if(!account)return fail(401,'denied');
  const user=await db.prepare('SELECT * FROM book_users WHERE login=?').bind(login).first();
  let expected=user?.salt;
  if(data.issue||data.change){
   if(!hash||!user||!await db.prepare('SELECT 1 FROM book_sessions s JOIN diary_access a ON a.key_hash=? WHERE a.enabled=1 AND s.digest=? AND s.login=? AND s.expires>?').bind(account.access,hash,login,now).first())return fail(401,'denied');
   if(await verifier(pass,user.salt)!==user.verifier)return fail(401,'denied');
   if(data.issue){
    if(login!=='sushanth')return fail(403,'denied');
    const code=randomToken();
    const result=await db.prepare("INSERT OR REPLACE INTO book_resets SELECT login,?,? FROM book_users WHERE login='prashanth' AND EXISTS(SELECT 1 FROM book_sessions WHERE digest=? AND login='sushanth' AND expires>?)").bind(await digest(code),now+900,hash,now).run();
    if(!result.meta.changes)return fail(409,'notReady');
    return json({code});
   }
   if(typeof data.change!=='string'||!/^[a-f0-9]{64}$/.test(data.change)||data.change===pass)return fail(400,'bad');
   const salt=randomToken(),v=await verifier(data.change,salt);
   const result=await db.prepare('UPDATE book_users SET salt=?,verifier=? WHERE login=? AND salt=?').bind(salt,v,login,user.salt).run();
   if(!result.meta.changes)return fail(401,'denied');
   return cookieResponse('', '',0);
  }
  if(data.reset){
   if(!user||typeof data.reset!=='string')return fail(401,'denied');
   const salt=randomToken(),v=await verifier(pass,salt);
   const result=await db.prepare('UPDATE book_users SET salt=?,verifier=? WHERE login=? AND salt=? AND EXISTS(SELECT 1 FROM book_resets WHERE login=? AND code=? AND expires>?)').bind(salt,v,login,user.salt,login,await digest(data.reset),now).run();
   if(!result.meta.changes)return fail(401,'denied');
   expected=salt;
  }else if(data.setup){
   if(user||typeof data.setup!=='string'||await digest(data.setup)!==account.invite)return fail(401,'denied');
   const salt=randomToken(),v=await verifier(pass,salt);
   const created=await db.prepare('INSERT OR IGNORE INTO book_users SELECT ?,key_hash,?,? FROM diary_access WHERE key_hash=? AND enabled=1').bind(login,salt,v,account.access).run();
   expected=salt;
   if(!created.meta.changes)return fail(401,'denied');
  }else{
   if(!user||await verifier(pass,user.salt)!==user.verifier)return fail(401,'denied');
  }
  if(!await db.prepare('SELECT 1 FROM diary_access WHERE enabled=1 AND key_hash=?').bind(account.access).first())return fail(401,'denied');
  const next=randomToken(),age=data.remember===true?2592000:43200;
  await db.prepare('DELETE FROM book_sessions WHERE expires<=? OR digest=?').bind(now,hash||'').run();
  await db.prepare('DELETE FROM book_attempts WHERE expires<=? OR bucket=?').bind(now,bucket).run();
  const added=await db.prepare('INSERT INTO book_sessions SELECT ?,login,? FROM book_users WHERE login=? AND salt=?').bind(await digest(next),now+age,login,expected).run();
  if(!added.meta.changes)return fail(401,'denied');
  return cookieResponse(login,next,data.remember===true?age:null);
 }
 if(url.pathname==='/api/logout'&&req.method==='POST'){
  if(hash)await db.prepare('DELETE FROM book_sessions WHERE digest=?').bind(hash).run();
  return cookieResponse('', '',0);
 }
 if(!hash)return fail(401,'denied');
 const user=await db.prepare('SELECT a.owner_id,s.login FROM book_sessions s JOIN book_users u ON s.login=u.login JOIN diary_access a ON a.key_hash=u.access_id WHERE a.enabled=1 AND s.digest=? AND s.expires>?').bind(hash,now).first();
 if(!user)return fail(401,'denied');
 return url.pathname==='/api/session'?json({login:user.login}):user;
}
