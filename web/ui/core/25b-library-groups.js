(function () {
 var G = [
  ["اليوم والليلة", ["morning", "evening", "prayer", "sleep", "wake"]],
  ["الصلاة والمسجد", ["adhan", "wudu", "masjid", "friday", "istikhara", "janaza"]],
  ["أدعية لكل حال", ["kurb", "istighfar", "rizq", "family", "ilm", "jawami", "quran", "fadail"]],
  ["في يومك", ["daily", "food", "home", "travel", "market", "weather", "general"]],
  ["مواسم ومناسبات", ["ramadan", "hajj", "sick", "grief"]]
 ];
 var ar = __ar;
 var N = function (t) {
  return String(t)
   .replace(/[ً-ٰٟۖ-ۭـ]/g, "")
   .replace(/[أإآٱ]/g, "ا")
   .replace(/ى/g, "ي")
   .replace(/ة/g, "ه")
   .toLowerCase();
 };
 function nm(c) {
  try {
   return catName(c);
  } catch (e) {
   var x = categories.find(function (k) {
    return k.id === c;
   });
   return x ? x.name : c;
  }
 }
 function cnt(c) {
  try {
   return catItems(c).length;
  } catch (e) {
   return 0;
  }
 }
 function pct(c) {
  try {
   return catPct(c) || 0;
  } catch (e) {
   return 0;
  }
 }
 function icon(c, icons) {
  return icons[c] || '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/></svg>';
 }
 /* بطاقات «اختصارات» صفحة الأذكار: كل بطاقة تعريف واحد (مفتاح + عنوان + وصف + أيقونة + إجراء)، وبتتبني من قالب واحد. أي وحدة تانية بتسجّل بطاقتها بـ__wLibCards.add */
 var CARDS = [];
 function card(k) {
  return CARDS.filter(function (c) {
   return c.key === k;
  })[0];
 }
 function put(c) {
  var i = CARDS.findIndex(function (x) {
   return x.key === c.key;
  });
  if (i >= 0) CARDS[i] = c;
  else CARDS.push(c);
  CARDS.sort(function (a, b) {
   return a.order - b.order;
  });
 }
 window.__wLibCards = {
  add: function (c) {
   put(c);
   if (document.getElementById("library")) build();
  }
 };
 put({
  key: "hajj",
  order: 10,
  title: "الحج والعمرة",
  sub: "دليل خطوة بخطوة",
  icon: '<path d="M4 20V9l8-5 8 5v11z"/><path d="M4 12h16M9 20v-5h6v5"/>',
  open: function () {
   window.__openHajj && __openHajj();
  }
 });
 put({
  key: "ruqya",
  order: 20,
  title: "الرقية الشرعية",
  sub: "من القرآن والسنة",
  icon: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  open: function () {
   window.__openRuqya && __openRuqya();
  }
 });
 put({
  key: "names",
  order: 30,
  title: "أسماء الله الحسنى",
  sub: "٩٩ اسمًا",
  icon: '<path d="M12 3l2.4 5 5.6.8-4 3.9.9 5.6L12 15.7 7.1 18.3l.9-5.6-4-3.9 5.6-.8z"/>',
  open: function () {
   window.__openNames && __openNames();
  }
 });
 put({
  key: "mine",
  order: 60,
  title: "وِردي الخاص",
  sub: function () {
   return cnt("mine") ? ar(cnt("mine")) + " ذكرًا" : "اختار أذكارك";
  },
  on: function () {
   return cnt("mine") > 0;
  },
  icon: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  open: function () {
   go("mine");
  }
 });
 function cardHtml(c) {
  var on = c.on && c.on();
  return (
   '<button type="button" class="l2-shb' +
   (c.wide ? " l2-wide" : "") +
   '" data-sp="' +
   c.key +
   '"><span class="l2-si"><svg viewBox="0 0 24 24">' +
   c.icon +
   "</svg></span><b>" +
   c.title +
   "</b><small>" +
   (typeof c.sub === "function" ? c.sub() : c.sub) +
   "</small></button>"
  );
 }
 var wide = matchMedia("(min-width: 1100px)");
 function desktopLibrary() {
  return wide.matches;
 }
 // The percentage includes partial repetitions. Only count fully read items.
 function statusFor(c) {
  var items = catItems(c),
   done = 0,
   read = 0,
   total = 0;
  items.forEach(function (item) {
   var count = Math.min(progress[item.id] || 0, item.repeat);
   if (count === item.repeat) done++;
   read += count;
   total += item.repeat;
  });
  var percent = total ? Math.round((100 * read) / total) : 0;
  if (read > 0 && read < total) percent = Math.max(1, Math.min(99, percent));
  return { done: done, percent: percent };
 }
 function dailyCard(c, icons) {
  var st = statusFor(c);
  return (
   '<button type="button" class="l2-time" data-go="' +
   c +
   '">' +
   '<span class="l2-ic">' +
   icon(c, icons) +
   "</span><b>" +
   nm(c) +
   "</b>" +
   '<span class="l2-stat"><span>' +
   ar(st.done) +
   " من " +
   ar(cnt(c)) +
   "</span>" +
   "<strong>" +
   (st.percent === 100 ? "اكتمل ✓" : ar(st.percent) + "٪ من التكرارات") +
   "</strong></span>" +
   '<span class="l2-track" aria-hidden="true"><i style="width:' +
   st.percent +
   '%"></i></span></button>'
  );
 }
 function group(g, icons, index) {
  var rows = g[1]
   .map(function (c) {
    return [c, cnt(c)];
   })
   .filter(function (row) {
    return row[1] > 0;
   });
  if (!rows.length) return "";
  var open =
   index === 0
    ? '<section class="l2-grp l2-daily" tabindex="-1"><h2 class="l2-g">' + g[0] + "</h2>"
    : '<details open class="l2-grp l2-fold" data-group="' + index + '"><summary>' + g[0] + "</summary>";
  if (index === 0 && desktopLibrary()) {
   var times = ["morning", "evening", "sleep"].filter(function (c) {
    return cnt(c) > 0;
   });
   open +=
    '<div class="l2-times">' +
    times
     .map(function (c) {
      return dailyCard(c, icons);
     })
     .join("") +
    "</div>";
   rows = rows.filter(function (row) {
    return !times.includes(row[0]);
   });
  }
  return (
   open +
   '<div class="l2-list">' +
   rows
    .map(function (row) {
     var c = row[0],
      pc = pct(c);
     return (
      '<button type="button" class="l2-row" data-go="' +
      c +
      '"><span class="l2-ic">' +
      icon(c, icons) +
      '</span><span class="l2-n">' +
      nm(c) +
      '</span><span class="l2-c">' +
      ar(row[1]) +
      "</span>" +
      (pc > 0 ? '<span class="l2-pb"><i style="width:' + pc + '%"></i></span>' : '<span class="l2-pb l2-e"></span>') +
      '<span class="l2-ch">‹</span></button>'
     );
    })
    .join("") +
   "</div>" +
   (index === 0 ? "</section>" : "</details>")
  );
 }
 var prayerKeys = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
 function currentDhikr() {
  var hour = __nowH();
  try {
   var day = prayerDay(0);
   if (
    prayerKeys.some(function (key) {
     var elapsedMs = Math.round((hour - day.t[key]) * 3600000);
     return elapsedMs >= 0 && elapsedMs < 20 * 60000;
    })
   )
    return "prayer";
  } catch (e) {}
  return timeCategory(hour);
 }
 function build(now) {
  var L = document.getElementById("library");
  if (!L) return null;
  var b = document.getElementById("lib2");
  if (!b) {
   b = document.createElement("div");
   b.id = "lib2";
   L.insertBefore(b, L.firstChild);
   b.addEventListener("click", click);
   b.addEventListener("input", search);
  }
  now = now || currentDhikr();
  var p = pct(now),
   n = cnt(now),
   done = Math.round((p * n) / 100);
  var desktop = desktopLibrary();
  if (desktop) {
   var st = statusFor(now);
   done = st.done;
   p = st.percent;
  }
  var icons = Object.create(null);
  document.querySelectorAll(".cat-tile[data-tile] svg").forEach(function (svg) {
   var c = svg.closest("[data-tile]").dataset.tile;
   if (!icons[c]) icons[c] = svg.outerHTML;
  });
  var h =
   '<h1 class="l2-t">' +
   (desktop ? "الأذكار والأدعية" : "الأذكار") +
   "</h1>" +
   '<button type="button" class="l2-now" data-go="' +
   now +
   '"><span class="l2-ring" style="--p:' +
   p +
   '"><b>' +
   (p >= 100 ? "✓" : ar(done) + "/" + ar(n)) +
   '</b></span><span class="l2-nt"><small>وقتها الآن</small><strong>' +
   (now === "prayer" ? "أذكار بعد الصلاة" : nm(now)) +
   "</strong><small>" +
   (p >= 100 ? "تمّت — تقبّل الله" : p > 0 ? "تابع من حيث توقفت" : "ابدأ الآن") +
   '</small></span><span class="l2-go">' +
   (desktop ? (p === 100 ? "اقرأ مجددًا" : p > 0 ? "تابع الآن" : "ابدأ الآن") : "") +
   " ‹</span></button>" +
   '<div class="l2-search-row"><label class="l2-s"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="l2q" aria-label="ابحث في الأذكار والأدعية" placeholder="ابحث في ' +
   ar(adhkar.length) +
   ' ذكر ودعاء…" autocomplete="off"></label><button type="button" class="btn btn-soft btn-sm l2-mine" data-sp="mine">' +
   card("mine").title.replace("الخاص", "").trim() +
   '</button></div><div id="l2r" hidden></div>' +
   '<h2 class="l2-g">أقسام وِرد<button type="button" class="l2-jump">اليوم والليلة ↓</button></h2>' +
   '<div class="l2-sh">' +
   CARDS.filter(function (c) {
    return c.key !== "mine";
   })
    .map(cardHtml)
    .join("") +
   "</div>" +
   group(G[0], icons, 0) +
   '<h2 class="l2-g l2-browse">تصفّح الأقسام</h2>' +
   G.slice(1)
    .map(function (g, i) {
     return group(g, icons, i + 1);
    })
    .join("") +
   '<button type="button" class="l2-all" data-go="all">كل الأذكار (' +
   ar(adhkar.length) +
   ") ‹</button>";
  if (b.__h === h) return b;
  b.__h = h; /* نفس المحتوى: ما نعيدش البناء (كان بيمسح المربعات لحظة في كل زيارة فتبان بترعش) */
  var q = b.querySelector("#l2q"),
   qv = q ? q.value : "";
  var folded = Array.from(b.querySelectorAll(".l2-fold:not([open])"), function (x) {
   return x.dataset.group;
  });
  b.innerHTML = h;
  folded.forEach(function (k) {
   var x = b.querySelector('.l2-fold[data-group="' + k + '"]');
   if (x) x.open = false;
  });
  if (qv) {
   var q2 = b.querySelector("#l2q");
   q2.value = qv;
   search({ target: q2 });
  }
  return b;
 }
 function go(cat, id) {
  try {
   if (cat === "mine" && !cnt("mine")) {
    window.toast && toast("افتح ذكرًا واضغط على ⋯ ثم «وِردي»");
    return;
   }
   openFocus(cat);
   if (id != null) {
    var i = F.list.findIndex(function (x) {
     return String(x.id) === String(id);
    });
    if (i >= 0) {
     F.i = i;
     renderFocus();
    }
   }
  } catch (e) {}
 }
 function click(e) {
  if (e.target.closest(".l2-jump")) {
   var daily = document.querySelector("#lib2 .l2-daily");
   if (daily) {
    daily.focus({ preventScroll: true });
    daily.scrollIntoView({ block: "start", behavior: "instant" });
   }
   return;
  }
  if (e.target.closest(".l2-more")) {
   showMore();
   return;
  }
  var r = e.target.closest("[data-go]");
  if (r) {
   e.preventDefault();
   if (r.classList.contains("l2-res")) back = { id: r.dataset.id, y: window.scrollY };
   go(r.dataset.go, r.dataset.id);
   return;
  }
  var s = e.target.closest("[data-sp]");
  if (s) {
   var d = card(s.dataset.sp);
   if (d && d.open) {
    e.preventDefault();
    d.open();
   }
  }
 }
 var PAGE = 40,
  sQ = "",
  sRes = [],
  sShown = 0,
  back = null;
 function rrow(a) {
  var tx = a.text.length > 110 ? a.text.slice(0, 110) + "…" : a.text;
  return (
   '<button type="button" class="l2-res" data-go="' +
   a.cat +
   '" data-id="' +
   a.id +
   '"><span>' +
   tx +
   "</span><small>" +
   nm(a.cat) +
   "</small></button>"
  );
 }
 function showMore() {
  var box = document.getElementById("l2r"),
   list = box && box.querySelector(".l2-results");
  if (!list) return;
  var f = sShown;
  sShown = Math.min(f + PAGE, sRes.length);
  list.insertAdjacentHTML("beforeend", sRes.slice(f, sShown).map(rrow).join(""));
  var m = box.querySelector(".l2-more");
  m.hidden = sShown >= sRes.length;
  var n = list.querySelectorAll(".l2-res")[f];
  n && n.focus({ preventScroll: true });
 }
 function search(e) {
  var t = e.target;
  if (t.id !== "l2q") return;
  var v = N(t.value.trim()),
   box = document.getElementById("l2r");
  document.getElementById("lib2").classList.toggle("l2-searching", !!v);
  if (!v) {
   sQ = "";
   sRes = [];
   sShown = 0;
   back = null;
   box.hidden = true;
   box.innerHTML = "";
   return;
  }
  if (v !== sQ || !box.querySelector(".l2-results,.l2-none")) {
   sQ = v;
   sRes = adhkar.filter(function (a) {
    return N(a.text).indexOf(v) > -1 || N(nm(a.cat)).indexOf(v) > -1;
   });
   sShown = Math.min(PAGE, sRes.length);
   back = null;
  }
  box.hidden = false;
  box.innerHTML = sRes.length
   ? '<p class="l2-cnt" role="status">' +
     ar(sRes.length) +
     ' نتيجة</p><div class="l2-results">' +
     sRes.slice(0, sShown).map(rrow).join("") +
     '</div><button type="button" class="l2-all l2-more"' +
     (sShown >= sRes.length ? " hidden" : "") +
     ">عرض المزيد (" +
     ar(sRes.length - sShown) +
     ")</button>"
   : '<p class="l2-none">لا توجد نتائج — جرّب كلمة أخرى</p>';
 }
 /* الرجوع من ذكر فُتح من نتيجة بحث: نفس الكلمة والنتائج المعروضة (اللي اتحمّلت بـ«عرض المزيد» كمان) ومكان التمرير ونفس النتيجة */
 function restoreSearch() {
  if (!back) return;
  var b = back;
  back = null;
  var n = 0;
  (function r() {
   if (document.documentElement.dataset.view !== "library") return;
   var el = document.querySelector('#l2r .l2-res[data-id="' + b.id + '"]');
   if (!el) {
    if (++n < 30) requestAnimationFrame(r);
    return;
   }
   if (Math.abs(window.scrollY - b.y) > 2 && ++n < 30) {
    window.scrollTo({ top: b.y, behavior: "instant" });
    requestAnimationFrame(r);
    return;
   }
   el.focus({ preventScroll: true });
  })();
 }
 function mode() {
  var L = document.getElementById("library");
  if (!L) return;
  var sub = L.querySelector(".subbar");
  var listMode = sub && getComputedStyle(sub).display !== "none" && sub.offsetHeight > 0;
  document.documentElement.classList.toggle("lib2-on", !listMode);
 }
 var lastV = "";
 function sync() {
  mode();
  var v = document.documentElement.dataset.view;
  if (v === "library" && lastV !== "library") build();
  lastV = v;
 }
 wide.addEventListener?.("change", function () {
  build();
 });
 build();
 mode();
 var tt;
 new MutationObserver(function (ms) {
  if (
   ms.every(function (m) {
    return m.target.closest && m.target.closest("#lib2");
   })
  )
   return;
  clearTimeout(tt);
  tt = setTimeout(sync, 120);
 }).observe(document.getElementById("library") || document.body, {
  attributes: true,
  subtree: true,
  attributeFilter: ["hidden", "class", "style"]
 });
 __wOnView(function () {
  clearTimeout(tt);
  tt = setTimeout(sync, 60);
 });
 __wEvery(60, function () {
  if (document.documentElement.dataset.view !== "library" || document.activeElement?.closest("#lib2")) return;
  var now = currentDhikr(),
   card = document.querySelector("#lib2 .l2-now");
  if (card && card.dataset.go !== now) build(now);
 });
 new MutationObserver(function () {
  var f = document.getElementById("focus");
  if (f && f.hidden && !document.querySelector("#l2q:focus")) {
   build();
   restoreSearch();
  }
 }).observe(document.getElementById("focus") || document.body, { attributes: true, attributeFilter: ["hidden"] });
})();
