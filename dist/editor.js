"use strict";
let draftArt=null;
function editor(s){
 currentId=s?.id||null;draftArt=s?.art||null;
 const field=(k,opt='',value=activeField(s||{},k),cls='')=>`<label class="${cls}">${t(k)}${k==='village'?' *':''}<input name="${k}" value="${esc(value)}" maxlength="120" ${opt}></label>`;
 const select=(k,list,val)=>`<label>${t(k)}<select name="${k}">${list.map(v=>'<option value="'+v+'" '+(v===val?'selected':'')+'>'+t(v)+'</option>').join('')}</select></label>`;
 show(modal,topbar(s?'edit':'add')+`<form id="surveyForm"><div class="inner formgrid">
 ${field('date','type="date" min="1900-01-01" max="2199-12-31" required',s?.date||(['diary','locations'].includes(page)?day:indiaDate()))}
 ${field('time','type="time" required',s?.time||'09:00')}
 ${field('village','required autocomplete="off"',undefined,'wide')}
 ${field('applicant','autocomplete="off"')}${field('contact','type="tel" inputmode="tel"')}
 ${field('sy','placeholder="42/3"')}${select('purpose',types,s?.purpose)}
 ${field('landmark')}${select('status',['pending','nakshe','done'],phase(s||{}))}
 <div class="wide gpsField"><label>${t('gps')}<input name="gps" value="${esc(s?.gps||'')}" placeholder="12.9141, 74.8560" maxlength="64"></label><p>${t('gpsHint')}</p><button class="outline" id="locate" type="button">${ic('target',18)}${t('captureGPS')}</button></div>
 <label class="wide">${t('notes')}<textarea name="notes" rows="2" maxlength="5000" placeholder="${t('noteHint')}">${esc(activeField(s||{},'notes'))}</textarea></label>
 <div class="wide" id="draft"></div></div>
 <footer>${btn('close','cancel','','outline')}<button class="primary" type="submit">${ic('check')}${t('save')}</button></footer></form>`,'editor');
 updateDraft();
 const f=$('surveyForm');noteButtons(f);
 f.elements.village.oninput=e=>e.target.setCustomValidity('');
 f.elements.gps.oninput=e=>e.target.setCustomValidity('');
 $('locate').onclick=()=>{const b=$('locate');if(!navigator.geolocation)return toast('gpsFailed');b.disabled=true;navigator.geolocation.getCurrentPosition(pos=>{if(!f.isConnected)return;f.elements.gps.value=pos.coords.latitude.toFixed(6)+', '+pos.coords.longitude.toFixed(6);f.elements.gps.setCustomValidity('');b.disabled=false},()=>{if(f.isConnected){b.disabled=false;toast('gpsFailed')}},{enableHighAccuracy:true,timeout:15000,maximumAge:0})};
 f.onsubmit=async e=>{
 e.preventDefault();
 const val=Object.fromEntries(new FormData(f));
 if(val.gps.trim()&&!gpsPair(val.gps)){f.elements.gps.setCustomValidity(t('badGPS'));return f.reportValidity()}
 if(val.gps.trim())val.gps=gpsPair(val.gps).join(', ');
 if(!val.village.trim()){f.elements.village.setCustomValidity(t('required'));return f.reportValidity()}
 const rec={...(s||{}),id:s?.id||newId(),art:draftArt,done:val.status==='done'};
 rec.measuredOn=val.status==='pending'?null:s?.measuredOn||indiaDate();
 delete val.status;
 for(let [key,v] of Object.entries(val)){
 v=v.trim();
 if(s&&v===activeField(s,key))continue;
 rec[key]=v;delete rec[key+'Kn'];
 }
 await writeList(s?entries.map(x=>x.id===s.id?rec:x):[...entries,rec],rec.done&&!s?.done?'done':'saved',()=>{
 if(day!==rec.date||page!=='diary')window.scrollTo(0,0);
 day=rec.date;month=day.slice(0,7)+'-01';page='diary';query='';filter='any';
 })
 }
}
function updateDraft(){
 $('draft').innerHTML=`<button class="draftButton" type="button" data-a="draftSketch">${draftArt?'<canvas class="gridpaper" width="450" height="300" id="draftImage"></canvas>':ic('upload')}${t(draftArt?'editSketch':'newSketch')}</button>`;
 if(draftArt)paint($('draftImage'),draftArt)
}
const inks={black:'#1d3654',blue:'#135ddc',red:'#cd483b',green:'#168066'};
const plots=[
 [[163,138],[640,76],[759,409],[236,509]],[[116,202],[475,72],[737,155],[786,455],[368,511],[368,291],[170,340]],[[128,235],[351,87],[720,129],[753,395],[511,509],[184,461]],
 [[168,92],[670,92],[721,468],[149,488]],[[141,152],[614,66],[744,227],[624,481],[215,463]],[[98,164],[392,93],[781,189],[709,489],[227,459]]
];
function surveyPlot(c,n){
 const pts=plots[n-1];
 c.save();
 c.lineWidth=7;c.lineJoin='round';c.lineCap='round';c.strokeStyle='#274264';c.fillStyle='#375378';
 c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.stroke();
 c.save();c.globalAlpha=.044;c.fill();c.restore();
 c.font='italic 54px Georgia,serif';c.textAlign='center';
 pts.forEach(([x,y],i)=>{
 const [u,v]=pts[(i+1)%pts.length];c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.fill();
 if(Math.hypot(u-x,v-y)<264)return;
 c.save();c.translate((x+u)/2,(y+v)/2);
 let a=Math.atan2(v-y,u-x),flip=Math.abs(a)>Math.PI/2;c.rotate(a+(flip?Math.PI:0));
 c.fillText((Math.round(Math.hypot(u-x,v-y)/11)+n)+' m',0,flip?60:-21);c.restore();
 });
 c.lineWidth=4;c.setLineDash([21,13]);c.beginPath();
 if(n%3===1){c.moveTo(...pts[0]);c.lineTo(...pts[2])}
 if(n%3===2){c.moveTo(...pts[1]);c.lineTo(...pts[pts.length-2]);c.moveTo(...pts[pts.length-2]);c.lineTo(...pts[2])}
 if(n%3===0){c.moveTo(...pts[1]);c.lineTo(...pts[4]);c.moveTo(...pts[3]);c.lineTo(...pts[1])}
 c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(850,145);c.lineTo(850,79);c.stroke();
 c.beginPath();c.moveTo(850,65);c.lineTo(833,101);c.lineTo(850,94);c.lineTo(867,101);c.fill();c.font='bold 42px sans-serif';c.fillText('N',850,53);c.restore();
}
const imageCache=new Map();
function paint(canvas,art,grid=false){
 const ctx=canvas.getContext('2d');ctx.setTransform(canvas.width/900,0,0,canvas.height/600,0,0);ctx.clearRect(0,0,900,600);
 if(grid){
 ctx.fillStyle='#fff';ctx.fillRect(0,0,900,600);ctx.strokeStyle='#e3ebf4';ctx.lineWidth=1;
 for(let i=0;i<=900;i+=30){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,600);ctx.moveTo(0,i);ctx.lineTo(900,i);ctx.stroke()}
 }
 if(!art)return;
 if(art.kind==='pdf'){ctx.fillStyle='#b43b39';ctx.font='bold 140px sans-serif';ctx.textAlign='center';ctx.fillText('PDF',450,350);return}
 if(art.photo){
 let pic=imageCache.get(art.photo);
 if(!pic){pic=new Image();pic.src=art.photo;if(imageCache.size>25)imageCache.clear();imageCache.set(art.photo,pic)}
 if(!pic.complete){pic.addEventListener('load',()=>{if(canvas.isConnected&&(canvas.id!=='drawArea'||art===work))paint(canvas,art,grid)},{once:true})}
 else if(pic.naturalWidth){const ratio=Math.min(900/pic.width,600/pic.height);ctx.drawImage(pic,(900-pic.width*ratio)/2,(600-pic.height*ratio)/2,pic.width*ratio,pic.height*ratio)}
 }
 if(art.plot)surveyPlot(ctx,art.plot);
 ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=4.8;
 for(const line of art.lines){
 ctx.strokeStyle=inks[line.ink];ctx.beginPath();ctx.moveTo(...line.p[0]);for(let p of line.p)ctx.lineTo(...p);if(line.p.length===1)ctx.lineTo(line.p[0][0]+.1,line.p[0][1]);ctx.stroke();
 }
}
async function getArt(art){
 if(art?.kind){
 try{
 const src=await original(art);
 const data=await (await fetch(src)).blob();
 downloadFile(data,art.name.replace(/[\/]/g,'_'));
 }catch{toast('unavailable')}
 return;
 }
 if(art?.photo){const im=imageCache.get(art.photo)||new Image();if(!im.src)im.src=art.photo;await im.decode();imageCache.set(art.photo,im)}
 const c=document.createElement('canvas');c.width=1800;c.height=1200;paint(c,art,true);
 c.toBlob(blob=>downloadFile(blob,'Sketch-'+(get(currentId)?.date||day)+'.png'));
}
let work=null,fromForm=false;
async function original(art){
 if(art.file)return art.file;
 const rec=get(currentId);
 if(art.parts){
  const chunks=[],key=privateKey;
  for(let part=0;part<art.parts;part++){
   const query=new URLSearchParams({file:rec.id,v:rec.version,part});
   const response=await fetch('/api/surveys?'+query,{headers:{Authorization:'Bearer '+key},cache:'no-store',redirect:'error'});
   if(!response.ok)throw Error();
   chunks.push(await response.text());
  }
  const raw=chunks.join('');
  if(raw.length!==4*Math.ceil(art.bytes/3))throw Error();
  return 'data:'+(art.kind==='pdf'?'application/pdf':'image/'+art.kind)+';base64,'+raw
 }
 const r=await fetch('/api/surveys?file='+encodeURIComponent(rec.id)+'&v='+rec.version,{headers:{Authorization:'Bearer '+privateKey},cache:'no-store',redirect:'error'});
 if(!r.ok)throw Error();
 return (await r.json()).file
}
function openUpload(art,draft){
 work=art;fromForm=draft;
 show(over,topbar('art','back')+'<div class="inner"><div id="fileView"></div><input type="file" hidden id="uploadInput" accept="image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf"><p id="uploadNote">'+t('tip')+'</p></div><footer>'+btn('back','cancel','','outline')+btn('applyFile',draft?'use':'saveArt','check','primary')+'</footer>','uploadDialog');
 $('uploadInput').onchange=readUpload;
 fileView(false)
}
function fileView(changed){
 const area=$('fileView');
 const apply=over.querySelector('[data-a=applyFile]');
 apply.disabled=!changed;
 area.innerHTML=work?'<div class="previewFile"></div><h3>'+esc(work.name||t('art'))+'</h3><div class="fileControls">'+btn('pickFile','replace','upload','outline')+ib('getFile','getArt','download')+ib('removeFile','removeFile','remove')+'</div>':(changed?'<p>'+t('removed')+'</p>':'')+btn('pickFile','choose','upload','draftButton');
 if(!work)return;
 const display=area.querySelector('.previewFile');
 if(work.kind==='pdf'){display.textContent='PDF · '+Math.ceil(work.bytes/1024)+' KB';return}
 if(work.kind){
 const art=work;
 const img=new Image();img.alt=t('art');img.src=art.photo;display.append(img);
 original(art).then(src=>{if(img.isConnected)img.src=src}).catch(()=>toast('unavailable'));
 }else{
 const c=document.createElement('canvas');c.width=1500;c.height=1000;display.append(c);paint(c,work)
 }
}
async function readUpload(event){
 const input=event.target,file=input.files[0];if(!file)return;
 input.value='';
 const note=$('uploadNote');
 if(file.size>15728640){note.textContent=t('fileLimit');return}
 const apply=over.querySelector('[data-a=applyFile]'),before=apply.disabled;
 apply.disabled=true;
 $('fileView').querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
 const src=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(file)});
 const payload=src.slice(src.indexOf(',')+1);
 const kind=payload.startsWith('JVBERi0')?'pdf':payload.startsWith('/9j/')?'jpeg':payload.startsWith('iVBORw0KGgo')?'png':'';
 if(!kind||!file.name.toLowerCase().match(kind==='jpeg'?/\.jpe?g$/:kind==='png'?/\.png$/:/\.pdf$/))throw Error();
 const art={kind,name:file.name.slice(-200),bytes:file.size,file:'data:'+(kind==='pdf'?'application/pdf':'image/'+kind)+';base64,'+payload,lines:[]};
 if(kind!=='pdf'){
 const im=new Image();im.src=art.file;await im.decode();
 const c=document.createElement('canvas'),ratio=Math.min(1,400/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*ratio));c.height=Math.max(1,Math.round(im.height*ratio));
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
 art.photo=c.toDataURL('image/jpeg',.7);
 }
 if(!over.open||!input.isConnected)return;
 work=art;note.textContent=t('tip');fileView(true)
 }catch{if(input.isConnected){fileView(!before);note.textContent=t('imageErr')}}
}
async function uploadAction(a,b){
 if(a==='pickFile')return $('uploadInput').click();
 if(a==='getFile')return getArt(work);
 if(a==='removeFile'){work=null;return fileView(true)}
 if(a==='applyFile'){
 if(fromForm){draftArt=work;updateDraft();over.close();return}
 b.disabled=true;
 await writeList(entries.map(s=>s.id===currentId?{...s,art:work}:s),'saved');b.disabled=false
 }
}

