import {createRequire} from 'node:module';
import http from 'node:http';
import assert from 'node:assert/strict';
import {watchNetwork} from './net-watch.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');
let nextReply;
const nextRequested=new Promise(resolve=>nextReply=resolve);
const srv=http.createServer((q,r)=>{
 if(q.url==='/next'){nextReply(r);return}
 if(q.url==='/after'){setTimeout(()=>{r.setHeader('content-type','text/html');r.end('<p>after</p>')},900);return}
 if(q.url.startsWith('/api/ping')||q.url.startsWith('/slow.js'))return;
 r.setHeader('content-type','text/html');
 r.end('<p>network test</p>');
});
await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+srv.address().port;
const browser=await chromium.launch({executablePath:process.env.PW_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
try{
 for(const path of ['/api/ping','/slow.js']){
  const page=await browser.newPage(),errs=[],notes=[];
  watchNetwork(page,{errs,notes,siteOrigin:base});
  await page.goto(base+'/');
  const url=base+path+'?hidden=123';
  const pending=page.waitForRequest(url,{timeout:5000});
  await page.evaluate(url=>{
   window.ac=new AbortController();
   fetch(url,{method:url.includes('ping')?'POST':'GET',signal:ac.signal}).catch(()=>{});
  },url);
  await pending;
  const failed=page.waitForEvent('requestfailed',{predicate:r=>r.url()===url,timeout:5000});
  await page.evaluate(()=>{history.pushState({},'','#next');ac.abort()});
  await failed;
  assert.equal(errs.length,1);assert.deepEqual(notes,[]);
  assert.ok(errs[0].includes(path)&&!errs[0].includes('hidden'));
  console.log('✓ history change cannot mask abort',path);
  await page.close();
 }
 // Hold the next document until the old page has cancelled its pending ping.
 // This tests event order without assuming a browser cancels keepalive fetches.
 const page=await browser.newPage(),errs=[],notes=[];
 watchNetwork(page,{errs,notes,siteOrigin:base});
 await page.goto(base+'/');
 const ping=base+'/api/ping';
 const pending=new Promise(resolve=>page.route(ping,resolve));
 await page.evaluate(url=>{
  window.ac=new AbortController();
  fetch(url,{method:'POST',signal:ac.signal}).catch(()=>{});
 },ping);
 const route=await pending;
 const failed=page.waitForEvent('requestfailed',{predicate:r=>r.url()===ping,timeout:5000});
 const navigation=page.goto(base+'/next',{timeout:8000});
 const response=await nextRequested;
 await route.abort("aborted");
 await failed;
 response.end('ok');
 await navigation;
 assert.deepEqual(errs,[]);assert.equal(notes.length,1);assert.match(notes[0],/ping/);
 console.log('✓ navigation during pending ping');

 // The navigation starts BEFORE the ping (as after a service-worker update reload) and commits while it is pending.
 {
  const page=await browser.newPage(),errs=[],notes=[];
  watchNetwork(page,{errs,notes,siteOrigin:base});
  await page.goto(base+'/');
  await page.route(base+'/api/ping',async route=>{await new Promise(r=>setTimeout(r,4000));route.fulfill({status:200,body:'{}'}).catch(()=>{})});
  // الصفحة القديمة تُرسل الـping بعد بدء التنقّل بقليل (مؤقّت داخلها)، فلا نعتمد على تنفيذ سكربت أثناء تنقّل معلّق.
  await page.evaluate(()=>{setTimeout(()=>{fetch('/api/ping',{method:'POST'}).catch(()=>{})},300)});
  const failed=page.waitForEvent('requestfailed',{predicate:r=>r.url().endsWith('/api/ping'),timeout:6000});
  const navigation=page.goto(base+'/after',{timeout:8000});
  await failed;await navigation;
  assert.deepEqual(errs,[]);assert.equal(notes.length,1);assert.match(notes[0],/ping/);
  console.log('✓ navigation already in flight before ping');
  await page.close();
 }
}finally{await browser.close();srv.closeAllConnections();srv.close()}
