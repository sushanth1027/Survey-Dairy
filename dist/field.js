"use strict";
const fieldText=(en,kn)=>lang?kn:en;
const stillField=()=>motionPaused||matchMedia('(prefers-reduced-motion: reduce)').matches;

function welcomeField(){
 try{
  if(stillField()||sessionStorage.getItem('survey-welcome'))return;
  sessionStorage.setItem('survey-welcome','1');
 }catch{return}
 const intro=document.createElement('button');
 intro.className='fieldWelcome';
 intro.innerHTML=`<svg viewBox="0 0 160 130" aria-hidden="true"><path pathLength="1" d="M20 35L109 12L144 66L108 116L28 104Z M20 35L108 116 M109 12L28 104"/><circle cx="68" cy="66" r="20"/></svg><b>${t('brand')}</b><small>${fieldText('Skip','ಮುಂದುವರಿಸಿ')}</small>`;
 const dismiss=()=>{intro.remove();document.removeEventListener('keydown',dismiss)};
 intro.onclick=dismiss;document.addEventListener('keydown',dismiss);
 document.body.append(intro);setTimeout(dismiss,1750);
}
function dayMarks(key){
 const items=entries.filter(s=>s.date===key);
 if(!items.length)return '';
 const done=items.filter(s=>s.done).length;
 const label=done+' '+t('done')+', '+(items.length-done)+' '+t('pending');
 return 'data-state="'+(done===0?'pending':done===items.length?'done':'both')+'" title="'+esc(label)+'" aria-description="'+esc(label)+'"';
}
let lastStats='';
function enhanceField(){
 const strip=document.querySelector('.weekStrip');
 if(strip){
  let start;
  strip.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  strip.addEventListener('touchend',e=>{
   if(!start)return;
   const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
   start=null;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.6){
    if(e.cancelable)e.preventDefault();
    pickDay(shift(day,dx<0?7:-7));
   }
  },{passive:false});
 }
 const host=$('forecast');if(host)paintWeather();
 const values=[...document.querySelectorAll('.statTile b,.heroRing b')];
 const key=[page,day,month,...values.map(b=>b.textContent)].join('/');
 if(key===lastStats)return;
 lastStats=key;
 if(stillField())return;
 const start=performance.now();
 values.forEach(el=>{
  const original=el.textContent,n=parseInt(original,10),unit=original.endsWith('%')?'%':'';
  if(!n)return;
  const ring=el.closest('.heroRing');
  el.setAttribute('aria-label',original);
  function tick(now){
   if(!el.isConnected)return;
   const k=stillField()?1:Math.min(1,Math.max(0,(now-start)/650));
   const value=Math.round(n*(1-(1-k)**3));
   el.textContent=value+unit;
   if(ring)ring.style.setProperty('--p',value+'%');
   if(k<1)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
 });
}
function celebrateVisit(){
 if(stillField())return;
 const burst=document.createElement('div');
 burst.className='fieldSuccess';burst.setAttribute('aria-hidden','true');
 burst.innerHTML=ic('check',38);
 for(let i=0;i<18;i++){
  const flake=document.createElement('i');
  flake.style.transform='rotate('+i*20+'deg) translateY(-'+(66+i%4*15)+'px)';
  burst.append(flake);
 }
 document.body.append(burst);setTimeout(()=>burst.remove(),1250);
}

