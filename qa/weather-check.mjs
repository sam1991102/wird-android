// طلب الطقس: مهلة على الطلب كله، وعدم عرض نتيجة مدينة سابقة، وتراجع صحيح عند الفشل. يحتاج serve.mjs على :8787 وبناء web/build.mjs.
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const browser=await chromium.launch({executablePath:process.env.PW_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
const origin='http://localhost:8787';
import {spawn} from 'node:child_process';
const up=()=>fetch(origin+'/').then(r=>r.ok,()=>false);
let srv=null;
if(!await up()){srv=spawn('node',['serve.mjs'],{cwd:'web',stdio:'ignore'});for(let i=0;i<50&&!await up();i++)await new Promise(r=>setTimeout(r,200))}
const finish=code=>{if(srv)srv.kill();process.exit(code)};
async function session(handler){
 const ctx=await browser.newContext({viewport:{width:393,height:851},serviceWorkers:'block'});const page=await ctx.newPage();
 const errs=[];page.on('pageerror',e=>errs.push(e.message));
 const calls=[];
 await page.route('https://api.open-meteo.com/**',async route=>{const u=new URL(route.request().url());calls.push(u.searchParams.get('latitude')+','+u.searchParams.get('longitude'));await handler(route,calls.length,u)});
 await page.addInitScript(()=>{for(const k of ['setup-done','onboarded','ww-off'])localStorage['wird-'+k]='1';localStorage.removeItem('wird-wx-off')});
 await page.goto(origin+'/');await page.waitForFunction(()=>window.__wirdSelfTest||typeof P!=='undefined');await page.waitForTimeout(1500);
 return {page,errs,calls,ctx};
}
const setCity=(page,lat,lng)=>page.evaluate(([a,b])=>{P=Object.assign({},P,{lat:a,lng:b});savePrayer()},[lat,lng]);
const badge=page=>page.evaluate(()=>[...document.querySelectorAll('.sk-wx')].filter(b=>!b.hidden).map(b=>b.textContent.trim()).join('|'));
const ok=(t)=>({status:200,contentType:'application/json',body:JSON.stringify({current:{temperature_2m:t,weather_code:0,is_day:1}})});
const results=[];const rec=(n,p,d='')=>{results.push(p);console.log((p?'✓ ':'✗ ')+n+(d?' — '+d:''))};
// 1) ordinary success
{const s=await session(r=>r.fulfill(ok(31)));await setCity(s.page,24.7,46.7);await s.page.waitForTimeout(1500);const b=await badge(s.page);rec('success shows weather',/٣١|31/.test(b),b);await s.ctx.close()}
// 2) timeout before receiving headers
{const s=await session(async(route,n,u)=>{if(u.searchParams.get('latitude')==='24.7'){await new Promise(()=>{})}else return route.fulfill(ok(20))});
 await setCity(s.page,24.7,46.7);await s.page.waitForTimeout(9500);
 const busyReleased=await s.page.evaluate(()=>JSON.parse(sessionStorage['wird-wx-off-cities']||'[]').some(v=>v.key==='24.7,46.7'&&v.until>Date.now()));rec('hung request is aborted after 8s and backs off',busyReleased);
 const before=s.calls.length;await setCity(s.page,30.0,31.2);await s.page.waitForTimeout(1500);rec('a new city can request after a hung one',s.calls.length>before&&/٢٠|20/.test(await badge(s.page)),s.calls.join(' ')+' '+await badge(s.page));await s.ctx.close()}
// Headers received, body never completes. Keep the request deadline through response.json().
{const s=await session(r=>r.fulfill(ok(21)));
 await s.page.evaluate(()=>{
  const original=window.fetch;
  window.fetch=(url,init)=>{
   if(!String(url).includes('latitude=25.4'))return original(url,init);
   const body=new ReadableStream({start(controller){
    controller.enqueue(new TextEncoder().encode('{"current":'));
    init.signal.addEventListener('abort',()=>{window.bodyAborted=true;controller.error(init.signal.reason)},{once:true});
   }});
   return Promise.resolve(new Response(body));
  };
 });
 await setCity(s.page,25.4,46.7);
 await s.page.waitForFunction(()=>window.bodyAborted,null,{timeout:13000,polling:100});
 await setCity(s.page,30,31.2);await s.page.waitForTimeout(1200);
 rec('partial body is aborted and next city works',/٢١|21/.test(await badge(s.page))&&!s.errs.length);
 await s.ctx.close()}
// 3) switching city during a slow request: old result is not shown, new one is
{let releaseOld;const old=new Promise(r=>releaseOld=r);
 const s=await session(async(route,n,u)=>{if(u.searchParams.get('latitude')==='24.7'){await old;return route.fulfill(ok(40))}return route.fulfill(ok(10))});
 await setCity(s.page,24.7,46.7);await s.page.waitForTimeout(300);await setCity(s.page,21.4,39.8);await s.page.waitForTimeout(1200);
 releaseOld();await s.page.waitForTimeout(800);const b=await badge(s.page);
 rec('previous city result never replaces the current city',/١٠|10/.test(b)&&!/٤٠|40/.test(b),b+' calls '+s.calls.join(' '));
 rec('cancelled request does not trigger back-off',await s.page.evaluate(()=>!localStorage['wird-wx-off']));await s.ctx.close()}
// 4) invalid JSON and http error
{const s=await session((r,n,u)=>r.fulfill(u.searchParams.get('latitude')==='24.7'?{status:200,contentType:'application/json',body:'{oops'}:ok(22)));await setCity(s.page,24.7,46.7);await s.page.waitForTimeout(1200);
 rec('bad JSON: page works, back-off 15min',await s.page.evaluate(()=>{const d=JSON.parse(sessionStorage['wird-wx-off-cities']||'[]').find(v=>v.key==='24.7,46.7')?.until-Date.now();return d>14*6e4&&d<=15*6e4})&&!s.errs.length,s.errs.join(','));
 await setCity(s.page,30,31.2);await s.page.waitForTimeout(1200);
 rec('bad JSON does not block another city',/٢٢|22/.test(await badge(s.page)));await s.ctx.close()}
{const s=await session(r=>r.fulfill({status:429,body:'x'}));await setCity(s.page,24.7,46.7);await s.page.waitForTimeout(1200);
 rec('429: back-off 12h',await s.page.evaluate(()=>+localStorage['wird-wx-off']-Date.now()>11*36e5));await s.ctx.close()}
// 5) offline then back online
{const s=await session(r=>r.fulfill(ok(25)));const n0=s.calls.length;await s.ctx.setOffline(true);await setCity(s.page,24.7,46.7);await s.page.waitForTimeout(800);
 rec('offline: no request, no error',s.calls.length===n0&&!s.errs.length,s.calls.join(' '));
 await s.ctx.setOffline(false);await s.page.evaluate(()=>dispatchEvent(new Event('wird-prayer')));await s.page.waitForTimeout(1200);rec('back online: loads',/٢٥|25/.test(await badge(s.page)),await badge(s.page));await s.ctx.close()}
await browser.close();finish(results.every(Boolean)?0:1);
