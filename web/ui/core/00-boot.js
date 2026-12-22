/*qc-cache*/ (function () {
 var F = window.fetch;
 if (!F || F.__qc) return;
 var RE = /^https:\/\/api\.quran\.com\/api\/v4\/(verses\/by_key|tafsirs\/\d+\/by_ayah)\//;
 function w(i, o) {
  var u = typeof i === "string" ? i : (i && i.url) || "";
  if (!RE.test(u) || !window.caches) return F.apply(this, arguments);
  return caches.open("wird-tafsir-v1").then(function (c) {
   return c.match(u).then(function (hit) {
    var net = F(u, o).then(function (r) {
     if (r.ok) c.put(u, r.clone());
     return r;
    });
    if (!hit) return net;
    return Promise.race([
     net,
     new Promise(function (res) {
      setTimeout(function () {
       res(hit.clone());
      }, 2500);
     })
    ]).catch(function () {
     return hit;
    });
   });
  });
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
