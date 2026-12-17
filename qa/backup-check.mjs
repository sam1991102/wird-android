// Run after node web/app-bundle.mjs with playwright-core and PW_CHROME.
// Uses isolated profiles and an in-memory stand-in for the Android storage bridge.
import { strict as assert } from 'node:assert';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
const require=createRequire(import.meta.url);
const { chromium }=require('playwright-core');
const browser=await chromium.launch({executablePath:process.env.PW_CHROME,args:['--no-sandbox']});
const origin='https://wird-azkar.pages.dev';
const city={name:'Riyadh',lat:24.71,lng:46.67,tz:'Asia/Riyadh',method:'uq',asr:1};
const prior={'wird-favorites':'[1,3]','wird-prayer':JSON.stringify(city),'wird-khatma':'{"pos":127,"days":30,"d0":20790,"sp":1}','wird-mushaf-page':'50','wird-mushaf-at':'1700000000000','wird-mushaf-sura':'آل عمران','wird-bm':JSON.stringify([{s:3,a:1,n:'ملاحظة'.repeat(600)}]),'wird-tasbih':'{"p":0,"target":0,"count":18}','wird-anon':'private','wird-apk-min-required':'0','wird-mushaf-offline':'2','another-app':'keep'};
const v1=data=>({app:'wird',v:1,data});
const keys=Object.keys(prior);
const journal='restore:wird:v1';
async function run(native,checkFavorites=false){
 const c=await browser.newContext({serviceWorkers:'block'});
 const page=await c.newPage(),errors=[];
 let failure='',buffer='',confirm=true;
 const db={};
 page.setDefaultTimeout(15000);
 page.on('pageerror',e=>errors.push(e.message));
 await (checkFavorites?c:page).route('**/*',async route=>{
  const r=route.request(),url=new URL(r.url()),q=url.searchParams;
  if(url.origin!==origin)return route.abort();
  if(url.pathname==='/__wird_reader_state'){
   const k=q.get('collection')||'state';
   if(k==='bookmarks'&&!q.has('write')&&failure==='read-bookmarks'){
    return route.fulfill({status:500,body:'{}'});
   }
   if(q.has('write')||q.has('state')){
    if(failure==='persistent'&&k==='bookmarks')return route.fulfill({status:500,body:'{}'});
    if(failure===k){failure='';return route.fulfill({status:500,body:'{}'})}
    if(q.has('write')){
     if(failure==='second-chunk'&&q.get('part')==='1'){
      failure='';return route.fulfill({status:500,body:'{}'});
     }
     if(q.get('part')==='0')buffer='';
     buffer+=r.headers()['x-wird-bookmark-chunk'];
     if(Number(q.get('part'))+1===Number(q.get('parts')))db[k]=JSON.parse(decodeURIComponent(buffer));
    }else db[k]=JSON.parse(q.get('state'));
    return route.fulfill({json:k==='state'?db[k]:true});
   }
   return route.fulfill({body:JSON.stringify(db[k]??null),contentType:'application/json'});
  }
  const path=resolve('www',url.pathname.slice(1)||'index.html');
  return path.startsWith(resolve('www')+sep)&&existsSync(path)?route.fulfill({path}):route.fulfill({status:404,body:'{}'});
 });
 await page.addInitScript(({native,prior})=>{
  const click=HTMLInputElement.prototype.click;
  HTMLInputElement.prototype.click=function(){
   if(this.type==='file'&&this.onchange){
    const handler=this.onchange;
    window.importDone=false;
    this.onchange=async(...args)=>{try{return await handler.apply(this,args)}finally{window.importDone=true}};
   }
   return click.call(this);
  };
  if(native)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{}};
  if(!localStorage.getItem('fixture')){
   Object.assign(localStorage,prior,{'fixture':'1','wird-setup-done':'1','wird-onboarded':'1','wird-ww-off':'1'});
  }
 },{native,prior});
 const ready=async()=>{
  await page.waitForLoadState('load');
  await page.waitForFunction(()=>!!window.__wirdBackup);
 };
 const read=()=>page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),keys);
 await page.goto(origin,{waitUntil:'commit'});await ready();
 if(checkFavorites){
  await page.setViewportSize({width:320,height:520});
  await page.waitForFunction(()=>window.openFocus && document.querySelector('#fActs [data-a=fav]'));
  for(const mode of ['daily','list','reader']){
   if(mode==='reader'){
    await page.evaluate(()=>window.openFocus('morning'));
    await page.waitForSelector('#fActs [data-a=fav][aria-pressed]',{state:'attached'});
   }
   const result=await page.evaluate(async mode=>{
    const selector={daily:'#saveDaily',list:'button.favorite-button',reader:'#fActs [data-a=fav]'}[mode];
    const button=()=>document.querySelector(selector);
    const key='wird-favorites',original=Storage.prototype.setItem,notices=[];
    const toast=window.toast;
    let reject=true,attempts=0;
    window.toast=msg=>notices.push(msg);
    Storage.prototype.setItem=function(k,v){
     if(k===key && reject){attempts++;throw new DOMException('full','QuotaExceededError')}
     return original.call(this,k,v);
    };
    function state(){
     return [localStorage.getItem(key),document.querySelector('#favCount').textContent,
      button().getAttribute('aria-pressed'),button().classList.contains('saved')];
    }
    async function press(){
     button().click();
     await navigator.locks.request('wird-restore',()=>{});
    }
    try{
     const before=state();
     await press();
     const failed=state();
     reject=false;await press();
     const saved=state();
     reject=true;await press();
     const failedAgain=state();
     reject=false;await press();
     return {before,failed,saved,failedAgain,final:state(),attempts,notices};
    }finally{Storage.prototype.setItem=original;window.toast=toast}
   },mode);
   assert.equal(result.attempts,2,mode);
   assert.deepEqual(result.failed,result.before,mode);
   assert.notEqual(result.saved[0],result.before[0],mode);
   assert.deepEqual(result.failedAgain,result.saved,mode);
   assert.equal(result.notices.filter(m=>m.includes('تعذّر حفظ التغيير')).length,2,mode);
   assert.deepEqual(JSON.parse(result.final[0]).sort(),JSON.parse(result.before[0]).sort(),mode);
   assert.deepEqual(result.final.slice(1),result.before.slice(1),mode);
   console.log('Favorite storage failure and retry:',mode);
  }
  await page.reload();await ready();
  const peer=await c.newPage();
  peer.on('pageerror',e=>errors.push(e.message));
  await peer.goto(origin);
  const selector='button.favorite-button';
  for(const p of [page,peer])await p.waitForSelector(selector,{state:'attached'});
  const ids=await page.$$eval(selector,buttons=>buttons.map(b=>Number(b.dataset.fav)).filter(id=>!favorites.has(id)).slice(0,2));
  assert.equal(new Set(ids).size,2);
  const stored=async p=>p.evaluate(()=>JSON.parse(localStorage.getItem('wird-favorites')));
  const base=await stored(page);
  const toggle=async(p,id)=>p.evaluate(async id=>{
   document.querySelector('button.favorite-button[data-fav="'+id+'"]').click();
   await navigator.locks.request('wird-restore',()=>{});
  },id);
  const checkTabs=async expected=>{
   for(const p of [page,peer]){
    await p.waitForFunction(ids=>favorites.size===ids.length&&ids.every(id=>favorites.has(id)),expected);
    assert.deepEqual((await stored(p)).sort(),[...expected].sort());
   }
  };
  await Promise.all([toggle(page,ids[0]),toggle(peer,ids[1])]);
  await checkTabs([...base,...ids]);
  await toggle(peer,ids[0]);
  await checkTabs([...base,ids[1]]);
  await page.reload();await ready();
  await checkTabs([...base,ids[1]]);
  console.log('Cross-tab save / delete / reload preserved unrelated favorites');
  assert.deepEqual(errors,[]);await c.close();return;
 }
 const before=await read();
 assert.equal(before['wird-favorites'],prior['wird-favorites']);
 const original=structuredClone(db);
 async function load(raw,success=false){
  await page.evaluate(confirm=>{window.__wConfirm=async()=>{window.asked=true;return confirm};window.asked=false;window.notices=[];window.toast=m=>notices.push(m)},confirm);
  const [file]=await Promise.all([page.waitForEvent('filechooser'),page.evaluate(()=>__wirdBackup.import())]);
  const nav=success?page.waitForEvent('framenavigated',f=>f===page.mainFrame()):null;
  await file.setFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(typeof raw==='string'?raw:JSON.stringify(raw))});
  if(nav){await nav;await ready()}
  else await page.waitForFunction(()=>window.importDone,null,{polling:50});
 }
 async function unchanged(){
  assert.deepEqual(await read(),before);
  assert.deepEqual(db,original);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),journal),null);
 }
 for(const bad of ['', '{',v1({}),v1({'wird-anon':'x'}),{app:'other',v:1,data:prior},{...v1(prior),v:90},v1({'wird-favorites':{}}),v1({'wird-bm':'[{"s":115,"a":1}]'}),v1({'wird-mushaf-page':'605'}),v1({'wird-khatma':'{}'}),v1({'wird-prayer':'{"name":"X","lat":92,"lng":20}'}),v1({'wird-history':'{"x":null}'}),v1({'wird-favorites':'[4]','wird-bm':'oops'})]){
  await load(bad);assert.equal(await page.evaluate(()=>window.asked),false);await unchanged();
 }
 console.log('invalid files rejected before confirmation');
 confirm=false;await load(v1({'wird-favorites':'[4]'}));await unchanged();confirm=true;
 assert.equal(await page.evaluate(async()=>{
  Object.defineProperties(navigator,{canShare:{value:()=>true,configurable:true},share:{value:async()=>{throw new DOMException('cancel','AbortError')},configurable:true}});
  await __wirdBackup.export();return localStorage.getItem('wird-backup-at');
 }),null);
 if(native){
  const result=await page.evaluate(async()=>{
   const plugin=Capacitor.Plugins.WirdBackup={choose:async()=>({}),write:async()=>{throw Error('full')}};
   const ts=()=>localStorage.getItem('wird-backup-at');
   await __wirdBackup.export();const cancel=ts();
   plugin.choose=async()=>({token:'selected'});
   await __wirdBackup.export();const fail=ts();
   let captured;
   plugin.write=async({token,payload})=>{if(token==='selected')captured=JSON.parse(payload)};
   await __wirdBackup.export();delete Capacitor.Plugins.WirdBackup;
   return [cancel,fail,!!ts(),captured.v,captured.data['wird-favorites']];
  });
  assert.deepEqual(result,[null,null,true,2,prior['wird-favorites']]);
  console.log('document picker cancellation, write failure and save passed');
 }
 const share=await page.evaluate(async()=>{
  Object.defineProperties(navigator,{canShare:{value:()=>true,configurable:true},share:{value:async({files})=>window.payload=await files[0].text(),configurable:true}});
  await __wirdBackup.export();return window.payload;
 });
 assert.ok(share,await page.evaluate(()=>JSON.stringify([window.notices,Object.keys(localStorage)])));
 const backup=JSON.parse(share);
 assert.equal(backup.v,2);
 for(const k of ['wird-anon','wird-apk-min-required','wird-mushaf-offline','another-app'])assert.equal(k in backup.data,false);
 for(const k of ['wird-favorites','wird-bm','wird-khatma','wird-prayer','wird-tasbih'])assert.equal(backup.data[k],before[k]);
 await load({...backup,data:{...backup.data,'wird-favorites':'[99]'}});await unchanged();
 console.log('cancellation, export, private key filtering and checksum passed');
 if(!native){
  const other=await c.newPage();
  await other.route('**/*',async route=>{
   const url=new URL(route.request().url());
   const path=resolve('www',url.pathname.slice(1)||'index.html');
   return url.origin===origin&&path.startsWith(resolve('www')+sep)&&existsSync(path)?route.fulfill({path}):route.abort();
  });
  await other.goto(origin,{waitUntil:'commit'});
  await other.waitForFunction(()=>!!window.__wirdBackup);await other.waitForLoadState('load');
  await page.waitForFunction(async()=> (await navigator.locks.query()).held.filter(x=>x.name==='wird-open-reader').length===2);
  await page.bringToFront();await load(v1({'wird-favorites':'[7]'}));
  assert.ok(await page.evaluate(()=>notices.some(m=>m.includes('تبويبات'))));
  await unchanged();
  const reload=other.reload({waitUntil:'load'});
  await load(v1({'wird-favorites':'[7]'}));
  await reload;
  assert.ok(await page.evaluate(()=>notices.some(m=>m.includes('تبويبات'))));
  await unchanged();await other.close();
  await page.waitForFunction(async()=> (await navigator.locks.query()).held.filter(x=>x.name==='wird-open-reader').length===1);
  console.log('second tab prevents conflicting restore');
 }
 const change=v1({'wird-favorites':'[4]','wird-mushaf-page':'53','wird-prayer':JSON.stringify({...city,name:'Test'}),'wird-bm':'[{"s":4,"a":5,"n":"test"}]'});
 for(const key of [journal,'wird-prayer']){
  await page.evaluate(key=>{const fn=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key){Storage.prototype.setItem=fn;throw new DOMException('full','QuotaExceededError')}return fn.call(this,k,v)}},key);
  await load(change);await page.waitForFunction(()=>window.notices.length);await unchanged();
 }
 if(native){
  for(const step of ['state','prayer','bookmarks']){
   failure=step;await load(change);await page.waitForFunction(()=>window.notices.length);assert.equal(failure,'');await unchanged();
  }
 }
 if(native){
  failure='persistent';await load(change);
  assert.deepEqual(await read(),before);
  assert.ok(await page.evaluate(k=>localStorage.getItem(k),journal));
  failure='';await page.reload({waitUntil:'commit'});await ready();await unchanged();
  failure='persistent';await load(change);
  await page.evaluate(()=>{
   localStorage['wird-favorites']='[1,3,8]';
   __wReaderState.savePage(55,'آل عمران');
  });
  failure='';await page.reload({waitUntil:'commit'});await ready();
  assert.equal((await read())['wird-favorites'],'[1,3,8]');
  assert.equal(db.state.page,55);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),journal),null);
  await page.evaluate(prior=>{
   for(const key of ['wird-favorites','wird-mushaf-page','wird-mushaf-at'])localStorage[key]=prior[key];
  },before);
  db.state=structuredClone(original.state);
  await page.reload({waitUntil:'commit'});await ready();await unchanged();
  console.log('retry after persistent bridge outage preserves subsequent changes');
 }
 console.log('quota and write failure rollback passed');
 await page.evaluate(key=>{
  const previous={'wird-favorites':localStorage['wird-favorites'],'wird-mushaf-page':localStorage['wird-mushaf-page']};
  localStorage.setItem(key,JSON.stringify({previous,native:window.__WIRD_NATIVE?{state:{page:50,sura:'آل عمران',readAt:1700000000000,night:null}}:null}));
  localStorage.setItem('wird-favorites','[4]');localStorage.setItem('wird-mushaf-page','53');
 },journal);
 if(native)db.state.page=53;
 await page.reload({waitUntil:'commit'});await ready();await unchanged();
 await load(v1({'wird-mushaf-page':'52','wird-anon':'other','wird-mushaf-offline':'0'}),true);
 const partial=await read();
 console.log('page-only restore',partial['wird-mushaf-page'],partial['wird-mushaf-sura'],partial['wird-mushaf-at']);
 assert.deepEqual(partial,{...before,'wird-mushaf-page':'52','wird-mushaf-sura':null,'wird-mushaf-at':null});
 if(native)assert.deepEqual(db.state,{...original.state,page:52,sura:'',readAt:0});
 const data={'wird-mushaf-sura':'unrelated','wird-mushaf-at':'1900000000000','wird-favorites':'[1]'};
 const {createHash}=await import('node:crypto');
 await load({app:'wird',v:2,data,sha256:createHash('sha256').update(JSON.stringify(data)).digest('hex')},true);
 assert.deepEqual(await read(),partial);
 console.log('v2 orphan metadata ignored');
 await load(backup,true);await unchanged();
 console.log('startup recovery, legacy partial restore and round trip passed');
 if(native){
  failure='prayer';
  await page.evaluate(()=>{P.name='TestCity';savePrayer()});
  await page.reload({waitUntil:'commit'});await ready();
  assert.equal(db.prayer.name,'TestCity');assert.equal(await page.evaluate(()=>P.name),'TestCity');
  console.log('prayer retry passed');
 }
 await load(v1({'wird-mushaf-page':'1','wird-mushaf-sura':'test','wird-mushaf-at':'12345'}),true);
 assert.equal((await read())['wird-mushaf-page'],'50');
 assert.equal((await read())['wird-mushaf-sura'],'آل عمران');
 console.log('older timestamp cannot replace the current reader position');
 const mixed=v1({'wird-khatma':'{"pos":8,"days":30,"d0":20790,"sp":1}','wird-favorites':'[3,7]','wird-bm':JSON.stringify([{s:3,a:1,n:'older'},{s:2,a:1,n:'new'}])});
 await load(mixed,true);await load(mixed,true);
 const saved=await read(),notes=JSON.parse(saved['wird-bm']);
 assert.equal(JSON.parse(saved['wird-khatma']).pos,127);
 assert.deepEqual(JSON.parse(saved['wird-favorites']),[1,3,7]);
 assert.equal(notes.length,2);assert.equal(notes[0].n,JSON.parse(prior['wird-bm'])[0].n+'\n\nolder');
 assert.equal(notes[1].n,'new');
 console.log('repeated restore preserves both notes and favorites');
 const date=await page.evaluate(()=>{
  const date=dayKey();
  localStorage['wird-day']=JSON.stringify({date,counts:{1:9},tasbih:14});
  localStorage['wird-history']=JSON.stringify({[date]:{done:['morning'],n:23}});
  localStorage['wird-salah']=JSON.stringify({[date]:{fajr:true}});
  return date;
 });
 await load(v1({'wird-day':'{"date":"2000-01-01","counts":{}}'}),true);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage['wird-day']).tasbih),14);
 await load(v1({'wird-day':JSON.stringify({date,counts:{1:2,2:4},tasbih:4}),
  'wird-salah':JSON.stringify({[date]:{fajr:false,asr:true}}),
  'wird-history':JSON.stringify({[date]:{done:['evening'],n:5}})}),true);
 const progress=await page.evaluate(()=>['day','history','salah'].map(k=>JSON.parse(localStorage['wird-'+k])));
 assert.deepEqual(progress[0],{date,counts:{1:9,2:4},tasbih:14});
 assert.deepEqual(progress[1][date],{done:['evening','morning'],n:23});
 assert.deepEqual(progress[2][date],{fajr:true,asr:true});
 console.log('daily counts, prayer records and history preserved');
 const legacyData={'wird-bm':JSON.stringify([{s:'٠٧',a:'12',note:'ملاحظة من نسخة قديمة',custom:17}])};
 await load(v1(legacyData),true);
 const fromV1=JSON.parse((await read())['wird-bm']);
 assert.ok(fromV1.some(b=>b.s===7&&b.a===12&&b.n==='ملاحظة من نسخة قديمة'&&b.custom===17));
 const v2data={'wird-bm':JSON.stringify([{s:'8',a:'20',note:'سطران\nمعًا'},...JSON.parse(legacyData['wird-bm'])])};
 await load({app:'wird',v:2,data:v2data,sha256:createHash('sha256').update(JSON.stringify(v2data)).digest('hex')},true);
 const fromV2=JSON.parse((await read())['wird-bm']);
 assert.deepEqual(fromV2.slice(0,fromV1.length),fromV1);
 assert.equal(fromV2.length,fromV1.length+1);
 assert.equal(fromV2.at(-1).n,'سطران\nمعًا');
 if(native)assert.deepEqual(db.bookmarks,fromV2);
 console.log('legacy V1 and checksummed V2 notes merged without duplicates');

 if(native){
  const reload=async()=>{await page.reload({waitUntil:'commit'});await ready()};
  const edit=note=>page.evaluate(note=>{
   const list=__wReaderState.getBookmarks();
   list[0].n=note;
   return __wReaderState.saveBookmarks(list);
  },note);
  failure='read-bookmarks';await reload();failure='';
  assert.equal(await edit('تعديل بعد انقطاع عابر'),true);
  await reload();
  const restored=await page.evaluate(()=>__wReaderState.getBookmarks()[0].n);
  console.log('edit acknowledged, still present after restart',restored==='تعديل بعد انقطاع عابر');
  assert.ok(restored==='تعديل بعد انقطاع عابر','acknowledged note lost on restart');
  const committed=structuredClone(db.bookmarks);
  failure='read-bookmarks';await reload();
  assert.equal(await edit('unconfirmed'),false);
  assert.deepEqual(db.bookmarks,committed);
  assert.deepEqual(JSON.parse((await read())['wird-bm']),committed);
  assert.equal(await page.evaluate(async()=>{
   let picked=false;
   Capacitor.Plugins.WirdBackup={choose:async()=>{picked=true;return {}},write:async()=>{}};
   await __wirdBackup.export();return picked;
  }),false);
  failure='';db.bookmarks[0].n='نسخة أحدث على الجهاز';
  assert.equal(await edit('stale'),false);
  assert.equal(db.bookmarks[0].n,'نسخة أحدث على الجهاز');
  await reload();
  assert.equal(await page.evaluate(()=>__wReaderState.getBookmarks()[0].n),'نسخة أحدث على الجهاز');
  console.log('unavailable and conflicting native storage block stale writes and exports');
  const old=structuredClone(db.bookmarks);
  failure='second-chunk';
  assert.equal(await edit('م'.repeat(5000)),false);
  assert.equal(failure,'');assert.deepEqual(db.bookmarks,old);
  await reload();assert.deepEqual(JSON.parse((await read())['wird-bm']),old);
  console.log('interrupted multi-part save retained original notes');
  await page.evaluate(()=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==='wird-bm')throw new DOMException('full','QuotaExceededError');
    return set.call(this,k,v);
   };
  });
  assert.equal(await edit('نسخة أصلية بعد امتلاء التخزين'),true);
  await reload();
  assert.equal(JSON.parse((await read())['wird-bm'])[0].n,'نسخة أصلية بعد امتلاء التخزين');
  failure='read-bookmarks';await reload();failure='';db.bookmarks=[];
  assert.equal(await edit('must not undo deletion'),false);
  await reload();assert.deepEqual(JSON.parse((await read())['wird-bm']),[]);
  console.log('native commit survives mirror quota and empty native list stays empty');
 }else{
  await page.evaluate(()=>localStorage.setItem('wird-bm','broken'));
  assert.equal(await page.evaluate(()=>__wReaderState.saveBookmarks([])),false);
  assert.equal((await read())['wird-bm'],'broken');
  console.log('corrupt local collection protected from replacement');
 }
 assert.deepEqual(errors,[]);await c.close();
}
async function legacy(native){
 const c=await browser.newContext({serviceWorkers:'block'});
 const page=await c.newPage(), errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const legacyRows=[
  {s:3,a:1,t:'fixture',n:'نسخة ٣٠٦',at:100},
  {s:'٢',a:'01',t:'legacy',note:'سطر أول\nسطر ثانٍ',extra:{source:'legacy'}},
  {s:'4',a:'۳',t:'other',n:'ملاحظة أخرى'},
  {s:5,a:2,n:'',note:'old value'}
 ];
 let stored=native?structuredClone(legacyRows):null,writes=0,buffer='';
 await page.route('**/*',async route=>{
  const r=route.request(),url=new URL(r.url()),q=url.searchParams;
  if(url.origin!==origin)return route.abort();
  if(url.pathname==='/__wird_reader_state'){
   if(q.get('collection')!=='bookmarks')return route.fulfill({body:'null'});
   if(q.has('write')){
    writes++;
    if(q.get('part')==='0')buffer='';
    buffer+=r.headers()['x-wird-bookmark-chunk'];
    if(+q.get('part')+1===+q.get('parts'))stored=JSON.parse(decodeURIComponent(buffer));
    return route.fulfill({body:'true'});
   }
   return route.fulfill({body:JSON.stringify(stored)});
  }
  const path=resolve('www',url.pathname.slice(1)||'index.html');
  return path.startsWith(resolve('www')+sep)&&existsSync(path)?route.fulfill({path}):route.fulfill({status:404,body:'{}'});
 });
 await page.addInitScript(({native,legacyRows})=>{
  if(native)window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{}};
  if(!localStorage.fixture)Object.assign(localStorage,{fixture:'1','wird-setup-done':'1','wird-onboarded':'1','wird-bm':JSON.stringify(legacyRows)});
 },{native,legacyRows});
 const open=async()=>{
  await page.waitForFunction(()=>typeof window.__openBookmarks==='function');
  await page.evaluate(()=>window.__openBookmarks());
  return page.locator('.bm-sheet .bm-n').evaluateAll(els=>els.map(e=>e.value));
 };
 await page.goto(origin);
 const notes=await open();
 console.log('legacy notes visible',native?'Android':'web',notes.length);
 assert.deepEqual(notes,['نسخة ٣٠٦','سطر أول\nسطر ثانٍ','ملاحظة أخرى','']);
 assert.equal(writes,0);
 const raw=()=>page.evaluate(()=>localStorage.getItem('wird-bm'));
 assert.equal(await raw(),JSON.stringify(legacyRows));
 const rows=await page.evaluate(()=>__wReaderState.getBookmarks());
 assert.equal(rows[1].note,legacyRows[1].note);
 assert.deepEqual(rows.map(b=>[b.s,b.a]),[[3,1],[2,1],[4,3],[5,2]]);
 await page.locator('.bm-sheet .bm-n').nth(1).evaluate(el=>{
  el.value='بعد التحرير';el.dispatchEvent(new Event('input',{bubbles:true}));
 });
 await page.reload();
 assert.equal((await open())[1],'بعد التحرير');
 assert.deepEqual(JSON.parse(await raw())[1].extra,{source:'legacy'});
 const mixed=[...legacyRows,null,{s:'2e1',a:4},{s:2,a:4,n:{invalid:true}}];
 const seed=async data=>{
  stored=native?data:null;writes=0;
  await page.evaluate(data=>localStorage.setItem('wird-bm',JSON.stringify(data)),data);
  await page.reload();
 };
 await seed(mixed);
 assert.deepEqual(await open(),notes);
 assert.equal(await page.locator('.bm-sheet [role="alert"]').count(),1);
 assert.equal(await page.locator('.bm-sheet .bm-n[readonly]').count(),4);
 assert.equal(await page.locator('.bm-sheet [data-b=del]:disabled').count(),4);
 assert.equal(await page.evaluate(()=>__wReaderState.saveBookmarks([])),false);
 assert.equal(await raw(),JSON.stringify(mixed));
 assert.equal(writes,0);
 if(native)assert.deepEqual(stored,mixed);
 assert.deepEqual(errors,[]);
 await c.close();
 console.log('legacy rows, note editing, reload and mixed collection protection passed');
}
try{await run(false,true);for(const native of [false,true]){console.log(native?'Android bridge simulation':'Web');await legacy(native);await run(native)}}finally{await browser.close()}
