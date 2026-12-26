"use strict";
let draftArt=null;
function editor(s){
 currentId=s?.id||null;draftArt=s?.art||null;
 const field=(k,opt='',value=activeField(s||{},k),cls='')=>`<label class="${cls}">${t(k)}${k==='village'?' *':''}<input name="${k}" value="${esc(value)}" maxlength="120" ${opt}></label>`;
 const select=(k,list,val)=>`<label>${t(k)}<select name="${k}">${list.map(v=>'<option value="'+v+'" '+(v===val?'selected':'')+'>'+t(v)+'</option>').join('')}</select></label>`;
 show(modal,topbar(s?'edit':'add')+`<form id="surveyForm"><div class="inner formgrid">
 ${field('date','type="date" min="1900-01-01" max="2199-12-31" required',s?.date||(page==='diary'?day:indiaDate()))}
 ${field('time','type="time" required',s?.time||'09:00')}
 ${field('village','required autocomplete="off"',undefined,'wide')}
 ${field('applicant','autocomplete="off"')}${field('contact','type="tel" inputmode="tel"')}
 ${field('sy','placeholder="42/3"')}${select('purpose',types,s?.purpose)}
 ${field('landmark')}${select('status',['pending','done'],s?.done?'done':'pending')}
 <label class="wide">${t('notes')}<textarea name="notes" rows="2" maxlength="5000" placeholder="${t('noteHint')}">${esc(activeField(s||{},'notes'))}</textarea></label>
 <div class="wide" id="draft"></div></div>
 <footer>${btn('close','cancel','','outline')}<button class="primary" type="submit">${ic('check')}${t('save')}</button></footer></form>`,'editor');
 updateDraft();
 const f=$('surveyForm');
 f.elements.village.oninput=e=>e.target.setCustomValidity('');
 f.onsubmit=async e=>{
 e.preventDefault();
 const val=Object.fromEntries(new FormData(f));
 if(!val.village.trim()){f.elements.village.setCustomValidity(t('required'));return f.reportValidity()}
 const rec={...(s||{}),id:s?.id||newId(),art:draftArt,done:val.status==='done'};
 delete val.status;
 for(let [key,v] of Object.entries(val)){
 v=v.trim();
 if(s&&v===activeField(s,key))continue;
 rec[key]=v;delete rec[key+'Kn'];
 }
 await writeList(s?entries.map(x=>x.id===s.id?rec:x):[...entries,rec],'saved',()=>{
 if(day!==rec.date||page!=='diary')window.scrollTo(0,0);
 day=rec.date;month=day.slice(0,7)+'-01';page='diary';query='';filter='any';
 })
 }
}
function updateDraft(){
 $('draft').innerHTML=`<button class="draftButton" type="button" data-a="draftSketch">${draftArt?'<canvas class="gridpaper" width="450" height="300" id="draftImage"></canvas>':ic('sketch')}${t(draftArt?'editSketch':'newSketch')}</button>`;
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
 if(art?.photo){const im=imageCache.get(art.photo)||new Image();if(!im.src)im.src=art.photo;await im.decode();imageCache.set(art.photo,im)}
 const c=document.createElement('canvas');c.width=1800;c.height=1200;paint(c,art,true);
 c.toBlob(blob=>downloadFile(blob,'Sketch-'+(get(currentId)?.date||day)+'.png'));
}
let work,mode,ink,undos,redos,fromForm,capture;
const hasArt=()=>Boolean(work.photo||work.plot||work.lines.length);
function redraw(){
 paint($('drawArea'),work);
 over.querySelector('[data-a="undo"]').disabled=!undos.length;
 over.querySelector('[data-a="redo"]').disabled=!redos.length;
 over.querySelector('[data-a="clear"]').disabled=!hasArt();
 over.querySelector('[data-a="getWork"]').disabled=!hasArt();
 over.querySelectorAll('[data-ink],[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ink===ink||b.dataset.tool===mode));
 $('attachLabel').textContent=t(work.photo?'replace':'attach');
}
function checkpoint(){undos.push({...work,lines:[...work.lines]});if(undos.length>80)undos.shift();redos=[]}
function sketchPad(art,isDraft){
 fromForm=isDraft;work=art?structuredClone(art):{lines:[]};mode='draw';ink='black';undos=[];redos=[];capture=null;
 show(over,topbar('art','back')+`<div class="inner">
 <div class="toolsRow"><div>${ib('draw','draw','edit','data-tool="draw"')}${ib('line','line','line','data-tool="line"')}</div>
 <div>${Object.keys(inks).map(k=>`<button class="ink" data-a="ink" data-ink="${k}" aria-label="${t(k)}" style="--ink:${inks[k]}"></button>`).join('')}</div>
 <div>${ib('undo','undo')}${ib('redo','redo')}${ib('clear','clear','remove')}</div></div>
 <canvas class="gridpaper" width="1800" height="1200" id="drawArea" aria-label="${t('art')}"></canvas>
 <div class="photoControls"><button data-a="photo" class="link">${ic('photo')}<span id="attachLabel"></span></button><input type="file" id="photoPicker" hidden accept="image/*">${ib('getWork','getArt','download')}</div><p>${t('tip')}</p>
 </div><footer>${btn('back','cancel','','outline')}${btn('saveArt',isDraft?'use':'saveArt','check','primary')}</footer>`,'pad');
 redraw();
 const area=$('drawArea');
 function pt(e){const r=area.getBoundingClientRect();return [Math.round(900*(e.clientX-r.left)/r.width),Math.round(600*(e.clientY-r.top)/r.height)]}
 area.onpointerdown=e=>{if(capture!==null||e.button!==0)return;e.preventDefault();area.setPointerCapture(e.pointerId);capture=e.pointerId;checkpoint();work.lines.push({ink,p:[pt(e)]});redraw()};
 area.onpointermove=e=>{if(e.pointerId!==capture)return;const line=work.lines.at(-1);const point=pt(e);if(mode==='line')line.p[1]=point;else line.p.push(point);paint(area,work)};
 area.onpointerup=e=>{if(e.pointerId===capture){area.onpointermove(e);capture=null;redraw()}};
 area.onlostpointercapture=e=>{if(e.pointerId===capture)capture=null};
 $('photoPicker').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 const button=over.querySelector('[data-a="saveArt"]');button.disabled=true;
 try{
 if(f.size>20*1024*1024)throw Error();
 const url=URL.createObjectURL(f);const img=new Image();
 try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
 if(!area.isConnected||!over.open)return;
 const c=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(img.width,img.height));c.width=img.width*scale;c.height=img.height*scale;
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
 checkpoint();work={photo:c.toDataURL('image/jpeg',.87),lines:[]};redraw()
 }catch{toast('imageErr')}finally{button.disabled=false}
 };
}
async function sketchAction(a,b){
 if(a==='photo')return $('photoPicker').click();
 if(a==='getWork')return getArt(work);
 if(a==='saveArt'){
 const art=hasArt()?work:null;
 if(fromForm){draftArt=art;updateDraft();over.close();return}
 return writeList(entries.map(s=>s.id===currentId?{...s,art}:s),'saved')
 }
 if(a==='clear'){checkpoint();work={lines:[]}}
 if(a==='undo'&&undos.length){redos.push(work);work=undos.pop()}
 if(a==='redo'&&redos.length){undos.push(work);work=redos.pop()}
 if(a==='ink')ink=b.dataset.ink;
 if(a==='draw'||a==='line')mode=a;
 redraw();
}