// Only an explicit request accesses the device location. Keep the response in memory.
icons.fieldCloud='<path d="M7 18h11a4 4 0 0 0 0-8A6 6 0 0 0 6.4 9 4.5 4.5 0 0 0 7 18Z"/>';
icons.fieldRain='<path d="M5 15a4 4 0 0 1 1-8 6 6 0 0 1 11 1 4 4 0 0 1 2 7"/><path class="drops" d="m9 14-2 5m7-5-2 5m6-3-2 5"/>';
let fieldWeather=null,weatherBusy=false,weatherFailed=false;
function paintWeather(){
 const host=$('forecast');if(!host)return;
 const tr=fieldText,w=fieldWeather;
 const action=weatherBusy?tr('Checking…','ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…'):w?t('refresh'):tr('Use my location','ನನ್ನ ಸ್ಥಳ ಬಳಸಿ');
 host.innerHTML=`<section class="weatherBand"><div class="weatherCopy"><strong>${ic('pm',20)} ${tr('Field weather','ಸ್ಥಳೀಯ ಹವಾಮಾನ')}</strong><p role="status"></p></div><button class="outline" ${weatherBusy?'disabled':''}>${action}</button></section>`;
 host.querySelector('button').onclick=loadWeather;
 const line=host.querySelector('p');
 if(weatherFailed)line.textContent=tr('Weather unavailable. Check location access and connection. ','ಹವಾಮಾನ ಲಭ್ಯವಿಲ್ಲ. ಸ್ಥಳದ ಅನುಮತಿ ಮತ್ತು ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ. ');
 if(!w){
  line.append(tr('Sends approximate coordinates to Open-Meteo.','ಅಂದಾಜು ಸ್ಥಳವನ್ನು Open-Meteo ಗೆ ಕಳುಹಿಸುತ್ತದೆ.'));
  return;
 }
 const c=w.current;
 const first=w.hourly.time.indexOf(c.time.slice(0,13)+':00')+1;
 const rain=first?w.hourly.precipitation_probability.slice(first,first+3).filter(Number.isFinite):[];
 const peak=rain.length?Math.max(...rain):null;
 const code=c.weather_code;
 const condition=code===0?tr('Clear','ನಿರ್ಮಲ'):code<=3?tr('Cloudy','ಮೋಡ'):code<=48?tr('Fog','ಮಂಜು'):code>=95?tr('Thunderstorms','ಗುಡುಗು ಮಳೆ'):code>=71&&code<=77||code>=85?tr('Snow','ಹಿಮ'):tr('Rain','ಮಳೆ');
 const title=host.querySelector('strong');
 title.innerHTML=ic(code>48?'fieldRain':code>0?'fieldCloud':!c.is_day?'moon':'pm',20)+' '+tr('Local weather','ಸ್ಥಳೀಯ ಹವಾಮಾನ')+' · '+Math.round(c.temperature_2m)+'°C · '+condition;
 line.append(c.time.replace('T',' ')+' IST · '+Math.round(c.wind_speed_10m)+' km/h · ');
 if(peak!==null){
  const note=document.createElement('span');
  note.textContent=tr('Peak rain chance in next 3 hours','ಮುಂದಿನ 3 ಗಂಟೆಗಳಲ್ಲಿ ಗರಿಷ್ಠ ಮಳೆಯ ಸಾಧ್ಯತೆ')+' '+peak+'% · ';
  if(peak>=60){note.className='rainAlert';note.prepend('⚠ ')}
  line.append(note);
 }
 const source=document.createElement('a');source.href='https://open-meteo.com/';source.target='_blank';source.rel='noopener noreferrer';source.textContent='Open-Meteo';line.append(source);
}
async function loadWeather(){
 if(weatherBusy)return;
 weatherBusy=true;weatherFailed=false;paintWeather();
 const controller=new AbortController();let timeout;
 try{
  const {coords}=await new Promise((ok,fail)=>navigator.geolocation.getCurrentPosition(ok,fail,{timeout:10000,maximumAge:600000}));
  const query=new URLSearchParams({latitude:coords.latitude.toFixed(2),longitude:coords.longitude.toFixed(2),current:'temperature_2m,weather_code,wind_speed_10m,is_day',hourly:'precipitation_probability',forecast_days:2,timezone:'Asia/Kolkata'});
  timeout=setTimeout(()=>controller.abort(),12000);
  const r=await fetch('https://api.open-meteo.com/v1/forecast?'+query,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!r.ok)throw Error();
  const w=await r.json();
  if(!w.current?.time||![w.current.temperature_2m,w.current.weather_code,w.current.wind_speed_10m].every(Number.isFinite)||!Array.isArray(w.hourly?.time)||!Array.isArray(w.hourly.precipitation_probability))throw Error();
  fieldWeather=w;
 }catch{weatherFailed=true}
 finally{clearTimeout(timeout);weatherBusy=false;paintWeather()}
}

