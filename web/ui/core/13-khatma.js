(() => {
 "use strict";
 const $ = s => document.querySelector(s),
  ar = n => String(n).replace(/\d/g, __ar);
 const KEY = "wird-khatma",
  TOT = 604;
 const load = () => {
  try {
   return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch (e) {
   return null;
  }
 };
 const historyKey = "wird-khatma-count";
 function save(k) {
  try {
   const previous = JSON.parse(localStorage.getItem(KEY) || "null");
   const count = Math.max(
    Number(localStorage.getItem(historyKey)) || 0,
    previous?.count || 0,
    previous?.pos >= TOT ? 1 : 0
   );
   if (k) {
    k.count = Math.max(k.count || 0, count);
    localStorage.setItem(KEY, JSON.stringify(k));
   } else {
    if (count) localStorage.setItem(historyKey, String(count));
    localStorage.removeItem(KEY);
   }
  } catch (e) {
   toast("تعذّر حفظ الختمة. تحقق من مساحة التخزين وأعد المحاولة");
   return false;
  }
  try {
   dispatchEvent(new Event("wird-khatma"));
  } catch (e) {}
  return true;
 }
 const dayIdx = () => {
  try {
   const L = prayerDay(0).L;
   return Math.floor(Date.UTC(L.y, L.m - 1, L.d) / 864e5);
  } catch (e) {
   return Math.floor((Date.now() + 3 * 3600e3) / 864e5);
  }
 };
 const curPage = () => {
  const v = parseInt(String(localStorage.getItem("wird-mushaf-page") || "").replace(/\D/g, ""), 10);
  return v >= 1 && v <= TOT ? v : 1;
 };
 function plan(k) {
  const d = Math.max(0, dayIdx() - k.d0),
   span = TOT - k.sp + 1;
  const endFor = i => Math.min(TOT, k.sp - 1 + Math.ceil((span * (i + 1)) / k.days));
  const target = endFor(Math.min(d, k.days - 1));
  const from = k.pos + 1,
   to = Math.max(from, target);
  return {
   d,
   dayNo: Math.min(d + 1, k.days),
   left: Math.max(0, k.days - d),
   target,
   from: Math.min(from, TOT),
   to: Math.min(to, TOT),
   pct: Math.round(((k.pos - k.sp + 1) / span) * 100),
   ahead: k.pos >= target,
   endFor,
   done: k.pos >= TOT
  };
 }
 window.__khatmaEvents = days => {
  const k = load();
  if (!k || k.pos >= TOT) return [];
  const out = [],
   p = plan(k),
   reminderPlan = { d0: k.d0, sp: k.sp, days: k.days, pos: k.pos };
  for (let i = 0; i < days; i++) {
   let d;
   try {
    d = prayerDay(i);
   } catch (e) {
    break;
   }
   const { t, L } = d,
    base = Date.UTC(L.y, L.m - 1, L.d);
   const di = Math.floor(base / 864e5) - k.d0;
   if (di < 0 || di >= k.days) continue;
   const end = p.endFor(di),
    from = k.pos + 1;
   if (from > TOT || from > end) continue;
   out.push({
    t: d.events.fajr + 45 * 60000,
    title: "وِرد الختمة اليوم",
    body: "من صفحة " + ar(from) + " إلى " + ar(Math.max(from, end)),
    tag: "khatma",
    plan: reminderPlan,
    url: "/#mushaf"
   });
   if (t.isha)
    out.push({
     t: d.events.isha + 30 * 60000,
     title: "باقي من وِرد الختمة",
     body:
      "لم تُتم وِرد اليوم بعد: " + ar(end - from + 1) + " صفحة، من صفحة " + ar(from) + " إلى " + ar(Math.max(from, end)),
     tag: "khatma-eve",
     plan: reminderPlan,
     url: "/#mushaf"
    });
  }
  return out;
 };
 const resync = () => {
  try {
   window.__wirdPush && __wirdPush.sync(true);
  } catch (e) {}
 };
 /* واجهة */
 function startSetup(value) {
  const old = load();
  if (old && old.pos < TOT) return true;
  const pages = { p1: 1, p2: 2, p4: 4 }[value] || 0;
  const days = pages ? TOT / pages : { d15: 15, d30: 30, d60: 60 }[value];
  if (!days || !save({ d0: dayIdx(), days, sp: 1, pos: 0, pages })) return false;
  resync();
  return true;
 }
 window.__khatma = { load, plan, TOT, startSetup };
 if ($("#khatma")) return;
 /* كارت الختمة: بيتعرض في كارت المصحف في الرئيسية (33-mushaf-card.js)، وبيتفتح في صفحة لوحده من شريط الأجزاء في صفحة المصحف */
 const box = document.createElement("div");
 box.id = "khatma";
 box.className = "kh";
 let khPage = null;
 window.__openKhatma = () => {
  if (khPage) return;
  const home = box.parentNode,
   from = document.activeElement;
  const pg = __wPage({
   title: "الختمة",
   sub: "وِرد يومي بالصفحات حتى تختم",
   cls: "kh-page",
   onClose: () => {
    khPage = null;
    const target = $("#quranCard") || home;
    if (target) {
     target.appendChild(box);
     render();
    }
   }
  });
  khPage = { close: pg.close, from };
  pg.body.appendChild(box);
  render();
 };
 /* edit: تغيير مدة الختمة الحالية (من غير ما يضيع اللي قريته) */
 let edit = false;
 const dLbl = n => ar(n) + " " + (n >= 3 && n <= 10 ? "أيام" : "يومًا");
 /* صفحة الختمة الكاملة: حلقة التقدّم، وِرد اليوم بالصفحات، والأجزاء الثلاثون (الستايل في css/21-mushaf-home.css) */
 const JZ = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482,
  502, 522, 542, 562, 582
 ];
 const juzOf = pg => {
  let j = 1;
  JZ.forEach((x, i) => {
   if (pg >= x) j = i + 1;
  });
  return j;
 };
 function full(k, p) {
  const d = Math.min(p.d, k.days - 1),
   prev = Math.min(k.pos, d === 0 ? k.sp - 1 : p.endFor(d - 1)),
   end = p.endFor(d),
   tot = Math.max(1, end - prev),
   rd = Math.max(0, Math.min(tot, k.pos - prev)),
   cj = juzOf(Math.min(TOT, k.pos + 1));
  const R = 46,
   C = 2 * Math.PI * R,
   off = C * (1 - Math.min(100, p.pct) / 100);
  const leaves =
   tot <= 40
    ? Array.from({ length: tot }, (_, i) => `<i class="${i < rd ? "r" : ""}"></i>`).join("")
    : `<span class="mh-kx-bar"><i style="width:${Math.round((rd / tot) * 100)}%"></i></span>`;
  box.innerHTML = `<div class="mh-kx">
 <div class="mh-kx-hero"><div class="mh-kx-ring"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="${R}" class="t"/><circle cx="55" cy="55" r="${R}" class="v" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg><b>${ar(p.pct)}٪</b><small>من الختمة</small></div>
  <div class="mh-kx-st"><div><small>اليوم</small><b>${ar(p.dayNo)} من ${ar(k.days)}</b></div><div><small>وصلت إلى</small><b>صفحة ${ar(Math.max(1, k.pos))}</b></div><div><small>${p.left > 0 ? "المتبقي" : "المدة"}</small><b>${p.left > 0 ? dLbl(p.left) : "انتهت"}</b></div></div></div>
 <div class="mh-kx-today"><div class="mh-kx-th"><b>${p.ahead ? "أنجزت وِرد اليوم ✓" : "وِرد اليوم"}</b><span>صفحة ${ar(prev + 1)} – ${ar(end)}</span></div>
  <div class="mh-kx-pages" aria-label="قرأت ${ar(rd)} من ${ar(tot)} صفحة">${leaves}</div>
  <small>${p.ahead ? "أنت متقدّم على الخطة، بارك الله فيك" : "قرأت " + ar(rd) + " من " + ar(tot) + " صفحة، والباقي " + ar(tot - rd)}</small>
  <button type="button" class="btn btn-primary mh-kx-go" data-k="read">${p.ahead ? "واصل القراءة" : "اقرأ وِرد اليوم"}</button></div>
 <div class="mh-kx-juz"><div class="mh-kx-th"><b>الأجزاء</b><span>الجزء ${ar(cj)}</span></div><div class="mh-kx-grid">${JZ.map(
  (x, i) => {
   const e = i < 29 ? JZ[i + 1] - 1 : TOT;
   return `<span class="${e <= k.pos ? "d" : i + 1 === cj ? "c" : ""}">${ar(i + 1)}</span>`;
  }
 ).join("")}</div></div>
 <div class="mh-kx-row">${p.ahead ? "" : `<button type="button" class="btn btn-ghost" data-k="mark">أتممت وِرد اليوم</button>`}<button type="button" class="btn btn-ghost" data-k="edit">تغيير المدة</button></div>
 <button type="button" class="mh-kx-stop" data-k="stop">إلغاء الختمة</button></div>`;
 }
 function render() {
  const k = load();
  if (!k || edit) {
   const cur = edit && k ? k.days : 30,
    from = edit && k ? k.pos + 1 : curPage();
   box.innerHTML = `<div class="kh-card kh-new"><div class="kh-top"><span class="kh-k">الختمة</span><strong>${edit ? "غيّر مدة الختمة" : "ابدأ ختمة جديدة"}</strong><small>${edit ? "اختر المدة الجديدة، وسنقسّم الباقي من المصحف عليها." : "اختر مدة الختمة بالأيام، فنقسّم لك المصحف وِردًا يوميًا بالصفحات وسجّل إنجازك بالضغط على «أتممت وِرد اليوم» بعد القراءة."}</small></div>
 <div class="kh-opts" role="radiogroup" aria-label="مدة الختمة">${[3, 7, 10, 15, 20, 30, 40, 60].map(n => `<button type="button" role="radio" aria-checked="${n === cur}" data-days="${n}">${dLbl(n)}<small>${ar(Math.ceil((TOT - (edit ? from : 1) + 1) / n))} ص/يوم</small></button>`).join("")}</div>
 <label class="kh-from kh-custom">مدة أخرى: <input type="number" id="khDays" min="1" max="365" inputmode="numeric" placeholder="${ar(cur)}"> يوم</label>
 <label class="kh-from"><input type="checkbox" id="khFromCur" ${edit ? "checked" : ""}> ${edit ? "أكمل من حيث وصلت في الختمة (صفحة " + ar(from) + ")" : "ابدأ من صفحتي الحالية (" + ar(from) + ") بدل الفاتحة"}</label>
 <div class="kh-act"><button type="button" class="btn btn-primary" id="khStart">${edit ? "احفظ المدة" : "ابدأ الختمة"}</button>${edit ? '<button type="button" class="btn btn-ghost" data-k="back">رجوع</button>' : ""}</div></div>`;
   return;
  }
  const p = plan(k);
  if (p.done) {
   box.innerHTML = `<div class="kh-card kh-done"><span class="kh-k">الختمة</span><strong>مبارك! أتممت ختم القرآن الكريم</strong><small>تقبّل الله منك. عدد ختماتك في وِرد: ${ar(k.count || 1)}</small><div class="kh-act"><button type="button" class="btn btn-primary" data-k="new">ختمة جديدة</button></div></div>`;
   return;
  }
  if (box.closest(".kh-page")) {
   full(k, p);
   return;
  }
  box.innerHTML = `<div class="kh-card"><div class="kh-row"><div><span class="kh-k">الختمة · اليوم ${ar(p.dayNo)} من ${ar(k.days)}</span><strong>${p.ahead ? "أنجزت وِرد اليوم ✓" : "وِرد اليوم: صفحة " + ar(p.from) + " – " + ar(p.to)}</strong><small>${p.ahead ? "أنت متقدّم على الخطة، بارك الله فيك" : "باقي " + ar(p.to - p.from + 1) + " صفحة لإتمام وِرد اليوم"}</small></div><div class="kh-ring" style="--p:${p.pct}"><span>${ar(p.pct)}٪</span></div></div>
 <div class="kh-bar"><i style="width:${p.pct}%"></i></div>
 <div class="kh-meta"><span>وصلت إلى صفحة ${ar(k.pos)}</span><span>${p.left > 0 ? "متبقٍ " + ar(p.left) + " يومًا" : "انتهت المدة — أكمل بإذن الله"}</span></div>
 <div class="kh-act"><button type="button" class="btn btn-primary" data-k="read">${p.ahead ? "واصل القراءة" : "اقرأ وِرد اليوم"}</button>${p.ahead ? "" : `<button type="button" class="btn btn-ghost" data-k="mark">أتممت وِرد اليوم</button>`}<button type="button" class="btn btn-ghost" data-k="edit">غيّر المدة</button><button type="button" class="btn btn-ghost kh-x" data-k="stop" aria-label="إلغاء الختمة">إلغاء</button></div></div>`;
 }
 box.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.days) {
   box.querySelector("#khDays").value = "";
   box.querySelectorAll("[data-days]").forEach(x => x.setAttribute("aria-checked", x === b));
   return;
  }
  if (b.id === "khStart") {
   const sel = box.querySelector('[data-days][aria-checked="true"]'),
    input = box.querySelector("#khDays"),
    old = load();
   const days = input.value ? Number(input.value) : sel ? Number(sel.dataset.days) : edit && old ? old.days : 30;
   if (input.validity?.badInput || !Number.isInteger(days) || days < 1 || days > 365) {
    toast("اختر عدد أيام صحيحًا من " + ar(1) + " إلى " + ar(365));
    return;
   }
   const fc = box.querySelector("#khFromCur").checked;
   const sp = edit && old ? (fc ? old.pos + 1 : 1) : fc ? curPage() : 1;
   const was = edit;
   if (!save({ d0: dayIdx(), days, sp, pos: sp - 1, count: (old && old.count) || 0 })) return;
   edit = false;
   render();
   resync();
   toast((was ? "تغيّرت المدة" : "بدأت الختمة") + " — وِرد يومي " + ar(Math.ceil((TOT - sp + 1) / days)) + " صفحة");
   return;
  }
  if (b.dataset.k === "edit") {
   edit = true;
   render();
   return;
  }
  if (b.dataset.k === "back") {
   edit = false;
   render();
   return;
  }
  const k = load();
  if (!k) return;
  const p = plan(k);
  if (b.dataset.k === "read") {
   const from = khPage?.from || b;
   khPage?.close();
   __openPage(Math.min(TOT, k.pos + 1), from);
  } else if (b.dataset.k === "mark") {
   k.pos = Math.max(k.pos, p.to);
   if (k.pos >= TOT) k.count = (k.count || 0) + 1;
   if (!save(k)) return;
   render();
   resync();
   toast("تقبّل الله");
  } else if (b.dataset.k === "stop") {
   (window.__wConfirm
    ? __wConfirm
    : function (m) {
       return Promise.resolve(confirm(m));
      })("إلغاء الختمة الحالية؟\nسيُحذف تقدّمك في هذه الختمة.", {
    ok: "إلغاء الختمة",
    cancel: "رجوع",
    danger: true
   }).then(y => {
    if (y && save(null)) {
     render();
     resync();
    }
   });
  } else if (b.dataset.k === "new" && save(null)) {
   render();
   resync();
  }
 });
 /* تتبّع حيّ بشرط القراءة: الصفحة تُحسب مقروءة لو قلبتَ إلى التي بعدها أو بقيتَ فيها مدة كافية، لا بمجرد فتحها */
 const DWELL = 25000;
 let dwellT = 0;
 function advance(to) {
  const k = load();
  if (!k || k.pos >= TOT || to !== k.pos + 1) return;
  const before = k.pos >= plan(k).target;
  k.pos = to;
  if (k.pos >= TOT) k.count = (k.count || 0) + 1;
  if (!save(k)) return;
  render();
  resync();
  if (!before && k.pos >= plan(k).target) toast("أتممت وِرد الختمة اليوم، تقبّل الله");
 }
 /* الصفحات المعروضة فعلًا الآن (واحدة أو اتنين بجنب بعض). الصفحة المصاحبة ما بتتحسبش إلا لو اترسمت */
 let shown = [];
 const credit = pages => {
  for (const p of pages) advance(p);
 };
 const sameView = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
 function trackDwell() {
  clearTimeout(dwellT);
  const pages = shown.slice(),
   next = (load()?.pos || 0) + 1;
  if (!pages.length || document.hidden || !pages.includes(next)) return;
  dwellT = setTimeout(() => {
   if (!document.hidden && sameView(shown, pages)) credit(pages);
  }, DWELL);
 }
 addEventListener("wird-mp-view", e => {
  const pages = (e.detail?.pages || [])
   .map(Number)
   .filter(n => Number.isInteger(n) && n >= 1 && n <= TOT)
   .sort((a, b) => a - b);
  /* لا تنسب للضغطة صفحة لم تكن ظاهرة وقتها. */
  const eligible = e.detail?.turnPages ?? shown;
  if (shown.length && pages.length && pages[0] === shown[shown.length - 1] + 1 && !document.hidden)
   credit(shown.filter(p => eligible.includes(p)));
  shown = pages;
  trackDwell();
 });
 addEventListener("wird-mp-leave", () => {
  shown = [];
  trackDwell();
 });
 document.addEventListener("visibilitychange", trackDwell);
 render();
 document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
 });
 __wOnView(() => {
  if (document.documentElement.dataset.view === "mushaf") render();
 });
 /* بلاطة المصحف في الرئيسية */
 const hp = $("#hpPage");
 const upd = (window.__khTile = () => {
  const k = load();
  if (hp && k && k.pos < TOT) hp.textContent = "الختمة " + ar(plan(k).pct) + "٪";
 });
 upd();
 __wEvery(30, upd);
})();
