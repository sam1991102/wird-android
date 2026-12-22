/*polish*/ (function () {
 /* ١) أيقونات بلاطات صفحة الأذكار: مجموعة Hugeicons بخط رفيع، كلها من نفس المجموعة ونفس السُمك والمقاس، ولونها --on-hero-acc (اللون الظاهر على المربع الغامق في كل مظهر) */
 var T = {
  hajj:
   '<g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 22V5.99c0-.732 0-1.099.204-1.367c.204-.27.556-.367 1.26-.563l7-1.949c.267-.074.4-.111.536-.111s.27.037.535.111l7 1.949c.705.196 1.057.294 1.261.563S21 5.258 21 5.99V22"/><path stroke-linecap="round" d="M2 22h20"/><path d="m3 9l8.566-1.951c.286-.065.582-.065.868 0L21 9"/><path stroke-linecap="round" d="M19.65 12.7L21 13m-5.4-1.2l.9.2m-3.6-.8L12 11l-.9.2m-6.75 1.5L3 13m5.4-1.2l-.9.2"/><path d="M12 7v15"/></g>',
  ruqya:
   '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path d="M21 17H6.5a2.5 2.5 0 0 0 0 5H21"/><path d="M21 22a2.5 2.5 0 0 1 0-5"/><path stroke-linejoin="round" d="M13.672 6.672L12.5 5.5l-1.172 1.172H9.672v1.656L8.5 9.5l1.172 1.172v1.656h1.656L12.5 13.5l1.172-1.172h1.656v-1.656L16.5 9.5l-1.172-1.172V6.672z"/><path stroke-linejoin="round" d="M4 19.5v-14A3.5 3.5 0 0 1 7.5 2h10A3.5 3.5 0 0 1 21 5.5V17"/></g>',
  names:
   '<path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5" d="m15 2l.539 2.392a5.39 5.39 0 0 0 4.07 4.07L22 9l-2.392.539a5.39 5.39 0 0 0-4.07 4.07L15 16l-.539-2.392a5.39 5.39 0 0 0-4.07-4.07L8 9l2.392-.539a5.39 5.39 0 0 0 4.07-4.07zM7 12l.385 1.708a3.85 3.85 0 0 0 2.907 2.907L12 17l-1.708.385a3.85 3.85 0 0 0-2.907 2.907L7 22l-.385-1.708a3.85 3.85 0 0 0-2.907-2.907L2 17l1.708-.385a3.85 3.85 0 0 0 2.907-2.907z"/>',
  kids:
   '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 3.5H6.6c-2.168 0-3.252 0-3.926.674C2 4.847 2 5.93 2 8.1v5.3c0 2.168 0 3.253.674 3.926C3.347 18 4.43 18 6.6 18h2.35A3.11 3.11 0 0 1 12 20.5v-15c-.944-1.259-2-2-4-2m8 0h1.4c2.168 0 3.252 0 3.926.674C22 4.847 22 5.93 22 8.1v5.3c0 2.168 0 3.253-.674 3.926C20.653 18 19.568 18 17.4 18h-2.35A3.11 3.11 0 0 0 12 20.5v-15c.944-1.259 2-2 4-2"/>',
  learn:
   '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path stroke-linejoin="round" d="M5 21h11c1.886 0 2.828 0 3.414-.586S20 18.886 20 17v-6c0-1.886 0-2.828-.586-3.414S17.886 7 16 7H8"/><path d="M8 21H4a2 2 0 0 1-2-2m0 0a2 2 0 0 1 2-2c1.886 0 2.828 0 3.414-.586S8 14.886 8 13V8c0-1.886 0-2.828-.586-3.414S5.886 4 4 4a2 2 0 0 0-2 2z"/><path stroke-linejoin="round" d="M11 16.357h.331c.29 0 .435 0 .557.029c.122.028.355.145.82.377c1.602.802 2.671-.6 3.596-1.736c.464-.57.696-.855.696-1.027s-.232-.457-.696-1.027c-.925-1.136-1.994-2.539-3.596-1.736c-.465.232-.698.349-.82.377c-.122.03-.267.03-.557.03H11M20 16h2m-2 4h2m-2-8h2m-2-4h2"/></g>',
  mine:
   '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 17.98V9.709c0-3.634 0-5.45 1.172-6.58S8.229 2 12 2s5.657 0 6.828 1.129C20 4.257 20 6.074 20 9.708v8.273c0 2.306 0 3.459-.773 3.871c-1.497.8-4.304-1.867-5.637-2.67c-.773-.465-1.16-.698-1.59-.698s-.817.233-1.59.698c-1.333.803-4.14 3.47-5.637 2.67C4 21.44 4 20.287 4 17.981"/>',
  tools:
   '<path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5" d="M3.889 9.663C4.393 10 5.096 10 6.5 10s2.107 0 2.611-.337a2 2 0 0 0 .552-.552C10 8.607 10 7.904 10 6.5s0-2.107-.337-2.611a2 2 0 0 0-.552-.552C8.607 3 7.904 3 6.5 3s-2.107 0-2.611.337a2 2 0 0 0-.552.552C3 4.393 3 5.096 3 6.5s0 2.107.337 2.611a2 2 0 0 0 .552.552Zm11 0C15.393 10 16.096 10 17.5 10s2.107 0 2.611-.337a2 2 0 0 0 .552-.552C21 8.607 21 7.904 21 6.5s0-2.107-.337-2.611a2 2 0 0 0-.552-.552C19.607 3 18.904 3 17.5 3s-2.107 0-2.611.337a2 2 0 0 0-.552.552C14 4.393 14 5.096 14 6.5s0 2.107.337 2.611a2 2 0 0 0 .552.552Zm-11 11C4.393 21 5.096 21 6.5 21s2.107 0 2.611-.337a2 2 0 0 0 .552-.552C10 19.607 10 18.904 10 17.5s0-2.107-.337-2.611a2 2 0 0 0-.552-.552C8.607 14 7.904 14 6.5 14s-2.107 0-2.611.337a2 2 0 0 0-.552.552C3 15.393 3 16.096 3 17.5s0 2.107.337 2.611a2 2 0 0 0 .552.552Zm11 0C15.393 21 16.096 21 17.5 21s2.107 0 2.611-.337c.218-.146.406-.334.552-.552C21 19.607 21 18.904 21 17.5s0-2.107-.337-2.611a2 2 0 0 0-.552-.552C19.607 14 18.904 14 17.5 14s-2.107 0-2.611.337a2 2 0 0 0-.552.552C14 15.393 14 16.096 14 17.5s0 2.107.337 2.611c.146.218.334.406.552.552Z"/>',
  hadith:
   '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"><path stroke-linejoin="round" d="M2 15h13c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C18 16.602 18 17.068 18 18s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C16.398 21 15.932 21 15 21H2M2 3h13c.932 0 1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C18 4.602 18 5.068 18 6s0 1.398-.152 1.765a2 2 0 0 1-1.083 1.083C16.398 9 15.932 9 15 9H2m20 0H9c-.932 0-1.398 0-1.765.152a2 2 0 0 0-1.083 1.083C6 10.602 6 11.068 6 12s0 1.398.152 1.765a2 2 0 0 0 1.083 1.083C7.602 15 8.068 15 9 15h13"/><path d="M21 15c-1.105 0-2-1.343-2-3s.895-3 2-3M3 3c1.105 0 2 1.343 2 3s-.895 3-2 3m0 6c1.105 0 2 1.343 2 3s-.895 3-2 3"/></g>'
 };
 /* مع أيقونات وِرد (ui/12-icons.js) البلاطات بتاخد نفس الطقم */
 var WK = { hajj: "hajj", ruqya: "ruqya", kids: "kids", names: "names", learn: "learn", mine: "bm", hadith: "hadith" };
 function tiles() {
  [].forEach.call(document.querySelectorAll(".l2-shb[data-sp]"), function (b) {
   var k = b.dataset.sp;
   if (!T[k] || (window.__wSidebarIcon && b.closest("#lib2"))) return;
   var box = b.querySelector(".l2-si");
   var w = window.__wirdIcon && WK[k] ? __wirdIcon(WK[k]) : null,
    key = k + (w ? "|w" : "");
   if (!box || box.dataset.t === key) return;
   box.dataset.t = key;
   box.innerHTML = w || '<svg class="w-hg" viewBox="0 0 24 24" fill="none" aria-hidden="true">' + T[k] + "</svg>";
  });
 }
 /* ٢) صفحة المواقيت: ميعاد الصلاة القادمة نفسه، والأرقام بنفس شكل باقي الصفحة (لون الكارت: السما الحيّة في 38-sky-live.js) */

 var ar = __ar;
 var hhmm = __t12;
 function prayer() {
  var card = document.querySelector("#prayer .prayer-card"),
   head = card && card.querySelector(".prayer-head");
  if (!head) return;
  var t;
  try {
   t = prayerDay(0).t;
  } catch (e) {
   return;
  }
  if (!t) return;
  var ck = window.__prayerClock;
  var at = head.querySelector(".ph-at");
  if (!at) {
   at = document.createElement("p");
   at.className = "ph-at";
   var h2 = head.querySelector("#prayerTitle");
   h2 && h2.after(at);
  }
  var txt = ck ? "الساعة " + ck.time + (ck.tomorrow ? " غدًا" : "") : "";
  if (at.textContent !== txt) at.textContent = txt;
  var cd = document.getElementById("countdown");
  if (cd && /[٠-٩]/.test(cd.textContent))
   [].forEach.call(document.querySelectorAll("#prayerList li *"), function (e) {
    if (!e.children.length && /\d/.test(e.textContent)) e.textContent = ar(e.textContent);
   });
 }
 var q = 0;
 function run() {
  q = 0;
  tiles();
  if ((document.documentElement.dataset.view || "") === "prayer") prayer();
 }
 function later() {
  if (!q) q = requestAnimationFrame(run);
 }
 /* المربعات بتتبني من جديد في كل زيارة لصفحة الأذكار: نبدّل الأيقونة في نفس اللحظة (قبل الرسم) لكي ما تظهرش القديمة ثم الجديدة */
 var L = document.getElementById("library");
 L && new MutationObserver(tiles).observe(L, { childList: true, subtree: true });
 __wOnDom(later);
 __wOnView(later);
 __wEvery(30, function () {
  if (document.documentElement.dataset.view === "prayer") prayer();
 });
 run();
})();