function viewSketch(record){
 const art=record.art,tr=fieldText;
 const viewer=document.createElement('dialog');
 viewer.className='fieldViewer';
 viewer.innerHTML=`<div class="viewHead"><strong>${esc(activeField(record,'village'))} · ${esc(record.sy||t('art'))}</strong><button class="icon" aria-label="${t('close')}">${ic('close')}</button></div>
 <div class="viewPort"><div class="viewStage"></div></div>
 <div class="viewActions"><div class="viewZoom"><button aria-label="${tr('Zoom out','ಕಿರಿದಾಗಿಸಿ')}">−</button><button aria-label="${tr('Reset zoom','ಮರುಹೊಂದಿಸಿ')}">100%</button><button aria-label="${tr('Zoom in','ಹಿಗ್ಗಿಸಿ')}">+</button></div>
 <button class="outline" data-edit>${ic('edit',16)}${t('editSketch')}</button>
 <button class="primary" data-download>${ic('download',17)}${t('getArt')}</button></div>`;
 document.body.append(viewer);
 const port=viewer.querySelector('.viewPort'),stage=port.firstElementChild;
 let url,scale=1,gesture;
 async function prepareShare(blob,name){
  if(!viewer.open||!navigator.share||!navigator.canShare||!blob)return;
  const files=[new File([blob],name,{type:blob.type})];
  if(!navigator.canShare({files}))return;
  const share=document.createElement('button');
  share.className='outline';share.textContent=tr('Share','ಹಂಚಿಕೊಳ್ಳಿ');
  share.onclick=async()=>{
   try{await navigator.share({files})}catch(error){if(error.name!=='AbortError')share.textContent=tr('Use download','ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ')}
  };
  viewer.querySelector('.viewActions').append(share);
 }
 viewer.querySelector('.icon').onclick=()=>viewer.close();
 viewer.querySelector('[data-edit]').onclick=()=>{viewer.close();openUpload(art,false)};
 viewer.querySelector('[data-download]').onclick=()=>getArt(art);
 viewer.onclose=()=>{if(url)URL.revokeObjectURL(url);viewer.remove()};
 viewer.showModal();
 if(art.kind==='pdf'){
  viewer.querySelector('.viewZoom').remove();
  stage.textContent=tr('Loading PDF…','PDF ತೆರೆಯಲಾಗುತ್ತಿದೆ…');
 }else{
  const [minus,reset,plus]=viewer.querySelectorAll('.viewZoom button');
  function zoom(next,x=port.clientWidth/2,y=port.clientHeight/2){
   const old=scale,left=port.scrollLeft,top=port.scrollTop;
   scale=Math.max(1,Math.min(6,next));
   stage.style.width=stage.style.height=scale*100+'%';
   port.scrollLeft=(left+x)*scale/old-x;port.scrollTop=(top+y)*scale/old-y;
   reset.textContent=Math.round(scale*100)+'%';
   minus.disabled=scale===1;plus.disabled=scale===6;
  }
  minus.onclick=()=>zoom(scale/1.4);plus.onclick=()=>zoom(scale*1.4);reset.onclick=()=>zoom(1);
  port.ondblclick=()=>zoom(scale>1?1:2);
  const gap=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  port.addEventListener('touchstart',e=>{
   if(e.touches.length===2)gesture={size:gap(e.touches),scale};
  },{passive:true});
  port.addEventListener('touchmove',e=>{
   if(gesture&&gesture.size&&e.touches.length===2){
    e.preventDefault();
    const [a,b]=e.touches,r=port.getBoundingClientRect();
    zoom(gesture.scale*gap(e.touches)/gesture.size,(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top);
   }
  },{passive:false});
  port.ontouchend=port.ontouchcancel=()=>gesture=null;
  zoom(1);
 }
 if(!art.kind){
  const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1200;
  stage.append(canvas);paint(canvas,art,true);
  if(!art.photo)canvas.toBlob(blob=>prepareShare(blob,'Sketch.png'));
  else imageCache.get(art.photo)?.decode().then(()=>{paint(canvas,art,true);canvas.toBlob(blob=>prepareShare(blob,'Sketch.png'))}).catch(()=>{});
  return;
 }
 original(art).then(async src=>{
  if(!viewer.open)return;
  if(art.kind==='pdf'){
   const blob=await (await fetch(src)).blob();
   if(!viewer.open)return;
   prepareShare(blob,art.name);
   const frame=document.createElement('iframe');
   frame.title=t('art');frame.src=url=URL.createObjectURL(blob);stage.replaceChildren(frame);
  }else{
   const img=new Image();img.alt=t('art');img.src=src;await img.decode();
   if(viewer.open)stage.replaceChildren(img);
   if(navigator.canShare)prepareShare(await (await fetch(src)).blob(),art.name);
  }
 }).catch(()=>{stage.textContent=t('unavailable')});
}
