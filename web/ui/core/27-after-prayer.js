(function () {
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
   } catch (e) {
    window.__wReport("save " + k, e);
   }
  };
 function T(m) {
  window.toast && toast(m);
 }
 /* ========== ١) أذكار بعد الصلاة ========== */
 var AP = function () {
  return Object.assign({ on: false, min: 10 }, J("wird-after", {}));
 };
 var PN = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };
 var prevH = window.__hijriEvents;
 window.__hijriEvents = function (days) {
  var out = [];
  try {
   out = prevH ? prevH(days) || [] : [];
  } catch (e) {}
  var s = AP();
  if (!s.on) return out;
  var S = {};
  try {
   S = __wirdPush.state();
  } catch (e) {}
  var pr = S.pr || { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 };
  for (var k = 0; k < (days || 7); k++) {
   var d;
   try {
    d = prayerDay(k);
   } catch (e) {
    break;
   }
   var t = d.t;
   for (var p in PN) {
    if (!pr[p] || !isFinite(t[p])) continue;
    out.push({
     t: d.events[p] + s.min * 60e3,
     title: "أذكار بعد صلاة " + (p === "dhuhr" && d.isFri ? "الجمعة" : PN[p]),
     body: "أَسْتَغْفِرُ اللَّهَ (ثلاثًا)، اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ… اضغط لتكمل أذكارك",
     tag: "after-" + p,
     url: "/prayer"
    });
   }
  }
  return out;
 };
 function apUI() {
  var sec = document.getElementById("st-adhan");
  if (!sec || document.getElementById("apOn")) return;
  var s = AP();
  var r = document.createElement("div");
  r.className = "st-row";
  r.innerHTML =
   '<div class="st-l"><strong>تذكير بأذكار بعد الصلاة</strong><small class="st-hint">إشعار بعد كل صلاة يفتح لك أذكار بعد الصلاة مباشرة</small></div><div class="st-c" style="display:flex;gap:8px;align-items:center"><select id="apMin" aria-label="وقت التذكير بأذكار بعد الصلاة">' +
   [5, 10, 15, 20, 30]
    .map(function (m) {
     return '<option value="' + m + '"' + (m === s.min ? " selected" : "") + ">بعد " + ar(m) + " د</option>";
    })
    .join("") +
   '</select><label class="st-sw"><input type="checkbox" id="apOn" aria-label="تفعيل تذكير أذكار بعد الصلاة"' +
   (s.on ? " checked" : "") +
   "><span></span></label></div>";
  var anchor = sec.querySelector(".st-row:last-of-type");
  anchor && anchor.parentElement === sec ? anchor.after(r) : sec.appendChild(r);
  var sv = function () {
   var o = AP();
   o.on = r.querySelector("#apOn").checked;
   o.min = +r.querySelector("#apMin").value;
   SV("wird-after", o);
   window.__wTry("adhan sync", () => window.__wirdPush?.sync(true));
   T(o.on ? "سيصلك تذكير بعد كل صلاة" : "أُوقف تذكير ما بعد الصلاة");
  };
  r.querySelector("#apOn").onchange = sv;
  r.querySelector("#apMin").onchange = sv;
 }
 /* ========== ٢) نسخة احتياطية ========== */
 // Only portable settings and user records belong in a backup. Never transfer
 // download flags, device identity, permission state, update gates or caches.
 const records = new Set(
  "after alarm badges ch day dr hijri history iqama khatma kids-pos kids-vid kids-read kplan look prayer push qada ratb rem2 remind resume salah tasbih zakat".split(
   " "
  )
 );
 const lists = new Set(["favorites", "bm", "mine-order", "radio-fav", "rahim"]);
 const prefs = new Set(
  "calm ch-remind dark digits fs khatma-count kids-last radio-last large-text last-surah look-i2 look-f2 look-a2 mp-night mp-rep mp-spread mp-zoom mushaf-at mushaf-page mushaf-sura ongoing qari respect-silent sb sepia skin swipe theme theme-mode theme-v2 vib web-quran-fold wx-off".split(
   " "
  )
 );
 const MAX_BYTES = 16 * 1024 * 1024;
 const record = x => x !== null && typeof x === "object" && !Array.isArray(x);
 const int = (n, min, max) => Number.isSafeInteger(n) && n >= min && n <= max;
 function portable(k) {
  if (!k.startsWith("wird-")) return false;
  const name = k.slice(5);
  return records.has(name) || lists.has(name) || prefs.has(name) || /^hjl?-[a-z0-9-]+$/.test(name);
 }
 function valid(name, text) {
  if (typeof text !== "string") return false;
  if (name === "mushaf-page" || name === "last-surah")
   return /^\d+$/.test(text) && int(+text, 1, name === "last-surah" ? 114 : 604);
  if (name === "mushaf-at" || name === "khatma-count") return /^\d+$/.test(text) && Number.isSafeInteger(+text);
  if (name === "mushaf-sura") return text.length <= 160;
  if (name === "mp-night") return text === "1" || text === "0";
  if (name === "mp-zoom") return +text >= 1 && +text <= 2.4;
  if (name === "fs") return int(+text, 0, 4);
  if (name === "radio-last") return /^[a-zA-Z0-9_-]{1,100}$/.test(text);
  if (prefs.has(name)) return text.length <= 1024;
  const x = JSON.parse(text);
  if ((records.has(name) && !record(x)) || (lists.has(name) && !Array.isArray(x))) return false;
  switch (name) {
   case "kids-vid":
    return Object.values(x).every(t => int(t, 0, Number.MAX_SAFE_INTEGER));
   case "mine-order":
   case "radio-fav":
   case "favorites":
    return x.every(v => typeof v === "string" || Number.isSafeInteger(v));
   case "rahim":
    return x.every(v => record(v) && typeof v.n === "string" && Number.isSafeInteger(v.d));
   case "prayer":
    return (
     typeof x.name === "string" &&
     !!x.name.trim() &&
     Number.isFinite(x.lat) &&
     Math.abs(x.lat) <= 90 &&
     Number.isFinite(x.lng) &&
     Math.abs(x.lng) <= 180 &&
     text.length <= 8192
    );
   case "khatma":
    return (
     (x.count == null || int(x.count, 0, Number.MAX_SAFE_INTEGER)) &&
     int(x.d0, 0, 1000000) &&
     int(x.days, 1, 365) &&
     int(x.sp, 1, 604) &&
     int(x.pos, x.sp - 1, 604)
    );
   case "day":
    return (
     /^\d{4}-\d{2}-\d{2}$/.test(x.date) &&
     (x.tasbih == null || int(x.tasbih, 0, Number.MAX_SAFE_INTEGER)) &&
     record(x.counts) &&
     Object.values(x.counts).every(n => Number.isSafeInteger(n) && n >= 0)
    );
   case "history":
    return Object.values(x).every(v => record(v) && Array.isArray(v.done));
   case "tasbih":
    return Number.isSafeInteger(x.count) && x.count >= 0 && Number.isSafeInteger(x.target) && x.target >= 0;
   case "ch":
    return Object.values(x).every(Array.isArray);
   case "salah":
    return Object.values(x).every(record);
   default:
    return true;
  }
 }
 function checked(data) {
  if (!record(data)) throw Error("Invalid records");
  const values = {};
  for (const [key, text] of Object.entries(data)) {
   if (!portable(key)) continue;
   if (key === "wird-bm") {
    if (typeof text !== "string") throw Error("Invalid bookmarks");
    values[key] = JSON.stringify(window.__wReaderState.completeBookmarks(JSON.parse(text)));
    continue;
   }
   if (!valid(key.slice(5), text)) throw Error("Invalid backup value");
   values[key] = text;
  }
  if (!Object.keys(values).length) throw Error("No restorable data");
  return values;
 }
 async function digest(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
 }
 async function readFile(file) {
  if (!file.size || file.size > MAX_BYTES) throw Error("Invalid size");
  const raw = JSON.parse(await file.text());
  if (!record(raw) || raw.app !== "wird" || ![1, 2].includes(raw.v)) throw Error("Unsupported format");
  if (raw.v === 2 && raw.sha256 !== (await digest(raw.data))) throw Error("Checksum mismatch");
  return checked(raw.data);
 }
 // A partial or older export must not erase newer saved items.
 function mergeSaved(values) {
  // A saved reading position belongs to its own timestamp and title.
  if (
   "wird-mushaf-page" in values &&
   "wird-mushaf-at" in values &&
   Number(localStorage.getItem("wird-mushaf-at")) > Number(values["wird-mushaf-at"])
  ) {
   for (const k of ["wird-mushaf-page", "wird-mushaf-sura", "wird-mushaf-at"]) delete values[k];
  }
  if ("wird-bm" in values) window.__wReaderState.requireBookmarkBase();
  for (const key of ["wird-favorites", "wird-radio-fav", "wird-bm"]) {
   if (!(key in values)) continue;
   const current =
    key === "wird-bm" ? window.__wReaderState.getBookmarks() : JSON.parse(localStorage.getItem(key) || "[]");
   if (!Array.isArray(current)) throw Error("Unreadable saved items");
   const incoming = JSON.parse(values[key]);
   if (key !== "wird-bm") {
    values[key] = JSON.stringify([...new Set([...current, ...incoming])]);
    continue;
   }
   const byVerse = new Map(current.map(b => [b.s + "-" + b.a, b]));
   for (const item of incoming) {
    const id = item.s + "-" + item.a,
     old = byVerse.get(id);
    if (!old) {
     current.push(item);
     byVerse.set(id, item);
     continue;
    }
    const note = item.n,
     existing = old.n || "";
    if (note && !("\n\n" + existing + "\n\n").includes("\n\n" + note + "\n\n")) {
     old.n = existing ? existing + "\n\n" + note : note;
    }
   }
   values[key] = JSON.stringify(current);
  }
  if ("wird-khatma-count" in values) {
   values["wird-khatma-count"] = String(
    Math.max(+values["wird-khatma-count"], Number(localStorage.getItem("wird-khatma-count")) || 0)
   );
  }
  if ("wird-khatma" in values) {
   const current = JSON.parse(localStorage.getItem("wird-khatma") || "null");
   const plan = JSON.parse(values["wird-khatma"]);
   if (current) {
    const best = Math.max(plan.count || 0, current.count || 0, current.pos >= 604 ? 1 : 0);
    if (current.d0 > plan.d0) Object.assign(plan, current);
    else if (current.d0 === plan.d0 && current.sp === plan.sp) plan.pos = Math.max(plan.pos, current.pos);
    if (best) plan.count = best;
    values["wird-khatma"] = JSON.stringify(plan);
   }
  }
  if ("wird-day" in values) {
   const current = JSON.parse(localStorage.getItem("wird-day") || "null");
   const day = JSON.parse(values["wird-day"]);
   if (current && current.date === dayKey()) {
    if (day.date === current.date) {
     for (const [id, n] of Object.entries(current.counts)) day.counts[id] = Math.max(n, day.counts[id] || 0);
     day.tasbih = Math.max(day.tasbih || 0, current.tasbih || 0);
     values["wird-day"] = JSON.stringify(day);
    } else delete values["wird-day"];
   }
  }
  if (localStorage.getItem("wird-radio-last")) delete values["wird-radio-last"];
  for (const key of ["wird-kids-vid", "wird-kids-read", "wird-badges", "wird-salah", "wird-ch"]) {
   if (!(key in values)) continue;
   const present = JSON.parse(localStorage.getItem(key) || "{}"),
    incoming = JSON.parse(values[key]);
   if (!record(present)) throw Error("Invalid local progress");
   if (key === "wird-salah" || key === "wird-ch") {
    for (const [date, items] of Object.entries(present)) {
     if (!Object.hasOwn(incoming, date)) continue;
     const merged = key === "wird-ch" ? incoming[date].slice() : { ...incoming[date] };
     for (const [id, value] of Object.entries(items)) if (value || !Object.hasOwn(merged, id)) merged[id] = value;
     present[date] = merged;
    }
   }
   values[key] = JSON.stringify({ ...incoming, ...present });
  }
  if ("wird-rahim" in values) {
   const reminders = JSON.parse(localStorage.getItem("wird-rahim") || "[]");
   const names = new Set(reminders.map(x => x.n));
   for (const item of JSON.parse(values["wird-rahim"])) {
    if (!names.has(item.n)) {
     reminders.push(item);
     names.add(item.n);
    }
   }
   values["wird-rahim"] = JSON.stringify(reminders);
  }
  if ("wird-history" in values) {
   const past = JSON.parse(localStorage.getItem("wird-history") || "{}");
   const incoming = JSON.parse(values["wird-history"]);
   for (const [day, old] of Object.entries(past)) {
    const entry = incoming[day];
    if (!entry) incoming[day] = old;
    else if (Array.isArray(old.done)) {
     entry.done = [...new Set([...entry.done, ...old.done])];
     entry.n = Math.max(old.n || 0, entry.n || 0);
    }
   }
   values["wird-history"] = JSON.stringify(incoming);
  }
  if ("wird-push" in values) {
   const push = JSON.parse(values["wird-push"]);
   push.last = 0;
   push.sig = "";
   values["wird-push"] = JSON.stringify(push);
  }
  return Object.keys(values).length ? checked(values) : values;
 }
 function snapshot() {
  if (localStorage.getItem(window.__wRestoreJournal.key)) throw Error("Recovery pending");
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
   const k = localStorage.key(i);
   if (k && portable(k)) data[k] = localStorage.getItem(k);
  }
  // Android can hold a newer note than the local mirror when storage is full.
  window.__wReaderState.requireBookmarkBase();
  const list = window.__wReaderState.getBookmarks();
  if (list.length || (data["wird-bm"] && window.__WIRD_NATIVE)) data["wird-bm"] = JSON.stringify(list);
  return checked(data);
 }
 async function canRestore() {
  if (!navigator.locks || window.__WIRD_NATIVE) return true;
  const tabs = async () =>
   (await navigator.locks.query()).held.filter(lock => lock.name === window.__wRestoreJournal.tabLock).length;
  if ((await tabs()) === 1) {
   // Recheck across a short navigation gap before committing.
   await new Promise(resolve => setTimeout(resolve, 150));
   if ((await tabs()) === 1) return true;
  }
  T("أغلق تبويبات وِرد الأخرى ثم أعد الاسترجاع لحماية تقدّمك");
  return false;
 }
 let working = false;
 async function exportB() {
  if (working) return;
  working = true;
  try {
   const data = snapshot(),
    at = new Date().toISOString();
   const payload = JSON.stringify({ app: "wird", v: 2, at, data, sha256: await digest(data) });
   const file = new File([payload], "wird-backup-" + at.slice(0, 10) + ".json", { type: "application/json" });
   if (file.size > MAX_BYTES) throw Error("Oversize");
   const android = window.__WIRD_NATIVE && window.Capacitor?.Plugins?.WirdBackup;
   if (android?.choose && android.write) {
    const { token } = await android.choose({ name: file.name });
    if (!token) return;
    await android.write({ token, payload });
    SV("wird-backup-at", Date.now());
    T("تم حفظ النسخة الاحتياطية");
   } else if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: "نسخة وِرد الاحتياطية" });
    SV("wird-backup-at", Date.now());
   } else dl(file);
  } catch (e) {
   if (e.name !== "AbortError") T("تعذّر إنشاء النسخة الاحتياطية. بياناتك لم تتغيّر");
  } finally {
   working = false;
  }
 }
 function dl(file) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.appendChild(a);
  try {
   a.click();
   T("بدأ تنزيل النسخة الاحتياطية. تأكد من حفظ الملف");
  } finally {
   a.remove();
   setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
 }
 async function restoreLocked(apply) {
  if (!navigator.locks) {
   apply();
   return true;
  }
  return navigator.locks.request("wird-restore", async () => {
   if (!(await canRestore())) return false;
   apply();
   return true;
  });
 }
 // Legacy domain transfers are untrusted. Reuse the backup schema and journal.
 async function migrate(fragment) {
  if (!fragment || window.__WIRD_NATIVE || working) return;
  working = true;
  try {
   const data = JSON.parse(decodeURIComponent(fragment));
   if (!record(data)) throw Error("Invalid migration");
   const missing = () =>
    Object.fromEntries(Object.entries(data).filter(([key]) => portable(key) && localStorage.getItem(key) === null));
   if (!Object.keys(missing()).length) return;
   checked(missing());
   if (!(await canRestore())) return;
   if (!confirm("هل انتقلت من رابط وِرد القديم وتريد استيراد بياناتك؟ لن تُستبدل البيانات الموجودة على هذا الجهاز."))
    return;
   if (
    await restoreLocked(() => {
     const values = missing();
     if (Object.keys(values).length) window.__wReaderState.restore(checked(values));
    })
   )
    location.reload();
  } catch (_) {
   T("تعذّر نقل البيانات. احتفظ بالنسخة الموجودة على الرابط القديم.");
  } finally {
   working = false;
  }
 }
 function importB() {
  if (working) return;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json,text/plain";
  input.onchange = async function () {
   const file = input.files[0];
   if (!file || working) return;
   working = true;
   try {
    let values;
    try {
     values = await readFile(file);
    } catch (e) {
     T("النسخة فارغة أو تالفة أو غير مدعومة. لم تتغيّر بياناتك");
     return;
    }
    if (!(await canRestore())) return;
    const ask = window.__wConfirm || (m => Promise.resolve(confirm(m)));
    if (
     !(await ask(
      "استرجاع النسخة؟ سنضمّ المحفوظات والمفضلة والسجل، ونستبدل الإعدادات والتقدّم الواردين في الملف. ستبقى البيانات غير المذكورة كما هي.",
      { ok: "استرجاع", danger: true }
     ))
    )
     return;
    const apply = () => {
     const merged = mergeSaved(values);
     if (Object.keys(merged).length) window.__wReaderState.restore(merged);
    };
    if (!(await restoreLocked(apply))) return;
    T("تم استرجاع بياناتك، جارٍ إعادة التحميل…");
    location.reload();
   } catch (error) {
    let pending = true;
    try {
     pending = !!localStorage.getItem(window.__wRestoreJournal.key);
    } catch (e) {
     console.warn("Storage unavailable", e);
    }
    T(
     pending
      ? "تعذّر إكمال الاسترجاع. أعد فتح وِرد لاستعادة البيانات السابقة"
      : "لم يتم الاسترجاع. بياناتك السابقة محفوظة، تحقق من مساحة التخزين"
    );
   } finally {
    working = false;
   }
  };
  input.click();
 }
 function bkUI() {
  var sec = document.getElementById("st-data");
  if (!sec || document.getElementById("bkBox")) return;
  var at = J("wird-backup-at", 0);
  var b = document.createElement("div");
  b.id = "bkBox";
  b.className = "st-row";
  b.innerHTML =
   '<div class="st-l"><strong>نسخة احتياطية</strong><small class="st-hint">احفظ تقدّمك وآياتك وملاحظاتك وإعداداتك في ملف. ملفات الصوت والتنزيلات لا تدخل في النسخة.' +
   (at ? "<br>آخر نسخة: " + new Date(at).toLocaleDateString("ar-EG") : "") +
   '</small></div><div class="st-c" style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-gold btn-sm" id="bkSave">حفظ نسخة</button><button type="button" class="btn btn-ghost btn-sm" id="bkLoad">استرجاع</button></div>';
  var h = sec.querySelector("h2");
  h ? h.after(b) : sec.prepend(b);
  b.querySelector("#bkSave").onclick = exportB;
  b.querySelector("#bkLoad").onclick = importB;
 }
 window.__wirdBackup = { export: exportB, import: importB };
 const fragment = window.__wIncomingMigration;
 delete window.__wIncomingMigration;
 if (fragment) migrate(fragment);
 function boot() {
  apUI();
  bkUI();
 }
 boot();
 __wOnDom(function () {
  clearTimeout(boot.t);
  boot.t = setTimeout(function () {
   apUI();
   bkUI();
  }, 250);
 });
})();

