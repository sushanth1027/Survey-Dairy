"use strict";
let page='diary',day=indiaDate(),month=day.slice(0,7)+'-01',query='',filter='any',currentId=null;
const demoMode=document.documentElement.hasAttribute('data-portable');
const modal=$('dialog'),over=$('overlay');
let dark=false,motionPaused=false;
try{dark=localStorage.getItem('survey-theme')==='dark';motionPaused=localStorage.getItem('survey-motion')==='paused'}catch{}
function motionToggle(){
 motionPaused=!motionPaused;
 try{localStorage.setItem('survey-motion',motionPaused?'paused':'playing')}catch{}
 const hero=document.querySelector('.hero');if(hero)hero.classList.toggle('motionPaused',motionPaused);
 const control=document.querySelector('[data-a="motion"]');if(control){control.innerHTML=ic(motionPaused?'play':'pause',17);control.setAttribute('aria-label',t(motionPaused?'playMotion':'pauseMotion'));control.title=t(motionPaused?'playMotion':'pauseMotion');control.setAttribute('aria-pressed',String(motionPaused));}
}
function updateHeroClock(){
 const hero=document.querySelector('.hero');
 if(!hero)return;
 hero.classList.remove('night','morning','evening','day');hero.classList.add(timeTheme());
 const heading=document.querySelector('.dashboardTitle h1');if(heading)heading.textContent=greetingText();
}
function applyTheme(){document.documentElement.dataset.theme=dark?'dark':'light';document.querySelector('meta[name=theme-color]').content=dark?'#122620':'#f3f6ef'}
function gpsPair(value){const parts=String(value||'').trim().split(/\s*,\s*/);if(parts.length!==2||parts.some(p=>!p||!Number.isFinite(Number(p))))return null;const [lat,lon]=parts.map(Number);return Math.abs(lat)<=90&&Math.abs(lon)<=180?[lat,lon]:null}
function mapLink(s){const pair=gpsPair(s.gps);return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(pair?pair.join(','):[s.village,s.landmark].filter(Boolean).join(', '))}
function mapAction(s){return '<a class="quickAction" target="_blank" rel="noopener noreferrer" href="'+esc(mapLink(s))+'">'+ic('navigate',16)+t('navigate')+'</a>'}
function callAction(s){return /^[+0-9 ()-]{3,30}$/.test(s.contact||'')?'<a class="quickAction" href="tel:'+esc(s.contact)+'">'+ic('phone',16)+t('call')+'</a>':''}
function istClock(){return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date())}
function greeting(){const h=Number(istClock().slice(0,2));return h<12?'goodMorning':h<17?'goodAfternoon':'goodEvening'}
function greetingText(){return t(greeting())+', '+t('ownerName')}
function timeTheme(){const h=Number(istClock().slice(0,2));return h<6||h>=19?'night':h<11?'morning':h>=16?'evening':'day'}
function navButton(k,icon,label=k){return btn(k,label,icon,k===page?'active':'',k===page?'aria-current="page"':'')}

