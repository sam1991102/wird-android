// تحديث الـservice worker أثناء فتح تبويب قديم ثم انقطاع النت: الدروس لازم تفتح من التبويبين لأول مرة.
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
const {chromium}=createRequire(import.meta.url)('playwright-core');
const origin='http://localhost:8787';
const up=()=>fetch(origin+'/').then(r=>r.ok,()=>false);
let srv=null;
if(!await up()){srv=spawn('node',['serve.mjs'],{cwd:'web',stdio:'ignore'});for(let i=0;i<50&&!await up();i++)await new Promise(r=>setTimeout(r,200))}
const browser=await chromium.launch({executablePath:process.env.PW_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:393,height:851}});
let version='';
// وسيط صغير: نسخة B تقدّم نفس الملفات لكن sw.js باسم كاش ورقم نسخة مختلفين
import http from 'node:http';
const proxy=http.createServer(async(q,res)=>{
 const u=new URL(q.url,origin);const bq=/\?v=[bc]+$/.test(q.url);
 const r=await fetch(origin+(bq?u.pathname:q.url));let body=Buffer.from(await r.arrayBuffer());
 if(version&&u.pathname==='/sw.js')body=Buffer.from(body.toString().replace(/\?v=[a-f0-9]{10}/g,'?v='+version.repeat(10)).replace(/wird-shell-[a-f0-9]{16}/,'wird-shell-'+version.repeat(16)));
 if(version&&(u.pathname==='/'||u.pathname==='/index.html'))body=Buffer.from(body.toString().replace(/\?v=[a-f0-9]{10}/g,'?v='+version.repeat(10)));
 if(!version&&u.pathname==='/art/sura-native.svg')body=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" id="old-frame"/>');
 const h=Object.fromEntries([...r.headers].filter(([k])=>!/^(content-length|content-encoding|transfer-encoding)$/i.test(k)));
 if(['/','/index.html','/sw.js'].includes(u.pathname))h['cache-control']='no-store';
 res.writeHead(r.status,h);res.end(body)});
await new Promise(r=>proxy.listen(8788,r));
const base='http://localhost:8788';
const results=[];const rec=(n,p,d='')=>{results.push(p);console.log((p?'✓ ':'✗ ')+n+(d?' — '+d:''))};
const mk=async()=>{const p=await ctx.newPage();p.__errs=[];p.on('pageerror',e=>p.__errs.push(e.message));await p.addInitScript(()=>{for(const k of ['setup-done','onboarded'])localStorage['wird-'+k]='1'});return p};
const a=await mk();await a.goto(base+'/',{waitUntil:'domcontentloaded'});
await a.evaluate(async()=>{await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready});await a.waitForTimeout(4000);
const tabB=await mk();await tabB.goto(base+'/');await tabB.waitForTimeout(1500);
const frame=async page=>page.evaluate(async()=>await (await fetch('/art/sura-native.svg')).text());
rec('التطبيق القديم يعرض الإطار القديم',(await frame(a)).includes('old-frame'));
const cachesBefore=await a.evaluate(()=>caches.keys());
// نحدّث إلى النسخة B ونستنى التفعيل
version='b';
// اسم الخزنة بيظهر من أول التثبيت قبل ما الملفات تكمل، فالعلامة الصح إن النسخة نفسها اتفعّلت
// (الصفحة بتعيد تحميل نفسها مع التفعيل، فبنسأل من بره بأسئلة قصيرة).
await a.evaluate(async()=>{(await navigator.serviceWorker.getRegistration()).update().catch(()=>{})});
const settled=()=>a.evaluate(async()=>{
 const reg=await navigator.serviceWorker.getRegistration();
 return !reg.installing&&!reg.waiting&&reg.active?.state==='activated'&&(await caches.keys()).some(k=>/bbbb/.test(k));
}).catch(()=>false);
let activated=false;
for(let i=0;i<150&&!activated;i++){activated=await settled();if(!activated)await new Promise(r=>setTimeout(r,200))}
rec('نسخة B اتفعّلت',activated);
await a.waitForLoadState('load');await a.waitForTimeout(1500);
const cachesAfter=await a.evaluate(()=>caches.keys());
rec('نسخة B اتثبّتت',cachesAfter.some(k=>/bbbb/.test(k)),cachesAfter.join(' '));
rec('كاشات المصحف والتفسير ما اتمسحتش',['wird-mushaf-v1','wird-tafsir-v1'].every(k=>cachesAfter.includes(k)||!cachesBefore.includes(k)));
await ctx.setOffline(true);
const open=async(p)=>p.evaluate(async()=>{try{if(!window.__openLearn)return'no-fn';const s=document.createElement('script');const old=[...document.scripts].find(x=>/ui\d?\.js/.test(x.src));const u='/learn-data.js'+(old?new URL(old.src).search:'');const r=await fetch(u);return r.ok?'ok':'http '+r.status}catch(e){return'fail '+e.message}});
const expectedFrame=await (await fetch(origin+'/art/sura-native.svg')).text();
rec('الإطار الجديد متاح في التطبيق المثبّت دون اتصال',await frame(a)===expectedFrame);
const ra=await open(a);rec('التبويب القديم (A) يحمّل الدروس بدون نت',ra==='ok',ra);
// تبويب جديد بعد التحديث
await ctx.setOffline(false);const c=await mk();await c.goto(base+'/?tab=b');await c.waitForTimeout(1500);await ctx.setOffline(true);
const rc=await open(c);rec('التبويب الجديد (B) يحمّل الدروس بدون نت',rc==='ok',rc);
await ctx.setOffline(false);
// An active tab past the startup auto-reload window must retain its own URLs.
await c.waitForFunction(()=>performance.now()>20100);
version='c';
await a.evaluate(async()=>{
 const reg=await navigator.serviceWorker.getRegistration();
 const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}));
 await reg.update();
 await changed;
});
const newest=await mk();await newest.goto(base+'/?tab=c');
await ctx.setOffline(true);
for(const [label,tab] of [['A',a],['B',c],['C',newest]]){
 const result=await open(tab);
 const rendered=await tab.evaluate(async()=>{
  await window.__openLearn();
  return document.querySelectorAll('#learnPage .lr-card').length;
 });
 rec('Offline after third activation '+label,result==='ok'&&rendered>0,result+' cards='+rendered);
}
const versions=await Promise.all([a,c,newest].map(p=>p.evaluate(()=>new URL([...document.scripts].find(x=>/ui\d?\.js/.test(x.src)).src).search)));rec('Three distinct versions',new Set(versions).size===3,versions.join(' '));
// الحالة المحفوظة ما اتمسحتش
rec('مفيش خطأ صفحة',!a.__errs.length&&!c.__errs.length,[...a.__errs,...c.__errs].join(','));
await browser.close();proxy.close();if(srv)srv.kill();process.exit(results.every(Boolean)?0:1);
