(() => {
 "use strict";
 /* v62 — الأذان والإشعارات */
 const KEY = "BBryBL4-vPUiJfuOZGWBXOEawUBZ6TJfXuEiEyRJ3i-CgfbN7OS_iTfYA_EQgf-EZls4kx4xYiMGbHJe0bYyddU";
 const ADHANS = { none: { n: "بدون صوت", u: "" } };
 window.__ADHANS = ADHANS;
 const PR = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
 const DEF = {
  on: false,
  pr: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 },
  pre: 0,
  morning: 1,
  evening: 1,
  kahf: 1,
  sleep: 0,
  sound: "none",
  inapp: 1,
  last: 0,
  sig: ""
 };
 const ar = __ar;
 const load = () => {
  try {
   const o = Object.assign({}, DEF, JSON.parse(localStorage.getItem("wird-push") || "{}"));
   if (/^(a\d|t\d|e\d|u\d)$/.test(o.sound || "")) o.sound = "none";
   return o;
  } catch (e) {
   return { ...DEF };
  }
 };
 const save = s => {
  try {
   localStorage.setItem("wird-push", JSON.stringify(s));
  } catch (e) {
   window.__wReport("save adhan settings", e);
  }
 };
 let S = load();
 const isIOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
 const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
 const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
 const u8 = s => {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const b = atob(s);
  return Uint8Array.from(b, c => c.charCodeAt(0));
 };
 const PN = (k, fri) => (k === "dhuhr" && fri ? "الجمعة" : typeof PNAMES !== "undefined" ? PNAMES[k] : k);
 /* قالب النص: {n} اسم الصلاة و{t} الساعة. الأندرويد بيعبّيه من وقت الصلاة (at) لما بيمدّ المواعيد من غير ما يتفتح التطبيق */
 const AR = () => /[٠-٩]/.test(fmt(13.5));
 const TPL = (n, t, b, at, ar) => ({ n, t, b, at, ar: !!ar });
 const fmt = h => {
  try {
   return fmtT(h);
  } catch (e) {
   const m = Math.round(h * 60);
   return ar((Math.floor(m / 60) % 24) + ":" + String(m % 60).padStart(2, "0"));
  }
 };

 /* ---- جدول الأحداث للأيام القادمة ---- */
 function buildEvents(days = 21) {
  const ev = [],
   now = Date.now();
  const city =
   typeof P === "undefined"
    ? ""
    : String(P.name || "")
       .trim()
       .replace(/\s+/g, " ")
       .slice(0, 80);
  for (let k = 0; k < days; k++) {
   let d;
   try {
    d = prayerDay(k);
   } catch (e) {
    break;
   }
   const { t, L, isFri, events, at } = d,
    base = Date.UTC(L.y, L.m - 1, L.d);
   for (const p of PR) {
    if (!S.pr[p] || !isFinite(t[p])) continue;
    const name = PN(p, isFri);
    var C = (S.cfg && S.cfg[p]) || {},
     PRE = C.pre != null ? +C.pre : +S.pre || 0,
     IQ = +C.iq || 0;
    if (PRE > 0)
     ev.push({
      t: events[p] - PRE * 60e3,
      title: "اقترب وقت " + name,
      body: "بعد " + ar(PRE) + " دقائق — " + fmt(t[p]),
      tag: "pre-" + p,
      url: "/#prayer",
      tpl: TPL(p, "اقترب وقت {n}", "بعد " + ar(PRE) + " دقائق — {t}", events[p], AR())
     });
    ev.push({
     t: events[p],
     title: "أذان " + name,
     body: ar(fmt(t[p])) + (city ? " • " + city : "") + "\n" + (p === "fajr" ? "الصلاة خير من النوم" : "حيّ على الصلاة"),
     tag: "adhan-" + p,
     url: "/?adhan=" + p + "#prayer",
     tpl: TPL(
      p,
      "أذان {n}",
      "{t}" + (city ? " • " + city : "") + "\n" + (p === "fajr" ? "الصلاة خير من النوم" : "حيّ على الصلاة"),
      events[p],
      AR()
     )
    });
    if (IQ > 0)
     ev.push({
      t: events[p] + Math.max(0, IQ - 5) * 60e3,
      title: "إقامة صلاة " + name + (IQ > 5 ? " بعد ٥ دقائق" : ""),
      body: "الإقامة " + fmt(t[p] + IQ / 60) + " — استعدّ للصلاة",
      tag: "iq-" + p,
      url: "/#prayer",
      tpl: TPL(
       p,
       "إقامة صلاة {n}" + (IQ > 5 ? " بعد ٥ دقائق" : ""),
       "الإقامة {t} — استعدّ للصلاة",
       events[p] + IQ * 60e3,
       AR()
      )
     });
   }
   if (S.sunrise && isFinite(t.sunrise))
    ev.push({
     t: events.sunrise - 15 * 60e3,
     title: "الشروق بعد ١٥ دقيقة",
     body: "أدرك صلاة الفجر قبل خروج وقتها — " + fmt(t.sunrise),
     tag: "sunrise",
     url: "/#prayer"
    });
   if (S.duha && isFinite(t.sunrise) && isFinite(t.dhuhr))
    ev.push({
     t: at((t.sunrise + t.dhuhr) / 2),
     title: "صلاة الضحى",
     body: "صلاة الأوّابين، ولو ركعتين",
     tag: "duha",
     url: "/#prayer"
    });
   if (S.lastthird && isFinite(t.maghrib) && isFinite(t.fajr)) {
    const ln = t.fajr + 24 - t.maghrib,
     h3 = t.maghrib + (ln * 2) / 3;
    ev.push({
     t: at(h3),
     title: "الثلث الأخير من الليل",
     body: "ينزل ربنا إلى السماء الدنيا: هل من داعٍ فأستجيب له؟",
     tag: "third",
     url: "/"
    });
   }
   if (S.white && isFinite(t.isha)) {
    try {
     const hd = +new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric" })
      .format(new Date(base + 36 * 3600e3))
      .replace(/\D/g, "");
     if (hd >= 13 && hd <= 15)
      ev.push({
       t: events.isha + 60 * 60e3,
       title: "غدًا من الأيام البيض",
       body: "صيام ثلاثة أيام من كل شهر كصيام الدهر — انوِ الصيام",
       tag: "white",
       url: "/"
      });
    } catch (e) {}
   }
   if (S.morning && isFinite(t.sunrise))
    ev.push({
     t: events.sunrise - 35 * 60e3,
     title: "أذكار الصباح",
     body: "ابدأ يومك بذكر الله",
     tag: "morning",
     url: "/morning"
    });
   if (S.evening && isFinite(t.asr))
    ev.push({
     t: events.asr + 40 * 60e3,
     title: "أذكار المساء",
     body: "حصّن مساءك بأذكار المساء",
     tag: "evening",
     url: "/evening"
    });
   if (S.sleep && isFinite(t.isha))
    ev.push({
     t: events.isha + 150 * 60e3,
     title: "أذكار النوم",
     body: "لا تنم قبل أذكار النوم",
     tag: "sleep",
     url: "/sleep"
    });
   if (S.kahf && isFri)
    ev.push({ t: at(10), title: "سورة الكهف", body: "يوم الجمعة — نور ما بين الجمعتين", tag: "kahf", url: "/#mushaf" });
  }
  try {
   if (window.__khatmaEvents) ev.push(...window.__khatmaEvents(days));
  } catch (x) {
   window.__wReport("khatma reminders", x);
  }
  try {
   if (window.__dhikrEvents) ev.push(...window.__dhikrEvents(days));
  } catch (x) {
   window.__wReport("dhikr reminders", x);
  }
  try {
   if (window.__hijriEvents) ev.push(...window.__hijriEvents(days));
  } catch (x) {
   window.__wReport("hijri reminders", x);
  }
  try {
   if (window.__alarmEvents) ev.push(...window.__alarmEvents(days));
  } catch (x) {
   window.__wReport("fajr alarm reminders", x);
  }
  const out = ev.filter(e => e.t > now + 30e3).sort((a, b) => a.t - b.t);
  if (out.length) {
   const last = out[out.length - 1].t;
   out.push({ t: last + 6 * 3600e3, title: "وِرد", body: "افتح وِرد لتحديث مواقيت التنبيهات", tag: "refresh", url: "/" });
  }
  return out.slice(0, 380);
 }
 const prayerSignature = () =>
  typeof P === "undefined"
   ? null
   : [
      P.lat,
      P.lng,
      P.method,
      P.asr,
      P.tz,
      ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"].map(key => +P.adj?.[key] || 0)
     ];
 function alarmSettings() {
  try {
   return JSON.parse(localStorage.getItem("wird-alarm") || "{}") || {};
  } catch (e) {
   return {};
  }
 }
 const sigNow = () =>
  JSON.stringify([S.pr, S.pre, S.morning, S.evening, S.kahf, S.sleep, alarmSettings(), prayerSignature()]);

 async function getSub(create) {
  /* التطبيق: الاشتراك محلي، من غير ما نستنى الـservice worker (ممكن ما يكونش جاهز من غير نت) */
  if (window.__WIRD_NATIVE && window.__wirdNative && __wirdNative.sub)
   return create || Notification.permission === "granted" ? __wirdNative.sub : null;
  const reg = await Promise.race([
   navigator.serviceWorker.ready,
   new Promise((_, j) => setTimeout(() => j(new Error("sw")), 15000))
  ]);
  let sub = await reg.pushManager.getSubscription();
  if (!sub && create) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(KEY) });
  return sub;
 }
 let syncQueue = Promise.resolve();
 function sync(force, alarmOnly = false) {
  const next = syncQueue.then(() => syncNow(force, alarmOnly));
  syncQueue = next.catch(() => {});
  return next;
 }
 async function syncNow(force, alarmOnly) {
  if (!S.on || !supported || Notification.permission !== "granted") return;
  if (!force && S.sig === sigNow() && Date.now() - S.last < 12 * 3600e3) return;
  const sub = await getSub(true);
  if (!sub || !S.on) return;
  const sig = sigNow();
  if (!force && S.sig === sig && Date.now() - S.last < 12 * 3600e3) return;
  const alarm = alarmSettings();
  const events = buildEvents();
  if (
   alarm.on &&
   (!events.some(e => e.tag === "alarm-fajr") || (alarm.after > 0 && !events.some(e => e.tag === "alarm-fajr2")))
  )
   return false;
  const r = await fetch("/api/push/sync", {
   method: "POST",
   headers: { "content-type": "application/json" },
   body: JSON.stringify({ sub: sub.toJSON(), events })
  });
  if (!r.ok) return false;
  const receipt = await r.json();
  const selected = PR.filter(key => S.pr[key]);
  const scheduled =
   receipt.ok &&
   selected.length > 0 &&
   (window.__WIRD_NATIVE
    ? selected.every(key => receipt.prayers?.includes(key))
    : receipt.n === events.length && selected.every(key => events.some(e => e.tag === "adhan-" + key)));
  const alarms = events.filter(e => e.tag.startsWith("alarm-"));
  const alarmsConfirmed =
   receipt.ok &&
   (window.__WIRD_NATIVE ? alarms.every(e => receipt.alarms?.includes(e.tag.slice(6))) : receipt.n === events.length);
  if (alarmsConfirmed && (scheduled || !selected.length)) {
   S.last = Date.now();
   S.sig = sig;
   save(S);
  }
  return alarmOnly ? !!alarmsConfirmed : !!scheduled;
 }
 async function enable() {
  if (!supported) throw new Error(isIOS && !standalone ? "ios" : "unsupported");
  const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (perm !== "granted") throw new Error("denied");
  await syncQueue;
  S.on = true;
  save(S);
  await sync(true);
 }
 function disable() {
  const next = syncQueue.then(async () => {
   const sub = window.__WIRD_NATIVE ? window.__wirdNative.sub : await getSub(false);
   if (sub) {
    const response = await fetch("/api/push/remove", {
     method: "POST",
     headers: { "content-type": "application/json" },
     body: JSON.stringify({ endpoint: sub.endpoint })
    });
    if (!response.ok || !(await response.json()).ok) throw new Error("remove failed");
    await sub.unsubscribe();
   }
   S.on = false;
   S.last = 0;
   S.sig = "";
   save(S);
  });
  syncQueue = next.catch(() => {});
  return next;
 }
 async function test() {
  try {
   if (window.__WIRD_NATIVE) {
    await window.Capacitor.Plugins.WirdAdhan.testNotification();
    return "أُرسل الإشعار التجريبي";
   }
   await sync(true);
   const sub = await getSub(false);
   if (!sub) return "تعذّر الإرسال";
   const r = await fetch("/api/push/test", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ endpoint: sub.endpoint })
   }).then(r => r.json());
   return r.ok ? "أُرسل التنبيه — سيصلك خلال ثوانٍ" : "تعذّر الإرسال";
  } catch (err) {
   return "تعذّر إرسال الإشعار";
  }
 }
 window.__wirdPush = { test, sync, enable, disable, buildEvents, state: () => S };

 /* ---- الأذان داخل التطبيق ---- */
 let audio = null,
  adhanBox = null;
 let lockY = 0;
 function lockScroll() {
  if (document.documentElement.classList.contains("adhan-open")) return;
  lockY = scrollY;
  const b = document.body.style;
  b.position = "fixed";
  b.top = -lockY + "px";
  b.left = "0";
  b.right = "0";
  b.width = "100%";
  document.documentElement.classList.add("adhan-open");
 }
 function unlockScroll() {
  if (!document.documentElement.classList.contains("adhan-open")) return;
  const b = document.body.style;
  b.position = b.top = b.left = b.right = b.width = "";
  document.documentElement.classList.remove("adhan-open");
  scrollTo({ top: lockY, behavior: "instant" });
 }
 function stopAdhan() {
  if (audio) {
   audio.pause();
   audio.currentTime = 0;
  }
  adhanBox && adhanBox.remove();
  adhanBox = null;
 }
 // A native alarm owns playback, including when Android resumes a paused WebView.
 window.addEventListener("wird-native-alarm", () => {
  stopAdhan();
  // Drop the media source so WebView cannot restart its audio track on resume.
  if (audio) {
   audio.removeAttribute("src");
   audio.load();
   audio = null;
  }
 });
 function showAdhan(p, autoplay) {
  if (window.__WIRD_NATIVE && document.querySelector(".al-ov")) return;
  stopAdhan();
  const fri = (() => {
   try {
    return prayerDay(0).isFri;
   } catch (e) {
    return false;
   }
  })();
  adhanBox = document.createElement("div");
  adhanBox.className = "adhan-ov";
  adhanBox.setAttribute("role", "dialog");
  adhanBox.setAttribute("aria-label", "الأذان");
  adhanBox.innerHTML = `<div class="adhan-card"><div class="adhan-arch"><p class="adhan-k">حان الآن وقت صلاة</p><h2>${PN(p, fri)}</h2><p class="adhan-at"><b></b><span></span></p></div><p class="adhan-sub">${p === "fajr" ? "الصلاة خير من النوم" : "حيّ على الصلاة، حيّ على الفلاح"}</p><div class="adhan-act"><button type="button" class="btn btn-primary" data-ad="play">تشغيل الأذان</button><button type="button" class="btn btn-ghost" data-ad="x" aria-label="إغلاق">إغلاق</button></div><p class="adhan-dua">بعد الأذان: اللهم ربّ هذه الدعوة التامة، والصلاة القائمة، آتِ محمدًا الوسيلة والفضيلة، وابعثه مقامًا محمودًا الذي وعدته</p></div>`;
  __wName.prayer(adhanBox.querySelector("h2"), PN(p, fri));
  try {
   adhanBox.querySelector(".adhan-at b").textContent = ar(fmt(prayerDay(0).t[p]));
   adhanBox.querySelector(".adhan-at span").textContent = P.name || "";
  } catch (e) {}
  document.body.appendChild(adhanBox);
  adhanBox.addEventListener(
   "touchmove",
   e => {
    if (!e.target.closest(".adhan-card")) e.preventDefault();
   },
   { passive: false }
  );
  const pb = adhanBox.querySelector('[data-ad="play"]');
  const SND = (S.cfg && S.cfg[p] && S.cfg[p].sound) || S.sound;
  const src = (window.__adhanFor && __adhanFor(p, SND)) || (ADHANS[SND] || ADHANS.none).u;
  if (!src) pb.hidden = true;
  const play = () => {
   if (!src) return;
   if (!audio) audio = new Audio();
   if (audio.src !== src) audio.src = src;
   audio
    .play()
    .then(() => {
     pb.textContent = "إيقاف الأذان";
     pb.dataset.ad = "stop";
    })
    .catch(() => {
     pb.textContent = "تشغيل الأذان";
     pb.dataset.ad = "play";
    });
  };
  adhanBox.addEventListener("click", e => {
   const b = e.target.closest("[data-ad]");
   if (!b) return;
   const a = b.dataset.ad;
   if (a === "x") stopAdhan();
   else if (a === "stop") {
    audio && audio.pause();
    b.textContent = "تشغيل الأذان";
    b.dataset.ad = "play";
   } else play();
  });
  if (autoplay) play();
 }
 window.__wirdAdhan = showAdhan;
 let lastFired = "";
 function tick() {
  if (!S.inapp || document.hidden) return;
  let d;
  try {
   d = prayerDay(0);
  } catch (e) {
   return;
  }
  const { t, L } = d;
  for (const p of PR) {
   if (!S.pr[p]) continue;
   const diff = (L.h - t[p]) * 60;
   const key = L.y + "-" + L.m + "-" + L.d + "-" + p;
   if (diff >= 0 && diff < 1.2 && lastFired !== key) {
    lastFired = key;
    // Android owns automatic playback and may have silenced this prayer for a call.
    showAdhan(p, !window.__WIRD_NATIVE);
    break;
   }
  }
 }
 __wEvery(15, tick);
 /* فتح من إشعار الأذان */
 const qp = new URLSearchParams(location.search).get("adhan");
 if (qp && PR.includes(qp)) {
  setTimeout(() => showAdhan(qp, false), 600);
  try {
   history.replaceState(history.state, "", location.pathname + location.hash);
  } catch (e) {}
 }
 navigator.serviceWorker &&
  navigator.serviceWorker.addEventListener("message", e => {
   if (e.data && e.data.type === "adhan" && PR.includes(e.data.p)) showAdhan(e.data.p, false);
  });

 /* ---- واجهة الإعدادات ---- */
 const html = () => `<section class="st-sec" id="st-adhan"><h2>الأذان</h2>
<div id="azReady"></div>
<div class="az-more" id="azMore">
<div class="st-row az-sound-row"><div class="st-l"><label for="azSound"><strong>صوت الأذان</strong></label><small id="azSoundHelp">${window.__WIRD_NATIVE ? "يستخدم وِرد الصوت المختار عند دخول وقت الصلاة، حتى والتطبيق في الخلفية إذا سمح أندرويد." : "يُشغَّل الصوت داخل وِرد أو عند فتح التنبيه."}</small></div><div class="st-c az-snd"><select id="azSound" aria-describedby="azSoundHelp">${Object.entries(
  ADHANS
 )
  .map(([k, v]) => `<option value="${k}" ${S.sound === k ? "selected" : ""}>${v.n}</option>`)
  .join("")}</select><button type="button" class="btn btn-ghost btn-sm" id="azPrev">استمع</button></div></div>
<div class="st-row"><div class="st-l"><strong>الأذان داخل التطبيق</strong></div><div class="st-c"><label class="az-chip"><input type="checkbox" data-o="inapp" ${S.inapp ? "checked" : ""}><span>شاشة الأذان عند دخول الوقت</span></label></div></div>
<div class="st-row"><div class="st-l"><strong>اختبار الإشعار</strong><small id="azTestHelp">${window.__WIRD_NATIVE ? "جرّب ظهور الإشعار على جهازك من غير تشغيل صوت الأذان." : "أرسل إشعارًا لتجرّب ظهوره على جهازك."}</small></div><div class="st-c"><button type="button" class="btn btn-ghost btn-sm" id="azTest" aria-describedby="azTestHelp">إرسال إشعار تجريبي</button></div></div>
</div></section>`;
 function paint(sec) {
  /* الحالة والتفعيل والخطوات الناقصة كلها في بطاقة «جاهزية الأذان» (43-ready.js) — نفس قائمة معالج الإعداد */
  const rd = sec.querySelector("#azReady");
  if (rd && window.__wirdReady && !rd.dataset.rdyOn)
   __wirdReady.card(rd, { off: true, onUpdate: () => updateTest(sec) });
  updateTest(sec);
 }
 function updateTest(sec) {
  const ok = window.__WIRD_NATIVE
   ? window.__wirdReady?.canNotify()
   : S.on && supported && Notification.permission === "granted";
  sec.querySelector("#azTest").disabled = !ok;
 }
 function updateSound(sec) {
  const select = sec.querySelector("#azSound");
  if (ADHANS[S.sound] && Array.from(select.options).some(option => option.value === S.sound)) select.value = S.sound;
  sec.querySelector("#azPrev").disabled = !ADHANS[select.value]?.u;
 }
 window.addEventListener("wird-adhan-sounds", () => {
  const sec = document.getElementById("st-adhan");
  if (sec) updateSound(sec);
 });
 const repaint = () => {
  const sec = document.getElementById("st-adhan");
  sec && paint(sec);
 };
 window.__wirdReady && __wirdReady.on(repaint);
 function inject() {
  const ov = document.querySelector(".st");
  if (!ov || document.getElementById("st-adhan")) return; /* ممكن يكون منقول لصفحته، فالفحص على الصفحة كلها */
  const body = ov.querySelector(".st-body");
  if (!body) return;
  body.insertAdjacentHTML("afterbegin", html());
  const sec = body.querySelector("#st-adhan");
  paint(sec);
  updateSound(sec);
  const changed = () => {
   save(S);
   if (S.on) window.__wTry("adhan sync", () => sync(true));
  };
  sec.addEventListener("change", e => {
   const el = e.target;
   if (el.dataset.o) {
    S[el.dataset.o] = el.checked ? 1 : 0;
    changed();
   } else if (el.id === "azSound") {
    S.sound = el.value;
    changed();
    updateSound(sec);
   }
  });
  sec.addEventListener("click", async e => {
   const b = e.target.closest("button");
   if (!b) return;
   if (b.id === "azTest") {
    b.disabled = true;
    try {
     toast(await test());
    } finally {
     updateTest(sec);
    }
   }
   if (b.id === "azPrev") {
    const k = (document.getElementById("azSound") || {}).value || S.sound,
     src = (ADHANS[k] || {}).u;
    if (!src) {
     toast("اختر صوتًا أولًا");
     return;
    }
    if (!window.__pv) {
     const p = (window.__pv = new Audio());
     p.preload = "auto";
     p.addEventListener("playing", () => {
      const x = document.getElementById("azPrev");
      if (x) {
       x.textContent = "إيقاف";
       x.disabled = false;
      }
     });
     p.addEventListener("waiting", () => {
      const x = document.getElementById("azPrev");
      if (x && !p.paused) x.textContent = "جارٍ التحميل…";
     });
     const rs = () => {
      const x = document.getElementById("azPrev");
      if (x) {
       x.textContent = "استمع";
       x.disabled = false;
      }
     };
     p.addEventListener("pause", rs);
     p.addEventListener("ended", rs);
     p.addEventListener("error", () => {
      rs();
      toast("تعذّر التشغيل، تأكد من الاتصال بالإنترنت");
     });
    }
    const p = window.__pv;
    if (!p.paused && p.dataset.k === k) {
     p.pause();
     return;
    }
    p.pause();
    p.dataset.k = k;
    p.src = src;
    b.textContent = "جارٍ التحميل…";
    p.play().catch(e => {
     if (e && e.name !== "AbortError") {
      b.textContent = "استمع";
      toast("تعذّر التشغيل");
     }
    });
   }
  });
 }
 inject();
 document.addEventListener("wird-settings-ready", inject);

 /* مزامنة تلقائية عند الفتح وتغيّر المدينة/الطريقة */
 const kick = () => {
  window.__wTry("adhan sync", () => sync(false));
 };
 setTimeout(kick, 4000);
 document.addEventListener("visibilitychange", () => {
  if (!document.hidden) kick();
 });
 let prayerSyncTimer;
 window.addEventListener("wird-prayer", () => {
  clearTimeout(prayerSyncTimer);
  prayerSyncTimer = setTimeout(kick, 400);
 });
})();