const btn=(a,k,icon='',cls='quiet',extra='')=>`<button type="button" class="${cls}" data-a="${a}" ${extra}>${icon?ic(icon):''}${t(k)}</button>`;
const ib=(a,k,icon=a,extra='')=>`<button type="button" class="icon" data-a="${a}" aria-label="${t(k)}" title="${t(k)}" ${extra}>${ic(icon)}</button>`;
const addBtn=()=>btn('add','add','plus','primary');
const get=id=>entries.find(s=>s.id===id);
const sorted=arr=>arr.sort((a,b)=>a.time.localeCompare(b.time));
const count=n=>n+' '+t(n===1?'one':'few');
const status=s=>`<span class="tag ${s.done?'green':needsMap(s)?'amberMap':''}">${ic(s.done?'done':'time',15)}${t(phase(s))}</span>`;
const info=(icon,val)=>val?`<span class="info">${ic(icon,17)}${esc(val)}</span>`:'';
const title=()=>day===indiaDate()?t('title'):day===shift(indiaDate(),1)?t('tomorrow'):t('schedule');
function toast(k){let host=over.open?over:modal.open?modal:document.body;const el=$('toasts');host.append(el);el.textContent=t(k);el.classList.add('visible');clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>el.classList.remove('visible'),2700)}
function show(d,html,cls=''){
 if(d.contains($('toasts')))document.body.append($('toasts'));
 d.className=cls;d.innerHTML=html;if(!d.open)d.showModal();d.scrollTop=0;
}
function topbar(k,close='close'){return `<div class="modalTitle"><h2>${t(k)}</h2>${ib(close,'close','close')}</div>`}
function render(){
 applyTheme();
 document.documentElement.lang=lang?'kn-IN':'en-IN';
 if(!demoMode&&!privateKey)return loginPage();
 document.title=t('brand')+' · '+t(page);
 $('head').innerHTML=`<div class="desktopBrand"><button class="brand" data-a="home"><img src="mark.svg" alt=""><span>${t('brand')}</span></button></div>
 <nav class="sideNav">${navButton('diary','home','home')}${navButton('all','cal')}${navButton('locations','pin')}${mapMenu()}${navButton('sketch','sketch')}${navButton('reports','chart')}</nav>
 <div class="sideFoot">${btn('settings','settings','settings','sideSettings')}${btn('theme',dark?'light':'night',dark?'pm':'moon','sideSettings')}</div>
 <div class="mobileHead"><button class="brand" data-a="home"><img src="mark.svg" alt=""><span>${t('brand')}</span></button><div class="tools">${ib('theme',dark?'light':'night',dark?'pm':'moon')}${ib('settings','settings')}</div></div>
 <nav class="bottomNav">${navButton('diary','home','home')}${navButton('all','cal','surveysShort')}${btn('add','addShort','plus','navAdd','aria-label="'+t('add')+'"')}${navButton('locations','pin')}${btn('moreNav','moreOptions','more','')}</nav>`;
 $('app').className='wrap';
 $('app').innerHTML=`<div class="topLine"><div class="pageCrumb">${t(page==='diary'?'fieldDiary':page)}</div><div class="langs"><button lang="en" aria-pressed="${!lang}" data-a="en">English</button><button lang="kn" aria-pressed="${!!lang}" data-a="kn">ಕನ್ನಡ</button></div></div>`+storageBanner()+(temp&&!privateKey?`<p class="warning">${t('memory')}</p>`:'')+(page==='nakshe'?mapQueue():page==='diary'?planner():page==='locations'?locations():page==='reports'?reports():archive());
 if(page==='all'||page==='sketch')results();else thumbs();
 enhanceField();
}
function weekStrip(){
 const start=shift(day,-((parseDay(day).getUTCDay()+6)%7));
 return `<div class="weekStrip"><button class="icon" data-a="weekPrev" aria-label="${t('weekPrev')}">${ic('prev',18)}</button><div class="weekDays">${Array.from({length:7},(_,i)=>{const k=shift(start,i),n=entries.filter(s=>s.date===k).length;return `<button data-a="day" data-day="${k}" ${dayMarks(k)} aria-pressed="${k===day}" class="${k===day?'selected':''} ${k===indiaDate()?'isToday':''}"><span>${fmtDate(k,{weekday:'short'})}</span><b>${+k.slice(-2)}</b><i class="${n?'hasVisits':''}"></i></button>`}).join('')}</div><button class="icon" data-a="weekNext" aria-label="${t('weekNext')}">${ic('next',18)}</button></div>`
}
function statTile(label,value,icon,color){
 const interactive=label==='nakshe',tag=interactive?'button':'div';
 return `<${tag} class="statTile${interactive?' mapTile':''}"${interactive?' type="button" data-a="nakshe"':''}><div class="statIcon ${color}">${ic(icon,22)}</div><div><span>${t(label)}</span><b>${value}</b></div></${tag}>`
}
function planner(){
 const list=sorted(entries.filter(s=>s.date===day)),n=list.length,done=list.filter(s=>s.done).length,pending=list.filter(needsVisit),next=pending.find(s=>day!==indiaDate()||s.time>=istClock())||pending[0],percent=n?Math.round(done*100/n):0;
 const monthEntries=entries.filter(s=>s.date.slice(0,7)===day.slice(0,7));
 return `<div class="dashboardTitle"><div class="ownerWelcome"><div class="ownerPortrait"><img src="prashanth-portrait.webp" onerror="this.onerror=null;this.src='mark.svg'" width="112" height="112" alt="${t('ownerPortrait')}" decoding="async"></div><div class="ownerGreeting"><h1>${greetingText()}</h1><p>${fmtDate(indiaDate())}</p></div></div><div class="desktopAdd">${addBtn()}</div></div>
 <section class="hero ${timeTheme()} ${motionPaused?'motionPaused':''}"><div class="heroLandscape"></div><div class="heroFog" aria-hidden="true"></div><div class="surveyEffects" aria-hidden="true"><div class="scanField"><span class="scanLine"></span><i></i><i></i><i></i><i></i></div><span class="surveyBeam"></span><span class="surveyOrbit"></span></div><button type="button" data-a="motion" class="motionControl" aria-label="${t(motionPaused?'playMotion':'pauseMotion')}" title="${t(motionPaused?'playMotion':'pauseMotion')}" aria-pressed="${motionPaused}">${ic(motionPaused?'play':'pause',17)}</button><div class="heroText"><span class="heroLabel">${ic('pin',16)}${t('fieldDiary')}</span><h2>${title()}</h2>
 <button data-a="pick" class="dateBtn">${ic('cal',19)}${fmtDate(day)}${ic('down',17)}</button>
 <div class="heroNext">${next?`<span>${t('upcoming')}</span><button data-a="detail" data-id="${esc(next.id)}"><b>${esc(activeField(next,'village'))}</b><small>${timeStr(next.time).join(' ')} ${ic('arrow',15)}</small></button>`:`<span>${n?t(done===n?'allDone':'fieldDone'):t('noUpcoming')}</span>`}</div></div><div class="heroProgress"><div class="heroRing" style="--p:${percent}%"><div><b>${percent}%</b><span>${t('done')}</span></div></div><span>${done} / ${n} ${t('few')}</span></div></section>
 <div class="statGrid visitStats">${statTile('total',n,'plot','gold')}${statTile('surveyDue',pending.length,'time','amber')}${statTile('nakshe',list.filter(needsMap).length,'sketch','amber')}${statTile('done',done,'done','green')}</div>
 ${entries.some(needsMap)?'<div class="toolRow"><button data-a="nakshe" class="amberMap">'+t('nakshe')+' · '+t('allDates')+' <b class="mapCount">'+entries.filter(needsMap).length+'</b></button></div>':''}
 ${fieldTools(next,pending)}<div class="layout"><section class="agenda"><div class="agendaHeading"><h2>${t('dayPlan')}</h2><button class="dateSelect" data-a="pick">${ic('cal',17)}${fmtDate(day,{day:'numeric',month:'short'})}${ic('down',14)}</button></div>${weekStrip()}${!n?empty('noDay','emptyHint'):['am','pm'].map((k,i)=>{
 const group=list.filter(s=>(s.time<'12:00')===(!i));
 return group.length?`<div class="period timeline"><div class="groupTitle ${k}">${ic(k,24)}<h2>${t(k)}</h2><span class="count">${group.length}</span><i></i></div>
 ${group.map(s=>card(s,s===next)).join('')}</div>`:''}).join('')}</section>
 <aside><section class="panel deskCal" id="deskCal">${calendar()}</section>
 <section class="panel monthCard"><div class="sectionHead"><h2>${t('monthOverview')}</h2>${ic('chart',21)}</div><div class="monthBig"><b>${monthEntries.length}</b><span>${t('few')} · ${fmtDate(day,{month:'short'})}</span></div><div class="monthTrack"><span style="width:${monthEntries.length?monthEntries.filter(s=>s.done).length/monthEntries.length*100:0}%"></span></div><div class="monthCaption">${monthEntries.filter(s=>s.done).length} ${t('done')}<button class="link" data-a="reports">${t('viewReports')}${ic('arrow',15)}</button></div></section>
 ${btn('locations','locations','pin','panel shortcut')}${btn('print','print','print','print')}</aside></div>`;
}
function card(s,isNext=false){
 const [h,amp]=timeStr(s.time),name=activeField(s,'applicant');
 return `<article class="visit ${s.done?'finished':''} ${isNext?'nextVisit':''}" data-id="${esc(s.id)}"><div class="visitTime"><b>${h}</b><span>${amp}</span><i></i></div><div class="visitBody"><button class="cardMain" data-a="detail"><span class="visitContent">${isNext?`<span class="nextLabel">${t('upcoming')}</span>`:''}<span class="rowTitle"><b>${esc(activeField(s,'village'))}</b>${status(s)}</span>
 <span class="meta">${info('user',name)}${info('plot',s.sy?t('number')+' '+s.sy:'')}</span>
 <span class="meta purpose">${info('sketch',t(s.purpose))}</span></span></button>
 ${page==='all'&&!needsMap(s)?btn('markMap','markMap','sketch','markExisting'):''}
 <div class="cardActions">${callAction(s)}${mapAction(s)}${btn('moveVisit','reschedule','cal','quickAction')}${!s.done?btn('toggle',needsMap(s)?'finishMap':'completeShort','check','quickAction finishAction'):''}</div></div>
 <button class="thumb ${s.art?'gridpaper':'blank'}" data-a="quickSketch" aria-label="${t(s.art?'editSketch':'newSketch')}" title="${t(s.art?'editSketch':'newSketch')}" >${s.art?artCanvas(s):ic('upload',22)+'<span>'+t('newSketch')+'</span>'}</button>
 ${ib('menu','more','more')}</article>`;
}
function locations(){
 const list=sorted(entries.filter(s=>s.date===day)),points=list.filter(s=>gpsPair(s.gps)).map(s=>({s,p:gpsPair(s.gps)}));
 const lats=points.map(x=>x.p[0]),lons=points.map(x=>x.p[1]),loLat=Math.min(...lats),hiLat=Math.max(...lats),loLon=Math.min(...lons),hiLon=Math.max(...lons);
 return `<div class="archiveHead"><div><h1>${t('locationList')}</h1><p>${fmtDate(day)}</p></div>${addBtn()}</div>${weekStrip()}<div class="locationLayout"><section class="panel locationPanel"><h2>${t('gpsPlot')}</h2><p>${t('schematic')}</p><div class="gpsMap">${points.length?points.map(({s,p},i)=>{const x=hiLon===loLon?50:12+76*(p[1]-loLon)/(hiLon-loLon),y=hiLat===loLat?50:12+76*(hiLat-p[0])/(hiLat-loLat);return `<button style="left:${x}%;top:${y}%" class="gpsPin" data-a="detail" data-id="${esc(s.id)}" aria-label="${esc(activeField(s,'village'))}">${i+1}</button>`}).join(''):`<div class="gpsEmpty">${ic('pin',36)}<p>${t('noGPS')}</p></div>`}</div><p>${t('mapHint')}</p></section><section class="locationsList">${list.length?list.map(s=>`<article class="panel locationItem" data-id="${esc(s.id)}"><div class="statIcon green">${ic('pin')}</div><button class="locationTitle" data-a="detail"><b>${esc(activeField(s,'village'))}</b><span>${timeStr(s.time).join(' ')} · ${esc(s.sy||t(s.purpose))}</span></button>${mapAction(s)}</article>`).join(''):empty('noDay','emptyHint')}</section></div>`
}
function reports(){
 const m=month.slice(0,7),list=entries.filter(s=>s.date.slice(0,7)===m),done=list.filter(s=>s.done).length,total=list.length,pct=total?Math.round(done/total*100):0;
 const weeks=Array.from({length:5},(_,i)=>list.filter(s=>Math.floor((+s.date.slice(-2)-1)/7)===i));
 const max=Math.max(1,...weeks.map(w=>w.length));const villages=new Map();for(const s of list){const k=activeField(s,'village');villages.set(k,(villages.get(k)||0)+1)};const daysInMonth=new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),0)).getUTCDate()
 return `<div class="archiveHead"><div><h1>${t('monthly')}</h1><p>${fmtDate(month,{month:'long',year:'numeric'})}</p></div><div class="monthNav">${ib('reportPrev','prev','prev')}${ib('reportNext','next','next')}</div></div><div class="statGrid">${statTile('total',total,'plot','gold')}${statTile('done',done,'done','green')}${statTile('completedRate',pct+'%','chart','amber')}</div><div class="reportGrid"><section class="panel reportPanel"><h2>${t('byWeek')}</h2><div class="barChart">${weeks.slice(0,Math.ceil(daysInMonth/7)).map((w,i)=>`<div><b>${w.length}</b><div class="barTrack"><div class="barFill" style="height:${w.length/max*100}%"></div></div><span>${i*7+1}–${Math.min(i*7+7,daysInMonth)}</span></div>`).join('')}</div></section><section class="panel reportPanel"><h2>${t('byVillage')}</h2>${total?[...villages].sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="villageBar"><div><span>${esc(k)}</span><b>${v}</b></div><div class="monthTrack"><span style="width:${v/total*100}%"></span></div></div>`).join(''):`<p>${t('monthEmpty')}</p>`}</section></div>`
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
 return `<button type="button" data-a="day" data-day="${key}" ${dayMarks(key)} aria-pressed="${sel}" aria-label="${fmtDate(key)}${has?', '+count(entries.filter(s=>s.date===key).length):''}" class="${other?'dim ':''}${has?'has ':''}${sel?'chosen ':''}${key===indiaDate()?'current':''}">${+key.slice(-2)}</button>`
 }).join('')}</div>
 ${month!==indiaDate().slice(0,7)+'-01'||day!==indiaDate()?btn('today','today','','link today'):''}`
}
function pickDay(key){day=key;month=day.slice(0,7)+'-01';page=page==='locations'?'locations':'diary';if(modal.open)modal.close();render();window.scrollTo(0,0)}
function empty(k,hint=''){return `<section class="panel empty">${ic(page==='sketch'?'sketch':'cal',38)}<h2>${t(k)}</h2>${hint?'<p>'+t(hint)+'</p>':''}${k==='noMatch'?btn('reset','reset','','outline'):addBtn()}</section>`}
function archive(){
 return `<div class="archiveHead"><h1>${t(page)}</h1>${addBtn()}</div><div class="filters">
 <label class="search">${ic('search')}<input id="search" type="search" aria-label="${t('find')}" placeholder="${t('find')}" value="${esc(query)}"></label>
 <select id="filter" aria-label="${t('status')}">${['any','pending','nakshe','done'].map(k=>`<option value="${k}" ${filter===k?'selected':''}>${t(k)}</option>`).join('')}</select></div><div id="results"></div>`
}
function results(){
 const q=query.trim().toLocaleLowerCase();
 const matches=entries.filter(s=>(page!=='sketch'||s.art)&&(filter==='any'||phase(s)===filter)&&[s.village,s.villageKn,s.sy,s.applicant,s.applicantKn,s.landmark,s.notes,s.notesKn,s.contact,s.date,...copy[s.purpose]].join(' ').toLocaleLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date)||a.time.localeCompare(b.time));
 const groups=Map.groupBy?Map.groupBy(matches,s=>s.date):matches.reduce((m,s)=>m.set(s.date,[...(m.get(s.date)||[]),s]),new Map());
 $('results').innerHTML=matches.length?[...groups].map(([date,items])=>`<section class="period"><div class="groupTitle"><button data-a="day" data-day="${date}">${ic('cal')}${fmtDate(date)}</button><i></i></div><div class="${page==='sketch'?'gallery':'list'}">${page==='sketch'?items.map(s=>`<article data-id="${s.id}" class="panel artCard"><button data-a="quickSketch" class="gridpaper">${artCanvas(s)}</button><button data-a="detail"><b>${esc(activeField(s,'village'))}</b><span>${esc([activeField(s,'applicant'),s.sy?t('number')+' '+s.sy:''].filter(Boolean).join(' · '))}</span></button></article>`).join(''):items.map(x=>card(x)).join('')}</div></section>`).join(''):empty(q||filter!=='any'?'noMatch':page==='sketch'?'noArt':'noSurveys');
 thumbs();
}
function detail(s){
 currentId=s.id;
 const data=[['applicant',activeField(s,'applicant')],['sy',s.sy],['purpose',t(s.purpose)],['contact',s.contact],['landmark',s.landmark],['gps',s.gps],['notes',activeField(s,'notes')]];
 show(modal,`${topbar('details')}<div class="inner"><div class="rowTitle"><h2>${esc(activeField(s,'village'))}</h2>${status(s)}</div>
 <p class="sub">${fmtDate(s.date)} · ${timeStr(s.time).join(' ')}</p>
 <dl>${data.map(([k,v])=>v?`<div class="${['landmark','gps','notes'].includes(k)?'wide':''}"><dt>${t(k)}</dt><dd>${k==='contact'&&/^[+0-9 ()-]+$/.test(v)?'<a href="tel:'+esc(v)+'">'+esc(v)+'</a>':esc(v)}</dd></div>`:'').join('')}</dl>
 ${s.art?`<button data-a="quickSketch" class="gridpaper detailArt" aria-label="${t('editSketch')}">${artCanvas(s)}</button>`:''}
 <div class="detailQuick">${callAction(s)}${mapAction(s)}</div><div class="sideActions">${btn('quickSketch',s.art?'editSketch':'newSketch','upload','link')}${s.art?ib('getArt','getArt','download'):''}</div>
 ${s.sample?'<span class="sample">'+t('sample')+'</span>':''}</div>
 <footer>${ib('delete','delete','remove')}${btn('edit','edit','edit','outline')}${btn('toggle',s.done?'reopen':needsMap(s)?'finishMap':'measureAction',s.done?'time':'check','primary')}</footer>`,'detail');
 thumbs()
}
function menu(s){
 currentId=s.id;show(modal,`${topbar('more')}<div class="actions"><h3>${esc(activeField(s,'village'))} · ${timeStr(s.time).join(' ')}</h3>${!needsMap(s)?btn('markMap','markMap','sketch'):''}${btn('toggle',s.done?'reopen':needsMap(s)?'finishMap':'measureAction',s.done?'time':'done')}${btn('edit','edit','edit')}${btn('quickSketch',s.art?'editSketch':'newSketch','upload')}${btn('delete','delete','remove','danger')}</div>`,'small')
}
function confirmAction(k,action,label,glyph='remove'){
 show(over,`<div class="inner"><h2>${t(label)}</h2><p>${t(k)}</p></div><footer>${btn('back','cancel','','outline')}${btn(action,'del',glyph,'primary danger')}</footer>`,'small')
}
async function writeList(list,success,after){
 try{if(privateKey)await storePrivate(list);else if(demoMode)await persist(list);else throw Error('denied')}catch(e){if(e.message==='cancel')return;return toast(privateKey?cloudError(e):'error')}
 over.close();modal.close();if(after)after();render();if(success==='done')celebrateVisit();if(success)toast(temp&&!privateKey?'memory':success);
}
function settings(){
 if(privateKey)return show(modal,topbar('private')+'<div class="inner"><p>'+t('onlineOnly')+'</p>'+'<div class="toolRow">'+btn('changePass','changePass','lock','primary')+(privateKey==='sushanth'?btn('resetClient','resetClient','','fieldMint'):'')+btn('leave','leave','','outline')+'</div></div>','small');
 const has=entries.some(s=>s.sample);
 show(modal,topbar('settings')+`<div class="inner"><h3>${t('device')}</h3><p>${t(temp?'memory':'storage')}</p>${btn('backup','download','download','outline')}${demoMode?`<hr><h3>${t('sample')}</h3>${has?'<p>'+t('sampleHint')+'</p>':''}${has?btn('clearSamples','removeSample','remove','outline danger'):btn('seed','loadSample','plus','outline')}`:''}${demoMode?'':`<details class="syncOptions"><summary>${t('optionalSync')}</summary><p>${t('syncHint')}</p>${btn('private','enter','lock','outline')}</details>`}</div>`,'small');
}
document.addEventListener('input',e=>{if(e.target.id==='mapSearch')$('mapOptions').innerHTML=existingOptions(e.target.value);if(e.target.id==='search'){query=e.target.value;results()}});
document.addEventListener('change',e=>{if(e.target.id==='filter'){filter=e.target.value;results()}if(e.target.id==='jump'&&e.target.value)pickDay(e.target.value)});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const a=b.dataset.a,id=b.closest('[data-id]')?.dataset.id||currentId,s=get(id);
 if(a==='kn'||a==='en'){lang=+(a==='kn');try{localStorage.setItem('survey-lang',a)}catch{}render();return}
 if(a==='importOld')return importOld();
 if(a==='copyOld')return copyOld(b);
 if(a==='home'||a==='today'){if(a==='home')page='diary';pickDay(indiaDate());return}
 if(a==='motion'){motionToggle();return}
 if(a==='theme'){dark=!dark;try{localStorage.setItem('survey-theme',dark?'dark':'light')}catch{}render();return}
 if(a==='moreNav')return show(modal,topbar('moreOptions')+'<div class="actions">'+mapMenu()+btn('sketch','sketch','sketch')+btn('reports','reports','chart')+btn('settings','settings','settings')+'</div>','small');
 if(a==='weekPrev'||a==='weekNext')return pickDay(shift(day,a==='weekNext'?7:-7));
 if(a==='reportPrev'||a==='reportNext'){const d=parseDay(month);d.setUTCMonth(d.getUTCMonth()+(a==='reportNext'?1:-1));month=asDay(d);return render()}
 if(['diary','all','sketch','locations','reports','nakshe','reset'].includes(a)){
 if(modal.open)modal.close();
 if(a!=='reset')page=a;query='';filter='any';render();window.scrollTo(0,0);return}
 if(a==='day')return pickDay(b.dataset.day);
 if(['prev','next'].includes(a)){
 const d=parseDay(month);d.setUTCMonth(d.getUTCMonth()+(a==='next'?1:-1));month=asDay(d);
 const c=b.closest('.cal');(c||$('deskCal')).innerHTML=calendar();(c||$('deskCal')).querySelector('[data-a='+a+']').focus({preventScroll:true});return}
 if(a==='pick'){month=day.slice(0,7)+'-01';return show(modal,topbar('calendar')+`<div class="inner"><div class="cal">${calendar()}</div><input aria-label="${t('date')}" type="date" id="jump" min="1900-01-01" max="2199-12-31" value="${day}"></div>`,'small picker')}
 if(a==='close'){modal.close();return}
 if(a==='back'){over.close();return}


 if(a==='connect'||a==='sync')return loadPrivate(b);
 if(a==='leave'){if(!saving)await signOut();return}
 if(a==='changePass'||a==='resetClient')return passwordPanel(a==='resetClient');
 if(a==='settings')return settings();
 if(a==='print')return window.print();
 if(a==='backup')return downloadFile(new Blob([JSON.stringify({surveyDiary:1,entries},null,2)],{type:'application/json'}),'Survey-Diary-'+indiaDate()+'.json');
 if(a==='clearSamples')return confirmAction('removeConfirm','removeSamples','removeSample');
 if(demoMode&&a==='removeSamples')return writeList(entries.filter(x=>!x.sample));
 if(demoMode&&a==='seed')return writeList([...entries,...samples()],'',()=>{day=indiaDate();month=day.slice(0,7)+'-01'});
 if(a==='fieldMode')return openField(s);
 if(a==='saveChecks'){
 const [,contacted,meeting]=$('checks').querySelectorAll('input');
 return writeList(entries.map(x=>x===s?{...s,contacted:contacted.checked,meeting:meeting.checked}:x),'saved')
 }
 if(a==='carry')return carryList();
 if(a==='moveVisit'||a==='moveNext')return moveOptions(s,a==='moveNext');
 if(a==='saveMove')return moveTo(s,b.dataset.day,b.dataset.hour);
 if(a==='editTomorrow'){editor(s);$('surveyForm').elements.date.value=shift(indiaDate(),1);return}
 if(a==='add')return editor();
 if(a==='detail')return detail(s);
 if(a==='menu')return menu(s);
 if(a==='edit')return editor(s);
 if(a==='markMap'&&s&&!needsMap(s)){
  b.disabled=true;
  try{await writeList(entries.map(x=>x.id===id?{...x,done:false,measuredOn:x.measuredOn||indiaDate()}:x),'saved')}
  finally{b.disabled=false}
  return
 }
 if(a==='attachMap'){currentId=id;return openUpload(s.art,false)}
 if(a==='toggle'&&needsVisit(s))return measureChoice(s);
 if(['toggle','measureOnly','bothDone'].includes(a)){
 const done=a!=='measureOnly'&&!s.done;
 const measuredOn=s.done?null:s.measuredOn||indiaDate();
 return writeList(entries.map(x=>x.id===id?{...s,done,measuredOn}:x),done?'done':'saved')
 }
 if(a==='delete')return confirmAction('sure','destroy','delete');
 if(a==='destroy')return writeList(entries.filter(x=>x.id!==id),'deleted');
 if(a==='quickSketch'){currentId=id;return s.art?viewSketch(s):openUpload(null,false)}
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
document.addEventListener('visibilitychange',()=>{rollover();updateHeroClock();document.documentElement.classList.toggle('pageHidden',document.hidden)});setInterval(()=>{rollover();updateHeroClock()},60000);
document.addEventListener('DOMContentLoaded',async()=>{welcomeField();if(demoMode)await initDB();else if(await resumeSession())return;render()});

