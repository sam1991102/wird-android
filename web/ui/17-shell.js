/*shell*/
/* الإطار: مدير الصفحات الفوقية، فتح صفحات الإعدادات مباشرة */
/* «الإعدادات» صفحة فوقية وليست view: لو اتضبطت كـ view نرجع للرئيسية */
(function () {
 var R = document.documentElement;
 function g() {
  if (R.dataset.view === "settings" && window.__setView) __setView("home", false);
 }
 new MutationObserver(g).observe(R, { attributes: true, attributeFilter: ["data-view"] });
 g();
})();
(function () {
 var R = document.documentElement;
 /* كل الطبقات اللي بتتفتح فوق الصفحة في مكان واحد: أي طبقة جديدة تتضاف هنا لكي الرجوع والشريط السفلي يقفلوها */
 var SEL = ".wp-page,.st,.wd-sheet,#focus,.reader,.mp,.qx,.mt-sheet,.lp-ov";
 function openOv() {
  return [].slice.call(document.querySelectorAll(SEL)).filter(function (o) {
   if (o.hidden) return false;
   var c = getComputedStyle(o);
   return c.display !== "none" && c.visibility !== "hidden";
  });
 }
 /* fast: من غير ضغط زرار الرجوع (الشريط السفلي بيستخدمه لكي ما يحصلش history.back وسط التنقل) */
 function closeAll(fast) {
  openOv().forEach(function (o) {
   var b = o.classList.contains("qx")
    ? o.querySelector(".qx-close")
    : (!fast || o.classList.contains("st")) && o.querySelector("[data-x],.wp-back,.wd-x,#fClose,[data-m=close]");
   if (b) b.click();
   if (
    o.classList.contains("wp-page") ||
    o.classList.contains("lp-ov") ||
    o.classList.contains("mt-sheet") ||
    (o.classList.contains("wd-sheet") && fast)
   ) {
    o.remove();
   } else if (!o.hidden && getComputedStyle(o).display !== "none") {
    o.hidden = true;
   }
  });
  R.classList.remove("ov-lock", "reader-open", "wp-open");
 }
 window.__closeOverlays = closeAll;
 function mushafOpen() {
  var m = document.querySelector(".mp:not([hidden]),#focus:not([hidden]),.lp-ov:not([hidden])");
  return !!(m && getComputedStyle(m).display !== "none");
 }
 function sp(k, v) {
  if (R.style.getPropertyValue(k) !== v) R.style.setProperty(k, v);
 }
 function sync() {
  R.classList.toggle("nav-off", mushafOpen());
  var n = document.querySelector(".bottom-nav.nav5");
  if (n && n.offsetHeight)
   sp(
    "--nav-h",
    n.offsetHeight +
     (innerWidth <= 760 ? Math.max(0, Math.round(innerHeight - n.getBoundingClientRect().bottom)) : 0) +
     "px"
   );
  if (n) {
   var so = [].some.call(document.querySelectorAll(".st"), function (x) {
    return !x.hidden && x.offsetHeight > 200;
   });
   var openingSettings = so && !R.classList.contains("st-open");
   R.classList.toggle("st-open", so);
   if (openingSettings) {
    var hub = document.querySelector(".st[data-settings-layer]:not([hidden]):not([inert])");
    if (hub && !hub.contains(document.activeElement) && !document.querySelector("dialog.wd-sheet[open]"))
     hub.focus({ preventScroll: true });
   }
   /* ارتفاع الشريط العلوي يتقاس مرة واحدة لما الإعدادات تتفتح: الصفحة بترجع «home» لحظة ورا الإعدادات فالشريط بيطول ويقصر وكانت الإعدادات بتتهز */ var tb =
    document.querySelector(".topbar");
   if (so && !tbLock && tb && tb.offsetHeight) {
    tbLock = 1;
    sp("--tb-h", tb.offsetHeight + "px");
   }
   if (!so) {
    tbLock = 0;
    if (tb && tb.offsetHeight) sp("--tb-h", tb.offsetHeight + "px");
   }
  }
 }
 var tbLock = 0;
 var q = 0;
 function later() {
  if (q) return;
  q = setTimeout(function () {
   q = 0;
   requestAnimationFrame(sync);
  }, 120);
 }
 new MutationObserver(later).observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["hidden"]
 });
 addEventListener("resize", later);
 later();
})();
(function () {
 function page(id) {
  return window.__openSettingsPage(id);
 }
 var MAP = {
  update: function () {
   window.__wirdCheck ? __wirdCheck() : page("st-about");
  },
  adhan: function () {
   page("notif");
  },
  alarm: function () {
   page("st-alarm");
  }
 };
 /* بنود القائمة اللي بتروح لصفحة جوه الإعدادات: قائمة الموبايل (18e) بتاخد المسار من هنا */ window.__wDrawerRoute =
  MAP;
})();
document.addEventListener(
 "click",
 function (e) {
  var b = e.target.closest && e.target.closest(".sb-ov [data-n]");
  if (!b || b.dataset.n === "set") return;
  [].forEach.call(document.querySelectorAll(".st"), function (s) {
   if (!s.hidden) {
    var x = s.querySelector(".st-bar [data-x]");
    x ? x.click() : (s.hidden = true);
   }
  });
  [].forEach.call(document.querySelectorAll(".wp-page.sh-page"), function (p) {
   p.remove();
  });
 },
 true
);
/* إخفاء شارة «إسناده ضعيف» الحمراء فقط (يبقى سطر التخريج كما هو) */
(function () {
 var q = 0;
 function hide() {
  q = 0;
  [].forEach.call(
   document.querySelectorAll("#focus span,#focus b,#focus em,#focus div,.wp-page span,.wp-page b,.wp-page div"),
   function (e) {
    if (e.children.length === 0 && e.dataset.wNoGrade !== "1" && /^\s*إسناده\s+ضعيف\s*$/.test(e.textContent)) {
     e.dataset.wNoGrade = "1";
     e.style.display = "none";
    }
   }
  );
 }
 __wOnDom(hide);
})(); /* صفحة الأذكار بتتبني على دفعتين: نحجز مكان صف المربعات بآخر ارتفاع ليه، فالقوايم اللي تحته ما تتحركش وقت البناء — من غير أي إخفاء أو وميض */
(function () {
 var lib = document.getElementById("library");
 if (!lib) return;
 /* بيقيس بس والأذكار ظاهرة: القياس وهي مخفية كان بيجبر المتصفح يرتّب الصفحة كلها مع كل تغيير في الصفحة */ function keep() {
  if (document.documentElement.dataset.view !== "library") return;
  var sh = lib.querySelector(".l2-sh");
  if (sh && sh.offsetHeight > 40) {
   var h = sh.offsetHeight + "px";
   if (lib.style.getPropertyValue("--l2sh") !== h) lib.style.setProperty("--l2sh", h);
  }
 }
 window.__wOnDom && __wOnDom(keep);
 window.__wOnView && __wOnView(keep);
 addEventListener("resize", keep);
})();