(() => {
 const R = document.documentElement;
 new MutationObserver(() => {
  if (R.dataset.view !== "tasbih") {
   const b = document.getElementById("fullBtn");
   if (b && b.getAttribute("aria-pressed") === "true") b.click();
  }
 }).observe(R, { attributes: true, attributeFilter: ["data-view"] });
})();

(() => {
 "use strict";
 const $ = s => document.querySelector(s);
 const openAdhanSettings = () => {
  window.__openSettingsPage && __openSettingsPage("st-adhan");
 };
 window.__openAdhanSettings = openAdhanSettings;
 /* بطاقة «جاهزية الأذان» في تبويب المواقيت: تظهر بس لو الأذان متوقف أو فيه خطوة ناقصة */
 const pc = $("#prayer .prayer-card");
 if (pc && !$("#prayer .rdy-card") && window.__wirdReady) {
  const c = document.createElement("div");
  pc.append(c);
  __wirdReady.card(c, { hideOk: true });
 }
 /* زر "ذكّرني يوميًا" في الرئيسية يفتح التنبيهات الحديثة */
 const rb = $("#remind .remind-open");
 if (rb) {
  rb.childNodes.forEach(n => {
   if (n.nodeType === 3 && /ذكّرني/.test(n.textContent)) n.textContent = " تنبيهات الأذان والأذكار";
  });
  rb.addEventListener(
   "click",
   e => {
    e.stopImmediatePropagation();
    e.preventDefault();
    openAdhanSettings();
   },
   true
  );
 }
 /* روابط داخلية (#library ...) على الكمبيوتر تفتح التبويب الصحيح */
 document.addEventListener(
  "click",
  e => {
   const a = e.target.closest('a[href^="#"]');
   if (!a || a.closest(".nav5")) return;
   const id = a.getAttribute("href").slice(1);
   const t = id && document.getElementById(id);
   const s = t && t.closest("main>section[data-v]");
   if (s && s.dataset.v !== document.documentElement.dataset.view && window.__wirdGo) {
    e.preventDefault();
    __wirdGo(s.dataset.v);
   }
  },
  true
 );
})();
