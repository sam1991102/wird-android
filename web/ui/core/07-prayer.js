(() => {
 "use strict";
 /* قائمة مواقيت اليوم: أيقونة لكل صلاة، وحالة «الآن / القادمة». الكارت في 39-prayer-card.js والإعدادات في 40-prayer-page.js */
 const card = document.querySelector(".prayer-card");
 if (!card) return;
 card.classList.add("pc2");
 const list = document.getElementById("prayerList");
 const IC = {
  fajr: "M3 18h18M6 18a6 6 0 0 1 12 0M12 6V3M4.9 9.5 3.5 8M19.1 9.5 20.5 8",
  sunrise: "M3 18h18M7 18a5 5 0 0 1 10 0M12 9V4M9.5 6.5 12 4l2.5 2.5",
  dhuhr:
   "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  asr: "M12 10a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 4v2M5 7l1.4 1.4M19 7l-1.4 1.4M3 21h18",
  maghrib: "M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.5 12 9l2.5-2.5",
  isha: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"
 };
 const svg = d => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
 const eb = card.querySelector(".prayer-head .eyebrow");
 if (eb) eb.textContent = "الصلاة القادمة";
 const ORDER = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"],
  PR = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
 /* «الآن» = الصلاة اللي وقتها شغّال فعلًا: الفجر لحد الشروق، الظهر لحد العصر، العصر لحد المغرب، المغرب لحد العشاء، والعشاء لحد فجر بكرة. بين الشروق والظهر مفيش صلاة «الآن» */
 function cur() {
  if (typeof prayerCache === "undefined" || !prayerCache) return null;
  const t = prayerCache.t,
   now = localParts(P.tz, new Date()).h;
  if (now < t.fajr) return "isha";
  if (now < t.sunrise) return "fajr";
  if (now < t.dhuhr) return null;
  let c = "dhuhr";
  for (const k of ["asr", "maghrib", "isha"]) if (t[k] <= now) c = k;
  return c;
 }
 function decorate() {
  const c = cur();
  list.querySelectorAll("li").forEach((li, i) => {
   const k = ORDER[i];
   if (!k) return;
   if (!li.querySelector(".pl-ic")) {
    const s = document.createElement("span");
    s.className = "pl-ic";
    s.dataset.icon = k;
    s.innerHTML = svg(IC[k]);
    li.prepend(s);
    const st = document.createElement("em");
    st.className = "pl-st";
    li.append(st);
   }
   li.classList.toggle("cur", k === c);
   const st = li.querySelector(".pl-st"),
    nx = li.classList.contains("next"),
    tmr = nx && k === "fajr" && prayerCache && prayerCache.events.fajr <= Date.now(),
    v = k === "sunrise" ? "علامة وقت" : tmr ? "القادمة غدًا" : nx ? "القادمة" : k === c ? "الآن" : "";
   if (st.textContent !== v) st.textContent = v;
   /* بعد العشاء: الفجر القادم هو فجر بكرة، فنعرض ميعاده مش ميعاد فجر النهارده اللي عدّى */
   const sg = li.querySelector("strong");
   if (sg && k === "fajr") {
    if (tmr) {
     try {
      const w = fmtT(prayerDay(1).t.fajr);
      if (sg.textContent !== w) {
       if (!sg.dataset.t0) sg.dataset.t0 = sg.textContent;
       sg.textContent = w;
      }
     } catch (e) {}
    } else if (sg.dataset.t0) {
     sg.textContent = sg.dataset.t0;
     delete sg.dataset.t0;
    }
   }
   if (k === c) li.setAttribute("aria-current", "time");
   else li.removeAttribute("aria-current");
  });
 }
 new MutationObserver(decorate).observe(list, { childList: true });
 decorate();
 __wEverySec(function () {
  if (!document.hidden && document.documentElement.dataset.view === "prayer") decorate();
 });
})();
(() => {
 "use strict";
 const K = { lat: 21.4225, lng: 39.8262 },
  R = Math.PI / 180;
 const bearing = () => {
  const f1 = P.lat * R,
   f2 = K.lat * R,
   dl = (K.lng - P.lng) * R;
  return (
   (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) /
    R +
    360) %
   360
  );
 };
 const dist = () => {
  const dp = (K.lat - P.lat) * R,
   dl = (K.lng - P.lng) * R,
   a = Math.sin(dp / 2) ** 2 + Math.cos(P.lat * R) * Math.cos(K.lat * R) * Math.sin(dl / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(a)));
 };
 function dial() {
  let s =
   '<svg class="qx-svg" viewBox="0 0 300 300" aria-hidden="true"><defs><radialGradient id="qxg" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#123a2d"/><stop offset="1" stop-color="#0a241b"/></radialGradient></defs><circle cx="150" cy="150" r="146" fill="url(#qxg)" stroke="#f4ebd955" stroke-width="2"/><g class="qx-rose">';
  for (let i = 0; i < 360; i += 5) {
   const L = i % 30 === 0 ? 16 : i % 15 === 0 ? 10 : 6,
    w = i % 30 === 0 ? 2.5 : 1.2,
    a = i * R,
    x1 = 150 + Math.sin(a) * 136,
    y1 = 150 - Math.cos(a) * 136,
    x2 = 150 + Math.sin(a) * (136 - L),
    y2 = 150 - Math.cos(a) * (136 - L);
   s +=
    '<line x1="' +
    x1.toFixed(1) +
    '" y1="' +
    y1.toFixed(1) +
    '" x2="' +
    x2.toFixed(1) +
    '" y2="' +
    y2.toFixed(1) +
    '" stroke="#f4ebd9d0" stroke-width="' +
    w +
    '" stroke-linecap="round"/>';
  }
  [
   [0, "ش", "n"],
   [90, "ق", ""],
   [180, "ج", ""],
   [270, "غ", ""]
  ].forEach(([d, t, c]) => {
   const a = d * R,
    x = 150 + Math.sin(a) * 104,
    y = 150 - Math.cos(a) * 104;
   s +=
    '<text x="' +
    x.toFixed(1) +
    '" y="' +
    (y + 9).toFixed(1) +
    '" text-anchor="middle" class="qx-card qx-up ' +
    c +
    '" data-x="' +
    x.toFixed(1) +
    '" data-y="' +
    y.toFixed(1) +
    '">' +
    t +
    "</text>";
  });
  for (let d = 30; d < 360; d += 30) {
   if (d % 90 === 0) continue;
   const a = d * R,
    x = 150 + Math.sin(a) * 106,
    y = 150 - Math.cos(a) * 106;
   s +=
    '<text x="' +
    x.toFixed(1) +
    '" y="' +
    (y + 5).toFixed(1) +
    '" text-anchor="middle" class="qx-deg-l qx-up" data-x="' +
    x.toFixed(1) +
    '" data-y="' +
    y.toFixed(1) +
    '">' +
    d +
    "</text>";
  }
  s +=
   '<g class="qx-target"><line x1="150" y1="150" x2="150" y2="44" stroke="#f4ebd9" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7"/><g transform="translate(150 30)"><rect x="-15" y="-15" width="30" height="30" rx="4" fill="#1b1b1b" stroke="#f4ebd9" stroke-width="2"/><rect x="-15" y="-7" width="30" height="5" fill="#f4ebd9"/></g></g></g>';
  s +=
   '<circle cx="150" cy="150" r="7" fill="#f4ebd9"/><path class="qx-me" d="M150 2 l9 14 h-18z" fill="#ffffff"/></svg>';
  return s;
 }
 let ov,
  heading = null,
  state = "idle",
  hit = false,
  raf = 0,
  shown = 0,
  timer = 0,
  session = 0;
 function build() {
  ov = document.createElement("dialog");
  ov.className = "qx";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-labelledby", "qxT");
  ov.hidden = true;
  ov.innerHTML =
   '<header class="qx-top"><button type="button" class="r-btn qx-close" aria-label="إغلاق"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="qx-title"><strong id="qxT">اتجاه القبلة</strong><small class="qx-city"></small></div><span style="width:42px"></span></header>' +
   '<div class="qx-body"><div class="qx-state" aria-live="polite"></div><p class="qx-src" role="status"></p><button type="button" class="btn btn-gold qx-start">تفعيل البوصلة</button><div class="qx-wrap">' +
   dial() +
   '</div><div class="qx-num"><b class="qx-b"></b><span>درجة من الشمال</span></div><div class="qx-facts"><div><b class="qx-km"></b><span>إلى مكة المكرمة</span></div><div><b class="qx-hd">—</b><span>اتجاه هاتفك</span></div></div>' +
   '<p class="qx-tip"></p></div>';
  document.body.append(ov);
  ov.querySelector(".qx-close").onclick = close;
  ov.addEventListener("cancel", e => {
   e.preventDefault();
   close();
  });
  ov.querySelector(".qx-start").onclick = start;
 }
 /* حروف الاتجاهات والدرجات بتفضل واقفة (مش مقلوبة) مهما لفّ القرص: بنعاكس لفّة القرص عليها */
 function upright() {
  ov
   .querySelectorAll(".qx-up")
   .forEach(t =>
    t.setAttribute("transform", "rotate(" + shown.toFixed(2) + " " + t.dataset.x + " " + t.dataset.y + ")")
   );
 }
 function render() {
  const b = bearing(),
   rose = ov.querySelector(".qx-rose"),
   tgt = ov.querySelector(".qx-target"),
   src = ov.querySelector(".qx-src");
  ov.querySelector(".qx-b").textContent = Math.round(b) + "°";
  ov.querySelector(".qx-km").textContent = dist().toLocaleString("en") + " كم";
  ov.querySelector(".qx-city").textContent = "اتجاه القبلة من " + P.name;
  tgt.setAttribute("transform", "rotate(" + b.toFixed(1) + " 150 150)");
  const st = ov.querySelector(".qx-state"),
   tip = ov.querySelector(".qx-tip");
  const touch = matchMedia("(pointer:coarse)").matches;
  const failed = state === "denied" || state === "unavailable",
   waiting = state === "waiting";
  ov.querySelector(".qx-start").hidden = !touch || waiting || heading != null;
  if (heading == null) {
   shown = 0;
   rose.setAttribute("transform", "");
   upright();
   ov.classList.remove("ok");
   ov.querySelector(".qx-hd").textContent = "—";
   src.textContent = failed
    ? "حساس الاتجاه غير متاح"
    : waiting
      ? "جارٍ قراءة حساس الهاتف…"
      : "الاتجاه محسوب من موقعك المختار · " + Math.round(b) + "° من الشمال";
   src.dataset.m = waiting ? "wait" : "calc";
   st.textContent =
    state === "denied"
     ? "لم يُسمح باستخدام البوصلة"
     : failed
       ? "البوصلة غير متاحة"
       : waiting
         ? "ثبّت الهاتف أفقيًا"
         : touch
           ? "البوصلة غير مفعّلة"
           : "اتجاه الكعبة";
   tip.textContent =
    state === "denied"
     ? "اسمح باستخدام حساس الاتجاه من إعدادات المتصفح ثم أعد المحاولة."
     : failed || !touch
       ? "استخدم الدرجة الموضحة مع بوصلة مضبوطة على الشمال الجغرافي."
       : waiting
         ? "بانتظار قراءة الاتجاه."
         : "فعّل البوصلة ليدور القرص مع هاتفك.";
   return;
  }
  shown = heading;
  rose.setAttribute("transform", "rotate(" + (-shown).toFixed(2) + " 150 150)");
  upright();
  src.textContent = "البوصلة شغّالة بحساس هاتفك";
  src.dataset.m = "sensor";
  ov.querySelector(".qx-hd").textContent = Math.round(heading) + "°";
  const diff = ((b - heading + 540) % 360) - 180,
   ok = Math.abs(diff) < 5;
  ov.classList.toggle("ok", ok);
  st.textContent = ok
   ? "أنت باتجاه القبلة"
   : Math.abs(diff) < 25
     ? diff > 0
       ? "قليلًا إلى اليمين"
       : "قليلًا إلى اليسار"
     : diff > 0
       ? "استدر إلى اليمين"
       : "استدر إلى اليسار";
  tip.textContent = ok ? "ثبّت الهاتف على هذا الاتجاه." : "أدر جسمك حتى تصبح الكعبة تحت المؤشر الأبيض أعلى القرص.";
  if (ok && !hit) {
   hit = true;
   navigator.vibrate && navigator.vibrate([20, 40, 20]);
  }
  if (!ok) hit = false;
 }
 function stop() {
  session++;
  clearTimeout(timer);
  cancelAnimationFrame(raf);
  raf = 0;
  removeEventListener("deviceorientationabsolute", onOri);
  removeEventListener("deviceorientation", onOri);
  heading = null;
  hit = false;
  state = "idle";
 }
 function onOri(e) {
  const h =
   Number.isFinite(e.webkitCompassHeading) && e.webkitCompassHeading >= 0
    ? e.webkitCompassHeading
    : e.absolute && Number.isFinite(e.alpha)
      ? 360 - e.alpha
      : null;
  if (h == null) return;
  clearTimeout(timer);
  heading = (h + (screen.orientation ? screen.orientation.angle : 0) + 360) % 360;
  if (!raf)
   raf = requestAnimationFrame(() => {
    raf = 0;
    render();
   });
 }
 async function start() {
  stop();
  const id = session;
  state = "waiting";
  render();
  try {
   if (
    typeof DeviceOrientationEvent !== "undefined" &&
    typeof DeviceOrientationEvent.requestPermission === "function"
   ) {
    const permission = await DeviceOrientationEvent.requestPermission();
    if (id !== session) return;
    if (permission !== "granted") {
     state = "denied";
     render();
     return;
    }
   }
  } catch (e) {
   if (id === session) {
    state = "unavailable";
    render();
   }
   return;
  }
  addEventListener("deviceorientationabsolute", onOri);
  addEventListener("deviceorientation", onOri);
  timer = setTimeout(() => {
   stop();
   state = "unavailable";
   render();
  }, 3500);
 }
 let lastF;
 function open() {
  if (ov && !ov.hidden) return;
  lastF = document.activeElement;
  if (!ov) build();
  ov.hidden = false;
  ov.showModal();
  document.documentElement.classList.add("reader-open");
  render();
  ov.querySelector(".qx-body").scrollTop = 0;
  ov.querySelector(".qx-close").focus();
 }
 function close() {
  stop();
  ov.close();
  ov.hidden = true;
  document.documentElement.classList.remove("reader-open");
  lastF && lastF.focus && lastF.focus();
 }
 window.__openQibla = open;
})();
(() => {
 "use strict";
 if (
  (() => {
   try {
    return localStorage.getItem("wird-digits") === "latin";
   } catch (e) {
    return false;
   }
  })()
 )
  return;
 const MAP = "٠١٢٣٤٥٦٧٨٩",
  SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|NOSCRIPT|CODE)$/;
 const cv = s => s.replace(/[0-9]/g, d => MAP[d]);
 function walk(root) {
  if (root.nodeType === 3) {
   fix(root);
   return;
  }
  if (root.nodeType !== 1 || SKIP.test(root.nodeName) || (root.closest && root.closest("[data-latin]"))) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
   acceptNode: n => {
    const p = n.parentElement;
    return !p || SKIP.test(p.nodeName) || p.closest("[data-latin]") ? 2 : 1;
   }
  });
  let n;
  while ((n = w.nextNode())) fix(n);
 }
 function fix(n) {
  const v = n.nodeValue;
  if (v && /[0-9]/.test(v)) {
   const p = n.parentElement;
   if (p && (SKIP.test(p.nodeName) || p.closest("[data-latin]"))) return;
   n.nodeValue = cv(v);
  }
 }
 walk(document.body);
 new MutationObserver(ms => {
  for (const m of ms) {
   if (m.type === "characterData") fix(m.target);
   else m.addedNodes.forEach(walk);
  }
 }).observe(document.body, { subtree: true, childList: true, characterData: true });
 document.title = cv(document.title);
})();
