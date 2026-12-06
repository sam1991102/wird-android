const CACHE="wird-v379",KEEP=["wird-mushaf-v1","wird-push-seen-v1"],ASSETS=["/logo-word.png?v=4","/icon.svg?v=4","/icon-192.png?v=4","/icon-512.png?v=4","/icon-maskable-512.png?v=4","/apple-touch-icon.png?v=4","/kids/kaaba.png","/kids/fil.png","/kids/desert.png","/kids/rug.png","/kids/water.png","/kids/mosque.png","/kids/f2.png","/kids/f3.png","/kids/f4.png","/kids/f5.png","/kids/y1.png","/kids/y4.png","/kids/w8.png","/","/index.html","/moon.jpg","/styles.css","/app.js","/ui.js","/ui2.js","/ui3.js","/kids-data.js","/data.js","/404.html","/manifest.webmanifest","/icon.svg","/icon-192.png","/icon-512.png","/apple-touch-icon.png","/about.html","/privacy.html","/contact.html","/fonts/tajawal-arabic-400-normal.woff2","/fonts/tajawal-arabic-700-normal.woff2","/fonts/tajawal-arabic-800-normal.woff2","/fonts/tajawal-latin-400-normal.woff2","/fonts/tajawal-latin-700-normal.woff2","/fonts/amiri-arabic-400-normal.woff2","/fonts/amiri-arabic-700-normal.woff2","/quran.js","/mushaf/meta.json","/icon-maskable-512.png","/favicon.ico","/art/dhikr-morning.webp","/art/dhikr-evening.webp","/art/dhikr-prayer.webp","/learn-data.js"];
const STATIC=/\.(?:js|css|woff2|png|svg|jpg|jpeg|webp|json|webmanifest|ico)$/;
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&!KEEP.includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res&&res.ok&&res.type!=="opaque"){const cl=res.clone();caches.open(CACHE).then(c=>c.put(req,cl))}return res};
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.hostname==="static.qurancdn.com"){e.respondWith(caches.open("wird-mushaf-v1").then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
 if(u.hostname==="api.quran.com"||(u.hostname==="cdn.jsdelivr.net"&&u.pathname.includes("hadith-api"))){e.respondWith(caches.open("wird-mushaf-v1").then(c=>fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>c.match(r).then(m=>m||Response.error()))));return}
 if(u.origin!==location.origin)return;
 /* الصفحات التعريفية (التنزيل وعن وِرد والخصوصية والمقالات والإنجليزي) من الشبكة على طول؛ باقي الروابط هي التطبيق */
 if(r.mode==="navigate"&&/^\/(download|privacy|about|contact|en(\/|$)|%D9%85%D9%82%D8%A7%D9%84%D8%A7%D8%AA|%D9%85%D8%A7-)/i.test(u.pathname))return;
 if(r.mode==="navigate"){e.respondWith(new Promise(resolve=>{let done=false;const fb=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("/"));const t=setTimeout(()=>fb().then(m=>{if(m&&!done){done=true;resolve(m)}}),2500);fetch(r).then(res=>{put(r,res.clone());if(!done){done=true;clearTimeout(t);resolve(res)}}).catch(()=>fb().then(m=>{if(!done){done=true;clearTimeout(t);resolve(m||Response.error())}}))}));return}
 if(STATIC.test(u.pathname)){e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(res=>put(r,res)).catch(()=>m);if(m){e.waitUntil(net);return m}return net}));return}
 e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r)));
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
self.addEventListener("notificationclick",e=>{e.notification.close();if(e.action==="snooze"){e.waitUntil(self.registration.pushManager.getSubscription().then(s=>s&&fetch("/api/alarm/snooze",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({endpoint:s.endpoint,min:10})})).catch(()=>{}));return}if(e.action==="up")return;let url=new URL((e.notification.data&&e.notification.data.url)||"/",self.location.origin);url=url.origin===self.location.origin?url.href:self.location.origin+"/";const m=url.match(/[?&]adhan=(\w+)/);
 e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if(new URL(c.url).origin===self.location.origin&&"focus"in c){return c.focus().then(w=>{if(m)w.postMessage({type:"adhan",p:m[1]});else if(w.navigate)return w.navigate(url)})}}return clients.openWindow(url)}))});

self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
