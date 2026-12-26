const CACHE="wird-shell-REVISION",KEEP=["wird-mushaf-v1","wird-push-seen-v1"];
const ASSETS=["/", "/styles.css", "/app.js", "/data.js", "/ui.js", "/ui2.js", "/ui3.js"];
const OPTIONAL=[
 "/logo-word.png?v=4",
 "/icon.svg?v=4",
 "/icon-192.png?v=4",
 "/icon-512.png?v=4",
 "/icon-maskable-512.png?v=4",
 "/apple-touch-icon.png?v=4",
 "/index.html",
 "/moon.jpg",
 "/404.html",
 "/manifest.webmanifest",
 "/icon.svg",
 "/icon-192.png",
 "/icon-512.png",
 "/apple-touch-icon.png",
 "/about.html",
 "/privacy.html",
 "/contact.html",
 "/fonts/tajawal-arabic-400-normal.woff2",
 "/fonts/tajawal-arabic-700-normal.woff2",
 "/fonts/tajawal-arabic-800-normal.woff2",
 "/fonts/tajawal-latin-400-normal.woff2",
 "/fonts/tajawal-latin-700-normal.woff2",
 "/fonts/amiri-arabic-400-normal.woff2",
 "/fonts/amiri-arabic-700-normal.woff2",
 "/fonts/wird-num.woff2",
 "/quran.js",
 "/mushaf/meta.json",
 "/icon-maskable-512.png",
 "/favicon.ico",
 "/art/sura-native.svg",
 "/art/dhikr-morning.webp",
 "/art/dhikr-evening.webp",
 "/art/dhikr-prayer.webp",
 "/learn-data.js",
 "/kids/lib/index.json",
 "/art/riyadh-wide.webp",
 "/art/drawer-kids.webp",
 "/art/drawer-learn.webp",
 "/art/drawer-names.webp",
 "/art/drawer-hajj.webp",
 "/fonts/plex-arabic-300.woff2",
 "/fonts/plex-arabic-400.woff2",
 "/fonts/plex-arabic-500.woff2",
 "/art/sidebar-adhan.png",
 "/art/sidebar-hadith.png",
 "/art/sidebar-hajj.png",
 "/art/sidebar-hijri.png",
 "/art/sidebar-library.png",
 "/art/sidebar-mushaf.png",
 "/art/sidebar-names.png",
 "/art/sidebar-prayer.png",
 "/art/sidebar-qibla.png",
 "/art/sidebar-tasbih.png",
 "/art/sidebar-tools.png",
 "/art/wird-adhkar.webp",
 "/art/adhkar-times.webp",
 "/art/wird-daylight.webp",
 "/art/settings-arch.webp",
 "/art/wird-fajr.webp",
 "/art/wird-maghrib.webp",
 "/art/wird-mushaf.webp",
 "/art/riyadh-night.webp",
 "/art/wird-tasbih.webp",
 "/art/adhan-arch.svg",
 "/art/sura-band.svg",
 "/art/wc-lantern.webp",
 "/art/names/fajr.webp",
 "/art/names/dhuhr.webp",
 "/art/names/asr.webp",
 "/art/names/maghrib.webp",
 "/art/names/isha.webp",
 "/art/names/jumuah.webp"
];
const STATIC=/\.(?:js|css|woff2|png|svg|jpg|jpeg|webp|json|webmanifest|ico)$/;
// Install the complete shell atomically. A missing illustration must not block an update.
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const fresh=url=>new Request(url,{cache:"reload"});
 await cache.addAll(ASSETS.map(fresh));
 await Promise.all(OPTIONAL.map(async url=>{
  try{await cache.add(fresh(url))}
  catch{console.warn("Offline asset unavailable",url)}
 }));
 await self.skipWaiting();
})()));
const SHELL=/^wird-(?:v\d+|shell-[a-f0-9]{16})$/;
// Snapshot possible owners once when a shell retires. Later tabs cannot pin it forever.
// Missing metadata on upgrade is handled conservatively. Never prune on an I/O error.
async function retireShells(){
 const old=(await caches.keys()).filter(k=>SHELL.test(k)&&k!==CACHE&&!KEEP.includes(k));
 if(!old.length)return;
 const tabs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
 const live=new Set(tabs.map(tab=>tab.id));
 const marker="/.wird-shell-owners";
 for(const name of old){
  const shell=await caches.open(name);
  const saved=await shell.match(marker);
  const owners=saved?await saved.json():[...live];
  if(name!==old.at(-1)&&!owners.some(id=>live.has(id))){
   await caches.delete(name);
  }else if(!saved){
   await shell.put(marker,new Response(JSON.stringify(owners)));
  }
 }
}
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 try{await retireShells()}catch(error){console.warn("Shell cleanup deferred",error)}
 await self.clients.claim();
})()));
// Prefer the current shell, then retained versions for exact versioned URLs.
async function shellMatch(r){
 const own=await caches.open(CACHE).then(c=>c.match(r)).catch(()=>null);
 if(own)return own;
 for(const k of (await caches.keys()).filter(k=>SHELL.test(k)&&k!==CACHE).reverse()){
  const hit=await caches.open(k).then(c=>c.match(r)).catch(()=>null);
  if(hit)return hit;
 }
 return null;
}
// A response and its cache write share one fetch and one event lifetime.
function serve(event,name,cacheFirst){
 const r=event.request;
 const store=caches.open(name).catch(()=>null);
 const hit=(name===CACHE?shellMatch(r):store.then(c=>c?.match(r))).catch(()=>null);
 const task=(async()=>{
  const cached=cacheFirst?await hit:null;
  if(cached)return {response:cached};
  try{
   const response=await fetch(r);
   if(response.status>=500)return {response:await hit||response};
   if(response.status!==200||response.redirected||/no-store|private/i.test(response.headers.get("cache-control")||""))return {response};
   const copy=response.clone();
   const write=store.then(c=>c?.put(r,copy)).catch(()=>{});
   return {response,write};
  }catch(_){return {response:await hit||Response.error()}}
 })();
 event.waitUntil(task.then(result=>result.write));
 event.respondWith(task.then(result=>result.response));
}
async function navigate(r){
 let timer;
 const fallback=caches.open(CACHE).then(c=>c.match("/")).catch(()=>null);
 const network=fetch(r).catch(()=>null);
 try{
  const response=await Promise.race([network,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),2500)})]);
  if(response&&response.status<500)return response;
  return await fallback||await network||Response.error();
 }finally{clearTimeout(timer)}
}
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||r.headers.has("authorization")||r.headers.has("range")||r.cache==="no-store")return;
 if(u.origin!==location.origin){
  if(u.protocol!=="https:")return;
  // The page owns these lookups in wird-tafsir-v1, including offline fallback.
  if(u.hostname==="api.quran.com"&&/^\/api\/v4\/(verses\/by_key|tafsirs\/\d+\/by_ayah)\//.test(u.pathname))return;
  // The reader validates page JSON before persisting it.
  if(u.hostname==="api.quran.com"&&u.pathname.includes("/verses/by_page/"))return;
  if(u.hostname==="static.qurancdn.com"){
   if(r.cache!=="reload")serve(e,"wird-mushaf-v1",true);
  }else if(u.hostname==="api.quran.com"||(u.hostname==="cdn.jsdelivr.net"&&u.pathname.includes("hadith-api")))serve(e,"wird-mushaf-v1",false);
  return;
 }
 if(/^\/(?:api(?:\/|$)|__|admin(?:[/.]|$))/i.test(u.pathname))return;
 if(r.mode==="navigate"){
  if(/^\/(download|privacy|about|contact|en(\/|$)|%D9%85%D9%82%D8%A7%D9%84%D8%A7%D8%AA|%D9%85%D8%A7-)/i.test(u.pathname))return;
  e.respondWith(navigate(r));return;
 }
 if(!STATIC.test(u.pathname))return;
 if([...u.searchParams.keys()].some(key=>key!=="v"))return;
 serve(e,CACHE,r.cache!=="reload"&&(u.searchParams.has("v")||/\.(woff2|png|webp|jpg|svg)$/i.test(u.pathname)));
});