(function () {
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
   } catch (e) {
    window.__wReport("save " + k, e);
   }
  };
 var PR = ["fajr", "dhuhr", "asr", "maghrib", "isha"],
  NM = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" };
 const key = window.__wDay;
 var IQ = function () {
  return Object.assign({ fajr: 25, dhuhr: 20, asr: 20, maghrib: 10, isha: 20 }, J("wird-iqama", {}));
 };
 /* متابعة الصلوات */
 function mark() {
  var L = document.getElementById("prayerList");
  if (!L) return;
  var db = J("wird-salah", {}),
   day = db[key()] || {};
  var now = null;
  try {
   now = prayerDay(0);
  } catch (e) {}
  PR.forEach(function (p) {
   var li = L.querySelector("li." + p);
   if (!li) return;
   var b = li.querySelector(".sl-chk");
   if (!b) {
    b = document.createElement("button");
    b.type = "button";
    b.className = "sl-chk";
    b.dataset.p = p;
    li.appendChild(b);
   }
   var past = now && now.t[p] <= now.L.h;
   b.classList.toggle("on", !!day[p]);
   b.disabled = !past && !day[p];
   var nm = p === "dhuhr" && now && now.isFri ? "الجمعة" : NM[p];
   b.setAttribute("aria-pressed", day[p] ? "true" : "false");
   b.setAttribute("aria-label", "صلّيت " + nm + (b.disabled ? " (لسه وقتها ما دخلش)" : ""));
   b.title = b.disabled ? "لسه وقتها ما دخلش" : day[p] ? "إلغاء التعليم" : "علّم إنك صلّيت";
   b.textContent = day[p] ? "✓" : "";
  });
  week();
 }
 function week() {
  var L = document.getElementById("prayerList");
  if (!L) return;
  var w = document.getElementById("slWeek");
  if (!w) {
   w = document.createElement("div");
   w.id = "slWeek";
   w.className = "sl-week";
   var x = document.getElementById("pcMore");
   (x || L).after(w);
  }
  var db = J("wird-salah", {}),
   tot = 0,
   dots = "";
  for (var i = 6; i >= 0; i--) {
   var d = new Date();
   d.setDate(d.getDate() - i);
   var day = db[key(d)] || {},
    n = PR.filter(function (p) {
     return day[p];
    }).length;
   tot += n;
   dots += '<i class="' + (n === 5 ? "f" : n ? "h" : "") + (i === 0 ? " t" : "") + '"></i>';
  }
  var h =
   "<span><b>" +
   ar(tot) +
   " من " +
   ar(35) +
   '</b> صلاة هذا الأسبوع</span><span class="sl-dots" aria-hidden="true">' +
   dots +
   "</span>";
  if (w.dataset.h !== h) {
   w.innerHTML = h;
   w.dataset.h = h;
  }
 }
 document.addEventListener(
  "click",
  function (e) {
   var b = e.target.closest(".sl-chk");
   if (!b) return;
   e.stopPropagation();
   var db = J("wird-salah", {}),
    k = key();
   db[k] = db[k] || {};
   db[k][b.dataset.p] = !db[k][b.dataset.p];
   var keys = Object.keys(db).sort(function (a, b) {
    return new Date(b) - new Date(a);
   });
   keys.slice(60).forEach(function (x) {
    delete db[x];
   });
   SV("wird-salah", db);
   try {
    navigator.vibrate && navigator.vibrate(15);
   } catch (x) {}
   mark();
   if (db[k][b.dataset.p]) window.toast && toast("تقبّل الله صلاتك 🤲");
  },
  true
 );
 /* عدّاد الإقامة */
 function iq() {
  var el = document.getElementById("iqLine");
  var d;
  try {
   d = prayerDay(0);
  } catch (e) {
   return;
  }
  var q = IQ(),
   h = d.L.h,
   cur = null;
  PR.forEach(function (p) {
   var t = d.t[p];
   if (isFinite(t) && h >= t && h < t + q[p] / 60) cur = p;
  });
  var card = document.querySelector("#prayer .prayer-head");
  if (!card) return;
  if (!cur) {
   if (el) el.remove();
   tb(null);
   return;
  }
  var left = Math.max(0, Math.round((d.t[cur] + q[cur] / 60 - h) * 3600));
  var mm = Math.floor(left / 60),
   ss = left % 60;
  var txt =
   "إقامة صلاة " +
   (cur === "dhuhr" && d.isFri ? "الجمعة" : NM[cur]) +
   " بعد " +
   ar(mm) +
   ":" +
   ar(String(ss).padStart(2, "0"));
  if (!el) {
   el = document.createElement("div");
   el.id = "iqLine";
   el.className = "iq-line";
   card.after(el);
  }
  el.textContent = txt;
  tb(txt);
 }
 function tb(t) {
  var s = document.querySelector(".tb-strip");
  if (!s) return;
  var x = s.querySelector(".tb-iq");
  if (!t) {
   if (x) x.remove();
   s.classList.remove("iq-on");
   return;
  }
  if (!x) {
   x = document.createElement("span");
   x.className = "tb-iq";
   s.appendChild(x);
  }
  x.textContent = t;
  s.classList.add("iq-on");
 }
 /* وقت الإقامة بيتعدّل من «إعدادات المواقيت» (40-prayer-page.js) */
 window.__iqama = {
  get: IQ,
  set: function (o) {
   SV("wird-iqama", o);
   iq();
  }
 };
 function run() {
  mark();
 }
 run();
 __wEverySec(function () {
  if (!document.hidden) iq();
 });
 var L = document.getElementById("prayerList");
 if (L)
  new MutationObserver(function () {
   clearTimeout(run.t);
   run.t = setTimeout(mark, 50);
  }).observe(L, { childList: true });
})();
