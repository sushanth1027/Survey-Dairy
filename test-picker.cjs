const parseDay=Date.parse;
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=n=>fs.readFileSync('dist/'+n,'utf8');
const field=src('field.js'),app=src('app.js');
const copy={},t=k=>copy[k]?.[lang]||k,ic=()=>'',esc=String,btn=a=>a,fmtDate=String,timeStr=x=>[x],activeField=(s,k)=>s[k],indiaDate=()=>'2026-12-26';
let lang=1,entries=[{id:'one',village:'Jappu',applicant:'Example',sy:'54/2',date:'2026-12-24',time:'09:00',done:true,art:{name:'drawing.pdf'},notes:'retain'}];
const original=entries[0];
async function writeList(rows){entries=rows}
const select=app.slice(app.indexOf(" if(a==='markMap'"),app.indexOf(" if(a==='attachMap'"));
assert(!/open-meteo|weatherBand|id="forecast"/i.test(app+field+src('style.css')));
eval(field.slice(field.indexOf('const needsMap='),field.indexOf('function measureChoice'))+app.slice(app.indexOf('function statTile'),app.indexOf('function planner'))+`
(async()=>{
 assert(!mapQueue().includes('data-a="add"'));
 assert(mapQueue().includes('ಈಗಿರುವ ಸರ್ವೆ ಆಯ್ಕೆಮಾಡಿ'));
 for(const langIndex of [0,1]){
  lang=langIndex;
  assert.match(statTile('nakshe',0,'sketch','amber'),/^<button class="statTile mapTile"/);
  assert(existingOptions('54/2').includes('markMap'));
 }
 const a='markMap',s=original,id=s.id,b={};
 await (async()=>{${select}})();
 assert.deepEqual(entries,[{...original,done:false,measuredOn:indiaDate()}]);
 assert(!existingOptions().includes('markMap'));
 assert(mapQueue().includes('Jappu'));
 console.log('Bilingual selector, existing survey update, attachment retention and weather removal passed');
})()`);
