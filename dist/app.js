"use strict";
let page='diary',day=indiaDate(),month=day.slice(0,7)+'-01',query='',filter='any',currentId=null;
const demoMode=document.documentElement.hasAttribute('data-portable');
const modal=$('dialog'),over=$('overlay');
const btn=(a,k,icon='',cls='quiet',extra='')=>`<button type="button" class="${cls}" data-a="${a}" ${extra}>${icon?ic(icon):''}${t(k)}</button>`;
const ib=(a,k,icon=a,extra='')=>`<button type="button" class="icon" data-a="${a}" aria-label="${t(k)}" title="${t(k)}" ${extra}>${ic(icon)}</button>`;
const addBtn=()=>btn('add','add','plus','primary');
const get=id=>entries.find(s=>s.id===id);
const sorted=arr=>arr.sort((a,b)=>a.time.localeCompare(b.time));
const count=n=>n+' '+t(n===1?'one':'few');
const status=s=>`<span class="tag ${s.done?'green':''}">${ic(s.done?'done':'time',15)}${t(s.done?'done':'pending')}</span>`;
const info=(icon,val)=>val?`<span class="info">${ic(icon,17)}${esc(val)}</span>`:'';
const title=()=>day===indiaDate()?t('title'):day===shift(indiaDate(),1)?t('tomorrow'):t('schedule');
function toast(k){let host=over.open?over:modal.open?modal:document.body;const el=$('toasts');host.append(el);el.textContent=t(k);el.classList.add('visible');clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>el.classList.remove('visible'),2700)}
function show(d,html,cls=''){
 if(d.contains($('toasts')))document.body.append($('toasts'));
 d.className=cls;d.innerHTML=html;if(!d.open)d.showModal();d.scrollTop=0;
}
function topbar(k,close='close'){return `<div class="modalTitle"><h2>${t(k)}</h2>${ib(close,'close','close')}</div>`}
function render(){
 document.documentElement.lang=lang?'kn-IN':'en-IN';
 document.title=t('brand')+' · '+t(page);
 $('head').innerHTML=`<div class="wrap top"><button class="brand" data-a="home"><img src="mark.svg" alt="">${t('brand')}</button>
 <nav>${['diary','all','sketch'].map(k=>btn(k,k,k,k===page?'active':'',k===page?'aria-current="page"':'')).join('')}</nav>
 <div class="tools"><div class="langs"><button lang="en" aria-pressed="${!lang}" data-a="en">English</button><button lang="kn" aria-pressed="${!!lang}" data-a="kn">ಕನ್ನಡ</button></div>${ib('settings','settings')}</div></div>`;
 $('app').className='wrap';
 $('app').innerHTML=storageBanner()+(temp&&!privateKey?`<p class="warning">${t('memory')}</p>`:'')+(page==='diary'?planner():archive());
 if(page!=='diary')results();
 else thumbs();
}
function planner(){
 const list=sorted(entries.filter(s=>s.date===day)),n=list.length,done=list.filter(s=>s.done).length;
 return `<section class="hero"><div class="heroText"><h1>${title()}</h1>
 <button data-a="pick" class="dateBtn">${ic('cal',19)}${fmtDate(day)}${ic('down',17)}</button>
 ${addBtn()}</div></section>
 <div class="layout"><section class="agenda">${!n?empty('noDay','emptyHint'):['am','pm'].map((k,i)=>{
 const group=list.filter(s=>(s.time<'12:00')===(!i));
 return group.length?`<div class="period"><div class="groupTitle ${k}">${ic(k,25)}<h2>${t(k)}</h2><span class="count">${group.length}</span><i></i></div>
 ${group.map(card).join('')}</div>`:''}).join('')}</section>
 <aside><section class="panel deskCal" id="deskCal">${calendar()}</section>
 <section class="panel progress"><h2>${t('progress')}</h2><div class="summary"><div class="ring" style="--p:${n?done*100/n:0}%"><div><b>${done}/${n}</b><span>${t('done')}</span></div></div>
 <div class="counts">${[['total',n],['done',done],['left',n-done]].map(([k,v])=>`<div class="${k}"><i></i>${t(k)}<b>${v}</b></div>`).join('')}</div></div></section>
 ${btn('print','print','print','print')}</aside></div>`;
}
function card(s){
 const [h,amp]=timeStr(s.time),name=activeField(s,'applicant');
 return `<article class="visit" data-id="${s.id}">
 <button class="cardMain" data-a="detail">
 <span class="visitTime"><b>${h}</b><span>${amp}</span></span>
 <span class="visitContent"><span class="rowTitle"><b>${esc(activeField(s,'village'))}</b>${status(s)}</span>
 <span class="meta">${info('user',name)}${info('plot',s.sy?t('number')+' '+s.sy:'')}</span>
 <span class="meta purpose">${info('sketch',t(s.purpose))}</span></span></button>
 <button class="thumb ${s.art?'gridpaper':'blank'}" data-a="quickSketch" aria-label="${t(s.art?'editSketch':'newSketch')}" title="${t(s.art?'editSketch':'newSketch')}">${s.art?artCanvas(s):ic('upload',22)+'<span>'+t('newSketch')+'</span>'}</button>
 ${ib('menu','more','more')}</article>`;
}
const artCanvas=s=>`<canvas width="900" height="600" data-art="${s.id}" aria-label="${t('art')}"></canvas>`;
function thumbs(){document.querySelectorAll('[data-art]').forEach(c=>paint(c,get(c.dataset.art)?.art))}
function calendar(){
 const d=parseDay(month),offset=d.getUTCDay(),next=new Date(d);next.setUTCMonth(d.getUTCMonth()+1);
 const days=(next-d)/86400000,total=Math.ceil((offset+days)/7)*7;
 const seen=new Set(entries.map(s=>s.date));
 const weekdays=lang?['ಭಾ','ಸೋ','ಮಂ','ಬು','ಗು','ಶು','ಶನಿ']:['S','M','T','W','T','F','S'];
 return `<div class="calHead"><h2>${fmtDate(month,{month:'long',year:'numeric'})}</h2><div>${ib('prev','prev')}${ib('next','next')}</div></div>
 <div class="calGrid">${weekdays.map(w=>'<span>'+w+'</span>').join('')}${Array.from({length:total},(_,i)=>{
 const key=shift(month,i-offset),sel=key===day,other=key.slice(0,7)!==month.slice(0,7),has=seen.has(key);
 return `<button type="button" data-a="day" data-day="${key}" aria-pressed="${sel}" aria-label="${fmtDate(key)}${has?', '+count(entries.filter(s=>s.date===key).length):''}" class="${other?'dim ':''}${has?'has ':''}${sel?'chosen ':''}${key===indiaDate()?'current':''}">${+key.slice(-2)}</button>`
 }).join('')}</div>
 ${month!==indiaDate().slice(0,7)+'-01'||day!==indiaDate()?btn('today','today','','link today'):''}`
}
function pickDay(key){day=key;month=day.slice(0,7)+'-01';page='diary';if(modal.open)modal.close();render();window.scrollTo(0,0)}
function empty(k,hint=''){return `<section class="panel empty">${ic(page==='sketch'?'sketch':'cal',38)}<h2>${t(k)}</h2>${hint?'<p>'+t(hint)+'</p>':''}${k==='noMatch'?btn('reset','reset','','outline'):addBtn()}</section>`}
function archive(){
 return `<div class="archiveHead"><h1>${t(page)}</h1>${addBtn()}</div><div class="filters">
 <label class="search">${ic('search')}<input id="search" type="search" aria-label="${t('find')}" placeholder="${t('find')}" value="${esc(query)}"></label>
 <select id="filter" aria-label="${t('status')}">${['any','pending','done'].map(k=>`<option value="${k}" ${filter===k?'selected':''}>${t(k)}</option>`).join('')}</select></div><div id="results"></div>`
}
function results(){
 const q=query.trim().toLocaleLowerCase();
 const matches=entries.filter(s=>(page!=='sketch'||s.art)&&(filter==='any'||s.done===(filter==='done'))&&[s.village,s.villageKn,s.sy,s.applicant,s.applicantKn,s.landmark,s.notes,s.notesKn,s.contact,s.date,...copy[s.purpose]].join(' ').toLocaleLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date)||a.time.localeCompare(b.time));
 const groups=Map.groupBy?Map.groupBy(matches,s=>s.date):matches.reduce((m,s)=>m.set(s.date,[...(m.get(s.date)||[]),s]),new Map());
 $('results').innerHTML=matches.length?[...groups].map(([date,items])=>`<section class="period"><div class="groupTitle"><button data-a="day" data-day="${date}">${ic('cal')}${fmtDate(date)}</button><i></i></div><div class="${page==='sketch'?'gallery':'list'}">${page==='sketch'?items.map(s=>`<article data-id="${s.id}" class="panel artCard"><button data-a="quickSketch" class="gridpaper">${artCanvas(s)}</button><button data-a="detail"><b>${esc(activeField(s,'village'))}</b><span>${esc([activeField(s,'applicant'),s.sy?t('number')+' '+s.sy:''].filter(Boolean).join(' · '))}</span></button></article>`).join(''):items.map(card).join('')}</div></section>`).join(''):empty(q||filter!=='any'?'noMatch':page==='sketch'?'noArt':'noSurveys');
 thumbs();
}
function detail(s){
 currentId=s.id;
 const data=[['applicant',activeField(s,'applicant')],['sy',s.sy],['purpose',t(s.purpose)],['contact',s.contact],['landmark',s.landmark],['notes',activeField(s,'notes')]];
 show(modal,`${topbar('details')}<div class="inner"><div class="rowTitle"><h2>${esc(activeField(s,'village'))}</h2>${status(s)}</div>
 <p class="sub">${fmtDate(s.date)} · ${timeStr(s.time).join(' ')}</p>
 <dl>${data.map(([k,v])=>v?`<div class="${['landmark','notes'].includes(k)?'wide':''}"><dt>${t(k)}</dt><dd>${k==='contact'&&/^[+0-9 ()-]+$/.test(v)?'<a href="tel:'+esc(v)+'">'+esc(v)+'</a>':esc(v)}</dd></div>`:'').join('')}</dl>
 ${s.art?`<button data-a="quickSketch" class="gridpaper detailArt" aria-label="${t('editSketch')}">${artCanvas(s)}</button>`:''}
 <div class="sideActions">${btn('quickSketch',s.art?'editSketch':'newSketch','upload','link')}${s.art?ib('getArt','getArt','download'):''}</div>
 ${s.sample?'<span class="sample">'+t('sample')+'</span>':''}</div>
 <footer>${ib('delete','delete','remove')}${btn('edit','edit','edit','outline')}${btn('toggle',s.done?'reopen':'complete',s.done?'time':'check','primary')}</footer>`,'detail');
 thumbs()
}
function menu(s){
 currentId=s.id;show(modal,`${topbar('more')}<div class="actions"><h3>${esc(activeField(s,'village'))} · ${timeStr(s.time).join(' ')}</h3>${btn('toggle',s.done?'reopen':'complete',s.done?'time':'done')}${btn('edit','edit','edit')}${btn('quickSketch',s.art?'editSketch':'newSketch','upload')}${btn('delete','delete','remove','danger')}</div>`,'small')
}
function confirmAction(k,action,label,glyph='remove'){
 show(over,`<div class="inner"><h2>${t(label)}</h2><p>${t(k)}</p></div><footer>${btn('back','cancel','','outline')}${btn(action,'del',glyph,'primary danger')}</footer>`,'small')
}
async function writeList(list,success,after){
 try{if(privateKey)await storePrivate(list);else await persist(list)}catch(e){return toast(privateKey?cloudError(e):'error')}
 over.close();modal.close();if(after)after();render();if(success)toast(temp&&!privateKey?'memory':success);
}
function settings(){
 if(privateKey)return show(modal,topbar('private')+'<div class="inner"><p>'+t('onlineOnly')+'</p>'+btn('leave','leave','','outline')+'</div>','small');
 const has=entries.some(s=>s.sample);
 show(modal,topbar('settings')+`<div class="inner">${demoMode?'':`<h3>${t('share')}</h3><p>${t('demoText')}</p><a class="demoDownload outline" href="./SurveyDiary-Demo.html" download="SurveyDiary-Demo.html">${ic('download')}${t('sendDemo')}</a><hr>`}<h3>${t('device')}</h3><p>${t(temp?'memory':'storage')}</p>${btn('backup','download','download','outline')}<hr><h3>${t('sample')}</h3>${has?'<p>'+t('sampleHint')+'</p>':''}${has?btn('clearSamples','removeSample','remove','outline danger'):btn('seed','loadSample','plus','outline')}</div>`,'small');
}
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;results()}});
document.addEventListener('change',e=>{if(e.target.id==='filter'){filter=e.target.value;results()}if(e.target.id==='jump'&&e.target.value)pickDay(e.target.value)});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,id=b.closest('[data-id]')?.dataset.id||currentId,s=get(id);
 if(a==='kn'||a==='en'){lang=+(a==='kn');try{localStorage.setItem('survey-lang',a)}catch{}render();return}
 if(a==='home'||a==='today'){pickDay(indiaDate());return}
 if(['diary','all','sketch','reset'].includes(a)){
 if(a!=='reset')page=a;query='';filter='any';render();window.scrollTo(0,0);return}
 if(a==='day')return pickDay(b.dataset.day);
 if(['prev','next'].includes(a)){
 const d=parseDay(month);d.setUTCMonth(d.getUTCMonth()+(a==='next'?1:-1));month=asDay(d);
 const c=b.closest('.cal');(c||$('deskCal')).innerHTML=calendar();(c||$('deskCal')).querySelector('[data-a='+a+']').focus({preventScroll:true});return}
 if(a==='pick'){month=day.slice(0,7)+'-01';return show(modal,topbar('calendar')+`<div class="inner"><div class="cal">${calendar()}</div><input aria-label="${t('date')}" type="date" id="jump" min="1900-01-01" max="2199-12-31" value="${day}"></div>`,'small picker')}
 if(a==='close'){modal.close();return}
 if(a==='back'){over.close();return}
 if(a==='private')return openPrivate();
 if(a==='generateKey')return generateKey();
 if(a==='connect'||a==='sync')return loadPrivate(b);
 if(a==='leave'){if(!saving)location.reload();return}
 if(a==='settings')return settings();
 if(a==='print')return window.print();
 if(a==='backup')return downloadFile(new Blob([JSON.stringify({surveyDiary:1,entries},null,2)],{type:'application/json'}),'Survey-Diary-'+indiaDate()+'.json');
 if(a==='clearSamples')return confirmAction('removeConfirm','removeSamples','removeSample');
 if(a==='removeSamples')return writeList(entries.filter(x=>!x.sample));
 if(a==='seed')return writeList([...entries,...samples()],'',()=>{day=indiaDate();month=day.slice(0,7)+'-01'});
 if(a==='add')return editor();
 if(a==='detail')return detail(s);
 if(a==='menu')return menu(s);
 if(a==='edit')return editor(s);
 if(a==='toggle')return writeList(entries.map(x=>x.id===id?{...s,done:!s.done}:x),'saved');
 if(a==='delete')return confirmAction('sure','destroy','delete');
 if(a==='destroy')return writeList(entries.filter(x=>x.id!==id),'deleted');
 if(a==='quickSketch'){currentId=id;return openUpload(s.art,false)}
 if(a==='getArt')return getArt(s.art);
 if(a==='draftSketch')return openUpload(draftArt,true);
 if(over.open)uploadAction(a,b)
});
for(const d of [modal,over]){
 d.addEventListener('close',()=>{if(d.contains($('toasts')))document.body.append($('toasts'));if(d===modal&&!d.open&&$('keyinput'))d.replaceChildren();if(d===modal&&d.classList.contains('picker')){month=day.slice(0,7)+'-01';if($('deskCal'))$('deskCal').innerHTML=calendar()}});
 d.addEventListener('click',e=>{if(e.target!==d||d.classList.contains('pad')||d.classList.contains('editor'))return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()})
}
let lastDate=indiaDate();
function rollover(){const today=indiaDate();if(lastDate!==today&&!modal.open&&!over.open){if(day===lastDate){day=today;month=day.slice(0,7)+'-01'}lastDate=today;render()}}
document.addEventListener('visibilitychange',rollover);setInterval(rollover,60000);
document.addEventListener('DOMContentLoaded',async()=>{await initDB();render()});