// Serialize push display and keep short-lived receipts after dismissal.
const PUSH_RECEIPTS="wird-push-seen-v1";
let pushQueue=Promise.resolve();
async function showPushOnce(d,options){
 const title=d.title||"وِرد";
 if(!/^[A-Za-z0-9_-]{22}$/.test(d.deliveryId||""))return self.registration.showNotification(title,options);
 const receipt=new URL("/__push_receipt/"+d.deliveryId,self.location.origin).href;
 const now=Date.now();
 let cache;
 try{
  cache=await caches.open(PUSH_RECEIPTS);
  if(await cache.match(receipt))return;
 }catch{}
 await self.registration.showNotification(title,{...options,tag:options.tag+"-"+d.deliveryId,renotify:false});
 if(!cache)return;
 try{
  await cache.put(receipt,new Response(String(now)));
  for(const key of await cache.keys()){
   const saved=await cache.match(key);
   if(saved&&Number(await saved.text())<now-3600000)await cache.delete(key);
  }
 }catch{}
}
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data&&e.data.text()}}
 const tag=d.tag||"wird";const body=d.body||"";const options={body:tag.startsWith("adhan-")?body.split("\n",1)[0]:body,tag,renotify:true,icon:"/icon-192.png",badge:"/badge-96.png",dir:"rtl",lang:"ar",timestamp:d.t||Date.now(),data:{url:d.url||"/"},vibrate:tag.startsWith("alarm")?[800,300,800,300,800,300,1200]:tag.startsWith("adhan")?[300,150,300,150,600]:[150,80,150],requireInteraction:tag.startsWith("adhan")||tag.startsWith("alarm"),actions:tag.startsWith("alarm")?[{action:"snooze",title:"غفوة ١٠ دقائق"},{action:"up",title:"استيقظت"}]:[]};
 const received=pushQueue.then(()=>showPushOnce(d,options));
 pushQueue=received.catch(()=>{});e.waitUntil(received)});
