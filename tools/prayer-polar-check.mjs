import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8').replaceAll('\r\n','\n');
const slice=(s,start,end)=>s.slice(s.indexOf(start),s.indexOf(end,s.indexOf(start)));
const app=read('web/site/app.js'),worker=read('worker/routes.js');
const core=slice(app,'const PT=',',METHODS=');
assert.equal(core,slice(worker,'const PT=',';\nconst P_METHODS='));
assert.equal(slice(app,'METHODS=',',METHOD_NAMES='),slice(worker,'METHODS=',';\nconst P_METHOD_NAMES='));
const PT=runInNewContext(core+'; PT');
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
for(const [month,offset] of [[6,2],[12,1]]){
 const t=PT(2026,month,21,69.6492,18.9553,offset,{fajr:18,isha:17},1);
 const night=24-(t.maghrib-t.sunrise);
 assert.equal(t.estimated,true);
 assert(night>0 && night<24);
 for(const [index,key] of keys.entries()){
  assert(Number.isFinite(t[key]),key);
  if(index)assert(t[key]>t[keys[index-1]],key+' out of order');
 }
 assert(Math.abs(t.sunrise-t.fajr-18/60*night)<1e-9);
 assert(Math.abs(t.isha-t.maghrib-17/60*night)<1e-9);
 console.log('Tromsø 2026-'+month+'-21: finite and ordered estimates using the angle-based rule');
}
