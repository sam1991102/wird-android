/*nt-pro*/ (function () {
 var AR = __ar;
 var PRS = [
  ["fajr", "الفجر", "#3fb27f"],
  ["dhuhr", "الظهر", "#f0a03c"],
  ["asr", "العصر", "#4aa3df"],
  ["maghrib", "المغرب", "#c058c9"],
  ["isha", "العشاء", "#7d7ff0"]
 ];
 var EXT = [
  ["sunrise", "قبل الشروق", "تنبيه قبل خروج وقت الفجر بـ١٥ دقيقة", "#f3c13a"],
  ["morning", "أذكار الصباح", "بعد الفجر", "#5cc0e8"],
  ["duha", "صلاة الضحى", "منتصف الضحى", "#f0a03c"],
  ["evening", "أذكار المساء", "بعد العصر", "#8a8cf5"],
  ["kahf", "سورة الكهف", "يوم الجمعة", "#3fb27f"],
  ["sleep", "أذكار النوم", "قبل النوم", "#6b7cd6"],
  ["lastthird", "الثلث الأخير", "وقت الدعاء والقيام", "#4f6fd8"],
  ["white", "الأيام البيض", "تذكير بالصيام ليلة ١٣ و١٤ و١٥", "#41c3b0"]
 ];
 var IC = {
  fajr: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.5 12 4l2.5 2.5"/>',
  dhuhr:
   '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  asr: '<path d="M17 18H7a4 4 0 1 1 1-7.9A5 5 0 0 1 18 11a3.5 3.5 0 0 1-1 7z"/><path d="M16 4v1.5M20 6.5l-1 1"/>',
  maghrib: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 9V4M9.5 6.5 12 9l2.5-2.5"/>',
  isha: '<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',
  sunrise: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 6v3M5 11l2 1M19 11l-2 1"/>',
  morning: '<path d="M4 17h16M4 20h16M7 14a5 5 0 0 1 10 0"/>',
  duha: '<circle cx="12" cy="12" r="3.5"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/>',
  evening: '<path d="M4 17h16M4 20h16M15 7a5 5 0 1 0 2 7 4 4 0 0 1-2-7z"/>',
  kahf: '<path d="M4 19V9a8 6 0 0 1 16 0v10M9 19v-5a3 3 0 0 1 6 0v5"/>',
  sleep: '<path d="M18 15A7 7 0 1 1 9 5a5.5 5.5 0 0 0 9 10zM15 4h3l-3 3h3"/>',
  lastthird: '<path d="M17 14A7 7 0 1 1 9 5a5.5 5.5 0 0 0 8 9zM18 4l.6 1.4L20 6l-1.4.6L18 8l-.6-1.4L16 6l1.4-.6z"/>',
  white:
   '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/><circle cx="12" cy="15" r="2"/>'
 };
 var ic = function (k, c) {
  return (
   '<span class="nt-ic" data-icon="' +
   k +
   '" style="--c:' +
   c +
   '"><svg viewBox="0 0 24 24" aria-hidden="true">' +
   IC[k] +
   "</svg></span>"
  );
 };
 function St() {
  var s = window.__wirdPush && __wirdPush.state();
  if (!s) {
   try {
    s = JSON.parse(localStorage.getItem("wird-push") || "{}");
   } catch (e) {
    s = {};
   }
  }
  s.pr = s.pr || {};
  s.cfg = s.cfg || {};
  return s;
 }
 var syncT;
 function save() {
  var s = St();
  try {
   localStorage.setItem("wird-push", JSON.stringify(s));
  } catch (e) {}
  clearTimeout(syncT);
  syncT = setTimeout(function () {
   try {
    if (s.on && window.__wirdPush) __wirdPush.sync(true);
   } catch (e) {}
  }, 600);
 }
 function C(p) {
  var s = St();
  return s.cfg[p] || (s.cfg[p] = {});
 }
 function A() {
  return window.__ADHANS || {};
 }
 function sndName(k) {
  var a = A()[k];
  if (!a) return "";
  return a.n.replace(/ \(.*\)$/, "").replace(/^تكبير فقط — (.*)$/, "$1 · تكبير");
 }
 function effSnd(p) {
  var c = C(p);
  return c.sound || St().sound || "none";
 }
 function fmt(h) {
  if (!isFinite(h)) return "";
  h = ((h % 24) + 24) % 24;
  var H = Math.floor(h),
   m = Math.round((h - H) * 60);
  if (m === 60) {
   H = (H + 1) % 24;
   m = 0;
  }
  var ap = H < 12 ? "ص" : "م",
   h12 = H % 12 || 12;
  return AR(h12 + ":" + (m < 10 ? "0" : "") + m) + " " + ap;
 }
 function times() {
  try {
   return prayerDay(0).t;
  } catch (e) {
   return {};
  }
 }
 function page(t, s, cls) {
  var el = document.createElement("div");
  el.className = "wp-page tl-page nt-page " + (cls || "");
  el.innerHTML =
   '<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1></h1><p></p></div></header><div class="wp-body nt-body"></div>';
  el.querySelector("h1").textContent = t;
  el.querySelector("p").textContent = s;
  el.querySelector(".wp-back").onclick = function () {
   stopPv();
   el.classList.remove("in");
   setTimeout(function () {
    el.remove();
    if (!document.querySelector(".wp-page")) document.documentElement.classList.remove("wp-open");
    refresh();
   }, 180);
  };
  document.body.appendChild(el);
  document.documentElement.classList.add("wp-open");
  window.__wSettingsFocus?.(el);
  requestAnimationFrame(function () {
   el.classList.add("in");
  });
  setTimeout(function () {
   el.classList.add("in");
  }, 60);
  return { el: el, b: el.querySelector(".nt-body") };
 }
 var pv = null;
 function stopPv() {
  if (pv) {
   pv.pause();
   pv = null;
  }
  document.querySelectorAll(".nt-play.on").forEach(function (b) {
   b.classList.remove("on");
  });
 }
 function play(p, k, btn) {
  if (btn.classList.contains("on")) {
   stopPv();
   return;
  }
  stopPv();
  var u = (window.__adhanFor && __adhanFor(p, k)) || (A()[k] && A()[k].u);
  if (!u) return;
  pv = new Audio(u);
  pv.play().catch(function () {});
  btn.classList.add("on");
  pv.onended = pv.onpause = function () {
   btn.classList.remove("on");
  };
 }
 var sw = function (on, attr) {
  return (
   '<button type="button" class="nt-sw' +
   (on ? " on" : "") +
   '" role="switch" aria-checked="' +
   !!on +
   '" ' +
   attr +
   "><i></i></button>"
  );
 };
 var ios =
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
 var main = null;
 function cardP(p) {
  var s = St(),
   c = C(p),
   t = times(),
   on = !!s.pr[p[0]];
  var k = p[0],
   pre = c.pre != null ? +c.pre : +s.pre || 0,
   iq = +c.iq || 0;
  var tags = [];
  if (pre) tags.push("قبل " + AR(pre) + " د");
  if (iq) tags.push("إقامة +" + AR(iq));
  return (
   '<div class="nt-card' +
   (on ? "" : " off") +
   '" data-p="' +
   k +
   '" role="button" tabindex="0">' +
   ic(k, p[2]) +
   '<div class="nt-tx"><b>' +
   p[1] +
   '</b><span class="nt-time">' +
   fmt(t[k]) +
   "</span><small>" +
   (on ? (sndName(effSnd(k)) || "صامت") + (tags.length ? " · " + tags.join(" · ") : "") : "متوقف") +
   "</small></div>" +
   sw(on, 'data-t="' + k + '" aria-label="تنبيه ' + p[1] + '"') +
   "</div>"
  );
 }
 function cardE(e) {
  var s = St(),
   on = !!s[e[0]];
  return (
   '<div class="nt-card nt-e' +
   (on ? "" : " off") +
   '" role="button" tabindex="0" aria-pressed="' +
   on +
   '">' +
   ic(e[0], e[3]) +
   '<div class="nt-tx"><b>' +
   e[1] +
   "</b><small>" +
   e[2] +
   "</small></div>" +
   sw(on, 'data-x="' + e[0] + '" aria-label="' + e[1] + '"') +
   "</div>"
  );
 }
 function renderMain() {
  if (!main) return;
  var b = main.b;
  b.innerHTML =
   '<div class="nt-rdy"></div>' +
   '<h2 class="nt-h">الصلوات</h2><div class="nt-grid">' +
   PRS.map(cardP).join("") +
   cardE(EXT[0]) +
   '</div><h2 class="nt-h">الأذكار والتذكيرات</h2><div class="nt-grid">' +
   EXT.slice(1).map(cardE).join("") +
   "</div>" +
   (ios
    ? '<p class="nt-note">على الآيفون يصل إشعار الأذان بصوت التنبيه المعتاد في جهازك، لأن أبل لا تسمح لتطبيقات الويب بصوت خاص. افتح الإشعار ليُشغَّل الأذان الذي اخترته كاملًا.</p>'
    : '<p class="nt-note">الأذان الذي تختاره لكل صلاة يُشغَّل عند دخول الوقت والتطبيق مفتوح، أو عند فتح الإشعار.</p>');
  bindRdy();
 }
 function bindRdy() {
  var r = main && main.b.querySelector(".nt-rdy");
  if (r && window.__wirdReady) __wirdReady.card(r, { off: true });
 }
 function refresh() {
  renderMain();
 }
 function openMain() {
  main = page("تنبيهات كل صلاة", "لكل صلاةٍ أذانُها وتنبيهُها");
  main.el.querySelector(".wp-back").addEventListener("click", function () {
   main = null;
  });
  renderMain();
  main.b.addEventListener("click", function (e) {
   var s = St(),
    t = e.target.closest("[data-t]"),
    x = e.target.closest("[data-x]");
   if (t) {
    e.stopPropagation();
    var k = t.dataset.t;
    s.pr[k] = s.pr[k] ? 0 : 1;
    save();
    renderMain();
    return;
   }
   if (x) {
    e.stopPropagation();
    var q = x.dataset.x;
    s[q] = s[q] ? 0 : 1;
    save();
    renderMain();
    return;
   }
   var c = e.target.closest(".nt-card[data-p]");
   if (c) detail(c.dataset.p);
  });
 }
 function chips(cur, list, attr, lbl) {
  return (
   '<div class="nt-chips">' +
   list
    .map(function (v) {
     return (
      '<button type="button" class="nt-chip' +
      (+cur === v ? " on" : "") +
      '" ' +
      attr +
      '="' +
      v +
      '">' +
      lbl(v) +
      "</button>"
     );
    })
    .join("") +
   "</div>"
  );
 }
 function detail(k) {
  var P = PRS.find(function (x) {
    return x[0] === k;
   }),
   pg = page("صلاة " + P[1], "اليوم " + fmt(times()[k]), "nt-d");
  function draw() {
   var s = St(),
    c = C(k),
    on = !!s.pr[k],
    pre = c.pre != null ? +c.pre : +s.pre || 0,
    iq = +c.iq || 0,
    cur = c.sound || "";
   var keys = Object.keys(A()).filter(function (x) {
    return x !== "none";
   });
   pg.b.innerHTML =
    '<div class="nt-row nt-big">' +
    ic(k, P[2]) +
    '<div class="nt-tx"><b>تنبيه صلاة ' +
    P[1] +
    "</b><small>" +
    (on ? "مفعّل" : "متوقف") +
    "</small></div>" +
    sw(on, 'data-t="1" aria-label="تنبيه"') +
    "</div>" +
    '<section class="nt-sec' +
    (on ? "" : " dim") +
    '"><h3>تنبيه قبل الوقت</h3>' +
    chips(pre, [0, 5, 10, 15, 20, 30], "data-pre", function (v) {
     return v ? AR(v) + " د" : "لا";
    }) +
    '<p class="nt-hint">' +
    (pre ? "سيصلك تنبيهان: قبل الوقت بـ" + AR(pre) + " دقائق، وعند الأذان." : "تنبيه واحد عند دخول الوقت.") +
    "</p></section>" +
    '<section class="nt-sec' +
    (on ? "" : " dim") +
    '"><h3>صوت الأذان</h3><div class="nt-list">' +
    '<div class="nt-opt' +
    (cur === "" ? " on" : "") +
    '" data-s="" role="radio" tabindex="0" aria-checked="' +
    (cur === "") +
    '"><span class="nt-rd"></span><div class="nt-tx"><b>استخدم الصوت الافتراضي</b><small>' +
    (sndName(s.sound) || "صامت") +
    "</small></div>" +
    (s.sound && s.sound !== "none"
     ? '<button type="button" class="nt-play" data-pl="' +
       s.sound +
       '" aria-label="استماع"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button>'
     : "") +
    "</div>" +
    keys
     .map(function (x) {
      return (
       '<div class="nt-opt' +
       (cur === x ? " on" : "") +
       '" data-s="' +
       x +
       '" role="radio" tabindex="0" aria-checked="' +
       (cur === x) +
       '"><span class="nt-rd"></span><div class="nt-tx"><b>' +
       sndName(x) +
       "</b>" +
       (k === "fajr" &&
       /^m/.test(x) &&
       (window.__ADHL || []).some(function (a) {
        return "m" + a.id === x && a.fajr;
       })
        ? "<small>أذان الفجر</small>"
        : "") +
       '</div><button type="button" class="nt-play" data-pl="' +
       x +
       '" aria-label="استماع"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button></div>'
      );
     })
     .join("") +
    '<div class="nt-opt' +
    (cur === "none" ? " on" : "") +
    '" data-s="none" role="radio" tabindex="0" aria-checked="' +
    (cur === "none") +
    '"><span class="nt-rd"></span><div class="nt-tx"><b>بدون أذان</b><small>إشعار فقط</small></div></div></div>' +
    (k === "fajr" ? '<p class="nt-hint">إن كان للمؤذن أذانٌ للفجر مرفوع، يُشغَّل تلقائيًا في الفجر.</p>' : "") +
    "</section>" +
    '<section class="nt-sec' +
    (on ? "" : " dim") +
    '"><h3>تنبيه الإقامة</h3>' +
    chips(iq, [0, 10, 15, 20, 25, 30], "data-iq", function (v) {
     return v ? "+" + AR(v) + " د" : "لا";
    }) +
    '<p class="nt-hint">' +
    (iq
     ? "الإقامة " + fmt(times()[k] + iq / 60) + "، ويصلك تنبيه قبلها بـ٥ دقائق."
     : "المعتاد في السعودية: الفجر ٢٥، المغرب ١٠، والباقي ٢٠ دقيقة.") +
    "</p></section>" +
    '<button type="button" class="btn btn-ghost nt-all" data-all="1">تطبيق هذه الإعدادات على كل الصلوات</button>' +
    (ios ? '<p class="nt-note">على الآيفون: الإشعار بصوت جهازك، والأذان المختار يُشغَّل عند فتحه.</p>' : "");
  }
  draw();
  pg.b.addEventListener("click", function (e) {
   var s = St(),
    c = C(k),
    pl = e.target.closest("[data-pl]");
   if (pl) {
    e.stopPropagation();
    play(k, pl.dataset.pl, pl);
    return;
   }
   var t = e.target.closest("[data-t]");
   if (t) {
    s.pr[k] = s.pr[k] ? 0 : 1;
    save();
    draw();
    return;
   }
   var pr = e.target.closest("[data-pre]");
   if (pr) {
    c.pre = +pr.dataset.pre;
    save();
    draw();
    return;
   }
   var iq = e.target.closest("[data-iq]");
   if (iq) {
    c.iq = +iq.dataset.iq;
    save();
    draw();
    return;
   }
   var o = e.target.closest("[data-s]");
   if (o) {
    stopPv();
    c.sound = o.dataset.s;
    if (!c.sound) delete c.sound;
    save();
    draw();
    return;
   }
   if (e.target.closest("[data-all]")) {
    PRS.forEach(function (x) {
     if (x[0] === k) return;
     var d = C(x[0]);
     d.pre = c.pre;
     d.iq = c.iq;
     if (c.sound) d.sound = c.sound;
     else delete d.sound;
    });
    save();
    try {
     toast("تم تطبيقها على كل الصلوات");
    } catch (x) {}
   }
  });
 }
 window.__openNotif = openMain;
 /* صفحة «صوت الأذان»: رابط لإعدادات كل صلاة تحت بطاقة الجاهزية */
 function entry() {
  var sec = document.getElementById("st-adhan");
  if (!sec || sec.querySelector(".nt-entry")) return;
  var a = document.createElement("button");
  a.type = "button";
  a.className = "nt-entry";
  a.innerHTML =
   '<span class="nt-ic" style="--c:#d8b86c"><svg viewBox="0 0 24 24"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/></svg></span><span class="nt-tx"><b>تخصيص كل صلاة</b><small>غيّر الصوت أو التوقيت لصلاة معيّنة</small></span><span class="nt-ch">‹</span>';
  a.onclick = openMain;
  (sec.querySelector("#azReady") || sec.firstElementChild).after(a);
 }
 __wOnDom(entry);
})();
/* بطاقة التذكير كلها تقلب المفتاح (مش المفتاح الصغير بس)، زي بطاقات الصلوات */
document.addEventListener("click", function (e) {
 var c = e.target.closest && e.target.closest(".nt-card.nt-e");
 if (!c || e.target.closest("[data-x]")) return;
 var x = c.querySelector("[data-x]");
 if (x) x.click();
});
document.addEventListener("keydown", function (e) {
 if (e.key !== "Enter" && e.key !== " ") return;
 var c = e.target.closest && e.target.closest(".nt-card,.nt-opt");
 if (!c || e.target !== c) return;
 e.preventDefault();
 c.click();
});
