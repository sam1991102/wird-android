import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=path=>readFileSync(new URL('../web/'+path,import.meta.url),'utf8');
function setup(overrides={}){
 const day=Math.floor(Date.UTC(2026,11,13)/86400000);
 const data=new Map([['wird-khatma',JSON.stringify({d0:day-1,days:30,pos:5,sp:1,count:2,...overrides})]]);
 const messages=[],events={},timers=[],input={value:''};
 let click;
 const box={closest:()=>false,addEventListener:(_,fn)=>click=fn,querySelector:q=>q==='#khDays'?input:q==='#khFromCur'?{checked:true}:null};
 const ctx={document:{querySelector:()=>null,createElement:()=>box,addEventListener(){}},
 localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
 prayerDay:i=>({L:{y:2026,m:12,d:13+i},events:{fajr:1,isha:2},t:{isha:1}}),
 __ar:String,__wOnView(){},__wEvery(){},addEventListener:(k,f)=>events[k]=f,toast:t=>messages.push(t),setTimeout:(f)=>(timers.push(f),timers.length),clearTimeout:i=>{if(i)timers[i-1]=null}};
 ctx.window=ctx;
 runInNewContext(source('ui/00a-report.js')+source('ui/core/13-khatma.js'),ctx);
 return {ctx,input,messages,events,timers,load:ctx.__khatma.load,press:k=>click({target:{closest:()=>({id:k,dataset:{k}})}})};
}
test('opening a page never completes it',()=>{
 const t=setup();t.events['wird-mp-view']({detail:{pages:[6]}});assert.equal(t.load().pos,5);
 t.events['wird-mp-view']({detail:{pages:[8]}});assert.equal(t.load().pos,5);
 t.press('mark');assert.equal(t.load().pos,41);
});
test('both reminders include overdue pages',()=>{
 for(const e of setup().ctx.__khatmaEvents(1))assert.match(e.body,/من صفحة 6 إلى 41/);
 assert.equal(setup().ctx.__khatmaEvents(1).length,2);
 assert.equal(setup({pos:42}).ctx.__khatmaEvents(1).length,0);
});
test('counter survives restart',()=>{
 const t=setup({days:1,pos:603});t.press('mark');t.press('new');t.press('khStart');assert.equal(t.load().count,3);
});
test('custom duration survives edit',()=>{
 const t=setup({days:25});t.press('edit');t.press('khStart');assert.equal(t.load().days,25);assert.equal(t.load().pos,5);
});
test('invalid duration is rejected',()=>{
 const t=setup();t.press('edit');t.input.value='0';t.press('khStart');assert.equal(t.load().pos,5);assert.match(t.messages.at(-1),/صحيح/);
});
test('failed save never reports success',()=>{
 const t=setup();t.ctx.localStorage.setItem=()=>{throw Error()};t.press('mark');assert.equal(t.load().pos,5);assert.match(t.messages.at(-1),/تعذّر/);
});
test('retired shells are released once their original tabs close',async()=>{
 const stores=new Map(),deleted=[];
 let tabs=['A'];
 const caches={
  keys:async()=>[...stores.keys()],
  open:async k=>({match:async()=>stores.get(k)?.clone(),put:async(_,r)=>stores.set(k,r)}),
  delete:async k=>{deleted.push(k);stores.delete(k)}
 };
 async function activate(key){
  const handlers={};
  stores.set(key,null);
  const self={addEventListener:(name,fn)=>handlers[name]=fn,clients:{matchAll:async()=>tabs.map(id=>({id})),claim(){}}};
  runInNewContext(source('site/sw.js').replace('wird-shell-REVISION',key),{self,caches,Response});
  let task;handlers.activate({waitUntil:p=>task=p});await task;
 }
 await activate('wird-v1');await activate('wird-v2');
 tabs.push('B');await activate('wird-v3');assert.deepEqual(deleted,[]);
 tabs=['B'];await activate('wird-v4');assert.deepEqual(deleted,['wird-v1']);
});

test('activation keeps the previous shell cache and removes only older app caches',async()=>{
 const run=async keys=>{
  const handlers={},removed=[];
  const self={addEventListener:(k,f)=>handlers[k]=f,clients:{claim(){},matchAll:async()=>[]}};
  runInNewContext(source('site/sw.js'),{self,Response,caches:{keys:async()=>keys,open:async()=>({match(){},put(){}}),delete:k=>removed.push(k)}});
  let task;handlers.activate({waitUntil:p=>task=p});await task;return removed;
 };
 const other=['other','wird-mushaf-v1','wird-push-seen-v1'];
 assert.deepEqual(await run([...other,'wird-v1']),[]);
 assert.deepEqual(await run([...other,'wird-v1','wird-shell-0123456789abcdef']),['wird-v1']);
});

