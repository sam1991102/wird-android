/*w-sidebar*/ (function () {
 /* الشريط الجانبي الزجاجي: على الكمبيوتر والتابلت (من ٩٠٠ بكسل) ثابت يمين بدل الشريط السفلي، رفيع بالأيقونات أو مفتوح بالأسماء.
   على الموبايل الشريط السفلي والقائمة ☰ بنفس الشكل والألوان. البنود والأوامر من القائمة نفسها (__wDrawer). */
 function pushPages() {
  if (!document.documentElement.classList.contains("sb-on")) return;
  var W = innerWidth;
  for (var i = 0, c = document.body.children; i < c.length; i++) {
   var n = c[i];
   if (n === el || n.classList.contains("sb-tip") || n.classList.contains("sb-push")) continue;
   if (getComputedStyle(n).position !== "fixed") continue;
   var r = n.getBoundingClientRect();
   if (r.width > W * 0.6 && r.right >= W - 2) n.classList.add("sb-push");
  }
 }
 var MQ = matchMedia("(min-width:900px)"),
  KEY = "wird-sb",
  el = null;
 function ls(k, v) {
  try {
   if (v === undefined) return localStorage.getItem(k);
   localStorage.setItem(k, v);
  } catch (e) {
   return null;
  }
 }
 function esc(t) {
  return String(t).replace(/[&<>"]/g, function (c) {
   return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
 }
 var originalIcons = new Set([
  "mushaf",
  "library",
  "tasbih",
  "prayer",
  "qibla",
  "hijri",
  "hajj",
  "names",
  "hadith",
  "adhan",
  "tools"
 ]);
 function chip(k) {
  if (originalIcons.has(k))
   return (
    '<span class="sb-k sb-k-original" data-sidebar-icon="' +
    k +
    '"><span class="sb-symbol" aria-hidden="true"></span></span>'
   );
  var D = window.__wDrawer;
  return '<span class="sb-k">' + (D ? D.I(k) : "") + "</span>";
 }
 window.__wSidebarIcon = chip;
 function dark() {
  return document.documentElement.classList.contains("dark");
 }
 function setDark(on) {
  window.__setTheme && window.__setTheme(on ? "dark" : "light");
 }
 /* ترتيب الويب وحده. الأسماء والأوامر من نفس دليل القائمة. */
 function sidebarGroups(groups) {
  var byKey = new Map();
  groups.forEach(function (g) {
   g[1].forEach(function (x) {
    byKey.set(x[1], x);
   });
  });
  function take(keys) {
   return keys
    .split(" ")
    .map(function (k) {
     var x = byKey.get(k);
     byKey.delete(k);
     return x;
    })
    .filter(Boolean);
  }
  var main = [
   ["يومي", take("home prayer library tasbih alarm")],
   ["القرآن الكريم", take("mushaf khatma bm radio")],
   ["العلوم الإسلامية", take("hadith names ruqya")],
   ["التعلّم والأسرة", take("kids learn hajj masajid")],
   ["الأدوات", take("qibla hijri tools")]
  ];
  var pinned = take("adhan set");
  if (byKey.size) main.push(["التطبيق", Array.from(byKey.values())]);
  return { main: main, pinned: pinned };
 }
 function markup(full, sheet) {
  var D = window.__wDrawer;
  if (!D) return "";
  var sa = window.__WIRD_NATIVE || matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  var view = document.documentElement.dataset.view || "home";
  var city = (document.querySelector("#skyCard .sk-city") || {}).textContent || "",
   np = (document.getElementById("nextPillText") || {}).textContent || "";
  var web = !sheet,
   groups = web ? sidebarGroups(D.G) : null;
  function renderGroup(g) {
   var items = g[1].filter(function (x) {
    var k = x[1];
    return !(sa && k === "install") && (k !== "alarm" || window.__WIRD_NATIVE);
   });
   return (
    (g[0] === null ? "" : g[0] ? '<div class="sb-h">' + g[0] + "</div>" : '<div class="sb-h">اليومي</div>') +
    items
     .map(function (x) {
      var k = x[1],
       on = k === view;
      var sub =
       k === "mushaf"
        ? '<div class="sb-sub"><button type="button" data-n="mushaf"><i></i>متابعة القراءة</button><button type="button" data-n="khatma"><i></i>الختمة</button><button type="button" data-n="bm"><i></i>آياتي المحفوظة</button></div>'
        : "";
      return (
       '<button type="button" class="sb-i' +
       (on ? " on" : "") +
       '" data-n="' +
       k +
       '"' +
       (on ? ' aria-current="page"' : "") +
       ' aria-label="' +
       esc(x[0]) +
       '" data-tip="' +
       esc(x[0]) +
       '">' +
       chip(k) +
       '<span class="sb-l">' +
       x[0] +
       "</span></button>" +
       (k === "mushaf" && full && !sheet && !web ? sub : "")
      );
     })
     .join("")
   );
  }
  var rows = (web ? groups.main : D.G).map(renderGroup).join("");
  var pinned = web ? renderGroup([null, groups.pinned]) : "";
  var cityLink =
   city || np
    ? '<button type="button" class="sb-me" data-n="prayer" aria-label="' +
      esc((city ? city + " — " : "") + np) +
      '" data-tip="' +
      esc(np || city) +
      '"><span class="sb-av">' +
      esc((city || "و").trim().charAt(0)) +
      '</span><span class="sb-l"><b>' +
      esc(city) +
      "</b><small>" +
      esc(np) +
      "</small></span></button>"
    : "";
  var infoLinks =
   '<div class="sb-links"><a href="/about.html">عن وِرد</a><span>·</span><a href="/privacy.html">الخصوصية</a><span>·</span><a href="/contact.html">تواصل معنا</a></div><div class="sb-ver"></div>';
  return (
   (sheet
    ? '<button type="button" class="sb-x" data-x aria-label="إغلاق"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
    : '<button type="button" class="sb-tog" data-tog aria-label="' +
      (full ? "تصغير القائمة" : "توسيع القائمة") +
      '" aria-expanded="' +
      full +
      '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      (full ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6") +
      '"/></svg></button>') +
   (web && city
    ? '<button type="button" class="sb-hd sb-city" data-n="prayer" data-tip="' +
      esc(city) +
      '" aria-label="الموقع ' +
      esc(city) +
      '"><img class="sb-logo" src="/icon.svg?v=4" alt=""><span class="sb-t"><small>الموقع</small><b>' +
      esc(city) +
      "</b></span></button>"
    : '<div class="sb-hd"><img class="sb-logo" src="/icon.svg?v=4" alt=""><div class="sb-t"><b>وِرد</b><small>' +
      (sheet && D.hijri ? D.hijri() : "رفيق الذكر اليومي") +
      "</small></div></div>") +
   '<button type="button" class="sb-i sb-search" data-n="search" aria-label="ابحث في الأذكار والسور" data-tip="بحث">' +
   chip("search") +
   '<span class="sb-l">ابحث في الأذكار والسور</span></button>' +
   '<div class="sb-list">' +
   rows +
   (sheet ? cityLink + infoLinks : "") +
   "</div>" +
   '<div class="sb-ft">' +
   pinned +
   '<button type="button" class="sb-i" data-dark aria-label="الوضع الليلي" data-tip="الوضع الليلي" role="switch" aria-checked="' +
   dark() +
   '">' +
   chip("moon").replace(
    D.I("moon"),
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z"/></svg>'
   ) +
   '<span class="sb-l">الوضع الليلي</span><span class="sb-sw"></span></button>' +
   (sheet || (web && city) ? "" : cityLink) +
   "</div>"
  );
 }
 function build() {
  var full = ls(KEY) === "full",
   list = el.querySelector(".sb-list");
  var scroll = list ? list.scrollTop : 0;
  el.className = "sb-glass" + (full ? " full" : "") + " sb-web";
  el.innerHTML = markup(full, false);
  el.querySelector(".sb-list").scrollTop = scroll;
 }
 /* الموبايل: زر ☰ بيفتح نفس الشريط الزجاجي مفتوح بالأسماء كشريحة جنب الشاشة (نفس البنود ونفس الأوامر) */
 function closeSheet(cb) {
  var o = document.querySelector(".sb-ov");
  if (!o) {
   cb && cb();
   return;
  }
  o.classList.add("closing");
  setTimeout(function () {
   o.remove();
   cb && cb();
  }, 180);
 }
 function openSheet() {
  var D = window.__wDrawer;
  if (!D || document.querySelector(".sb-ov")) return;
  var o = document.createElement("div");
  o.className = "sb-ov";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", "القائمة");
  function paint() {
   o.innerHTML = '<nav class="sb-glass full sb-sheet" aria-label="القائمة الرئيسية">' + markup(true, true) + "</nav>";
   version();
  }
  function version() {
   try {
    caches.keys().then(function (k) {
     var v = Math.max.apply(
      null,
      [0].concat(
       k.map(function (x) {
        return +((x.match(/^wird-v(\d+)$/) || [])[1] || 0);
       })
      )
     );
     var t = o.querySelector(".sb-ver");
     if (v && t) {
      t.textContent = "بناء الويب " + __ar(v);
     }
    });
   } catch (e) {}
  }
  paint();
  o.addEventListener("click", function (e) {
   if (e.target === o || e.target.closest("[data-x]")) {
    closeSheet();
    return;
   }
   var themeSwitch = e.target.closest("[data-dark]");
   if (themeSwitch) {
    setDark(!dark());
    themeSwitch.setAttribute("aria-checked", String(dark()));
    themeSwitch.focus({ preventScroll: true });
    return;
   }
   if (e.target.closest("a")) return;
   var b = e.target.closest("[data-n]");
   if (!b) return;
   var k = b.dataset.n;
   closeSheet(function () {
    var f = (window.__wDrawerRoute || {})[k] || D.act[k];
    try {
     f && f();
    } catch (x) {}
   });
  });
  o.addEventListener("keydown", function (e) {
   if (e.key === "Escape") closeSheet();
  });
  document.body.appendChild(o);
  var nv = o.querySelector(".sb-sheet");
  nv.tabIndex = -1;
  setTimeout(function () {
   nv.focus({ preventScroll: true });
  }, 60);
 }
 window.__openDrawer = openSheet;
 function mount() {
  var on = MQ.matches;
  document.documentElement.classList.toggle("sb-on", on);
  if (!on) {
   if (el) {
    el.remove();
    el = null;
   }
   return;
  }
  if (!el) {
   el = document.createElement("nav");
   el.setAttribute("aria-label", "القائمة الرئيسية");
   document.body.appendChild(el);
   el.addEventListener("click", function (e) {
    if (e.target.closest("[data-tog]")) {
     ls(KEY, ls(KEY) === "full" ? "rail" : "full");
     document.documentElement.classList.toggle("sb-full", ls(KEY) === "full");
     build();
     return;
    }
    if (e.target.closest("[data-dark]")) {
     setDark(!dark());
     build();
     return;
    }
    var b = e.target.closest("[data-n]");
    if (!b) return;
    var k = b.dataset.n,
     D = window.__wDrawer;
    if (k === "search") {
     var s = document.getElementById("searchBtn");
     s && s.click();
     return;
    }
    try {
     D.act[k]();
    } catch (x) {}
   });
   /* اسم الأيقونة وهو ملموم: فقاعة ثابتة برا الشريط (الشريط نفسه بيقص أي حاجة تطلع منه) */
   var tip = null;
   function hideTip() {
    if (tip) tip.hidden = true;
   }
   el.addEventListener("mouseover", function (e) {
    var b = e.target.closest("[data-tip]");
    if (!b || el.classList.contains("full")) {
     hideTip();
     return;
    }
    if (!tip) {
     tip = document.createElement("div");
     tip.className = "sb-tip";
     tip.setAttribute("role", "tooltip");
     document.body.appendChild(tip);
    }
    var r = b.getBoundingClientRect();
    tip.textContent = b.dataset.tip;
    tip.hidden = false;
    tip.style.top = r.top + r.height / 2 + "px";
    tip.style.right = innerWidth - r.left + 10 + "px";
   });
   el.addEventListener("mouseleave", hideTip);
   /* أي صفحة ثابتة بعرض الشاشة (إعدادات، صفحات فرعية، قبلة، قارئ…) تتزاح جنب الشريط بدل ما تغطيه — من غير قايمة أسماء تتنسي */
   window.__wOnDom(pushPages);
   el.addEventListener("scroll", hideTip, true);
   el.addEventListener("click", hideTip);
  }
  document.documentElement.classList.toggle("sb-full", ls(KEY) === "full");
  build();
 }
 var last = "";
 function refresh() {
  if (!el) return;
  var label = document.querySelector("#skyCard .sk-city");
  var k = (document.documentElement.dataset.view || "") + "|" + dark() + "|" + ((label && label.textContent) || "");
  if (k !== last) {
   last = k;
   build();
  }
 }
 /* الموبايل: أيقونات الشريط السفلي بنفس ألوان الشريط الجانبي */
 MQ.addEventListener("change", mount);
 __wWait(
  function () {
   return window.__wDrawer;
  },
  function () {
   mount();
   __wOnView(refresh);
   __wEverySec(function () {
    if (!document.hidden) refresh();
   });
  },
  8000
 );
})();
