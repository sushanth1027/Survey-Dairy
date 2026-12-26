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
 if(url.pathname!=='/api/surveys')return fail(404,'missing');
 if(req.headers.has('Origin')&&req.headers.get('Origin')!==url.origin)return fail(403,'denied');
 const key=req.headers.get('Authorization')||'';
 if(!/^Bearer [0-9a-f]{64}$/.test(key))return fail(401,'denied');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf8.encode(key.slice(7)))),n=>n.toString(16).padStart(2,'0')).join('');
 const user=await db.prepare('SELECT owner_id FROM diary_access WHERE key_hash=? AND enabled=1').bind(hash).first();
 if(!user)return fail(401,'denied');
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

