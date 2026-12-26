"use strict";
Object.assign(copy,{
 private:['Synced diary','ಸಿಂಕ್ ಮಾಡಿದ ಡೈರಿ'],enter:['Sign in','ಸೈನ್ ಇನ್'],leave:['Sign out','ಹೊರಬನ್ನಿ'],refresh:['Refresh','ಮರುಲೋಡ್ ಮಾಡಿ'],
 deviceOnly:['This browser only · Not synced','ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ · ಸಿಂಕ್ ಆಗಿಲ್ಲ'],
 sampleDevice:['Sample diary · saved on this device','ಮಾದರಿ ಡೈರಿ · ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ'],
 optionalSync:['Optional cloud sync','ಐಚ್ಛಿಕ ಕ್ಲೌಡ್ ಸಿಂಕ್'],
 syncHint:['If you already have an approved access key, sign in here to open your synced records. Otherwise, continue using the diary on this device.','ಅನುಮೋದಿತ ಪ್ರವೇಶ ಕೀ ಇದ್ದರೆ ಸಿಂಕ್ ಮಾಡಿದ ದಾಖಲೆಗಳನ್ನು ತೆರೆಯಲು ಇಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ. ಇಲ್ಲದಿದ್ದರೆ ಈ ಸಾಧನದಲ್ಲೇ ಡೈರಿ ಬಳಸಿ.'],
 accessKey:['Private access key','ಖಾಸಗಿ ಪ್ರವೇಶ ಕೀ'],
 requestKey:['Request access','ಪ್ರವೇಶ ಕೋರಿಕೆ'],
 guide:['Use an approved key. Your local entries stay separate. A connection is required for private saves.','ಅನುಮೋದಿತ ಕೀ ಬಳಸಿ. ಸ್ಥಳೀಯ ದಾಖಲೆಗಳು ಪ್ರತ್ಯೇಕವಾಗಿರುತ್ತವೆ. ಖಾಸಗಿ ಡೈರಿಗೆ ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯ.'],
 keyHelp:['Save the private key in your password manager. Share only the approval ID with the administrator. Each new request generates a new key.','ಖಾಸಗಿ ಕೀಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಿ. ಅನುಮೋದನೆ ಐಡಿಯನ್ನು ಮಾತ್ರ ನಿರ್ವಾಹಕರಿಗೆ ನೀಡಿ. ಪ್ರತಿ ಹೊಸ ಕೋರಿಕೆಗೆ ಹೊಸ ಕೀ ಸಿಗುತ್ತದೆ.'],
 approval:['Approval ID','ಅನುಮೋದನೆ ಐಡಿ'],denied:['Access key missing or not approved.','ಪ್ರವೇಶ ಕೀ ಇಲ್ಲ ಅಥವಾ ಅನುಮೋದನೆ ಸಿಕ್ಕಿಲ್ಲ.'],
 unavailable:['Connection failed. Try again before closing.','ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಿಲ್ಲ. ಮುಚ್ಚುವ ಮೊದಲು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'],
 large:['The file is too large.','ಫೈಲ್ ತುಂಬಾ ದೊಡ್ಡದಾಗಿದೆ.'],
 conflict:['This record changed. Refresh the diary before editing again.','ದಾಖಲೆ ಬದಲಾಗಿದೆ. ಮತ್ತೆ ತಿದ್ದುವ ಮೊದಲು ಮರುಲೋಡ್ ಮಾಡಿ.'],
 bad:['Check your visit details.','ಭೇಟಿಯ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.'],
 onlineOnly:['Saved to Cloudflare D1. One file up to 15 MB per survey. Sign out on shared devices.','ಕ್ಲೌಡ್‌ಫ್ಲೇರ್ D1 ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ. ಪ್ರತಿ ಸರ್ವೆಗೆ ಒಂದು ಫೈಲ್, ಗರಿಷ್ಠ 15 MB. ಹಂಚಿಕೆಯ ಸಾಧನಗಳಲ್ಲಿ ಹೊರಬನ್ನಿ.']
});
let privateKey='',saving=false;
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('');
async function cloudRequest(key,method='GET',record=null,after=''){
 const res=await fetch('/api/surveys'+(after?'?after='+encodeURIComponent(after):''),{method,redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:record?JSON.stringify(record):undefined});
 const result=await res.json();
 if(!res.ok)throw new Error(result.error);
 return result;
}
function openPrivate(){
 show(modal,topbar('private')+'<div class="inner"><p>'+t('guide')+'</p><label>'+t('accessKey')+'<input type="password" id="keyinput" autocomplete="off" maxlength="64"></label><div id="approval"></div><div class="sideActions">'+btn('generateKey','requestKey','','link')+btn('connect','enter','','primary')+'</div></div>','small')
}
async function generateKey(){
 const key=hex(crypto.getRandomValues(new Uint8Array(32)));
 const digest=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)));
 if(!$('keyinput'))return;
 $('keyinput').value=key;
 $('approval').innerHTML='<p>'+t('keyHelp')+'</p><details><summary>'+t('accessKey')+'</summary><input readonly value="'+key+'"></details><label>'+t('approval')+'<input readonly value="'+digest+'"></label>';
}
function cloudError(e){return ['bad','denied','large','conflict'].includes(e.message)?e.message:'unavailable'}
async function loadPrivate(b){
 if(saving)return;
 const key=privateKey||$('keyinput')?.value.trim().toLowerCase();
 if(!/^[a-f0-9]{64}$/.test(key||''))return toast('denied');
 b.disabled=true;saving=true;
 try{
 const records=[];let after='';
 do{const result=await cloudRequest(key,'GET',null,after);records.push(...result.rows);after=result.after}while(after);
 if(!b.isConnected||(!privateKey&&!modal.open&&!$('cloudLogin')))return;
 privateKey=key;entries=records;currentId=null;query='';filter='any';imageCache.clear();draftArt=work=null;
 if(modal.open)modal.close();
 if(modal.contains($("toasts")))document.body.append($("toasts"));modal.replaceChildren();pickDay(privateKey&&records.length&&page==='diary'?day:indiaDate());
 }catch(e){toast(cloudError(e))}finally{b.disabled=false;saving=false}
}
async function storePrivate(list){
 if(saving)throw Error('conflict');
 saving=true;
 try{
 const changed=list.filter(x=>!entries.includes(x)),removed=entries.filter(x=>!list.some(y=>x.id===y.id));
 const record=changed[0]||removed[0];
 if(!record||changed.length>1||removed.length>1||record.sample)throw Error('bad');
 const payload=changed.length?{...record,version:record.version||0}:{id:record.id,version:record.version};
 const key=privateKey;
 if(payload.art?.file?.length>1398100){
  const raw=payload.art.file.split(',')[1];
  if(raw.length>20971520)throw Error('large');
  payload.upload=crypto.randomUUID();
  payload.art={...payload.art,parts:Math.ceil(raw.length/1048576)};
  delete payload.art.file;
  await transferParts(payload,raw,key);

 }
 if(new TextEncoder().encode(JSON.stringify(payload)).length>1500000)throw Error('large');
 const response=await cloudRequest(key,changed.length?'PUT':'DELETE',payload);
 if(payload.upload)record.art=payload.art;
 if(changed.length)record.version=response.version;
 entries=list;
 }finally{saving=false}
}
function storageBanner(){
 if(demoMode)return '';
 return '<div class="storageBanner'+(privateKey?' synced':' deviceStatus')+'"><b>'+t(privateKey?'private':entries.some(s=>s.sample)?'sampleDevice':'deviceOnly')+'</b>'+ (privateKey?btn('importOld','importOld','upload','link')+btn('sync','refresh','','link')+btn('leave','leave','','link'):btn('private','enter','lock','link'))+'</div>'
}
addEventListener('pageshow',e=>{if(e.persisted&&privateKey)location.reload()});


