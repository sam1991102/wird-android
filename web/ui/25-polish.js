/*polish*/ (function () {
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
  if ((document.documentElement.dataset.view || "") === "prayer") prayer();
 }
 function later() {
  if (!q) q = requestAnimationFrame(run);
 }
 __wOnDom(later);
 __wOnView(later);
 __wEvery(30, function () {
  if (document.documentElement.dataset.view === "prayer") prayer();
 });
 run();
})();
