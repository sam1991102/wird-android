/*ready*/ (function () {
 /* «جاهزية الأذان»: قائمة واحدة بالخطوات اللي لازم تتعمل عشان الأذان يوصل في وقته، بالترتيب،
   ومافيهاش غير الناقص. نفس القائمة بتظهر في معالج الإعداد، وفي صفحة الأذان، وفي التذكير اللطيف بعد كده. */
 var N = !!window.__WIRD_NATIVE,
  st = null,
  subs = [];
 var ar = function (n) {
  return String(n).replace(/\d/g, function (d) {
   return "٠١٢٣٤٥٦٧٨٩"[d];
  });
 };
 function ls(k, v) {
  try {
   if (v === undefined) return localStorage.getItem(k);
   if (v === null) localStorage.removeItem(k);
   else localStorage.setItem(k, v);
  } catch (e) {}
 }
 const plug = window.__wAdhanPlugin;
 function push() {
  return window.__wirdPush ? __wirdPush.state() : {};
 }
 function alarmOn() {
  try {
   return !!(JSON.parse(ls("wird-alarm") || "{}") || {}).on;
  } catch (e) {
   return false;
  }
 }
 var IOS =
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

 /* الخطوات بالترتيب. ok = تمت، note = سطر بيوضح ليه */
 function steps() {
  var s = push(),
   perm = "Notification" in window ? Notification.permission : "x",
   L = [];
  L.push({
   id: "on",
   t: "تفعيل الأذان",
   d: "إشعار عند دخول وقت كل صلاة، حتى والتطبيق مغلق.",
   ok: !!(s.on && perm === "granted"),
   act: "تفعيل",
   block:
    perm === "denied"
     ? N
       ? "اسمح بإشعارات وِرد من إعدادات الهاتف."
       : "اسمح بالإشعارات من إعدادات الموقع."
     : !("Notification" in window)
       ? IOS
         ? "على الآيفون: ثبّت وِرد على الشاشة الرئيسية أولًا (مشاركة ← إضافة إلى الشاشة الرئيسية)، ثم افتحه من الأيقونة."
         : "متصفحك لا يدعم الإشعارات. جرّب Chrome أو ثبّت التطبيق."
       : ""
  });
  if (N && st) {
   if (s.on && st.notifications === false)
    L[0] = {
     id: "notifications",
     t: "إشعارات وِرد مقفولة",
     d: "اسمح بالإشعارات في إعدادات أندرويد، ثم ارجع إلى وِرد.",
     ok: false,
     act: "إعدادات الإشعارات"
    };
   if (st.notifications && st.adhanChannel === false)
    L.push({
     id: "channel",
     t: "قناة الأذان مقفولة",
     d: "اسمح بالإشعارات لقناة الأذان، ثم ارجع إلى وِرد.",
     ok: false,
     act: "فتح قناة الأذان"
    });
   L.push({
    id: "exact",
    t: "المواعيد الدقيقة",
    d: "اسمح لوِرد بجدولة التنبيه في وقت الصلاة. فعّل الخيار في أندرويد ثم ارجع.",
    ok: !!st.exact,
    act: "فتح الإعدادات"
   });
   L.push({
    id: "battery",
    t: "البطارية في الخلفية",
    d:
     st.sdk >= 31
      ? "لو هاتفك بيأخّر التنبيهات، اختر «البطارية» ← «غير مقيّد»."
      : "لو هاتفك بيأخّر التنبيهات، اختر «وِرد» ← «عدم التحسين».",
    ok: !!st.battery,
    act: "فتح الإعدادات"
   });
   if (st.autostart)
    L.push({
     id: "auto",
     t: "التشغيل التلقائي",
     d: "هاتفك يغلق التطبيقات في الخلفية. فعّل «وِرد» في القائمة التي ستُفتح، ثم ارجع.",
     ok: ls("wird-auto-done") === "1",
     act: "فتح الإعدادات"
    });
   if (alarmOn() && st.fullScreen === false)
    L.push({
     id: "fs",
     t: "منبّه الفجر على الشاشة كاملة",
     d: "ليوقظك المنبّه حتى والهاتف مقفل. فعّل الخيار ثم ارجع.",
     ok: false,
     act: "فتح الإعدادات"
    });
  }
  return L;
 }
 function canNotify() {
  return N
   ? !!(st && st.notifications && st.adhanChannel !== false)
   : "Notification" in window && Notification.permission === "granted";
 }
 function missing() {
  return steps().filter(function (x) {
   return !x.ok;
  }).length;
 }
 function emit() {
  subs.forEach(function (f) {
   try {
    f();
   } catch (e) {}
  });
 }
 function refresh() {
  var p = N && plug();
  return (
   p
    ? p.status().then(
       function (x) {
        st = x;
       },
       function () {}
      )
    : Promise.resolve()
  ).then(function () {
   emit();
   return steps();
  });
 }

 var pending = 0;
 function act(id) {
  var p = plug();
  if (id === "on") {
   if (!window.__wirdPush) return Promise.resolve();
   return __wirdPush.enable().then(refresh, function (e) {
    var m = e && e.message;
    if (m !== "denied" && window.toast) toast("تعذّر التفعيل — حاول مرة أخرى");
    return refresh();
   });
  }
  if (!p) return Promise.resolve();
  pending = 1;
  if (id === "notifications" || id === "channel")
   return p.openChannelSettings({ adhan: id === "channel" }).catch(function () {
    pending = 0;
    window.toast && toast("تعذّر فتح إعدادات الإشعارات");
   });
  if (id === "exact") p.openExactSettings();
  else if (id === "battery") p.openBatterySettings();
  else if (id === "auto") {
   ls("wird-auto-done", "1");
   p.openAutostart();
  } else if (id === "fs") p.openFullScreenSettings && p.openFullScreenSettings();
  return Promise.resolve();
 }
 /* بعد ما المستخدم يرجع من صفحة إعدادات الهاتف، نحدّث القائمة على طول */
 document.addEventListener("visibilitychange", function () {
  if (!document.hidden && (pending || subs.length)) {
   pending = 0;
   refresh();
  }
 });

 /* القائمة المرقّمة: الخطوة الحالية فقط عليها زرار، واللي بعدها باهتة */
 function setupSteps() {
  return steps().filter(x => ["on", "notifications", "channel", "exact"].includes(x.id));
 }
 function list(el, missingOnly, forSetup) {
  var L = forSetup ? setupSteps() : steps(),
   cur = -1;
  if (missingOnly)
   L = L.filter(function (x) {
    return !x.ok;
   });
  L.forEach(function (x, i) {
   if (cur < 0 && !x.ok) cur = i;
  });
  el.innerHTML = L.map(function (x, i) {
   var now = i === cur,
    later = !missingOnly && cur >= 0 && i > cur;
   return (
    "<div " +
    (missingOnly ? 'role="listitem" ' : "") +
    'class="rdy-st' +
    (x.ok ? " ok" : "") +
    (now ? " now" : "") +
    (later ? " later" : "") +
    '"><span class="rdy-n" aria-hidden="true">' +
    (x.ok ? "✓" : ar(i + 1)) +
    '</span><div class="rdy-b"><b>' +
    x.t +
    "</b>" +
    (x.ok ? "<small>تم</small>" : "<small>" + (x.block && (missingOnly || now) ? x.block : x.d) + "</small>") +
    ((missingOnly || now) && !x.block
     ? '<button type="button" class="rdy-go" data-rdy="' + x.id + '">' + x.act + "</button>"
     : "") +
    "</div></div>"
   );
  }).join("");
  return L.length;
 }
 function bindList(el, after) {
  el.addEventListener("click", function (e) {
   var b = e.target.closest("[data-rdy]");
   if (!b) return;
   b.disabled = true;
   act(b.dataset.rdy).then(function () {
    b.disabled = false;
    after && after();
   });
  });
 }

 /* بطاقة الحالة (صفحة الأذان وصفحة الإشعارات وصفحة المواقيت) */
 function card(el, opt) {
  var first = steps().find(function (x) {
    return !x.ok;
   }),
   sub = "",
   title = "",
   cta = "",
   action = "";
  if (!first) {
   title = "الأذان جاهز";
   sub = "إشعارات الأذان مفعّلة وأذونات الجدولة مكتملة.";
  } else if (N && first.id === "notifications") {
   title = first.t;
   sub = first.d;
   cta = first.act;
   action = first.id;
  } else if (!push().on) {
   title = "تنبيهات الأذان متوقفة";
   sub = first.block || "فعّل التنبيهات لتصلك عند دخول وقت الصلاة.";
   cta = first.block ? "عرض الخطوات" : "تفعيل التنبيهات";
   action = first.block ? "fix" : "on";
  } else if (N && (first.id === "channel" || first.id === "exact")) {
   title = first.id === "exact" ? "المواعيد الدقيقة غير مسموحة" : first.t;
   sub = first.d;
   cta = first.id === "exact" ? "السماح بالمواعيد" : first.act;
   action = first.id;
  } else if (first.id !== "on") {
   title = "تنبيهات الأذان مفعّلة";
   sub = "راجع إعدادات الخلفية لتقليل احتمال تأخر التنبيه.";
   cta = "راجع الخطوات";
   action = "fix";
  } else {
   title = "الإشعارات تحتاج إذنًا";
   sub = first.block || first.d;
   cta = "راجع الإذن";
   action = first.block ? "fix" : "on";
  }
  el.className = "rdy-card" + (first ? "" : " ok");
  el.hidden = !!opt.hideOk && !first;
  el.innerHTML =
   '<span class="rdy-i" aria-hidden="true">' +
   (first ? "!" : "✓") +
   '</span><div class="rdy-tx" role="status"><b>' +
   title +
   "</b><small>" +
   sub +
   "</small></div>" +
   (cta
    ? '<button type="button" class="rdy-go" data-rdyc="' + action + '">' + cta + "</button>"
    : opt.off
      ? '<button type="button" class="rdy-off" data-rdyc="off">إيقاف</button>'
      : "");
  if (opt.onUpdate) opt.onUpdate();
 }
 function bindCard(el, opt) {
  opt = opt || {};
  var paint = function () {
   if (!el.isConnected && el.dataset.rdyOn) {
    var i = subs.indexOf(paint);
    i >= 0 && subs.splice(i, 1);
    return;
   }
   card(el, opt);
  };
  el.dataset.rdyOn = 1;
  subs.push(paint);
  paint();
  refresh();
  el.addEventListener("click", function (e) {
   var b = e.target.closest("[data-rdyc]");
   if (!b) return;
   if (b.dataset.rdyc === "off") {
    window.__wirdPush &&
     __wirdPush.disable().then(
      function () {
       window.toast && toast("أُوقف الأذان");
       refresh();
      },
      function () {
       window.toast && toast("تعذّر تأكيد إيقاف الأذان، أعد المحاولة");
       refresh();
      }
     );
    return;
   }
   if (b.dataset.rdyc === "fix") {
    sheet();
    return;
   }
   b.disabled = true;
   act(b.dataset.rdyc).finally(function () {
    b.disabled = false;
   });
  });
 }

 /* ورقة الخطوات (من البطاقة أو التذكير) */
 function sheet() {
  if (document.querySelector(".rdy-sheet")) return;
  var s = document.createElement("div");
  s.className = "wd-sheet rdy-sheet";
  s.setAttribute("role", "dialog");
  s.setAttribute("aria-modal", "true");
  s.setAttribute("aria-label", "خطوات ليصل الأذان دائمًا");
  s.innerHTML =
   '<div class="wd-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button><h2 class="rdy-h">خطوات ليصل الأذان دائمًا</h2><p class="rdy-p">هاتفك يوقف التطبيقات لتوفير البطارية. خطوة بخطوة، وكل خطوة تأخذ ثوانٍ.</p><div class="rdy-list"></div><button type="button" class="rdy-done" data-x>تم</button></div>';
  var box = s.querySelector(".rdy-list"),
   paint = function () {
    list(box);
    if (!missing()) {
     var d = s.querySelector(".rdy-done");
     d.textContent = "الأذان جاهز ✓";
    }
   };
  subs.push(paint);
  paint();
  bindList(box);
  s.addEventListener("click", function (e) {
   if (e.target === s || e.target.closest("[data-x]")) {
    subs.splice(subs.indexOf(paint), 1);
    s.remove();
   }
  });
  document.body.appendChild(s);
  refresh();
 }

 /* تذكير لطيف: لو الإعداد خلص والأذان مفعّل بس فيه خطوة ناقصة — مرة كل يومين بالكتير، ومش فوق أي نافذة */
 function nudge() {
  if (ls("wird-setup-done") !== "1" || document.querySelector(".su-ov,.wd-sheet,#focus:not([hidden]),.wp-page")) return;
  var last = +(ls("wird-rdy-nudge") || 0);
  if (Date.now() - last < 2 * 864e5) return;
  refresh().then(function (L) {
   if (!L[0].ok || !missing()) return;
   ls("wird-rdy-nudge", String(Date.now()));
   sheet();
  });
 }

 window.__wirdReady = {
  steps: steps,
  setupSteps: setupSteps,
  refresh: refresh,
  act: act,
  list: list,
  bindList: bindList,
  card: bindCard,
  sheet: sheet,
  nudge: nudge,
  missing: missing,
  canNotify: canNotify,
  on: function (f) {
   subs.push(f);
  },
  off: function (f) {
   var i = subs.indexOf(f);
   i >= 0 && subs.splice(i, 1);
  }
 };
})();