Object.assign(copy,{
 importOld:['Recover old visits','ಹಳೆಯ ಭೇಟಿಗಳನ್ನು ಪಡೆಯಿರಿ'],
 copyOld:['Copy to shared diary','ಹಂಚಿದ ಡೈರಿಗೆ ನಕಲಿಸಿ'],
 explainOld:['Select a visit saved in this browser before cloud sign-in. Both diary users will see it. The original stays untouched.','ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹಿಂದೆಯೇ ಉಳಿಸಿದ ಭೇಟಿಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ. ಇಬ್ಬರಿಗೂ ಕಾಣಿಸುತ್ತದೆ. ಮೂಲ ಪ್ರತಿ ಉಳಿಯುತ್ತದೆ.'],
 noOld:['No unimported visits found in this browser. Try the original phone and browser.','ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹಳೆಯ ಭೇಟಿಗಳಿಲ್ಲ. ಮೊದಲು ಬಳಸಿದ ಫೋನ್ ಮತ್ತು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಪ್ರಯತ್ನಿಸಿ.'],
 cloudGuide:['Use your access key to open the shared diary. Visits and sketches save directly to Cloudflare D1. Internet required.','ಹಂಚಿದ ಡೈರಿ ತೆರೆಯಲು ಪ್ರವೇಶ ಕೀ ಬಳಸಿ. ಭೇಟಿಗಳು ಮತ್ತು ನಕ್ಷೆಗಳು ನೇರವಾಗಿ ಕ್ಲೌಡ್‌ಫ್ಲೇರ್ D1 ನಲ್ಲಿ ಉಳಿಯುತ್ತವೆ. ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯ.'],
 oldHint:['For an older entry, sign in on the original device and choose Recover old visits.','ಹಳೆಯ ಭೇಟಿಗಾಗಿ ಹಿಂದಿನ ಸಾಧನದಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ ಮತ್ತು ಹಳೆಯ ಭೇಟಿಗಳನ್ನು ಪಡೆಯಿರಿ ಆಯ್ಕೆಮಾಡಿ.'],
 recoveryError:['Cannot read old visits in this browser.','ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಹಳೆಯ ಭೇಟಿಗಳನ್ನು ಓದಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ.']
});
function loginPage(){
 $('head').replaceChildren();
 $('app').className='loginWrap';
 $('app').innerHTML='<section class="panel loginCard"><div class="loginArt"><img width="52" height="52" src="mark.svg" alt=""></div><div class="inner"><div class="langs"><button data-a="en" aria-pressed="'+!lang+'">English</button><button data-a="kn" aria-pressed="'+!!lang+'">ಕನ್ನಡ</button></div><h1>'+t('brand')+'</h1><p>'+t('cloudGuide')+'</p><form id="cloudLogin"><label>'+t('accessKey')+'<input id="keyinput" required type="password" autocomplete="off" spellcheck="false"></label><button class="primary" type="submit">'+ic('lock')+t('enter')+'</button></form><p>'+t('oldHint')+'</p></div></section>';
 $('cloudLogin').onsubmit=e=>{e.preventDefault();loadPrivate(e.target.querySelector('button'))};
}
function readOld(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('survey-diary-v1');
  let missing=false;
  request.onupgradeneeded=()=>{missing=true;request.transaction.abort()};
  request.onerror=()=>missing?resolve([]):reject(request.error);
  request.onsuccess=()=>{
   const db=request.result;
   try{
    const q=db.transaction('planner','readonly').objectStore('planner').get('surveys');
    q.onsuccess=()=>resolve(cleanProductionDiary(q.result||[]).filter(x=>!get(x.id)&&!x.art?.plot));
    q.onerror=()=>reject(q.error);
   }catch(e){reject(e)}finally{db.close()}
  };
 })
}
async function importOld(){
 if(!privateKey||saving)return;
 try{
  const rows=await readOld();
  show(modal,topbar('importOld')+'<div class="inner"><p>'+t(rows.length?'explainOld':'noOld')+'</p>'+rows.map(x=>'<section class="mapJob"><strong>'+esc(x.date)+' · '+esc(x.time)+'</strong><p>'+esc([x.applicant,x.village,x.sy].filter(Boolean).join(' · '))+'</p>'+btn('copyOld','copyOld','upload','primary','data-old="'+esc(x.id)+'"')+'</section>').join('')+'</div>','small')
 }catch{toast('recoveryError')}
}
async function copyOld(b){
 if(!privateKey||saving)return;
 b.disabled=true;
 try{
  const rec=(await readOld()).find(x=>x.id===b.dataset.old);
  if(!rec||!b.isConnected)return toast('conflict');
  await writeList([...entries,{...rec,version:0}],'saved',()=>{day=rec.date;month=day.slice(0,7)+'-01';page='diary'})
 }catch{toast('recoveryError')}finally{b.disabled=false}
}
