/*radio*/ (function () {
 var ST = [
  {
   id: "makkah",
   native: "https://stream.radiojar.com/4wqre23fytzuv",
   name: "إذاعة القرآن الكريم — مكة المكرمة",
   sub: "بث مباشر من مكة المكرمة",
   flag: "🕋",
   g: 0,
   u: ["/api/radio/makkah", "https://edge.mixlr.com/channel/rwumx"]
  },
  {
   id: "cairo",
   native: "https://stream.radiojar.com/8s5u5tpdtwzuv",
   nativeFallback: [
    "https://stream.radiojar.com/8s5u5tpdtwzuv",
    "https://service.webvideocore.net/CL1olYogIrDWvwqiIKK7eCxOS4PStqG9DuEjAr2ZjZQtvS3d4y9r0cvRhvS17SGN/a_7a4vuubc6mo8.m3u8",
    "/api/radio/cairo",
    "https://stream.zeno.fm/tv0x28xvyc9uv"
   ],
   name: "إذاعة القرآن الكريم من القاهرة",
   sub: "مصر — بث مباشر",
   flag: "🇪🇬",
   g: 0,
   u: ["/api/radio/cairo"]
  },
  {
   id: "saudi",
   name: "إذاعة القرآن الكريم السعودية",
   sub: "هيئة الإذاعة والتلفزيون · الرياض",
   flag: "🇸🇦",
   g: 0,
   u: ["https://stream.radiojar.com/0tpy1h0kxtzuv"]
  },
  /* إذاعات رسمية تابعة لهيئات الدول. كل عنوان متاخد من مشغّل الهيئة نفسها (24 ديسمبر 2026):
     jrtv.gov.jo — maraya.sba.net.ae/live/8 — bna.bh/LiveTVRadio — my.radioalgerie.dz/coran */
  {
   id: "jordan",
   name: "إذاعة القرآن الكريم الأردنية",
   sub: "مؤسسة الإذاعة والتلفزيون · عمّان",
   g: 0,
   // مش quranradio.m3u8: بيعلن مسار فيديو فاضي، فمشغّل آيفون بيستناه ومابيبدأش
   u: ["https://jrtv-live.ercdn.net/jrradio/quranradiovideo.m3u8"]
  },
  {
   id: "sharjah",
   name: "إذاعة القرآن الكريم من الشارقة",
   sub: "هيئة الشارقة للإذاعة والتلفزيون · الإمارات",
   g: 0,
   u: ["https://live.kwikmotion.com/smcquranlive/quranradiolive/playlist.m3u8"]
  },
  {
   id: "bahrain",
   name: "إذاعة القرآن الكريم من البحرين",
   sub: "البث الرسمي · المنامة",
   g: 0,
   u: ["https://5c7b683162943.streamlock.net/live/ngrp:radio-106-1_all/playlist.m3u8"]
  },
  {
   id: "algeria",
   name: "إذاعة القرآن الكريم الجزائرية",
   sub: "الإذاعة الجزائرية · الجزائر",
   g: 0,
   u: ["https://webradio1.tda.dz:8001/Coran_64K.mp3"]
  },
  {
   id: "minsh",
   name: "محمد صديق المنشاوي",
   sub: "مرتّل",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/mohammed_siddiq_alminshawi"]
  },
  {
   id: "minshm",
   name: "محمد صديق المنشاوي",
   sub: "مجوّد",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/mohammed_siddiq_alminshawi_mojawwad"]
  },
  {
   id: "husr",
   name: "محمود خليل الحصري",
   sub: "مرتّل",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/mahmoud_khalil_alhussary"]
  },
  {
   id: "husrm",
   name: "محمود خليل الحصري",
   sub: "مجوّد",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/mahmoud_khalil_alhussary_mojawwad"]
  },
  {
   id: "basit",
   name: "عبد الباسط عبد الصمد",
   sub: "مرتّل",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/abdulbasit_abdulsamad"]
  },
  {
   id: "basitm",
   name: "عبد الباسط عبد الصمد",
   sub: "مجوّد",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad"]
  },
  {
   id: "afasy",
   name: "مشاري العفاسي",
   sub: "مرتّل",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/mishary_alafasi"]
  },
  {
   id: "sudais",
   name: "عبد الرحمن السديس",
   sub: "إمام الحرم المكي",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/abdulrahman_alsudaes"]
  },
  {
   id: "shuraim",
   name: "سعود الشريم",
   sub: "إمام الحرم المكي",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/saud_alshuraim"]
  },
  {
   id: "maher",
   name: "ماهر المعيقلي",
   sub: "إمام الحرم المكي",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/maher"]
  },
  {
   id: "huthq",
   name: "علي الحذيفي",
   sub: "رواية قالون عن نافع",
   flag: "🎙️",
   g: 1,
   u: ["https://backup.qurango.net/radio/ali_alhuthaifi_qalon"]
  },
  {
   id: "binhameed",
   name: "أحمد بن طالب بن حميد",
   sub: "إمام المسجد النبوي",
   g: 1,
   u: ["https://backup.qurango.net/radio/a_binhameed"]
  },
  { id: "qatami", name: "ناصر القطامي", sub: "مرتّل", g: 1, u: ["https://backup.qurango.net/radio/nasser_alqatami"] },
  { id: "dosari", name: "ياسر الدوسري", sub: "مرتّل", g: 1, u: ["https://backup.qurango.net/radio/yasser_aldosari"] },
  { id: "ajmy", name: "أحمد العجمي", sub: "مرتّل", g: 1, u: ["https://backup.qurango.net/radio/ahmad_alajmy"] },
  { id: "ghamdi", name: "سعد الغامدي", sub: "مرتّل", g: 1, u: ["https://backup.qurango.net/radio/saad_alghamdi"] },
  {
   id: "joh",
   name: "عبد الله عواد الجهني",
   sub: "مرتّل",
   g: 1,
   u: ["https://backup.qurango.net/radio/abdullah_aljohany"]
  },
  {
   id: "tarateel",
   name: "تراتيل قصيرة متميزة",
   sub: "تلاوات متنوعة هادئة",
   flag: "🌙",
   g: 1,
   u: ["https://backup.qurango.net/radio/tarateel"]
  },
  {
   id: "mukh",
   name: "المختصر في السيرة النبوية",
   sub: "سيرة",
   flag: "📜",
   g: 2,
   u: ["https://backup.qurango.net/radio/almukhtasar_fi_alsiyra"]
  },
  {
   id: "zilal",
   name: "في ظلال السيرة النبوية",
   sub: "٤٠٠ حلقة",
   flag: "📜",
   g: 2,
   u: ["https://backup.qurango.net/radio/fi_zilal_alsiyra"]
  },
  {
   id: "sahaba",
   name: "صور من حياة الصحابة والتابعين",
   sub: "قصص",
   flag: "📜",
   g: 2,
   u: ["https://backup.qurango.net/radio/sahabah"]
  },
  {
   id: "tafsir",
   name: "المختصر في تفسير القرآن الكريم",
   sub: "MP3Quran",
   g: 3,
   u: ["https://backup.qurango.net/radio/mukhtasartafsir"]
  },
  { id: "ruqya", name: "الرقية الشرعية", sub: "MP3Quran", g: 3, u: ["https://backup.qurango.net/radio/roqiah"] },
  { id: "sabah", name: "أذكار الصباح", sub: "MP3Quran", g: 3, u: ["https://backup.qurango.net/radio/athkar_sabah"] },
  { id: "masa", name: "أذكار المساء", sub: "MP3Quran", g: 3, u: ["https://backup.qurango.net/radio/athkar_masa"] }
 ];
 // Media3 can follow RadioJar directly; keep the site endpoint as an Android fallback.
 if (window.__BgAudio)
  ST.forEach(function (station) {
   if (station.native) station.u.unshift(station.native);
  });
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
  return window.__BgAudio && s.nativeFallback ? s.nativeFallback : s.u;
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
  clearTimeout(A._w);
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
   "مؤقت النوم" + (sleepAt ? " · يتوقف بعد " + AR(Math.max(1, Math.ceil((sleepAt - Date.now()) / 60000))) + " د" : "");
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
   '"><span class="rd-fl"><img src="' +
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
  ui = 0;
  tries = 0;
  start();
 }
 function start() {
  var s = st(cur);
  if (!A) {
   A = new (window.__BgAudio || Audio)();
   A.addEventListener("playing", onPlaying);
   A.addEventListener("waiting", function () {
    if (state !== "live") return;
    pauseClock();
    state = "buf";
    render();
    clearTimeout(A._w);
    A._w = setTimeout(function () {
     if (state === "buf") retry();
    }, 20000);
   });
   A.addEventListener("error", retry);
   A.addEventListener("superseded", stop);
   A.preload = "auto";
  }
  window.__wAudioFocus.claim(A, stop);
  state = "load";
  render();
  var source = sources(s)[ui],
   url = new URL(source, location.origin);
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
 function retry() {
  if (state === "idle" || state === "err" || !cur || retryT) return;
  pauseClock();
  state = "buf";
  render();
  var id = cur,
   s = st(id),
   list = sources(s),
   max = window.__BgAudio && s.nativeFallback ? list.length : 7;
  tries++;
  if (tries >= max) {
   state = "err";
   stopAudio();
   render();
   toastx("تعذّر الاتصال بالبث، حاول لاحقًا");
   return;
  }
  ui = (ui + 1) % list.length;
  retryT = setTimeout(function () {
   retryT = 0;
   if (state !== "idle" && cur === id) start();
  }, 1500);
 }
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
 function setSleep(m) {
  sleepMinutes = m;
  clearTimeout(sleepT);
  sleepAt = 0;
  if (m > 0) {
   sleepAt = Date.now() + m * 60000;
   sleepT = setTimeout(function () {
    stop();
    toastx("توقفت الإذاعة (مؤقت النوم)");
   }, m * 60000);
  }
  render();
 }
 var AR = __ar;
 /* شريط التشغيل المصغّر */
 var page = null;
 function render() {
  var lbl = function () {
   return state === "live"
    ? "مباشر"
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
    lbl() + (sleepAt ? " · يتوقف بعد " + AR(Math.max(1, Math.round((sleepAt - Date.now()) / 60000))) + " د" : ""),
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
   '<div class="rd-hero"><img alt=""><div class="rd-identity"><div class="rd-badge"><span class="rd-eq" aria-hidden="true"><b></b><b></b><b></b></span><span class="rd-status" role="status"></span></div><img class="rd-logo" hidden alt=""></div>' +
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
 setTimeout(entries, 1500);
 __wEvery(30, function () {
  if (sleepAt) render();
  else if (started) updateElapsed();
 });
})();
