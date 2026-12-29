/*radio*/ (function () {
 var ST = [
  {
   id: "makkah",
   native: "https://stream.radiojar.com/4wqre23fytzuv",
   name: "إذاعة القرآن الكريم — مكة المكرمة",
   sub: "بث مباشر من مكة المكرمة",
   flag: "🕋",
   g: 0
  },
  {
   id: "cairo",
   native: "https://stream.radiojar.com/8s5u5tpdtwzuv",
   name: "إذاعة القرآن الكريم من القاهرة",
   sub: "مصر — بث مباشر",
   flag: "🇪🇬",
   g: 0
  },
  {
   id: "saudi",
   name: "إذاعة القرآن الكريم السعودية",
   sub: "هيئة الإذاعة والتلفزيون · الرياض",
   flag: "🇸🇦",
   g: 0
  },
  /* إذاعات رسمية تابعة لهيئات الدول. عناوينها في radio-sources.json، من مشغّلات الهيئات (24 ديسمبر 2026):
     jrtv.gov.jo — maraya.sba.net.ae/live/8 — bna.bh/LiveTVRadio — my.radioalgerie.dz/coran */
  {
   id: "jordan",
   name: "إذاعة القرآن الكريم الأردنية",
   sub: "مؤسسة الإذاعة والتلفزيون · عمّان",
   g: 0
  },
  {
   id: "sharjah",
   name: "إذاعة القرآن الكريم من الشارقة",
   sub: "هيئة الشارقة للإذاعة والتلفزيون · الإمارات",
   g: 0
  },
  {
   id: "bahrain",
   name: "إذاعة القرآن الكريم من البحرين",
   sub: "البث الرسمي · المنامة",
   g: 0
  },
  {
   id: "algeria",
   name: "إذاعة القرآن الكريم الجزائرية",
   sub: "الإذاعة الجزائرية · الجزائر",
   g: 0
  },
  {
   id: "minsh",
   name: "محمد صديق المنشاوي",
   sub: "مرتّل",
   flag: "🎙️",
   g: 1
  },
  {
   id: "minshm",
   name: "محمد صديق المنشاوي",
   sub: "مجوّد",
   flag: "🎙️",
   g: 1
  },
  {
   id: "husr",
   name: "محمود خليل الحصري",
   sub: "مرتّل",
   flag: "🎙️",
   g: 1
  },
  {
   id: "husrm",
   name: "محمود خليل الحصري",
   sub: "مجوّد",
   flag: "🎙️",
   g: 1
  },
  {
   id: "basit",
   name: "عبد الباسط عبد الصمد",
   sub: "مرتّل",
   flag: "🎙️",
   g: 1
  },
  {
   id: "basitm",
   name: "عبد الباسط عبد الصمد",
   sub: "مجوّد",
   flag: "🎙️",
   g: 1
  },
  {
   id: "afasy",
   name: "مشاري العفاسي",
   sub: "مرتّل",
   flag: "🎙️",
   g: 1
  },
  {
   id: "sudais",
   name: "عبد الرحمن السديس",
   sub: "إمام الحرم المكي",
   flag: "🎙️",
   g: 1
  },
  {
   id: "shuraim",
   name: "سعود الشريم",
   sub: "إمام الحرم المكي",
   flag: "🎙️",
   g: 1
  },
  {
   id: "maher",
   name: "ماهر المعيقلي",
   sub: "إمام الحرم المكي",
   flag: "🎙️",
   g: 1
  },
  {
   id: "huthq",
   name: "علي الحذيفي",
   sub: "رواية قالون عن نافع",
   flag: "🎙️",
   g: 1
  },
  {
   id: "binhameed",
   name: "أحمد بن طالب بن حميد",
   sub: "إمام المسجد النبوي",
   g: 1
  },
  { id: "qatami", name: "ناصر القطامي", sub: "مرتّل", g: 1 },
  { id: "dosari", name: "ياسر الدوسري", sub: "مرتّل", g: 1 },
  { id: "ajmy", name: "أحمد العجمي", sub: "مرتّل", g: 1 },
  { id: "ghamdi", name: "سعد الغامدي", sub: "مرتّل", g: 1 },
  {
   id: "joh",
   name: "عبد الله عواد الجهني",
   sub: "مرتّل",
   g: 1
  },
  {
   id: "tarateel",
   name: "تراتيل قصيرة متميزة",
   sub: "تلاوات متنوعة هادئة",
   flag: "🌙",
   g: 1
  },
  {
   id: "mukh",
   name: "المختصر في السيرة النبوية",
   sub: "سيرة",
   flag: "📜",
   g: 2
  },
  {
   id: "zilal",
   name: "في ظلال السيرة النبوية",
   sub: "٤٠٠ حلقة",
   flag: "📜",
   g: 2
  },
  {
   id: "sahaba",
   name: "صور من حياة الصحابة والتابعين",
   sub: "قصص",
   flag: "📜",
   g: 2
  },
  {
   id: "tafsir",
   name: "المختصر في تفسير القرآن الكريم",
   sub: "MP3Quran",
   g: 3
  },
  { id: "ruqya", name: "الرقية الشرعية", sub: "MP3Quran", g: 3 },
  { id: "sabah", name: "أذكار الصباح", sub: "MP3Quran", g: 3 },
  { id: "masa", name: "أذكار المساء", sub: "MP3Quran", g: 3 }
 ];
 /* عناوين البث كلها في web/site/radio-sources.json: نسخة بتتبني جوه الكود، ونفس الملف على /api/radio/sources.
    الأحدث فيهم هو اللي بيتشغّل، فعنوان اتغيّر بيوصل للمستخدم من غير تحديث التطبيق. أول عنوان هو الأساسي والباقي احتياطي */
 const SAVED = "wird-radio-src";
 let SOURCES = JSON.parse("@RADIO_SOURCES@");
 function useSources(next) {
  if (!next || !(next.version > SOURCES.version) || typeof next.stations !== "object") return false;
  const stations = { ...SOURCES.stations };
  for (const { id } of ST) {
   const list = next.stations[id];
   if (!Array.isArray(list)) continue;
   const safe = list.filter(u => typeof u === "string" && /^(https:\/\/|\/api\/radio\/)/.test(u));
   if (safe.length) stations[id] = safe;
  }
  SOURCES = { version: next.version, stations };
  return true;
 }
 try {
  useSources(JSON.parse(localStorage.getItem(SAVED)));
 } catch {}
 let checked = 0;
 function refreshSources() {
  if (Date.now() - checked < 60000) return;
  checked = Date.now();
  fetch("/api/radio/sources", { cache: "no-store" })
   .then(response => (response.ok ? response.json() : null))
   .then(next => {
    if (useSources(next)) localStorage.setItem(SAVED, JSON.stringify(SOURCES));
   })
   .catch(() => {});
 }
 // Cairo: Hesham Ebaid, CC0 https://commons.wikimedia.org/wiki/File:Muhamed_Ali_Mosque.jpg
 const covers = {
  makkah: "/landing/pilgrimage.webp",
  cairo: "/art/radio-cairo.webp",
  saudi: "/landing/prayer.webp",
  minsh: "/art/qari-Elminshwey.jpg",
  minshm: "/art/qari-Elminshwey.jpg",
  husr: "/art/qari-Hussary.png",
  husrm: "/art/qari-Hussary.png",
  basit: "/art/qari-basit.jpg",
  basitm: "/art/qari-basit.jpg",
  afasy: "/art/qari-afasy.jpg",
  sudais: "/art/qari-sudais.webp",
  shuraim: "/art/qari-shuraim.png",
  maher: "/art/qari-Maher_Al_Mueaqly.jpg",
  binhameed: "/art/qari-binhameed.jpg",
  qatami: "/art/qari-qatami.webp",
  dosari: "/art/qari-dosari.webp",
  ajmy: "/art/qari-ajmy.webp",
  ghamdi: "/art/qari-ghamdi.webp",
  joh: "/art/qari-joh.webp",
  tafsir: "/landing/reading.webp",
  ruqya: "/landing/book.webp",
  sabah: "/landing/dawn.webp",
  masa: "/landing/beads.webp",
  huthq: "/art/qari-huthq.webp",
  tarateel: "/landing/book.webp",
  mukh: "/landing/library.webp",
  zilal: "/landing/dawn.webp",
  sahaba: "/landing/reading.webp"
 };
 // Station identities from https://misrquran.gov.eg/ and https://www.sba.sa/RadioChannel
 const logos = { cairo: "/art/radio-logo-cairo.webp", saudi: "/art/radio-logo-saudi.png" };
 // شعارات الأردن والشارقة والجزائر من مواقع هيئاتها. البحرين بعلم الدولة: موقعها الرسمي مفيهوش شعار للإذاعة
 for (const id of ["jordan", "sharjah", "bahrain", "algeria"]) logos[id] = "/art/radio-logo-" + id + ".png";
 const backdrop = s => covers[s.id] || "/landing/listen.webp";
 const cover = s => logos[s.id] || backdrop(s);
 function radioControls(s) {
  const i = ST.indexOf(s);
  return {
   portrait: cover(s),
   expand: expandStation,
   next: () => play(ST[(i + 1) % ST.length].id),
   prev: () => play(ST[(i + ST.length - 1) % ST.length].id)
  };
 }
 function expandStation() {
  const content = mount();
  if (!content || content.closest("dialog")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "rd-full";
  dialog.setAttribute("aria-label", "مشغّل الإذاعة");
  const anchor = document.createElement("div");
  anchor.style.height = content.offsetHeight + "px";
  const down = document.createElement("button");
  down.type = "button";
  down.className = "rd-down";
  down.setAttribute("aria-label", "تصغير المشغّل");
  down.innerHTML =
   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';
  down.onclick = () => dialog.close();
  content.before(anchor);
  const wasHidden = content.hidden;
  content.hidden = false;
  content.removeAttribute("data-v");
  content.querySelector(".rd-top").prepend(down);
  dialog.append(content);
  document.body.append(dialog);
  dialog.onclose = () => {
   down.remove();
   content.dataset.v = "radio";
   content.hidden = wasHidden;
   anchor.replaceWith(content);
   dialog.remove();
  };
  dialog.showModal();
 }
 var GN = ["إذاعات القرآن الكريم", "القرّاء", "السيرة والقصص", "التفسير والرقية والأذكار"];
 var FK = "wird-radio-fav";
 function favs() {
  try {
   return JSON.parse(localStorage.getItem(FK) || "[]");
  } catch (e) {
   return [];
  }
 }
 function togFav(id) {
  var f = favs(),
   i = f.indexOf(id);
  i < 0 ? f.push(id) : f.splice(i, 1);
  try {
   localStorage.setItem(FK, JSON.stringify(f));
  } catch (e) {}
 }
 var A = null,
  cur = null,
  ui = 0,
  tries = 0,
  retryT = 0,
  sleepT = null,
  sleepAt = 0,
  sleepMinutes = 0,
  state = "idle";
 function sources(s) {
  const list = SOURCES.stations[s.id] || [];
  // Media3 can follow RadioJar directly; the site endpoint stays as a fallback.
  return window.__BgAudio && s.native ? [s.native, ...list] : list;
 }
 function st(id) {
  return ST.filter(function (s) {
   return s.id === id;
  })[0];
 }
 function toastx(m) {
  try {
   toast(m);
  } catch (e) {}
 }
 const good = {};
 let asked = 0,
  lostAt = 0;
 /* وقت بدء كل إذاعة (من الضغط لأول صوت): آخر ٥ مرات على الجهاز بس، وبتظهر في «عن وِرد» */
 const TIMES = "wird-radio-times";
 function startTimes() {
  try {
   return JSON.parse(localStorage.getItem(TIMES)) || {};
  } catch {
   return {};
  }
 }
 function recordStart() {
  if (!asked) return;
  const all = startTimes();
  all[cur] = [...(all[cur] || []), [Date.now() - asked, ui]].slice(-5);
  asked = 0;
  try {
   localStorage.setItem(TIMES, JSON.stringify(all));
  } catch {}
 }
 /* صفحة «سرعة تشغيل الإذاعات»: من الضغط لأول صوت. الأرقام على الجهاز بس، والنسخ بإيد المستخدم */
 window.__openRadioTimes = () => {
  const all = startTimes();
  const rows = ST.filter(s => all[s.id]).map(s => {
   const last = all[s.id],
    seconds = last.map(([ms]) => ms / 1000);
   return {
    name: s.name + (s.g === 1 ? " · " + s.sub : ""),
    latest: seconds.at(-1).toFixed(1),
    average: (seconds.reduce((a, b) => a + b, 0) / seconds.length).toFixed(1),
    count: seconds.length,
    backup: last.at(-1)[1] > 0
   };
  });
  const line = row =>
   AR("آخر مرة " + row.latest + " ث · المتوسط " + row.average + " ث (" + row.count + ")") +
   (row.backup ? " · من الرابط الاحتياطي" : "");
  const { el } = __wPage({
   cls: "rd-times",
   title: "سرعة تشغيل الإذاعات",
   sub: "من الضغط على تشغيل لأول صوت، على هذا الجهاز",
   html: rows.length
    ? '<div class="wp-card"><ul class="ab-src">' +
      rows.map(row => "<li><b>" + row.name + "</b><span>" + line(row) + "</span></li>").join("") +
      '</ul></div><button type="button" class="btn btn-primary" data-copy>نسخ الأرقام</button>'
    : '<p class="wp-note">شغّل أي إذاعة وارجع هنا لترى سرعتها.</p>'
  });
  el.querySelector("[data-copy]")?.addEventListener("click", () => {
   navigator.clipboard
    .writeText(rows.map(row => row.name + ": " + line(row)).join("\n"))
    .then(() => toastx("تم النسخ"))
    .catch(() => toastx("تعذّر النسخ"));
  });
 };
 /* فتح الاتصال بسيرفرات البث أول ما صفحة الإذاعة تظهر، قبل الضغط على تشغيل */
 let warmed = false;
 function warm() {
  refreshSources();
  if (warmed || navigator.connection?.saveData) return;
  warmed = true;
  const first = [featured().id, ...favs(), ...ST.filter(s => s.g === 0).map(s => s.id)];
  const hosts = new Set();
  for (const id of first) {
   const s = st(id);
   if (!s) continue;
   const url = sources(s)[0] || "";
   hosts.add(url.startsWith("/") ? "https://stream.radiojar.com" : new URL(url).origin);
  }
  for (const href of [...hosts].slice(0, 5)) {
   const link = document.createElement("link");
   link.rel = "preconnect";
   link.href = href;
   document.head.append(link);
  }
 }
 const lastKey = "wird-radio-last";
 let last = null,
  elapsed = 0,
  started = 0;
 try {
  last = st(localStorage.getItem(lastKey)) || null;
 } catch {}
 function onPlaying() {
  if (!cur || state === "idle" || state === "err") return;
  clearTimeout(retryT);
  retryT = 0;
  if (!started) started = Date.now();
  last = st(cur);
  try {
   localStorage.setItem(lastKey, cur);
  } catch {}
  state = "live";
  tries = 0;
  good[cur] = ui;
  clearTimeout(A._w);
  recordStart();
  render();
 }
 function pauseClock() {
  if (started) elapsed += Math.max(0, Date.now() - started);
  started = 0;
 }
 function featured() {
  return st(cur) || last || ST[0];
 }
 function updateElapsed() {
  if (!page || !page.isConnected) return;
  const minutes = Math.floor((elapsed + (started ? Math.max(0, Date.now() - started) : 0)) / 60000);
  const time = page.querySelector(".rd-duration");
  time.textContent = state === "live" && minutes > 0 ? " · " + AR(minutes) + " د" : "";
 }
 function updateHero(label) {
  const hero = page.querySelector(".rd-hero"),
   station = featured();
  if (hero.dataset.station !== station.id) {
   hero.dataset.station = station.id;
   hero.classList.toggle("portrait", cover(station).includes("/qari-"));
   hero.querySelector("img").src = backdrop(station);
   const logo = hero.querySelector(".rd-logo");
   logo.hidden = !logos[station.id];
   if (!logo.hidden) logo.src = logos[station.id];
   else logo.removeAttribute("src");
   hero.querySelector("h2").textContent = station.name.replace(" — مكة المكرمة", "").replace(" من القاهرة", "");
   hero.querySelector(".rd-place").textContent =
    station.id === "makkah" ? "مكة المكرمة" : station.id === "cairo" ? "القاهرة · مصر" : station.sub;
  }
  hero.dataset.state = state;
  hero.querySelector(".rd-status").textContent = cur ? label : last ? "آخر استماع" : "محطة مقترحة";
  const btn = hero.querySelector(".rd-main");
  const stopping = cur && state !== "err";
  btn.setAttribute("aria-label", (stopping ? "إيقاف " : "استمع إلى ") + station.name);
  btn.classList.toggle("stopping", !!stopping);
  page.querySelector(".rd-label").textContent =
   "مؤقت النوم" + (sleepAt ? " · يتوقف بعد " + AR(minutesLeft()) + " د" : "");
  hero.querySelector("[data-star-current]").setAttribute("aria-pressed", String(favs().includes(station.id)));
  hero.querySelector("[data-open-player]").disabled = !cur;
  updateElapsed();
 }
 const categories = [
  ["all", "الكل"],
  ["radio", "إذاعات"],
  ["readers", "القرّاء"],
  ["shows", "برامج"],
  ["saved", "المفضلة"]
 ];
 let category = "all";
 const shapes = {
  play: "M7 4L20 12 7 20Z",
  stop: "M5 5H19V19H5Z",
  back: "M5 4V20M19 5L7 12 19 19Z",
  next: "M19 4V20M5 5L17 12 5 19Z",
  save: "M6 4Q6 3 8 3H16Q18 3 18 5V21L12 17 6 21Z",
  expand: "M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14",
  search: "M18 10A7.5 7.5 0 1 1 3 10A7.5 7.5 0 1 1 18 10M16 16L21 21"
 };
 function glyph(name) {
  return (
   '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
   (["play", "stop", "next", "back"].includes(name) ? "currentColor" : "none") +
   '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="' +
   shapes[name] +
   '"/></svg>'
  );
 }
 function stationTile(list) {
  const first = list[0];
  const options = list
   .map(s => {
    const title = s.name + " · " + s.sub;
    return (
     '<div class="rd-choice" data-key="' +
     s.id +
     '">' +
     '<button type="button" class="rd-listen" data-listen="' +
     s.id +
     '" aria-label="' +
     title +
     '">' +
     '<span class="rd-symbol">' +
     glyph("play") +
     glyph("stop") +
     "</span><span>" +
     s.sub +
     "</span></button>" +
     '<button type="button" class="rd-fav" data-fav="' +
     s.id +
     '" aria-label="حفظ ' +
     title +
     '">' +
     glyph("save") +
     "</button></div>"
    );
   })
   .join("");
  return (
   '<article class="rd-card" data-id="' +
   first.id +
   '"><span class="rd-fl"><img loading="lazy" decoding="async" src="' +
   cover(first) +
   '" alt=""></span>' +
   '<div class="rd-tx"><b>' +
   first.name +
   "</b>" +
   options +
   "</div></article>"
  );
 }
 function buildCatalog() {
  const groups = GN.map((name, index) => {
   const byName = new Map();
   for (const s of ST.filter(item => item.g === index)) {
    if (!byName.has(s.name)) byName.set(s.name, []);
    byName.get(s.name).push(s);
   }
   return (
    '<section class="rd-section"><h3 class="rd-h">' +
    name +
    '</h3><div class="rd-grp">' +
    [...byName.values()].map(stationTile).join("") +
    "</div></section>"
   );
  });
  view.querySelector(".rd-catalog").innerHTML = groups.join("");
 }
 function filterStations() {
  const normalize = text => text.replace(/[ً-ٟـ]/g, "").replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").trim();
  const query = normalize(view.querySelector(".rd-find").value);
  const words = query.split(/\s+/),
   saved = favs();
  const active = query ? "all" : category;
  for (const tab of view.querySelectorAll("[data-cat]"))
   tab.setAttribute("aria-pressed", String(active === tab.dataset.cat));
  let count = 0;
  for (const choice of view.querySelectorAll(".rd-choice")) {
   const s = st(choice.dataset.key);
   const group = s.g === 0 ? "radio" : s.g === 1 ? "readers" : "shows";
   const match = active === "all" || active === group || (active === "saved" && saved.includes(s.id));
   const text = normalize(s.name + " " + s.sub);
   choice.hidden = !match || !words.every(word => text.includes(word));
   if (!choice.hidden) count++;
  }
  for (const tile of view.querySelectorAll(".rd-card")) tile.hidden = !tile.querySelector(".rd-choice:not([hidden])");
  for (const section of view.querySelectorAll(".rd-section"))
   section.hidden = !section.querySelector(".rd-card:not([hidden])");
  const empty = view.querySelector(".rd-empty");
  empty.hidden = count > 0;
  empty.textContent = active === "saved" ? "احفظ محطتك بعلامة الحفظ لتظهر هنا." : "لا توجد محطة مطابقة";
 }
 function fill() {
  filterStations();
  render();
 }
 function renderChoices() {
  const saved = favs();
  for (const choice of view.querySelectorAll(".rd-choice")) {
   const id = choice.dataset.key;
   const active = cur === id && state !== "err";
   choice.querySelector(".rd-listen").setAttribute("aria-pressed", String(active));
   choice.querySelector(".rd-fav").setAttribute("aria-pressed", String(saved.includes(id)));
  }
 }
 function play(id) {
  var s = st(id);
  if (!s) return;
  if (cur === id && state !== "err") {
   stop();
   return;
  }
  stopAudio();
  elapsed = started = 0;
  cur = id;
  // العنوان اللي نجح آخر مرة في الجلسة دي بيتجرّب الأول
  ui = good[id] || 0;
  tries = 0;
  asked = Date.now();
  refreshSources();
  start();
 }
 function start() {
  if (expireSleep()) return;
  var s = st(cur);
  if (!A) {
   A = new (window.__BgAudio || Audio)();
   A.setSleepDeadline?.(sleepAt);
   A.addEventListener("playing", onPlaying);
   A.addEventListener("waiting", function () {
    if (state !== "live") return;
    pauseClock();
    state = "buf";
    render();
    clearTimeout(A._w);
    A._w = setTimeout(
     function () {
      if (state === "buf") retry();
     },
     sources(st(cur)).length > 1 ? 10000 : 20000
    );
   });
   A.addEventListener("error", retry);
   A.addEventListener("superseded", stop);
   A.preload = "auto";
  }
  window.__wAudioFocus.claim(A, stop);
  state = "load";
  render();
  var list = sources(s);
  ui %= list.length;
  var source = list[ui],
   url = new URL(source, location.origin);
  // عنوان مابيردّش: بدل الانتظار للآخر ننقل على اللي بعده
  clearTimeout(A._w);
  A._w = setTimeout(
   function () {
    if (state === "load") retry();
   },
   list.length > 1 && tries < list.length ? 8000 : 20000
  );
  if (source.indexOf("/api/") === 0) url.searchParams.set("t", String(Date.now()));
  attach(url.href);
  if ("mediaSession" in navigator)
   try {
    navigator.mediaSession.metadata = new MediaMetadata({
     title: s.name,
     artist: "وِرد — بث مباشر",
     artwork: [{ src: cover(s) }]
    });
    navigator.mediaSession.setActionHandler("pause", stop);
    navigator.mediaSession.setActionHandler("stop", stop);
    navigator.mediaSession.setActionHandler("play", function () {
     start();
    });
   } catch (e) {}
 }
 /* بث HLS: أبل وتطبيق أندرويد بيشغّلوه لوحدهم، وباقي المتصفحات محتاجة hls.js (بتتحمّل أول مرة بس) */
 var hls = null,
  hlsReady = null,
  request = 0;
 function loadHls() {
  hlsReady ||= new Promise(function (resolve, reject) {
   const script = document.createElement("script");
   script.src = "/lib/hls.js";
   script.onload = () => resolve(window.Hls);
   script.onerror = () => {
    hlsReady = null;
    script.remove();
    reject(new Error("hls.js"));
   };
   document.head.append(script);
  });
  return hlsReady;
 }
 function detachHls() {
  request++;
  if (hls) hls.destroy();
  hls = null;
 }
 function attach(href) {
  detachHls();
  const mine = request;
  const go = () =>
   A.play().catch(function () {
    if (mine === request) retry();
   });
  const direct = () => {
   A.src = href;
   go();
  };
  if (!href.includes(".m3u8") || window.__BgAudio || /apple/i.test(navigator.vendor)) return direct();
  loadHls().then(
   Hls => {
    if (mine !== request) return;
    if (!Hls.isSupported()) return direct();
    // العامل محتاج blob: وسياسة الموقع بتسمح بملفاته بس
    hls = new Hls({ enableWorker: false });
    hls.on(Hls.Events.ERROR, (_, problem) => {
     if (problem.fatal && mine === request) retry();
    });
    hls.loadSource(href);
    hls.attachMedia(A);
    go();
   },
   () => {
    if (mine === request) direct();
   }
  );
 }
 const WAITS = [1000, 2000, 4000, 6000, 8000, 10000];
 function retry() {
  if (state === "idle" || state === "err" || state === "off" || !cur || retryT) return;
  pauseClock();
  if (navigator.onLine === false) {
   // مفيش إنترنت: مانعدّش محاولات، ونكمّل لوحدنا أول ما يرجع
   state = "off";
   stopAudio();
   render();
   return;
  }
  state = "buf";
  render();
  var id = cur,
   count = sources(st(id)).length;
  tries++;
  refreshSources();
  if (tries >= WAITS.length + count) {
   state = "err";
   lostAt = Date.now();
   stopAudio();
   render();
   toastx("تعذّر الاتصال بالبث، حاول لاحقًا");
   return;
  }
  // العناوين الاحتياطية بتتجرّب على طول، وبعد لفّة كاملة بنستنى أكتر كل مرة
  ui = (ui + 1) % count;
  retryT = setTimeout(
   function () {
    retryT = 0;
    if (state !== "idle" && cur === id) start();
   },
   tries < count ? 200 : WAITS[tries - count]
  );
 }
 /* رجوع الإنترنت أو الرجوع للتطبيق: نكمّل المحطة اللي وقفت غصب عننا، مش اللي المستخدم وقّفها */
 function resume() {
  if (!cur || navigator.onLine === false) return;
  if (state !== "off" && !(state === "err" && Date.now() - lostAt < 600000)) return;
  tries = 0;
  start();
 }
 window.addEventListener("online", resume);
 document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !expireSleep()) resume();
 });
 function stopAudio() {
  clearTimeout(retryT);
  retryT = 0;
  detachHls();
  if (A) {
   clearTimeout(A._w);
   try {
    A.pause();
    A.removeAttribute("src");
    A.load();
   } catch (e) {}
  }
 }
 function stop() {
  window.__wAudioFocus.release(A);
  stopAudio();
  elapsed = started = 0;
  state = "idle";
  cur = null;
  setSleep(0);
  render();
 }
 function minutesLeft() {
  return Math.max(1, Math.ceil((sleepAt - Date.now()) / 60000));
 }
 function expireSleep() {
  if (!sleepAt || Date.now() < sleepAt) return false;
  stop();
  toastx("توقفت الإذاعة (مؤقت النوم)");
  return true;
 }
 function setSleep(m) {
  sleepMinutes = m;
  clearTimeout(sleepT);
  sleepAt = 0;
  if (m > 0) {
   sleepAt = Date.now() + m * 60000;
   sleepT = setTimeout(expireSleep, m * 60000);
  }
  A?.setSleepDeadline?.(sleepAt);
  render();
 }
 var AR = __ar;
 /* شريط التشغيل المصغّر */
 var page = null;
 function render() {
  var lbl = function () {
   return state === "live"
    ? "مباشر"
    : state === "off"
      ? "في انتظار الإنترنت…"
      : state === "buf"
        ? "جارٍ التحميل…"
        : state === "err"
          ? "تعذّر الاتصال"
          : "جارٍ الاتصال…";
  };
  if (cur) {
   var s = st(cur);
   window.__wAudioFocus.present(
    A,
    s.name,
    lbl() + (sleepAt ? " · يتوقف بعد " + AR(minutesLeft()) + " د" : ""),
    openPage,
    state === "live",
    null,
    radioControls(s)
   );
  }
  if (page && page.isConnected) {
   updateHero(lbl());
   renderChoices();
   page.querySelectorAll("[data-sl]").forEach(function (b) {
    var m = +b.dataset.sl;
    var selected = m === 0 ? !sleepAt : m === sleepMinutes && !!sleepAt;
    b.setAttribute("aria-pressed", selected);
   });
  }
 }
 /* الإذاعة تبويب حقيقي زي الرئيسية والمصحف والمواقيت: قسم جوه main بيظهر لما data-view="radio"،
   بيشترك معاهم في الشريط العلوي والسفلي وحركة الانتقال، من غير طبقة فوقية ولا قياس لمكان الشريط بالكود */
 var view = null;
 function mount() {
  if (view) return view;
  var main = document.querySelector("main");
  if (!main) return null;
  view = document.createElement("section");
  view.id = "radioView";
  view.className = "container rd-page rd-tab";
  view.dataset.v = "radio";
  const clock =
   '<details class="rd-clock"><summary><span class="rd-sl-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 14.4a8.2 8.2 0 0 1-11-11A8.8 8.8 0 1 0 20.7 14.4Z"/></svg></span><span class="rd-label">مؤقت النوم</span></summary><div class="rd-sl"><div class="skin-seg">' +
   [
    [0, "بدون"],
    [15, "١٥ د"],
    [30, "٣٠ د"],
    [60, "٦٠ د"]
   ]
    .map(function (x) {
     return '<button type="button" aria-pressed="false" data-sl="' + x[0] + '">' + x[1] + "</button>";
    })
    .join("") +
   "</div></div></details>";
  const note =
   '<p class="rd-note">البث المباشر من الإذاعات الرسمية (misrquran.gov.eg — aloula.sa)، وإذاعات القرّاء والسيرة من موقع mp3quran.net. قد يتوقف الصوت على الآيفون عند قفل الشاشة.</p>';
  view.innerHTML =
   '<header class="rd-top"><h1>الإذاعة</h1>' +
   clock +
   "</header>" +
   '<div class="rd-hero"><img loading="lazy" decoding="async" alt=""><div class="rd-identity"><div class="rd-badge"><span class="rd-eq" aria-hidden="true"><b></b><b></b><b></b></span><span class="rd-status" role="status"></span></div><img class="rd-logo" loading="lazy" decoding="async" hidden alt=""></div>' +
   '<div class="rd-caption"><h2></h2><span class="rd-place"></span><span class="rd-duration"></span></div>' +
   '<div class="air-wave"></div><div class="rd-console"><button type="button" data-star-current aria-label="حفظ المحطة">' +
   glyph("save") +
   "</button>" +
   '<button type="button" data-step="-1" aria-label="المحطة السابقة">' +
   glyph("next") +
   "</button>" +
   '<button type="button" class="rd-main">' +
   glyph("play") +
   glyph("stop") +
   "</button>" +
   '<button type="button" data-step="1" aria-label="المحطة التالية">' +
   glyph("back") +
   "</button>" +
   '<button type="button" data-open-player aria-label="فتح المشغّل">' +
   glyph("expand") +
   "</button></div></div>" +
   '<div class="rd-explore"><label class="rd-search">' +
   glyph("search") +
   '<input type="search" class="rd-find" placeholder="ابحث عن إذاعة أو قارئ" aria-label="ابحث عن إذاعة أو قارئ"></label>' +
   '<div class="rd-filters" role="group" aria-label="أقسام الإذاعة">' +
   categories.map(([id, title]) => '<button type="button" data-cat="' + id + '">' + title + "</button>").join("") +
   "</div></div>" +
   '<p class="rd-empty" role="status" hidden></p><div class="nt-body"><div class="rd-catalog"></div>' +
   note +
   "</div>";
  page = view;
  window.__wAudioFocus.waveform(view.querySelector(".air-wave"), 78);
  window.__wAudioFocus.swipe(view.querySelector(".rd-hero"));
  buildCatalog();
  const search = view.querySelector(".rd-find");
  search.addEventListener("input", filterStations);
  view.querySelector(".rd-clock").addEventListener("toggle", function () {
   if (this.open) this.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
  });
  view.addEventListener("click", function (e) {
   const btn = e.target.closest("button");
   if (!btn) {
    const card = e.target.closest(".rd-card");
    if (card) {
     const visible = card.querySelectorAll(".rd-choice:not([hidden])");
     if (visible.length === 1) play(visible[0].dataset.key);
     else visible[0]?.querySelector("button").focus();
    }
    return;
   }
   const d = btn.dataset;
   if (d.cat) {
    category = d.cat;
    search.value = "";
    filterStations();
    return;
   }
   if (d.listen) {
    play(d.listen);
    return;
   }
   if (d.fav || btn.hasAttribute("data-star-current")) {
    togFav(d.fav || featured().id);
    fill();
    if (btn.closest("[hidden]")) view.querySelector('[data-cat="saved"]').focus();
    return;
   }
   if (d.sl != null) {
    setSleep(+d.sl);
    view.querySelector(".rd-clock").open = false;
    view.querySelector("summary").focus();
    return;
   }
   if (d.step) {
    play(ST[(ST.indexOf(featured()) + Number(d.step) + ST.length) % ST.length].id);
    return;
   }
   if (btn.hasAttribute("data-open-player")) {
    expandStation();
    return;
   }
   if (btn.matches(".rd-main")) {
    if (cur && state !== "err") stop();
    else play(featured().id);
   }
  });
  if (window.IntersectionObserver) {
   const observer = new IntersectionObserver(
    entries => {
     document.documentElement.classList.toggle("rd-controls-visible", entries[0].intersectionRatio > 0.6);
    },
    { threshold: [0, 0.6, 1], rootMargin: "-88px 0px -88px" }
   );
   observer.observe(view.querySelector(".rd-console"));
  }
  main.appendChild(view);
  fill();
  return view;
 }
 function openPage() {
  mount();
  if (window.__goTab) __goTab("radio");
  else if (window.__setView) __setView("radio");
 }
 window.__openRadio = openPage;
 /* مداخل: كارت في الرئيسية بعد بطاقة القرآن، وزر في تبويب المصحف */
 function entries() {
  if (document.getElementById("rdTile")) return;
  var k = document.getElementById("kidsTile") || document.getElementById("quranCard");
  if (!k) return;
  var t = document.createElement("button");
  t.type = "button";
  t.id = "rdTile";
  t.className = "kd-tile container rd-home";
  t.innerHTML =
   '<span class="kd-art rd-art"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M7 8l9-5"/><circle cx="15.5" cy="14" r="2.5"/><path d="M6.5 12.5h4M6.5 15.5h4"/></svg></span><span><b>إذاعة القرآن الكريم</b><small>مكة · القاهرة · السعودية · القرّاء · السيرة</small></span>';
  t.onclick = openPage;
  k.after(t);
 }
 __wOnDom(function () {
  entries();
  mount();
 });
 entries();
 mount();
 __wOnView(function () {
  if (document.documentElement.dataset.view === "radio") warm();
 });
 setTimeout(entries, 1500);
 __wEvery(30, function () {
  if (sleepAt && !expireSleep()) render();
  else if (started) updateElapsed();
 });
})();
