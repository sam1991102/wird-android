/*w-mirror*/ (function () {
 if (!window.__WIRD_NATIVE) return;
 var K = ["wird-prayer", "wird-mushaf-page", "wird-mushaf-sura", "wird-last-surah", "wird-khatma"];
 const pl = window.__wAdhanPlugin;
 var T;
 function send() {
  clearTimeout(T);
  T = setTimeout(function () {
   var p = pl();
   if (!p || !p.setData) return;
   var o = {};
   K.forEach(function (k) {
    o[k] = localStorage.getItem(k);
   });
   window.__wTry("widget data", () => p.setData({ items: o }));
  }, 400);
 }
 var si = Storage.prototype.setItem,
  ri = Storage.prototype.removeItem;
 Storage.prototype.setItem = function (k, v) {
  si.apply(this, arguments);
  if (this === localStorage && K.indexOf(k) >= 0) send();
 };
 Storage.prototype.removeItem = function (k) {
  ri.apply(this, arguments);
  if (this === localStorage && K.indexOf(k) >= 0) send();
 };
 send();
 setTimeout(send, 3000);
 document.addEventListener("visibilitychange", function () {
  if (document.hidden) send();
 });
})();
