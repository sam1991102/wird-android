/*qc-cache*/ (function () {
 var F = window.fetch;
 if (!F || F.__qc) return;
 var RE = /^https:\/\/api\.quran\.com\/api\/v4\/(verses\/by_key|tafsirs\/\d+\/by_ayah)\//;
 async function w(i, o) {
  const u = typeof i === "string" ? i : i?.url || "";
  if (!RE.test(u) || !window.caches || (o?.method || i?.method || "GET") !== "GET" ||
      (o?.cache || i?.cache) === "no-store" || new Headers(o?.headers || i?.headers).has("authorization"))
   return F.call(window,i,o);
  let cache,hit,timer;
  try {
   cache=await caches.open("wird-tafsir-v1");
   hit=await cache.match(u);
  } catch (_) { return F.call(window,i,o); }
  const net=F.call(window,i,o).then(r=>{
   if(!r.ok)return hit || r;
   if(r.status===200 && !/no-store|private/i.test(r.headers.get("cache-control")||"")){
    try{cache.put(u,r.clone()).catch(()=>{});}catch(_){}
   }
   return r;
  });
  if(!hit)return net;
  try {
   return await Promise.race([net,new Promise(resolve=>{timer=setTimeout(()=>resolve(hit),2500)})]);
  } catch (_) {return hit;}
  finally {clearTimeout(timer);}
 }
 w.__qc = 1;
 window.fetch = w;
})();
(function () {
 var P0 = HTMLMediaElement.prototype.play;
 HTMLMediaElement.prototype.play = function () {
  try {
   var m = /#t=([\d.]*),([\d.]+)/.exec(this.currentSrc || this.src || "");
   if (m && !this.__tk) {
    var el = this,
     end = +m[2];
    this.__tk = 1;
    el.addEventListener("timeupdate", function () {
     var mm = /#t=([\d.]*),([\d.]+)/.exec(el.currentSrc || el.src || "");
     if (mm && el.currentTime >= +mm[2] && !el.paused) {
      el.pause();
      el.dispatchEvent(new Event("ended"));
     }
    });
   }
  } catch (e) {}
  return P0.apply(this, arguments);
 };
})();
("use strict");
