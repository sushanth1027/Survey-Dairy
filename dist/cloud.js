"use strict";
Object.assign(copy,{
 private:['Private diary','ಖಾಸಗಿ ಡೈರಿ'],enter:['Open private diary','ಖಾಸಗಿ ಡೈರಿ ತೆರೆಯಿರಿ'],leave:['Sign out','ಹೊರಬನ್ನಿ'],refresh:['Refresh','ಮರುಲೋಡ್ ಮಾಡಿ'],
 deviceOnly:['Local demo · Only on this browser','ಮಾದರಿ · ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮಾತ್ರ'],
 accessKey:['Private access key','ಖಾಸಗಿ ಪ್ರವೇಶ ಕೀ'],
 requestKey:['Request access','ಪ್ರವೇಶ ಕೋರಿಕೆ'],
 guide:['Use an approved key. Your local entries stay separate. A connection is required for private saves.','ಅನುಮೋದಿತ ಕೀ ಬಳಸಿ. ಸ್ಥಳೀಯ ದಾಖಲೆಗಳು ಪ್ರತ್ಯೇಕವಾಗಿರುತ್ತವೆ. ಖಾಸಗಿ ಡೈರಿಗೆ ಇಂಟರ್ನೆಟ್ ಅಗತ್ಯ.'],
 keyHelp:['Save the private key in your password manager. Share only the approval ID with the administrator. Each new request generates a new key.','ಖಾಸಗಿ ಕೀಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಿ. ಅನುಮೋದನೆ ಐಡಿಯನ್ನು ಮಾತ್ರ ನಿರ್ವಾಹಕರಿಗೆ ನೀಡಿ. ಪ್ರತಿ ಹೊಸ ಕೋರಿಕೆಗೆ ಹೊಸ ಕೀ ಸಿಗುತ್ತದೆ.'],
 approval:['Approval ID','ಅನುಮೋದನೆ ಐಡಿ'],denied:['Access key missing or not approved.','ಪ್ರವೇಶ ಕೀ ಇಲ್ಲ ಅಥವಾ ಅನುಮೋದನೆ ಸಿಕ್ಕಿಲ್ಲ.'],
 unavailable:['Connection failed. Try again before closing.','ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಿಲ್ಲ. ಮುಚ್ಚುವ ಮೊದಲು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'],
 large:['This visit exceeds 128 KB. Use a smaller sketch or remove the photo.','ಈ ದಾಖಲೆಯ ಗಾತ್ರ 128 KB ಮೀರಿದೆ. ಚಿಕ್ಕ ರೇಖಾಚಿತ್ರ ಬಳಸಿ ಅಥವಾ ಫೋಟೋ ತೆಗೆದುಹಾಕಿ.'],
 conflict:['This record changed. Refresh the diary before editing again.','ದಾಖಲೆ ಬದಲಾಗಿದೆ. ಮತ್ತೆ ತಿದ್ದುವ ಮೊದಲು ಮರುಲೋಡ್ ಮಾಡಿ.'],
 bad:['Check your visit details.','ಭೇಟಿಯ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.'],
 onlineOnly:['Saved to Cloudflare D1. Use small sketches. Each record can be up to 128 KB. Sign out on shared devices.','ಕ್ಲೌಡ್‌ಫ್ಲೇರ್ D1 ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ. ಚಿಕ್ಕ ರೇಖಾಚಿತ್ರ ಬಳಸಿ. ಪ್ರತಿ ದಾಖಲೆಗೆ 128 KB ಮಿತಿ. ಹಂಚಿಕೆಯ ಸಾಧನಗಳಲ್ಲಿ ಹೊರಬನ್ನಿ.']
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
 if(!b.isConnected||(!privateKey&&!modal.open))return;
 privateKey=key;entries=records;currentId=null;query='';filter='any';imageCache.clear();draftArt=work=null;
 if(modal.open)modal.close();
 modal.replaceChildren();pickDay(indiaDate());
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
 if(new TextEncoder().encode(JSON.stringify(payload)).length>131072)throw Error('large');
 const response=await cloudRequest(privateKey,changed.length?'PUT':'DELETE',payload);
 if(changed.length)record.version=response.version;
 entries=list;
 }finally{saving=false}
}
function storageBanner(){
 if(demoMode)return '';
 return '<div class="storageBanner"><b>'+t(privateKey?'private':'deviceOnly')+'</b>'+ (privateKey?btn('sync','refresh','','link')+btn('leave','leave','','link'):btn('private','enter','','link'))+'</div>'
}
addEventListener('pageshow',e=>{if(e.persisted&&privateKey)location.reload()});