test('turning to the next page counts the previous one',()=>{
 const t=setup();t.events['wird-mp-view']({detail:{pages:[6]}});t.events['wird-mp-view']({detail:{pages:[7]}});assert.equal(t.load().pos,6);
});
test('staying on a page long enough counts it',()=>{
 const t=setup();t.events['wird-mp-view']({detail:{pages:[6]}});assert.equal(t.load().pos,5);t.timers.filter(Boolean).at(-1)();assert.equal(t.load().pos,6);
});
test('leaving quickly cancels the dwell',()=>{
 const t=setup();t.events['wird-mp-view']({detail:{pages:[6]}});t.events['wird-mp-view']({detail:{pages:[1]}});t.timers.filter(Boolean).forEach(f=>f());assert.equal(t.load().pos,5);
});

test('offline install tolerates missing extras but requires the full shell',async()=>{
 const events={},optional=[],core=[];
 let activated=0,fail=false;
 const self={addEventListener:(k,f)=>events[k]=f,skipWaiting:()=>activated++};
 const cache={
  addAll:async urls=>{core.push(...urls);if(fail)throw Error('missing shell')},
  add:async url=>{optional.push(url);if(url.url==='/moon.jpg')throw Error('missing image')}
 };
 runInNewContext(source('site/sw.js'),{self,caches:{open:async()=>cache},Request:class{constructor(url){this.url=url}},console:{warn(){}}});
 const install=()=>new Promise((resolve,reject)=>events.install({waitUntil:p=>p.then(resolve,reject)}));
 await install();
 assert.equal(activated,1);
 assert.deepEqual(core.map(r=>r.url).sort(),['/','/app.js','/data.js','/styles.css','/ui.js','/ui2.js','/ui3.js']);
 assert.ok(optional.some(r=>r.url==='/kids/lib/index.json'));
 assert.ok(!optional.some(r=>r.url==='/kids-data.js'));
 fail=true;
 await assert.rejects(install(),/missing shell/);
 assert.equal(activated,1);
});

test('closing the reader cancels dwell and a later jump cannot count a skipped page',()=>{
 const t=setup();
 t.events['wird-mp-view']({detail:{pages:[6]}});
 t.events['wird-mp-leave']();
 t.timers.filter(Boolean).forEach(f=>f());
 t.events['wird-mp-view']({detail:{pages:[7]}});
 assert.equal(t.load().pos,5);
});
test('the next page starts its own dwell after a turn',()=>{
 const t=setup();
 for(const n of [6,7])t.events['wird-mp-view']({detail:{pages:[n]}});
 assert.equal(t.load().pos,6);
 t.timers.filter(Boolean).forEach(f=>f());
 assert.equal(t.load().pos,7);
});

const view=(t,...pages)=>t.events['wird-mp-view']({detail:{pages}});
test('two-page turns count both visible pages, in order',()=>{
 const t=setup({pos:0});view(t,1,2);assert.equal(t.load().pos,0);
 view(t,3,4);assert.equal(t.load().pos,2);
 view(t,5,6);assert.equal(t.load().pos,4);
});
test('a companion page that never rendered earns nothing',()=>{
 const t=setup({pos:0});view(t,1);view(t,3);assert.equal(t.load().pos,0);
 const u=setup({pos:0});view(u,1);view(u,1,2);u.timers.filter(Boolean).forEach(f=>f());assert.equal(u.load().pos,2);
});
test('dwell on a two-page view counts both pages once',()=>{
 const t=setup({pos:0});view(t,1,2);t.timers.filter(Boolean).at(-1)();assert.equal(t.load().pos,2);
 t.timers.filter(Boolean).forEach(f=>f());assert.equal(t.load().pos,2);
});
test('going back, changing layout or revisiting never duplicates or loses progress',()=>{
 const t=setup({pos:0});view(t,1,2);view(t,3,4);assert.equal(t.load().pos,2);
 view(t,1,2);view(t,1);view(t,1,2);view(t,3,4);assert.equal(t.load().pos,2);
 view(t,5,6);assert.equal(t.load().pos,4);
 view(t,3);assert.equal(t.load().pos,4);
});
test('a hidden tab does not credit a turn or a dwell',()=>{
 const t=setup({pos:0});view(t,1,2);t.ctx.document.hidden=true;view(t,3,4);assert.equal(t.load().pos,0);
 t.timers.filter(Boolean).forEach(f=>f());assert.equal(t.load().pos,0);
});
test('a jump over pages never credits skipped ones',()=>{
 const t=setup({pos:0});view(t,1,2);view(t,9,10);assert.equal(t.load().pos,0);
 const u=setup({pos:0});view(u,3,4);view(u,5,6);assert.equal(u.load().pos,0);
});
test('end of the Quran: 603 and 604 complete the khatma once',()=>{
 const t=setup({pos:602,days:1});view(t,603,604);t.timers.filter(Boolean).at(-1)();
 assert.equal(t.load().pos,604);assert.equal(t.load().count,3);
 t.timers.filter(Boolean).forEach(f=>f());assert.equal(t.load().count,3);
});
