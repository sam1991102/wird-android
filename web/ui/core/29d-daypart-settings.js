(function () {
 /* فترة اليوم حسب الصلاة (data-tp) وخيارات قسم المظهر */
 /* ---------- ٣) data-tp: فترة اليوم حسب الصلاة (ألوان بعض العناصر). الفاتح/الليلي نفسه في 20-theme-auto.js ---------- */
 function period() {
  try {
   var t = prayerDay(0).t,
    h = __nowH();
   if (h >= t.fajr && h < t.sunrise) return "fajr";
   if (h >= t.sunrise && h < t.dhuhr) return "duha";
   if (h >= t.dhuhr && h < t.asr) return "day";
   if (h >= t.asr && h < t.maghrib) return "asr";
   if (h >= t.maghrib && h < t.isha + 0.5) return "maghrib";
   return "night";
  } catch (e) {
   return "day";
  }
 }
 function theme() {
  var r = document.documentElement,
   p = period();
  if (r.getAttribute("data-tp") !== p) r.setAttribute("data-tp", p);
 }
 theme();
 __wEvery(60, theme);
 document.addEventListener("visibilitychange", function () {
  if (!document.hidden) theme();
 });
 /* خيارات داخل قسم «المظهر» الأصلي */
 function stUI() {
  var lk = document.getElementById("st-look");
  if (!lk || document.getElementById("tpOn")) return;
  var w = document.createElement("div");
  w.id = "stLook";
  w.innerHTML =
   '<span id="tpOn" hidden></span><label class="st-row st-tg"><span><b>وضع القراءة الهادئة</b><small>نص أكبر بدون أزرار — اضغط على الذكر للعدّ</small></span><input type="checkbox" id="calmOn"' +
   (__wirdCalm.on() ? " checked" : "") +
   "></label>";
  lk.appendChild(w);
  w.querySelector("#calmOn").onchange = function () {
   __wirdCalm.set(this.checked);
  };
 }
 __wOnDom(function () {
  if (document.getElementById("st-look") && !document.getElementById("tpOn")) stUI();
 });
})();
