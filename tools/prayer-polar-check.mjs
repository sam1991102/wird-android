import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { declarations, fingerprint } from './source-decl.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('web/site/app.js'),worker=read('worker/routes.js');
// التطبيق والخادم لازم يحسبوا المواقيت بنفس المعادلات وطرق الحساب بالظبط.
const value=(source,name)=>fingerprint(source,[name]).replace(JSON.stringify(name),'"value"');
for(const [name,server] of [['PT','PT'],['METHODS','P_METHODS']])assert.ok(value(app,name)===value(worker,server),name+' differs between app and worker');
const PT=runInNewContext(declarations(app,['PT'])+'; PT');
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
