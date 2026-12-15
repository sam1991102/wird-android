// متصفح حقيقي: إلغاء الطلبات أثناء التنقّل متوقع، وبدونه يبقى فشلًا (يكمّل اختبارات net-watch.test.mjs).
import {createRequire} from 'node:module';import http from 'node:http';import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const {watchNetwork}=await import('./net-watch.mjs');
const srv=http.createServer((q,r)=>{if(q.url.startsWith('/api/ping')){setTimeout(()=>r.end('ok'),3000);return}
 if(q.url.startsWith('/slow.js')){setTimeout(()=>r.end(''),3000);return}
 r.setHeader('content-type','text/html');r.end(q.url.startsWith('/b')?'<p>b':'<p>a<script>fetch("/api/ping?x=1",{method:"POST",keepalive:true});</script><script src="/slow.js?z=2"></script>')}).listen(0);
const base='http://localhost:'+srv.address().port;
const b=await chromium.launch({executablePath:process.env.PW_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const mode of ['navigate','no-navigate']){
 const p=await (await b.newContext()).newPage();const errs=[],notes=[];watchNetwork(p,{errs,notes,siteOrigin:base});
 p.goto(base+'/a',{waitUntil:'commit'}).catch(()=>{});await new Promise(r=>setTimeout(r,500));
 if(mode==='navigate')await p.goto(base+'/b');
 else await p.evaluate(()=>window.stop());
 await new Promise(r=>setTimeout(r,500));
 if(mode==='navigate'){assert.deepEqual(errs,[]);assert.equal(notes.length,2);assert.ok(notes.some(n=>/ping/.test(n)))}
 else{assert.equal(errs.length,2);assert.equal(notes.length,0)}
 console.log('✓',mode,'errs',errs.length,'notes',notes.length);
}
await b.close();srv.close();
