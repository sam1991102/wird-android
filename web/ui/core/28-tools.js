(function () {
 /* ===== أدوات المسلم (v187) — ١١ أداة في صفحة /tools ===== */
 var ar = __ar;
 var J = function (k, d) {
   try {
    var v = JSON.parse(localStorage.getItem(k));
    return v == null ? d : v;
   } catch (e) {
    return d;
   }
  },
  SV = function (k, v) {
   try {
    localStorage.setItem(k, JSON.stringify(v));
   } catch (e) {}
  };
 var T = function (m) {
  window.toast && toast(m);
 };
 var esc = function (s) {
  return String(s).replace(/[&<>"]/g, function (c) {
   return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
 };
 const dk = window.__wDay;
 function wk(d) {
  d = d || new Date();
  var t = new Date(d);
  t.setHours(0, 0, 0, 0);
  t.setDate(t.getDate() - ((t.getDay() + 1) % 7));
  return dk(t);
 }
 var root = null;
 function page(id, title, sub, html, back) {
  if (root) root.remove();
  root = document.createElement("div");
  root.className = "wp-page tl-page";
  root.id = id;
  root.innerHTML =
   '<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>' +
   title +
   "</h1><p>" +
   sub +
   '</p></div></header><div class="wp-body">' +
   html +
   "</div>";
  document.body.appendChild(root);
  document.documentElement.classList.add("wp-open");
  root.querySelector(".wp-back").onclick = function () {
   back ? back() : close();
  };
  if (!history.state || !history.state.tl)
   try {
    history.pushState({ tl: 1 }, "", "/tools");
   } catch (e) {}
  requestAnimationFrame(function () {
   root && root.classList.add("in");
  });
  return root;
 }
 function close(silent) {
  if (!root) return;
  root.remove();
  root = null;
  document.documentElement.classList.remove("wp-open");
  if (!silent && history.state && history.state.tl) history.back();
 }
 addEventListener("popstate", function () {
  if (root && !(history.state && history.state.tl)) close(true);
 });
 function streak() {
  var s = document.getElementById("streakNum");
  var n = s ? +String(s.textContent).replace(/[٠-٩]/g, __en) : 0;
  return isFinite(n) ? n : 0;
 }
 var BADGES = [
  [3, "بداية مباركة", "٣ أيام متواصلة"],
  [7, "أسبوع ذكر", "٧ أيام متواصلة"],
  [30, "شهر المواظبة", "٣٠ يومًا"],
  [100, "المداوم", "١٠٠ يوم"],
  [365, "سنة كاملة", "٣٦٥ يومًا"]
 ];
 function badgeCheck() {
  var s = streak(),
   got = J("wird-badges", {}),
   nw = null;
  BADGES.forEach(function (b) {
   if (s >= b[0] && !got[b[0]]) {
    got[b[0]] = Date.now();
    nw = b;
   }
  });
  if (nw) {
   SV("wird-badges", got);
   setTimeout(function () {
    celebrate(nw);
   }, 1500);
  }
 }
 function celebrate(b) {
  var o = document.createElement("div");
  o.className = "tl-cel";
  o.innerHTML =
   '<div class="tl-cel-c"><div class="tl-medal">' +
   ar(b[0]) +
   "</div><h3>ما شاء الله! وسام «" +
   b[1] +
   "»</h3><p>واظبت على أذكارك " +
   b[2] +
   '. «أحب الأعمال إلى الله أدومها وإن قلّ»</p><button type="button" class="btn btn-gold">الحمد لله</button></div>';
  document.body.appendChild(o);
  o.querySelector("button").onclick = function () {
   o.remove();
  };
  try {
   navigator.vibrate && navigator.vibrate([40, 60, 40]);
  } catch (e) {}
 }
 var CH = [
  "١٠٠ استغفار كل يوم",
  "قراءة سورة الملك قبل النوم",
  "الصلاة على النبي ﷺ ١٠٠ مرة",
  "أذكار الصباح والمساء كل يوم",
  "صفحتان من القرآن يوميًا",
  "التسبيح بعد كل صلاة (٣٣×٣)",
  "صلاة ركعتين الضحى",
  "دعاء لوالديك كل يوم",
  "قيام ركعتين قبل الفجر",
  "سورة الكهف يوم الجمعة + الإكثار من الصلاة على النبي ﷺ"
 ];
 function chNow() {
  var w = wk();
  var idx = Math.floor(new Date(w).getTime() / 6048e5) % CH.length;
  return { w: w, t: CH[(idx + CH.length) % CH.length] };
 }
 var TI = {
  streak:
   '<circle cx="12" cy="9" r="5"/><path d="M8.5 13 7 21l5-2.5 5 2.5-1.5-8"/><path d="m12 6.6.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z"/>',
  challenge: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/>',
  summary: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  mood: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  plan: '<path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5v13"/>',
  sleep: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M15 4h3l-3 3h3"/>',
  imsak: '<path d="M3 18h18M6 18a6 6 0 0 1 12 0"/><path d="M12 5v3M5.2 9.2l2 2M18.8 9.2l-2 2"/><path d="M8 21h8"/>',
  mosque:
   '<path d="M4 21V12h16v9M2 21h20"/><path d="M7 12a5 5 0 0 1 10 0"/><path d="M12 7V3.5M10 21v-4a2 2 0 0 1 4 0v4"/>',
  zakat:
   '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  qada: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  rahim:
   '<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M13.5 20a4 4 0 0 1 8 0"/>'
 };
 var TOOLS = [
  ["streak", "الأوسمة والمواظبة", "🏅"],
  ["challenge", "تحدّي الأسبوع", "🎯"],
  ["summary", "ملخّص أسبوعك", "📊"],
  ["mood", "آية لحالك", "💚"],
  ["plan", "خطة الختم", "📖"],
  ["sleep", "مؤقّت الاستماع", "🌙"],
  ["imsak", "إمساكية رمضان", "🌅"],
  ["mosque", "مساجد قريبة", "🕌"],
  ["zakat", "حاسبة الزكاة", "💰"],
  ["qada", "قضاء الصلوات والصيام", "🧾"],
  ["rahim", "صلة الرحم", "🤝"]
 ];
 function hub() {
  var s = streak();
  var c = chNow();
  var cd = J("wird-ch", {});
  var cdn = (cd[c.w] || []).filter(Boolean).length;
  var h =
   '<div class="tl-hero"><div><small>مواظبتك</small><b>' +
   ar(s) +
   " يوم متواصل</b></div><div><small>تحدّي الأسبوع</small><b>" +
   ar(cdn) +
   ' / ٧</b></div></div><div class="tl-grid">' +
   TOOLS.map(function (t) {
    return (
     '<button type="button" class="tl-t" data-t="' +
     t[0] +
     '"><span class="tl-e"><svg viewBox="0 0 24 24" aria-hidden="true">' +
     (TI[t[0]] || "") +
     "</svg></span><b>" +
     t[1] +
     "</b></button>"
    );
   }).join("") +
   "</div>";
  var r = page("tools", "أدوات المسلم", "كل ما تحتاجه في مكان واحد", h);
  r.addEventListener("click", function (e) {
   var b = e.target.closest("[data-t]");
   if (b) open(b.dataset.t);
  });
 }
 function sub(id, title, subt, html) {
  var r = page("tl-" + id, title, subt, html, hub);
  return r;
 }
 function open(t) {
  (
   ({
    streak: pStreak,
    challenge: pCh,
    summary: pSum,
    mood: pMood,
    plan: pPlan,
    sleep: pSleep,
    imsak: pImsak,
    mosque: pMosque,
    zakat: pZakat,
    qada: pQada,
    rahim: pRahim
   })[t] || hub
  )();
 }
 function pStreak() {
  var s = streak(),
   got = J("wird-badges", {});
  var h =
   '<section class="wp-card tl-big"><b>' +
   ar(s) +
   '</b><small>يوم متواصل في أذكار الصباح والمساء</small></section><div class="tl-badges">' +
   BADGES.map(function (b) {
    var on = !!got[b[0]] || s >= b[0];
    return (
     '<div class="tl-b' +
     (on ? " on" : "") +
     '"><span class="tl-medal">' +
     ar(b[0]) +
     "</span><b>" +
     b[1] +
     "</b><small>" +
     (on ? "حصلت عليه ✓" : "باقي " + ar(Math.max(0, b[0] - s)) + " يوم") +
     "</small></div>"
    );
   }).join("") +
   '</div><p class="wp-note">المواظبة تُحسب بإتمام أذكار الصباح أو المساء كل يوم.</p>';
  sub("streak", "الأوسمة والمواظبة", "«أحب الأعمال إلى الله أدومها وإن قلّ»", h);
 }
 function pCh() {
  var c = chNow(),
   all = J("wird-ch", {}),
   d = all[c.w] || [];
  var days = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
  var today = (new Date().getDay() + 1) % 7;
  var h =
   '<section class="wp-card"><small class="tl-k">تحدّي هذا الأسبوع</small><h3 class="tl-ch">' +
   c.t +
   '</h3><div class="tl-days">' +
   days
    .map(function (n, i) {
     return (
      '<button type="button" class="tl-day' +
      (d[i] ? " on" : "") +
      (i === today ? " t" : "") +
      '" data-i="' +
      i +
      '"' +
      (i > today ? " disabled" : "") +
      "><b>" +
      (d[i] ? "✓" : ar(i + 1)) +
      "</b><small>" +
      n +
      "</small></button>"
     );
    })
    .join("") +
   '</div></section><p class="wp-note">تحدٍّ جديد كل سبت. علّم على كل يوم تنجزه فيه.</p>';
  var r = sub("challenge", "تحدّي الأسبوع", "خطوة صغيرة كل يوم", h);
  r.addEventListener("click", function (e) {
   var b = e.target.closest(".tl-day");
   if (!b || b.disabled) return;
   var a = J("wird-ch", {});
   a[c.w] = a[c.w] || [];
   a[c.w][+b.dataset.i] = !a[c.w][+b.dataset.i];
   Object.keys(a)
    .sort()
    .slice(0, -8)
    .forEach(function (k) {
     delete a[k];
    });
   SV("wird-ch", a);
   if (a[c.w].filter(Boolean).length === 7) T("أتممت تحدّي الأسبوع! بارك الله فيك 🎉");
   pCh();
  });
 }
 function weekData() {
  var sal = J("wird-salah", {}),
   ns = 0,
   na = 0,
   days = 0;
  var H = null;
  try {
   H = hist;
  } catch (e) {}
  for (var i = 0; i < 7; i++) {
   var d = new Date();
   d.setDate(d.getDate() - i);
   var k = dk(d);
   var s = sal[k] || {};
   ns += Object.keys(s).filter(function (x) {
    return s[x];
   }).length;
   try {
    var dd = H && H[dayKey(d)];
    if (dd && dd.done && dd.done.length) {
     na += dd.done.length;
     days++;
    }
   } catch (e) {}
  }
  var c = chNow(),
   cd = (J("wird-ch", {})[c.w] || []).filter(Boolean).length;
  return { ns: ns, na: na, days: days, cd: cd, s: streak() };
 }
 function pSum() {
  var w = weekData();
  var rows = [
   ["🕌", "الصلوات المسجّلة", ar(w.ns) + " / ٣٥"],
   ["📿", "أقسام أذكار أتممتها", ar(w.na)],
   ["📅", "أيام ذكرت الله فيها", ar(w.days) + " / ٧"],
   ["🎯", "تحدّي الأسبوع", ar(w.cd) + " / ٧"],
   ["🔥", "مواظبتك", ar(w.s) + " يوم"]
  ];
  var h =
   '<section class="wp-card tl-sum">' +
   rows
    .map(function (r) {
     return '<div class="tl-sr"><span>' + r[0] + "</span><b>" + r[1] + "</b><i>" + r[2] + "</i></div>";
    })
    .join("") +
   '</section><button type="button" class="btn btn-gold tl-wide" id="sumShare">شارك ملخّصك كصورة</button>';
  var r = sub("summary", "ملخّص أسبوعك", "آخر ٧ أيام", h);
  r.querySelector("#sumShare").onclick = function () {
   var txt =
    "أسبوعي مع وِرد\nالصلوات: " +
    ar(w.ns) +
    " من ٣٥ • أقسام الأذكار: " +
    ar(w.na) +
    "\nأيام الذكر: " +
    ar(w.days) +
    " من ٧ • المواظبة: " +
    ar(w.s) +
    " يوم";
   window.__shareImg ? __shareImg(txt, "«ألا بذكر الله تطمئن القلوب»") : T(txt);
  };
 }
 var MOOD = [
  ["حزين", "😔", ["94:5", "94:6", "12:86", "9:40"]],
  ["قلقان", "😟", ["13:28", "65:3", "3:173", "2:286"]],
  ["فرحان", "😊", ["14:7", "10:58", "93:11"]],
  ["محتار", "🤔", ["2:216", "65:2", "3:159"]],
  ["مذنب", "😢", ["39:53", "4:110", "3:135"]],
  ["مريض", "🤒", ["26:80", "17:82", "21:83"]],
  ["وحيد", "🫥", ["2:186", "50:16", "20:46"]],
  ["خايف", "😨", ["9:51", "3:175", "20:46"]]
 ];
 function pMood() {
  var h =
   '<div class="tl-moods">' +
   MOOD.map(function (m, i) {
    return (
     '<button type="button" class="tl-m" data-i="' + i + '"><span>' + m[1] + "</span><b>" + m[0] + "</b></button>"
    );
   }).join("") +
   '</div><div id="moodOut"></div>';
  var r = sub("mood", "آية لحالك", "اختر شعورك لتقرأ ما يناسبه", h);
  r.addEventListener("click", function (e) {
   var b = e.target.closest(".tl-m");
   if (!b) return;
   r.querySelectorAll(".tl-m").forEach(function (x) {
    x.classList.toggle("on", x === b);
   });
   var m = MOOD[+b.dataset.i];
   var out = r.querySelector("#moodOut");
   out.innerHTML = '<p class="wp-note">جارٍ التحميل…</p>';
   Promise.all(
    m[2].map(function (k) {
     return fetch("https://api.quran.com/api/v4/quran/verses/uthmani?verse_key=" + k)
      .then(function (x) {
       return x.json();
      })
      .then(function (j) {
       return [k, j.verses[0].text_uthmani];
      })
      .catch(function () {
       return [k, null];
      });
    })
   ).then(function (L) {
    out.innerHTML =
     L.map(function (x) {
      var p = x[0].split(":");
      return x[1]
       ? '<section class="wp-card wp-rq"><p class="wp-ar">' +
          x[1] +
          '</p><div class="wp-meta"><small>سورة رقم ' +
          ar(p[0]) +
          " — آية " +
          ar(p[1]) +
          '</small><button type="button" class="wp-share" data-s="' +
          esc(x[1]) +
          '" data-r="' +
          esc("القرآن الكريم " + ar(x[0])) +
          '">صورة</button></div></section>'
       : "";
     }).join("") || '<p class="wp-note">تحتاج اتصال بالإنترنت لعرض الآيات.</p>';
   });
  });
  r.addEventListener("click", function (e) {
   var s = e.target.closest(".wp-share");
   if (s && window.__shareImg) __shareImg(s.dataset.s, s.dataset.r);
  });
 }
 function pPlan() {
  var pl = J("wird-kplan", null);
  var h;
  if (!pl) {
   h =
    '<section class="wp-card"><h3>في كم يومًا تريد أن تختم؟</h3><div class="tl-opts">' +
    [7, 10, 15, 30, 60]
     .map(function (d) {
      return '<button type="button" class="tl-o" data-d="' + d + '">' + ar(d) + " يوم</button>";
     })
     .join("") +
    '</div><label class="tl-in">بداية من صفحة <input type="number" id="plStart" min="1" max="604" value="1"></label></section>';
  } else {
   var day = Math.floor((Date.now() - pl.start) / 864e5);
   var per = Math.ceil((605 - pl.from) / pl.days);
   var a = Math.min(604, pl.from + day * per),
    b = Math.min(604, a + per - 1);
   var done = Math.min(100, Math.round(((a - pl.from) / (605 - pl.from)) * 100));
   h =
    '<section class="wp-card tl-big"><small>وِرد اليوم (' +
    ar(Math.min(day + 1, pl.days)) +
    " من " +
    ar(pl.days) +
    ")</small><b>صفحة " +
    ar(a) +
    " — " +
    ar(b) +
    "</b><small>" +
    ar(per) +
    ' صفحة يوميًا</small><div class="wp-prog"><i><b style="width:' +
    done +
    '%"></b></i><span>' +
    ar(done) +
    '٪</span></div></section><button type="button" class="btn btn-gold tl-wide" id="plGo" data-p="' +
    a +
    '">افتح المصحف على صفحة ' +
    ar(a) +
    '</button><button type="button" class="btn btn-ghost tl-wide" id="plReset">خطة جديدة</button>' +
    (day >= pl.days ? '<p class="wp-note">انتهت مدة خطتك — ختمة مباركة إن شاء الله 🎉</p>' : "");
  }
  var r = sub("plan", "خطة الختم", "قسّم القرآن على أيامك", h);
  r.addEventListener("click", function (e) {
   var o = e.target.closest(".tl-o");
   if (o) {
    var st = Math.max(1, Math.min(604, +r.querySelector("#plStart").value || 1));
    SV("wird-kplan", { days: +o.dataset.d, from: st, start: new Date().setHours(0, 0, 0, 0) });
    T("تم إنشاء خطتك");
    pPlan();
    return;
   }
   if (e.target.id === "plReset") {
    localStorage.removeItem("wird-kplan");
    pPlan();
    return;
   }
   if (e.target.id === "plGo") {
    var p = +e.target.dataset.p;
    close();
    setTimeout(function () {
     try {
      __openPage(p);
     } catch (x) {
      try {
       __openMushaf();
      } catch (y) {}
     }
    }, 150);
   }
  });
 }
 var AUD = window.__wirdAudios || (window.__wirdAudios = new Set());
 if (!HTMLMediaElement.prototype.__tl) {
  HTMLMediaElement.prototype.__tl = 1;
  var P1 = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
   AUD.add(this);
   return P1.apply(this, arguments);
  };
 }
 var sleepT = null,
  sleepAt = 0;
 function stopAll() {
  AUD.forEach(function (a) {
   try {
    a.pause();
   } catch (e) {}
  });
  document.querySelectorAll("audio,video").forEach(function (a) {
   try {
    a.pause();
   } catch (e) {}
  });
  sleepT = null;
  sleepAt = 0;
  T("انتهى المؤقّت — تصبح على خير 🌙");
 }
 function pSleep() {
  var left = sleepAt ? Math.max(0, Math.round((sleepAt - Date.now()) / 6e4)) : 0;
  var h =
   '<section class="wp-card"><h3>أوقف التلاوة بعد…</h3><div class="tl-opts">' +
   [10, 15, 20, 30, 45, 60]
    .map(function (m) {
     return '<button type="button" class="tl-o" data-m="' + m + '">' + ar(m) + " دقيقة</button>";
    })
    .join("") +
   "</div>" +
   (sleepAt
    ? '<p class="tl-left">المؤقّت شغّال — باقي ' +
      ar(left) +
      ' دقيقة</p><button type="button" class="btn btn-ghost tl-wide" id="slOff">إلغاء المؤقّت</button>'
    : "") +
   '</section><button type="button" class="btn btn-gold tl-wide" id="slMulk">شغّل سورة الملك</button><p class="wp-note">شغّل أي تلاوة من المصحف، وستتوقف تلقائيًا في الوقت الذي تختاره.</p>';
  var r = sub("sleep", "مؤقّت الاستماع", "استمع للقرآن وأنت تنام", h);
  r.addEventListener("click", function (e) {
   var o = e.target.closest(".tl-o");
   if (o) {
    clearTimeout(sleepT);
    var m = +o.dataset.m;
    sleepAt = Date.now() + m * 6e4;
    sleepT = setTimeout(stopAll, m * 6e4);
    T("ستتوقف التلاوة بعد " + ar(m) + " دقيقة");
    pSleep();
    return;
   }
   if (e.target.id === "slOff") {
    clearTimeout(sleepT);
    sleepT = null;
    sleepAt = 0;
    pSleep();
    return;
   }
   if (e.target.id === "slMulk") {
    close();
    setTimeout(function () {
     try {
      __openSurahN(67);
     } catch (x) {
      try {
       __openPage(562);
      } catch (y) {}
     }
    }, 150);
   }
  });
 }
 function pImsak() {
  var rows = "";
  try {
   for (var k = 0; k < 30; k++) {
    var d = prayerDay(k);
    var L = d.L,
     dt = new Date(Date.UTC(L.y, L.m - 1, L.d, 12));
    var hj = "";
    try {
     hj = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "short",
      timeZone: "UTC"
     }).format(dt);
    } catch (e) {}
    rows +=
     "<tr" +
     (k === 0 ? ' class="t"' : "") +
     "><td>" +
     hj +
     "<small>" +
     dt.toLocaleDateString("ar-EG", { weekday: "short", day: "numeric", month: "numeric", timeZone: "UTC" }) +
     "</small></td><td>" +
     fmtT(d.t.fajr - 10 / 60) +
     "</td><td>" +
     fmtT(d.t.fajr) +
     "</td><td>" +
     fmtT(d.t.maghrib) +
     "</td></tr>";
   }
  } catch (e) {
   rows = '<tr><td colspan="4">تعذّر حساب المواقيت</td></tr>';
  }
  var h =
   '<section class="wp-card tl-tbl"><table><thead><tr><th>اليوم</th><th>الإمساك</th><th>الفجر</th><th>الإفطار</th></tr></thead><tbody>' +
   rows +
   '</tbody></table></section><p class="wp-note">حسب موقعك وطريقة الحساب في إعدادات المواقيت. الإمساك قبل الفجر بعشر دقائق احتياطًا.</p>';
  sub("imsak", "إمساكية الـ٣٠ يومًا", "السحور والإفطار حسب موقعك", h);
 }
 function pMosque() {
  var la = (typeof P !== "undefined" && P.lat) || 21.42,
   lo = (typeof P !== "undefined" && P.lng) || 39.82;
  var u = "https://www.google.com/maps/search/" + encodeURIComponent("مسجد") + "/@" + la + "," + lo + ",15z";
  var h =
   '<section class="wp-card tl-big"><span style="font-size:46px">🕌</span><b>أقرب المساجد إليك</b><small>' +
   (typeof P !== "undefined" && P.city === "geo"
    ? "حسب موقعك الحالي"
    : "حسب مدينتك: " + ((typeof P !== "undefined" && P.name) || "")) +
   '</small></section><a class="btn btn-gold tl-wide" href="' +
   u +
   '" target="_blank" rel="noopener">افتح الخريطة</a><p class="wp-note">تفتح خرائط جوجل على المساجد القريبة، ويمكنك اختيار أي مسجد وبدء الملاحة.</p>';
  sub("mosque", "مساجد قريبة", "", h);
 }
 function pZakat() {
  var z = J("wird-zakat", {});
  var f = function (k, l, u) {
   return (
    '<label class="tl-in">' +
    l +
    '<input type="number" inputmode="decimal" min="0" data-k="' +
    k +
    '" value="' +
    esc(z[k] || "") +
    '" placeholder="٠"><small>' +
    u +
    "</small></label>"
   );
  };
  var h =
   '<section class="wp-card">' +
   f("cash", "النقود والأرصدة والمدّخرات", "بعملتك") +
   f("gold", "ذهب (عيار ٢٤ أو ما يعادله)", "جرام") +
   f("silver", "فضة", "جرام") +
   f("gp", "سعر جرام الذهب اليوم", "بعملتك") +
   f("sp", "سعر جرام الفضة اليوم", "بعملتك — اختياري") +
   '</section><section class="wp-card tl-big" id="zOut"></section><p class="wp-note">النصاب ٨٥ جرام ذهب، والزكاة ٢٫٥٪ مما حال عليه الحول. هذا حساب تقريبي، وللحالات الخاصة (عروض التجارة، الديون) يُرجع لأهل العلم.</p>';
  var r = sub("zakat", "حاسبة الزكاة", "ربع العشر مما بلغ النصاب", h);
  function calc() {
   var v = {};
   r.querySelectorAll("[data-k]").forEach(function (i) {
    v[i.dataset.k] = i.value;
   });
   SV("wird-zakat", v);
   var gp = +v.gp || 0,
    sp = +v.sp || 0;
   var tot = (+v.cash || 0) + (+v.gold || 0) * gp + (+v.silver || 0) * sp;
   var nis = 85 * gp;
   var out = r.querySelector("#zOut");
   if (!gp) {
    out.innerHTML = "<small>أدخل سعر جرام الذهب لحساب النصاب</small>";
    return;
   }
   var fmt = function (n) {
    return ar(Math.round(n).toLocaleString("en-US"));
   };
   out.innerHTML =
    tot >= nis
     ? "<small>إجمالي ما تملك " +
       fmt(tot) +
       " — بلغ النصاب (" +
       fmt(nis) +
       ")</small><b>زكاتك: " +
       fmt(tot * 0.025) +
       "</b>"
     : "<small>إجمالي ما تملك " +
       fmt(tot) +
       "</small><b>لم يبلغ النصاب</b><small>النصاب الحالي: " +
       fmt(nis) +
       "</small>";
  }
  r.addEventListener("input", calc);
  calc();
 }
 var QK = [
  ["fajr", "الفجر"],
  ["dhuhr", "الظهر"],
  ["asr", "العصر"],
  ["maghrib", "المغرب"],
  ["isha", "العشاء"],
  ["fast", "أيام صيام"]
 ];
 function pQada() {
  var q = J("wird-qada", {});
  var h =
   '<section class="wp-card">' +
   QK.map(function (k) {
    return (
     '<div class="tl-q"><b>' +
     k[1] +
     '</b><button type="button" data-k="' +
     k[0] +
     '" data-d="-1">−</button><span>' +
     ar(q[k[0]] || 0) +
     '</span><button type="button" data-k="' +
     k[0] +
     '" data-d="1">+</button><button type="button" class="tl-q10" data-k="' +
     k[0] +
     '" data-d="10">+١٠</button></div>'
    );
   }).join("") +
   '</section><p class="wp-note">سجّل ما عليك بزر (+)، وكلما قضيت صلاة أو يومًا اضغط (−). البيانات محفوظة على جهازك فقط.</p>';
  var r = sub("qada", "قضاء الصلوات والصيام", "سجّل ما عليك وتابع القضاء", h);
  r.addEventListener("click", function (e) {
   var b = e.target.closest("[data-k]");
   if (!b) return;
   var o = J("wird-qada", {});
   o[b.dataset.k] = Math.max(0, (o[b.dataset.k] || 0) + +b.dataset.d);
   SV("wird-qada", o);
   if (+b.dataset.d < 0 && o[b.dataset.k] === 0)
    T(
     "ما شاء الله، أتممت قضاء " +
      QK.find(function (x) {
       return x[0] === b.dataset.k;
      })[1] +
      " 🤍"
    );
   pQada();
  });
 }
 var RD = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
 function pRahim() {
  var L = J("wird-rahim", []);
  var h =
   '<section class="wp-card"><h3>من تودّ أن نذكّرك بالتواصل معه؟</h3><div class="tl-add"><input type="text" id="rhN" placeholder="مثال: أمي، أخي محمد" maxlength="30"><select id="rhD">' +
   RD.map(function (d, i) {
    return '<option value="' + i + '"' + (i === 5 ? " selected" : "") + ">" + d + "</option>";
   }).join("") +
   '</select><button type="button" class="btn btn-gold btn-sm" id="rhAdd">إضافة</button></div></section>' +
   (L.length
    ? '<section class="wp-card">' +
      L.map(function (x, i) {
       return (
        '<div class="tl-r"><b>' +
        esc(x.n) +
        "</b><small>كل " +
        RD[x.d] +
        ' الساعة ٨ م</small><button type="button" data-del="' +
        i +
        '" aria-label="حذف">×</button></div>'
       );
      }).join("") +
      "</section>"
    : "") +
   '<p class="wp-note">سيصلك تذكير أسبوعي بالتواصل معه. يحتاج تفعيل الإشعارات.</p>';
  var r = sub("rahim", "صلة الرحم", "«من أحبّ أن يُبسط له في رزقه… فليصل رحمه»", h);
  r.addEventListener("click", function (e) {
   if (e.target.id === "rhAdd") {
    var n = r.querySelector("#rhN").value.trim();
    if (!n) return;
    var l = J("wird-rahim", []);
    l.push({ n: n, d: +r.querySelector("#rhD").value });
    SV("wird-rahim", l.slice(0, 15));
    window.__wTry("adhan sync", () => window.__wirdPush?.sync(true));
    T("سنذكّرك بالتواصل مع " + n);
    pRahim();
    return;
   }
   var d = e.target.closest("[data-del]");
   if (d) {
    var l2 = J("wird-rahim", []);
    l2.splice(+d.dataset.del, 1);
    SV("wird-rahim", l2);
    window.__wTry("adhan sync", () => window.__wirdPush?.sync(true));
    pRahim();
   }
  });
 }
 var prevH = window.__hijriEvents;
 window.__hijriEvents = function (days) {
  var out = [];
  try {
   out = prevH ? prevH(days) || [] : [];
  } catch (e) {}
  var now = new Date();
  var L = J("wird-rahim", []);
  if (L.length) {
   for (var k = 0; k < (days || 7) + 1; k++) {
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k, 20, 0);
    L.forEach(function (x, i) {
     if (d.getDay() === x.d)
      out.push({
       t: d.getTime(),
       title: "صلة الرحم 🤝",
       body: "تواصل مع " + x.n + " اليوم — «من سرّه أن يُبسط له في رزقه فليصل رحمه»",
       tag: "rahim-" + i,
       url: "/tools"
      });
    });
   }
  }
  var c = chNow();
  var cd = J("wird-ch", {})[c.w] || [];
  for (var j = 0; j < (days || 7); j++) {
   var dd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + j, 21, 30);
   var idx = (dd.getDay() + 1) % 7;
   if (!cd[idx] && J("wird-ch-remind", 1))
    out.push({
     t: dd.getTime(),
     title: "تحدّي الأسبوع 🎯",
     body: c.t + " — سجّل إنجاز اليوم",
     tag: "ch-" + j,
     url: "/tools"
    });
  }
  return out;
 };
 window.__openTools = hub;
 window.__wLibCards &&
  __wLibCards.add({
   key: "tools",
   order: 70,
   title: "أدوات المسلم",
   sub: "زكاة، إمساكية، ختمة…",
   icon:
    '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
   open: hub
  });
 setTimeout(badgeCheck, 4000);
 document.addEventListener("visibilitychange", function () {
  if (!document.hidden) setTimeout(badgeCheck, 2000);
 });
 if (location.pathname.replace(/^\/|\/$/g, "") === "tools") setTimeout(hub, 800);
})();
