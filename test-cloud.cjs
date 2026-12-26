const assert=require('node:assert/strict'),fs=require('fs'),copy={},addEventListener=()=>{},demoMode=false;
let entries=[],called=0,backup=false;
const cloud=fs.readFileSync('dist/cloud.js','utf8'),app=fs.readFileSync('dist/app.js','utf8');
const modal={close(){}},over=modal,render=()=>{},toast=()=>{},temp=false,persist=()=>{backup=true};
const fetch=async(url,opt)=>{called++;if(called===1)throw Error('offline');assert.equal(JSON.parse(opt.body).version,0);return {ok:true,json:async()=>({version:1})}};
eval(cloud+'\n'+app.slice(app.indexOf('async function writeList'),app.indexOf('function settings'))+`
;(async()=>{
const rows=[{id:'entry',date:'2026-12-28'}];
await writeList(rows,'saved');assert.equal(backup,false);assert.equal(called,0);
privateKey='f'.repeat(64);
await writeList(rows,'saved');assert.equal(entries.length,0);assert.equal(backup,false);
await writeList(rows,'saved');assert.equal(entries[0].version,1);assert.equal(called,2);assert.equal(backup,false);
console.log('No browser fallback on sign-out or network failure. D1 retry and acknowledgement passed.');
})()`)
