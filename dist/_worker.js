const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const fail=(status,error)=>json({error},status);
const utf8=new TextEncoder();
function valid(rec){
 if(!rec||typeof rec!=='object'||rec.sample||typeof rec.village!=='string'||!rec.village.trim()||rec.village.length>120||typeof rec.done!=='boolean')return false;
 if(!['boundary','division','measure','verification','other'].includes(rec.purpose))return false;
 if(typeof rec.date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(rec.date)||!Number.isFinite(Date.parse(rec.date))||new Date(rec.date).toISOString().slice(0,10)!==rec.date)return false;
 if(typeof rec.time!=='string'||!/^([01]\d|2[03]):[0-5]\d$/.test(rec.time))return false;
 for(const k of ['notes','applicant','landmark','contact','sy'])if(rec[k]!=null&&typeof rec[k]!=='string')return false;
 if(!rec.art)return true;
 const {photo,lines,plot}=rec.art;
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
 if(req.method==='GET'){
  const cursor=url.searchParams.get('after')||'';
  if(cursor&&!idOK(cursor))return fail(400,'bad');
  const {results}=await db.prepare('SELECT id,details,version FROM surveys WHERE owner_id=? AND id>? AND deleted=0 ORDER BY id LIMIT 32').bind(owner,cursor).all();
  return json({rows:results.map(r=>({...JSON.parse(r.details),id:r.id,version:r.version})),after:results.length===32?results.at(-1).id:null});
 }
 if(!['PUT','DELETE'].includes(req.method))return fail(405,'bad');
 if(req.headers.get('Content-Type')!=='application/json')return fail(415,'bad');
 if(Number(req.headers.get('Content-Length'))>131072)return fail(413,'large');
 const body=await req.text();
 if(utf8.encode(body).length>131072)return fail(413,'large');
 let rec;try{rec=JSON.parse(body)}catch{return fail(400,'bad')}
 if(!idOK(rec?.id)||!Number.isSafeInteger(rec.version)||rec.version<0)return fail(400,'bad');
 const {id,version}=rec;
 let q;
 if(req.method==='DELETE'){
 q=db.prepare("UPDATE surveys SET deleted=1,details='{}',version=version+1,updated_at=CURRENT_TIMESTAMP WHERE owner_id=? AND id=? AND version=? AND deleted=0").bind(owner,id,version);
 }else{
 if(!valid(rec))return fail(400,'bad');
 const data={};
 for(const field of ['village','time','date','purpose','notes','contact','applicant','landmark','sy','done','art'])data[field]=rec[field];
 const args=[rec.date,rec.time,JSON.stringify(data),owner,id];
 q=version?db.prepare('UPDATE surveys SET visit_date=?,visit_time=?,details=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE owner_id=? AND id=? AND deleted=0 AND version=?').bind(...args,version):db.prepare('INSERT OR IGNORE INTO surveys(visit_date,visit_time,details,owner_id,id) VALUES(?,?,?,?,?)').bind(...args);
 }
 const result=await q.run();
 return result.meta.changes?json({version:version+1}):fail(409,'conflict');
}
export default {async fetch(req,env){
 const url=new URL(req.url);
 if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 try{return await api(req,env,url)}catch{return fail(503,'unavailable')}
}};
