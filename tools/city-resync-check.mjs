import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const baseline=process.argv[2];
const read=path=>baseline?execFileSync('git',['show',baseline+':'+path],{encoding:'utf8'}):readFileSync(new URL('../'+path,import.meta.url),'utf8');
const main=read('web/site/app.js');
const savePrayer=main.slice(main.indexOf('function savePrayer()'),main.indexOf('async function copyText'));
const city=read('web/ui/00f-city.js');
const push=read('web/ui/core/11-adhan-notify.js');
const native=read('web/site/index.html').match(/<script id="wird-native">([\s\S]*?)<\/script>/)[1];
const now=Date.parse('2026-12-01T01:00:00Z');
const base=Date.UTC(2026,11,1);

function bus(){
 const events=new Map();
 return {
  addEventListener(name,fn){events.set(name,[...(events.get(name)||[]),fn])},
  dispatchEvent(e){for(const fn of events.get(e.type)||[])fn(e)}
 };
}

function setup(android){
 const requests=[],timers=new Map(),store=new Map([
  ['wird-native-perm','granted'],['wird-push',JSON.stringify({on:true})]
 ]);
 let expire=0,next=0;
 const scope={
  ...bus(),document:{...bus(),body:{},querySelector:()=>null,hidden:false,documentElement:{classList:{add(){}}}},
  navigator:{userAgent:android?'WirdAndroid/1':'test',serviceWorker:{...bus(),ready:Promise.resolve({pushManager:{getSubscription:async()=>({toJSON:()=>({endpoint:'https://test.example'})})}})}},
  localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  Notification:{permission:'granted'},PushManager(){},Event:class {constructor(type){this.type=type}},
  Response,URLSearchParams,location:{search:String()},matchMedia:()=>({matches:false}),MutationObserver:class {observe(){}},
  Date:class extends Date {static now(){return now}},__ar:value=>String(value).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]),P:{tz:'Asia/Riyadh',lat:24,lng:46,method:'mwl',asr:1},
  PNAMES:{fajr:'Fajr',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha'},
  fmtT:String,__wEvery(){},renderPrayer(){},toast(){},__nearMethod:()=> 'mwl',WIRD_CITY_GROUPS:{},
  setTimeout(fn,delay=0){const id=++next;timers.set(id,{fn,time:expire+delay});return id},
  clearTimeout:id=>timers.delete(id),
  fetch:async(url,options)=>{
   assert.equal(android,false,'Android request escaped native bridge');
   assert.equal(url,'/api/push/sync');
   requests.push(JSON.parse(options.body).events);
   return Response.json({ok:true,n:requests.at(-1).length});
  }
 };
 scope.window=scope;
 scope.store={set:(k,v)=>store.set(k,JSON.stringify(v))};
 if(android)scope.Capacitor={Plugins:{WirdAdhan:{schedule:async({events})=>{requests.push(events);return {armed:events.length,prayers:[...new Set(events.filter(e=>e.tag.startsWith('adhan-')).map(e=>e.tag.slice(6)))]}}}}};
 scope.prayerDay=k=>{
  const {lat,adj}=scope.P,offset=lat/100+(adj?.fajr||0)/60,t={fajr:5+offset,sunrise:6,dhuhr:12,asr:15,maghrib:18,isha:20};
  const midnight=base+k*86400000,at=h=>midnight+Math.round(h*3600000);
  return {t,L:{y:2026,m:12,d:1+k},events:Object.fromEntries(Object.entries(t).map(([p,h])=>[p,at(h)])),at,isFri:false};
 };
 if(android)runInNewContext(native,scope);
 runInNewContext(read('web/ui/00a-report.js')+savePrayer+'\n'+city+'\n'+push,scope);
 async function advance(ms){
  expire+=ms;
  for(const [id,{fn,time}] of [...timers])if(time<=expire){timers.delete(id);fn()}
  await new Promise(resolve=>setImmediate(resolve));
 }
 return {scope,requests,advance};
}

for(const android of [false,true]){
 const {scope,requests,advance}=setup(android);
 await scope.__wirdPush.sync(true);
 assert.equal(requests.length,1);
 const first=requests[0].find(e=>e.tag==='adhan-fajr').t;
 const city=(name,lat,tz)=>scope.__wirdCityApply({name,lat,lng:10,tz,country:'TEST',method:'mwl'});
 const name=android?'Android bridge':'Web';
 city('First',30,'Africa/Cairo');
 city('Last',40,'America/New_York');
 await advance(1000);
 assert.equal(requests.length,baseline?1:2,name+' manual city sync count');
 if(baseline){console.log(name+': reproduced, no reschedule after manual city change');continue}
 const second=requests[1].find(e=>e.tag==='adhan-fajr').t;
 assert.notEqual(first,second);
 assert.equal(second,scope.prayerDay(0).events.fajr);
 const adhan=requests[1].find(e=>e.tag==='adhan-fajr');
 assert.equal(adhan.title,'أذان Fajr');
 assert.match(adhan.body,/^[٠-٩.]+ • Last\nالصلاة خير من النوم$/);
 scope.savePrayer();await advance(1000);assert.equal(requests.length,2);
 scope.P.adj={fajr:5};scope.savePrayer();await advance(1000);
 assert.equal(requests.length,3);
 assert.equal(requests[2].find(e=>e.tag==='adhan-fajr').t-second,5*60000);
 scope.P.asr=2;
 await Promise.all([scope.__wirdPush.sync(),scope.__wirdPush.sync()]);
 assert.equal(requests.length,4,name+' concurrent sync count');
 scope.__wirdPush.state().on=false;city('Disabled',31,'Africa/Cairo');await advance(1000);
 assert.equal(requests.length,4);
 console.log(name+': one sync after burst, updated prayer, no duplicate and respects disabled notifications');
}

// A saved alarm change must invalidate the 12-hour cache, even on an unchanged city.
for(const android of [false,true]){
 const {scope,requests}=setup(android);
 const push=scope.__wirdPush;
 await push.sync(true);
 scope.__alarmEvents=()=>[{tag:'alarm-fajr',t:base+5*3600000,title:'alarm'}];
 scope.store.set('wird-alarm',{on:true,off:5});
 if(android){
  const plugin=scope.Capacitor.Plugins.WirdAdhan;
  const schedule=plugin.schedule;
  plugin.schedule=async payload=>({...await schedule(payload),alarms:['fajr']});
 }
 assert.equal(await push.sync(false,true),true);
 assert.equal(requests.length,2);
 assert.ok(requests[1].some(e=>e.tag==='alarm-fajr'));
 scope.__alarmEvents=()=>[{tag:'alarm-fajr',t:base+5*3600000,title:'alarm'},{tag:'alarm-fajr2',t:base+6*3600000,title:'second'}];
 scope.store.set('wird-alarm',{on:true,off:5,after:15});
 assert.equal(await push.sync(false,true),!android,'missing native confirmation cannot report success');
 if(!android){
  scope.Notification.permission='denied';
  assert.equal(await push.sync(true,true),undefined);
  assert.equal(requests.length,3);
  continue;
 }
 const plugin=scope.Capacitor.Plugins.WirdAdhan;
 plugin.schedule=async()=>{throw new Error('cancel failed')};
 await assert.rejects(push.disable());
 assert.equal(push.state().on,true);
 plugin.schedule=async()=>({armed:1});
 await assert.rejects(push.disable());
 let finish;
 plugin.schedule=()=>new Promise(resolve=>{finish=resolve});
 const cancel=push.disable();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(push.state().on,true);
 finish({armed:0});
 await cancel;
 assert.equal(push.state().on,false);
}