// A snooze that was not stored must not look like one that was.
// The wanted time is kept with the push receipts, so Background Sync can store it once the network returns.
const SNOOZE="/__push_receipt/snooze";
async function storeSnooze(at){
 const min=Math.round((at-Date.now())/60000);
 if(min<1)return;
 const sub=await self.registration.pushManager.getSubscription();
 const saved=await fetch("/api/alarm/snooze",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({endpoint:sub.endpoint,min}),signal:AbortSignal.timeout(8000)});
 if(saved.status!==201)throw Error("HTTP "+saved.status);
}
async function snooze(){
 const at=Date.now()+600000;
 try{await storeSnooze(at)}catch{
  await self.registration.showNotification("لم تُسجّل الغفوة بعد",{body:"لا يوجد اتصال. افتح وِرد وأبقِه مفتوحًا ليرنّ المنبّه.",tag:"snooze-failed",icon:"/icon-192.png",badge:"/badge-96.png",dir:"rtl",lang:"ar",requireInteraction:true,data:{url:"/?alarm=1#prayer"}});
  try{await (await caches.open(PUSH_RECEIPTS)).put(SNOOZE,new Response(String(at)));await self.registration.sync.register("wird-snooze")}catch{}
 }
}
self.addEventListener("sync",e=>{
 if(e.tag==="wird-snooze")e.waitUntil((async()=>{
  const cache=await caches.open(PUSH_RECEIPTS),saved=await cache.match(SNOOZE);
  if(!saved)return;
  await storeSnooze(Number(await saved.text()));
  await cache.delete(SNOOZE);
 })());
});
self.addEventListener("notificationclick",e=>{e.notification.close();if(e.action==="snooze"){e.waitUntil(snooze());return}if(e.action==="up")return;let url=new URL((e.notification.data&&e.notification.data.url)||"/",self.location.origin);if(url.origin!==self.location.origin)url=new URL("/",self.location.origin);url.searchParams.set("wird-notification","1");url=url.href;const m=url.match(/[?&]adhan=(\w+)/);
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if(new URL(c.url).origin===self.location.origin&&"focus"in c){return c.focus().then(w=>{if(m)w.postMessage({type:"adhan",p:m[1]});else if(w.navigate)return w.navigate(url)})}}return clients.openWindow(url)}))});

self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
