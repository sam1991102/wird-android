(() => {
 "use strict";
 /* ===== المصحف المدني: نفس صفحات مصحف المدينة سطرًا بسطر (خطوط مجمع الملك فهد QCF) ===== */
 const IDX = window.__MUSHAF_IDX || [];
 if (!IDX.length) return;
 const AR = __ar;
 const FONT = window.__wMushafFiles.font;
 const CACHE = {},
  FONTS = {},
  PENDING = {};
 const meta = window.__loadMushafMeta;
 function data(n) {
  touch(n);
  if (CACHE[n]) return Promise.resolve(CACHE[n]);
  return (
   PENDING[n] ||
   (PENDING[n] = fetchPage(n)
    .then(page => (CACHE[n] = page))
    .finally(() => {
     delete PENDING[n];
     touch(n);
    }))
  );
 }
 async function fetchPage(n) {
  const files = window.__wMushafFiles;
  if (window.__WIRD_NATIVE)
   try {
    return await files.readPage(await fetch("/qdata/p/" + n + ".json"), n);
   } catch (_) {}
  return files.page(n);
 }
 // Keep rendered pages and the Basmala font pinned. Disk copies are independent.
 const recent = new Map(),
  faces = new Map();
 function touch(n) {
  recent.delete(n);
  recent.set(n, true);
  if (recent.size <= 12) return;
  const pinned = new Set([1, cur, n, navigation.target]);
  document.querySelectorAll(".mp-page[data-p],.qw-sheet[data-p]").forEach(p => pinned.add(+p.dataset.p));
  for (const k of recent.keys()) {
   if (recent.size <= 12) break;
   if (pinned.has(k) || PENDING[k] || (FONTS[k] && !faces.has(k))) continue;
   if (faces.has(k)) document.fonts.delete(faces.get(k));
   faces.delete(k);
   recent.delete(k);
   delete CACHE[k];
   delete FONTS[k];
  }
 }
 function font(n) {
  touch(n);
  if (FONTS[n]) return FONTS[n];
  FONTS[n] = (async () => {
   const url = FONT(n);
   let source = (window.__WIRD_NATIVE ? "url(/qdata/f/p" + n + '.woff2) format("woff2"),' : "") + "url(" + url + ")";
   if (!window.__WIRD_NATIVE)
    try {
     const cache = await window.__wMushafFiles.open(),
      cached = await cache.match(url);
     if (cached) source = await cached.arrayBuffer();
    } catch (e) {}
   const load = src => new FontFace("qcf" + n, src, { display: "block" }).load();
   let face;
   try {
    face = await load(source);
   } catch (error) {
    if (typeof source === "string") throw error;
    const cache = await window.__wMushafFiles.open();
    await cache.delete(url);
    face = await load("url(" + url + ")");
   }
   faces.set(n, face);
   touch(n);
   document.fonts.add(face);
   return face;
  })().catch(e => {
   delete FONTS[n];
   throw e;
  });
  return FONTS[n];
 }
 // Only the current request may commit a page, publish progress or start audio.
 const LAST = "wird-mushaf-page";
 const navigation = { revision: 0, target: 0 };
 let cur = 0,
  ov,
  audio;
 function active(revision) {
  return !ov.hidden && revision === navigation.revision;
 }
 function primaryPage() {
  return ov.querySelector(".mp-page:not(.mp-out):not(.mp-companion)");
 }
 const nm = s => IDX[s - 1][0].replace(/^سُورَةُ\s*/, "");
 // Browser controls live outside the QCF page. Never rebuild the book to fold them.
 let desktopPanels;
 function setupDesktop() {
  if (desktopPanels || !matchMedia("(min-width: 1100px)").matches) return;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "qw-toggle r-btn";
  toggle.setAttribute("aria-controls", "qw-index qw-tools");
  ov.querySelector(".mp-bar [data-m=close]").after(toggle);
  const index = document.createElement("aside"),
   tools = document.createElement("aside");
  index.id = "qw-index";
  tools.id = "qw-tools";
  index.className = tools.className = "qw-side";
  index.setAttribute("aria-label", "فهرس السور");
  tools.setAttribute("aria-label", "أدوات القراءة");
  index.innerHTML =
   '<h3>فهرس السور</h3><input type="search" placeholder="اسم السورة أو رقم الصفحة" aria-label="اسم السورة أو رقم الصفحة"><div class="qw-list"></div><small role="status"></small><button type="button" class="qw-all">كل السور (' +
   AR(IDX.length) +
   ")</button>";
  const icons = [
   ["إخفاء الأدوات", "M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5"],
   ["آياتي المحفوظة", "M6 3h12v18l-6-4-6 4Z"],
   ["البحث في القرآن", "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6"],
   ["تفسير الآيات", "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"]
  ];
  tools.innerHTML =
   "<h3>أدوات القراءة</h3>" +
   icons
    .map(
     ([title, path]) =>
      '<button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
      path +
      '"/></svg>' +
      title +
      "</button>"
    )
    .join("") +
   "<p>اختر آية من المصحف لعرض تفسيرها أو الاستماع إليها.</p>";
  ov.append(index, tools);
  const input = index.querySelector("input"),
   list = index.querySelector(".qw-list"),
   notice = index.querySelector("small");
  const normalize = t =>
   t
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/^سوره\s*/, "")
    .trim();
  const rows = IDX.map((entry, i) => {
   const row = document.createElement("button");
   row.type = "button";
   row.dataset.s = String(i + 1);
   row.innerHTML =
    '<span class="mh-med">' +
    AR(i + 1) +
    "</span><span><b></b><small>" +
    (entry[1] === "m" ? "مكية" : "مدنية") +
    " · " +
    AR(entry[2]) +
    "</small></span>";
   row.querySelector("b").textContent = nm(i + 1);
   list.append(row);
   return { row, name: normalize(nm(i + 1)) };
  });
  function filter() {
   const query = normalize(input.value);
   let count = 0;
   for (const { row, name } of rows) {
    row.hidden = !name.includes(query);
    if (!row.hidden) count++;
   }
   notice.textContent = count
    ? ""
    : /^[٠-٩0-9]+$/.test(query)
      ? "اضغط إدخال للانتقال إلى الصفحة"
      : "لا توجد سورة بهذا الاسم";
   list.scrollTop = 0;
  }
  const verses = document.createElement("select");
  verses.setAttribute("aria-label", "اختر آية للتفسير");
  tools.querySelector("p").before(verses);
  function select() {
   const page = ov.querySelector(".mp-page:not(.mp-out)");
   const active = page?.querySelector(".mp-w");
   if (!active) return;
   if (verses.dataset.page !== page.dataset.p) {
    verses.dataset.page = page.dataset.p;
    verses.replaceChildren(new Option("اختر آية للتفسير", ""));
    const seen = new Set();
    page.querySelectorAll(".mp-w").forEach(word => {
     const { s, a } = word.dataset,
      key = s + ":" + a;
     if (seen.has(key)) return;
     seen.add(key);
     verses.add(new Option(nm(+s) + " · " + AR(+a), key));
    });
   }
   list.querySelectorAll("[aria-current]").forEach(x => x.removeAttribute("aria-current"));
   const row = rows[+active.dataset.s - 1]?.row;
   if (!row) return;
   row.setAttribute("aria-current", "true");
   if (!row.hidden && list.clientHeight) list.scrollTop = Math.max(0, row.offsetTop - list.clientHeight / 3);
  }
  function fold(value) {
   ov.classList.toggle("qw-fold", value);
   toggle.setAttribute("aria-expanded", String(!value));
   toggle.textContent = value ? "إظهار الأدوات" : "طيّ الأدوات";
   if (!value) select();
  }
  const key = "wird-web-quran-fold";
  function switchPanels() {
   const folded = !ov.classList.contains("qw-fold");
   fold(folded);
   toggle.focus({ preventScroll: true });
   try {
    localStorage.setItem(key, folded ? "1" : "0");
   } catch (_) {}
  }
  let saved = false;
  try {
   saved = localStorage.getItem(key) === "1";
  } catch (_) {}
  fold(saved);
  toggle.onclick = switchPanels;
  async function jump(query) {
   try {
    const revision = navigation.revision;
    const result = await window.__mvResolve(query);
    if (!active(revision)) return;
    if (!result?.p) {
     notice.textContent = result?.err || "لم يتم العثور على السورة";
     return;
    }
    input.value = "";
    filter();
    if (navigation.target !== result.p) {
     stopPlay();
     if (!(await go(result.p, 0))) return;
    }
    select();
   } catch (_) {
    notice.textContent = "تعذّر فتح الصفحة";
   }
  }
  input.oninput = filter;
  input.onkeydown = e => {
   e.stopPropagation();
   if (e.key === "Enter") {
    e.preventDefault();
    if (input.value.trim()) jump(input.value.trim());
   }
   if (e.key === "Escape") {
    input.value = "";
    filter();
    select();
    input.blur();
   }
  };
  list.addEventListener("click", e => {
   const row = e.target instanceof Element && e.target.closest("button");
   if (row) jump(row.dataset.s + ":1");
  });
  index.querySelector(".qw-all").addEventListener("click", () => {
   input.value = "";
   filter();
   input.focus();
  });
  const [hide, bookmarks, search, tafsir] = tools.querySelectorAll("button");
  hide.onclick = switchPanels;
  bookmarks.onclick = () => {
   close();
   window.__openBookmarks();
  };
  search.onclick = () => {
   close();
   window.__openMushaf(lf, "");
  };
  function showVerse() {
   const [s, a] = verses.value.split(":").map(Number);
   const page = ov.querySelector(".mp-page:not(.mp-out)");
   const word = page?.querySelector(s && a ? '.mp-w[data-s="' + s + '"][data-a="' + a + '"]' : ".mp-w");
   if (word) window.__wVerseDetails(word, true);
  }
  tafsir.onclick = showVerse;
  verses.onchange = () => {
   if (verses.value) showVerse();
  };
  verses.onkeydown = e => e.stopPropagation();
  for (const panel of [index, tools]) panel.addEventListener("click", event => event.stopPropagation());
  desktopPanels = { select };
 }
 function build() {
  ov = document.createElement("div");
  ov.className = "mp";
  ov.setAttribute("role", "dialog");
  ov.setAttribute("aria-modal", "true");
  ov.setAttribute("aria-label", "المصحف");
  ov.hidden = true;
  ov.innerHTML =
   '<header class="mp-bar"><button type="button" class="r-btn" data-m="close" aria-label="إغلاق"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button type="button" class="mp-title" data-m="index" aria-label="فهرس السور"><strong></strong><small></small></button><button type="button" class="r-btn r-play" data-m="play" aria-label="استماع"><svg class="ic" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button><button type="button" class="r-btn mp-spread-toggle" data-m="spread" aria-pressed="false">صفحتان</button><button type="button" class="mp-rep" data-m="rep" aria-label="تكرار الآية"></button></header><button type="button" class="btn btn-soft btn-sm mp-resume" data-m="resume" hidden>تابع القراءة من هنا</button>' +
   '<div class="mp-stage"><div class="mp-book"></div><button type="button" class="mp-edge mp-next" data-m="next" aria-label="الصفحة التالية"></button><button type="button" class="mp-edge mp-prev" data-m="prev" aria-label="الصفحة السابقة"></button></div>' +
   '<footer class="mp-foot"><button type="button" class="r-btn" data-m="prev" aria-label="الصفحة السابقة"><svg class="ic" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button><button type="button" class="r-btn mp-z" data-m="zout" aria-label="تصغير الخط">أ−</button><label class="mp-jump"><span>صفحة</span><input type="text" inputmode="numeric" maxlength="3" aria-label="رقم الصفحة" onfocus="this.select()"><span class="mp-of">من ٦٠٤</span></label><button type="button" class="r-btn" data-m="next" aria-label="الصفحة التالية"><svg class="ic" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="r-btn mp-z" data-m="zin" aria-label="تكبير الخط">أ+</button></footer>';
  document.body.append(ov);
  ov.addEventListener("click", e => {
   const b = e.target.closest("[data-m]");
   if (!b) return;
   const m = b.dataset.m;
   if (m === "close") close();
   else if (m === "next") step(1);
   else if (m === "prev") step(-1);
   else if (m === "resume" && CACHE[cur]) {
    side = false;
    label();
   } else if (m === "spread") {
    if (getZ() > 1) {
     wide = true;
     setZ(1);
    } else {
     turnEpoch++;
     wide = !wide;
     syncSpread();
    }
    try {
     localStorage.setItem("wird-mp-spread", wide ? "1" : "0");
    } catch (_) {}
   } else if (m === "index") {
    close();
    window.__openMushaf && window.__openMushaf();
   } else if (m === "play") play();
   else if (m === "rep") {
    const L = [1, 2, 3, 5, 7, 10],
     v = +(localStorage.getItem("wird-mp-rep") || 1);
    const nx = L[(L.indexOf(v) + 1) % L.length];
    try {
     localStorage.setItem("wird-mp-rep", nx);
    } catch (_) {}
    pl.c = 1;
    repLbl();
    typeof toast === "function" && toast(nx > 1 ? "تكرار كل آية " + AR(nx) + " مرات" : "بدون تكرار");
   } else if (m === "zin" || m === "zout") setZ(getZ() + (m === "zin" ? 0.2 : -0.2));
  });
  const inp = ov.querySelector(".mp-jump input");
  inp.addEventListener("change", () => {
   const value = inp.value
    .trim()
    .replace(/[٠-٩]/g, __en)
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
   const n = Number(value);
   if (/^\d+$/.test(value) && n >= 1 && n <= 604) {
    inp.value = AR(cur || 1);
    go(n, n > cur ? 1 : -1);
   } else {
    inp.value = AR(cur || 1);
    if (typeof toast === "function") toast("رقم الصفحة من ١ إلى ٦٠٤");
   }
  });
  inp.addEventListener("keydown", e => {
   if (e.key === "Enter") {
    e.preventDefault();
    inp.blur();
   }
  });
  resetGesture = bindGestures(ov.querySelector(".mp-stage"));
  document.addEventListener("keydown", e => {
   if (ov.hidden || document.querySelector(".wd-sheet:not([hidden])")) return;
   if (e.key === "Escape") close();
   else if (!e.target.closest?.("input,textarea,select,[contenteditable]")) {
    if (e.key === "ArrowLeft") step(1);
    if (e.key === "ArrowRight") step(-1);
   }
  });
  window.__mpFlip = step;
  /* مساحة الصفحة اتغيّرت (الشريطين ظهروا أو اختفوا). المكبّرة عرضها ثابت، فيكفي تحريك أزرار الجنب من غير ما مكان القراءة يتغيّر */
  window.__mpRefit = () => (getZ() > 1 ? edgeBox() : syncSpread());
  addEventListener("resize", () => {
   if (!ov.hidden) {
    setupDesktop();
    syncSpread();
    desktopPanels?.select();
    if (ov.classList.contains("qw-zoom")) edgeBox();
   }
  });
 }
 let resetGesture = () => {};
 function bindGestures(stage) {
  let gesture = null,
   frame = 0;
  const distance = touches =>
   Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
  const reset = () => {
   cancelAnimationFrame(frame);
   frame = 0;
   gesture = null;
   window.__mpEdge = null;
  };
  stage.addEventListener(
   "touchstart",
   e => {
    if (e.touches.length === 2) {
     reset();
     gesture = { type: "pinch", distance: distance(e.touches), initial: getZ(), value: getZ() };
     return;
    }
    if (e.touches.length !== 1) {
     reset();
     return;
    }
    const { clientX: x, clientY: y } = e.touches[0];
    let direction = 1;
    try {
     if (localStorage.getItem("wird-swipe") === "ltr") direction = -1;
    } catch (_) {}
    gesture = { type: "swipe", x, y, direction };
    if (x < 32 || x > innerWidth - 32) {
     if (!window.__WIRD_NATIVE && !e.target.closest?.(".mp-w") && e.cancelable) e.preventDefault();
     window.__mpEdge = { t: Date.now(), d: (x < 32 ? 1 : -1) * direction };
    }
   },
   { passive: false }
  );
  for (const type of ["gesturestart", "gesturechange", "gestureend"])
   ov.addEventListener(type, e => e.preventDefault(), { passive: false });
  stage.addEventListener(
   "touchmove",
   e => {
    if (e.touches.length !== 2 || gesture?.type !== "pinch" || !gesture.distance) return;
    if (e.cancelable) e.preventDefault();
    gesture.value = normalizeZoom((gesture.initial * distance(e.touches)) / gesture.distance);
    if (!frame)
     frame = requestAnimationFrame(() => {
      frame = 0;
      if (gesture?.type === "pinch") applyZoom(gesture.value);
     });
   },
   { passive: false }
  );
  stage.addEventListener(
   "touchcancel",
   () => {
    if (gesture?.type === "pinch") applyZoom(gesture.initial);
    reset();
   },
   { passive: true }
  );
  stage.addEventListener("touchend", e => {
   const g = gesture;
   reset();
   if (!g) return;
   if (g.type === "pinch") {
    setZ(g.value);
    return;
   }
   if (e.touches.length) return;
   const dx = e.changedTouches[0].clientX - g.x,
    dy = e.changedTouches[0].clientY - g.y;
   if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
    if (e.cancelable) e.preventDefault();
    step(dx * g.direction > 0 ? 1 : -1);
   }
  });
  return reset;
 }
 /* حبر بعض كلمات QCF (الكشيدة) بيمتد فوق الكلمة اللي بعدها: عند التكبير والكلام بيكمل في السطر اللي بعده، الكلمتين دول لازم يفضلوا جنب بعض */
 const inkCtx = document.createElement("canvas").getContext("2d");
 function markGlue(n, line) {
  try {
   inkCtx.font = "100px qcf" + n;
   inkCtx.direction = "ltr";
   inkCtx.textAlign = "left";
   const ink = line.map(w => {
    const m = inkCtx.measureText(w.c);
    return { tail: m.actualBoundingBoxLeft / 100, head: (m.actualBoundingBoxRight - m.width) / 100 };
   });
   for (let i = 0; i < line.length - 1; i++) if (ink[i].tail > 0.12 || ink[i + 1].head > 0.12) line[i].g = true;
  } catch (_) {}
 }
 function glue(p) {
  for (const line of p.querySelectorAll(".mp-line:not(.mp-sura):not(.mp-basm)")) {
   let run = [];
   const flush = () => {
    if (run.length > 1) {
     const unit = document.createElement("span");
     unit.className = "mp-unit";
     const last = run[run.length - 1],
      spaces = run.map(w => w.nextSibling);
     run[0].before(unit);
     run.forEach((w, i) => {
      unit.append(w);
      if (w !== last && spaces[i]?.nodeType === 3) unit.append(spaces[i]);
     });
    }
    run = [];
   };
   for (const w of [...line.children]) {
    if (!w.classList.contains("mp-w")) continue;
    run.push(w);
    if (!w.dataset.g) flush();
   }
   flush();
  }
 }
 function unglue(p) {
  for (const unit of p.querySelectorAll(".mp-unit")) unit.replaceWith(...unit.childNodes);
 }
 async function pageEl(n) {
  const [j] = await Promise.all([data(n), font(n)]);
  /* الآية اللي بتبدأ في الصفحة اللي قبلها بترجع كاملة: نسيب كلمات الصفحة دي بس، وإلا كلمات الصفحة التانية بتطلع بحروف غلط في آخر الصفحة */
  const vs = j.verses
   .map(v => ({ ...v, words: v.words.filter(w => w.page_number == null || +w.page_number === n) }))
   .filter(v => v.words.length);
  const L = {};
  let first = null;
  for (const v of vs) {
   const [s, a] = v.verse_key.split(":").map(Number);
   if (!first) first = [s, a, v.juz_number];
   for (const w of v.words) {
    (L[w.line_number] = L[w.line_number] || []).push({ c: w.code_v2, s, a, end: w.char_type_name === "end" });
   }
  }
  for (const line of Object.values(L)) markGlue(n, line);
  const H = {};
  for (const v of vs) {
   const [s, a] = v.verse_key.split(":").map(Number);
   if (a !== 1) continue;
   const ln = v.words[0].line_number;
   if (s === 1 || s === 9) {
    H[ln - 1] = { t: "h", s };
   } else {
    H[ln - 1] = { t: "b", s };
    H[ln - 2] = { t: "h", s };
   }
  }
  if (n > 1 && Object.values(H).some(x => x.t === "b")) await font(1);
  const div = document.createElement("article");
  div.className = "mp-page" + (n <= 2 ? " mp-open" : "");
  div.dataset.p = n;
  let h =
   '<div class="mp-head"><span>' +
   nm(first[0]) +
   "</span><span>الجزء " +
   AR(first[2]) +
   '</span></div><div class="mp-lines" style="font-family:qcf' +
   n +
   '">';
  for (let i = 1; i <= 15; i++) {
   if (L[i]) {
    h +=
     '<div class="mp-line">' +
     L[i]
      .map(
       w =>
        '<span class="mp-w' +
        (w.end ? " mp-e" : "") +
        '" data-s="' +
        w.s +
        '" data-a="' +
        w.a +
        '"' +
        (w.g ? ' data-g="1"' : "") +
        ">" +
        w.c +
        "</span>"
      )
      .join(" ") +
     " </div>";
   } else if (H[i] && H[i].t === "h") {
    {
     const X = IDX[H[i].s - 1] || [];
     h +=
      '<div class="mp-line mp-sura"><i class="ms-t"><b>' +
      (X[1] === "d" ? "مدنية" : "مكية") +
      "</b></i><span>سُورَةُ " +
      nm(H[i].s) +
      '</span><i class="ms-n" aria-label="' +
      AR(X[2] || 0) +
      (X[2] >= 3 && X[2] <= 10 ? " آيات" : " آية") +
      '"><b>' +
      AR(X[2] || 0) +
      "</b></i></div>";
    }
   } else if (H[i] && H[i].t === "b") {
    /* البسملة بنفس رسم مصحف المدينة: كلماتها من خط صفحة الفاتحة */ h +=
     '<div class="mp-line mp-basm" aria-label="بسم الله الرحمن الرحيم"><span style="font-family:qcf1">\ufc41 \ufc42 \ufc43 \ufc44</span></div>';
   } else if (n > 2) h += '<div class="mp-line mp-empty"></div>';
  }
  h += '</div><div class="mp-num">' + AR(n) + "</div>";
  div.innerHTML = h;
  return div;
 }
 // Reuse the page renderer at a fixed reference size. Scale only after measuring QCF.
 const previewMedia = matchMedia("(min-width: 1100px)");
 let previewVersion = 0;
 window.__webMushafPreview = async function (book, right, left) {
  const version = ++previewVersion;
  if (!previewMedia.matches || !document.documentElement.matches('[data-view="mushaf"]')) return;
  if (book.dataset.preview === String(right)) return;
  book.removeAttribute("data-preview");
  book.querySelectorAll(".qw-sheet").forEach(node => node.remove());
  try {
   const pages = await Promise.all([pageEl(right), pageEl(left)]);
   if (version !== previewVersion || !previewMedia.matches || !book.offsetWidth) return;
   const leaves = book.querySelectorAll(".mh-leaf");
   pages.forEach((page, i) => {
    page.classList.replace("mp-page", "qw-sheet");
    page.setAttribute("aria-hidden", "true");
    leaves[i].append(page);
    layout(page, true);
   });
   book.dataset.preview = String(right);
  } catch (_) {
   // The original text preview remains available offline.
   if (version === previewVersion) book.querySelectorAll(".qw-sheet").forEach(node => node.remove());
  }
 };
 previewMedia.addEventListener?.("change", () => {
  const book = document.querySelector("#mushafView .mh-book");
  if (!book) return;
  const right = Number(book.dataset.right);
  if (right) window.__webMushafPreview(book, right, right + 1);
 });
 /* موبايل بالعرض: الارتفاع مايكفيش ١٥ سطر، فالصفحة بتاخد عرض الشاشة وتتمرّر لتحت بنفس سطورها */
 const landscape = matchMedia("(orientation:landscape) and (max-height:500px) and (min-width:560px)");
 function layout(p, preview = false) {
  if (!p) return;
  const stage = ov?.querySelector(".mp-stage"),
   scrolled = stage?.scrollTop || 0;
  const z = preview ? 1 : getZ(),
   tall = !preview && landscape.matches;
  p.classList.remove("mp-tall");
  if (!preview) ov.classList.toggle("mp-land", tall);
  /* القياس دايمًا على الصفحة بحجمها الأصلي؛ التكبير بيتطبّق بعد القياس */
  p.classList.remove("mp-zoom");
  p.style.removeProperty("--mp-fit");
  unglue(p);
  if (!preview) ov.classList.remove("qw-zoom");
  const box = p.querySelector(".mp-lines"),
   lines = [...box.querySelectorAll(".mp-line")];
  const W = box.clientWidth;
  const test = 18;
  box.style.fontSize = test + "px";
  let maxw = 1;
  const wordLines = lines.filter(l => !l.matches(".mp-sura,.mp-basm,.mp-empty"));
  wordLines.forEach(l => {
   l.style.justifyContent = "center";
   l.style.gap = "0";
  });
  wordLines.forEach(l => {
   const w = [...l.children].reduce((a, c) => a + c.getBoundingClientRect().width, 0);
   l._w = w;
   maxw = Math.max(maxw, w);
  });
  const LH = 1.85,
   opening = p.classList.contains("mp-open"),
   rows = opening ? lines.length : 15;
  const gaps = opening ? (rows - 1) * 0.15 : 0;
  const byWidth = (test * W * 0.985) / maxw;
  // صفحتا الفاتحة والبقرة سطورهم قصيرة: مايكبروش عن باقي الصفحات
  const fs = tall
   ? Math.min(byWidth, W / (opening ? 17 : 1))
   : Math.min(byWidth, (box.clientHeight - 2) / (rows * LH + gaps));
  box.style.fontSize = fs + "px";
  box.style.lineHeight = LH;
  for (const line of wordLines) {
   const natural = (line._w * fs) / test,
    short = natural < W * 0.82;
   line.style.justifyContent = opening || short ? "center" : "space-between";
   line.style.gap = short
    ? Math.min(fs * 0.25, (W * 0.98 - natural) / Math.max(1, line.childElementCount - 1)) + "px"
    : "0";
  }
  if (z > 1 || tall) {
   ov.classList.add("qw-zoom");
   if (z > 1) magnify(p, fs, z);
   else p.classList.add("mp-tall");
   edgeBox();
   if (tall) stage.scrollTop = scrolled;
  }
 }
 /* أزرار تقليب الصفحة من الجنب: مع التكبير الصفحة بتتمرّر، فالأزرار بتتثبّت على حدود المسرح بدل ما تتحرك معاها */
 function edgeBox() {
  const stage = ov.querySelector(".mp-stage"),
   r = stage.getBoundingClientRect(),
   st = stage.style;
  st.setProperty("--mp-ey", r.top + "px");
  st.setProperty("--mp-eh", r.height + "px");
  st.setProperty("--mp-ew", r.width + "px");
  st.setProperty("--mp-el", r.left + "px");
  st.setProperty("--mp-er", innerWidth - r.right + "px");
 }
 function widestWord(p) {
  let w = 0;
  for (const e of p.querySelectorAll(".mp-unit,.mp-line>.mp-w")) w = Math.max(w, e.getBoundingClientRect().width);
  /* البسملة نص واحد بكلمات مفصولة بمسافات */
  for (const span of p.querySelectorAll(".mp-basm span")) {
   const t = span.firstChild,
    r = document.createRange();
   let i = 0;
   for (const word of t.textContent.split(" ")) {
    r.setStart(t, i);
    r.setEnd(t, i + word.length);
    w = Math.max(w, r.getBoundingClientRect().width);
    i += word.length + 1;
   }
  }
  return w;
 }
 /* أكبر خط مسموح: أعرض كلمة (ومعاها هامش الحبر) لازم تفضل جوه عرض الصفحة (صفحتا الفاتحة والبقرة خطهما الأصلي كبير أصلًا) */
 function sizeZoomed(p, z) {
  const box = p.querySelector(".mp-lines"),
   fit = +p.dataset.fit,
   room = box.clientWidth / (+p.dataset.wordEm + 0.5);
  const size = Math.min(fit * z, room);
  box.style.fontSize = size + "px";
  /* حبر بعض الكلمات يطلع برّه صندوقها: هامش جانبي بنسبة الخط (الشريط والبسملة بياخدوا نفس الهامش بالسالب فيفضلوا بعرضهم) */
  p.style.setProperty("--mp-pad", size * 0.25 + "px");
 }
 /* التكبير: الخط نفسه بيكبر والكلام بيكمل في السطر اللي بعده بنفس التنسيق. شريط السورة بيفضل بحجمه الأصلي (--mp-fit) */
 function magnify(p, fit, z) {
  glue(p);
  p.dataset.fit = String(fit);
  p.dataset.wordEm = String(widestWord(p) / fit);
  p.style.setProperty("--mp-fit", fit + "px");
  p.classList.add("mp-zoom");
  sizeZoomed(p, z);
 }
 function normalizeZoom(z) {
  return Math.round(Math.min(2.4, Math.max(1, z || 1)) * 10) / 10;
 }
 let magnification = 1;
 try {
  magnification = normalizeZoom(+localStorage.getItem("wird-mp-zoom"));
 } catch (_) {}
 function getZ() {
  return magnification;
 }
 function applyZoom(value) {
  const z = normalizeZoom(value);
  if (z === magnification) return;
  const stage = ov.querySelector(".mp-stage");
  const room = stage.scrollHeight - stage.clientHeight;
  const y = room > 0 ? stage.scrollTop / room : 0;
  const wasZoomed = magnification > 1;
  magnification = z;
  if (wasZoomed && z > 1) {
   /* مكبّرة أصلًا: يكفي تغيير حجم الخط (من غير إعادة قياس) */
   ov.querySelectorAll(".mp-page.mp-zoom").forEach(p => sizeZoomed(p, z));
   zoomControls();
  } else syncSpread();
  stage.scrollTop = y * Math.max(0, stage.scrollHeight - stage.clientHeight);
 }
 function zoomControls() {
  ov.querySelector("[data-m=zout]").disabled = getZ() <= 1;
  ov.querySelector("[data-m=zin]").disabled = getZ() >= 2.4;
 }
 function setZ(value) {
  turnEpoch++;
  applyZoom(value);
  try {
   localStorage.setItem("wird-mp-zoom", String(getZ()));
  } catch (_) {}
  if (typeof toast === "function")
   toast(getZ() <= 1 ? "حجم الصفحة الأصلي" : "حجم الخط " + AR(Math.round(getZ() * 100)) + "٪");
 }
 function label(turnPages) {
  const it = CACHE[cur].verses[0];
  const [s] = it.verse_key.split(":").map(Number);
  ov.querySelector(".mp-title strong").textContent = "سورة " + nm(s);
  ov.querySelector(".mp-title small").textContent = "صفحة " + AR(cur) + " · الجزء " + AR(it.juz_number);
  ov.querySelector(".mp-jump input").value = String(cur).replace(/\d/g, __ar);
  ov.querySelector(".mp-resume").hidden = !side;
  if (!side) {
   window.__wReaderState.savePage(cur, nm(s));
   dispatchEvent(new CustomEvent("wird-mp-page", { detail: cur }));
   announceView(turnPages);
  }
  ov.querySelectorAll(".mp-edge.mp-prev,[data-m=prev]").forEach(b => (b.disabled = cur <= 1));
  updateNext();
 }
 let turnEpoch = 0;
 async function go(n, dir, turnPages) {
  if (!Number.isInteger(n) || n < 1 || n > 604 || ov.hidden) return false;
  if (!turnPages) turnEpoch++;
  const revision = ++navigation.revision;
  navigation.target = n;
  const book = ov.querySelector(".mp-book");
  if (cur === n && primaryPage()) {
   ov.classList.remove("mp-loading");
   return true;
  }
  ov.classList.add("mp-loading");
  let el;
  try {
   el = await pageEl(n);
  } catch (_) {
   if (active(revision)) {
    navigation.target = cur;
    ov.querySelector(".mp-jump input").value = cur ? AR(cur) : "";
    if (pl.on) stopPlay();
    if (typeof toast === "function") toast("تعذّر تحميل الصفحة. حاول مرة أخرى.");
   }
   return false;
  } finally {
   if (active(revision)) ov.classList.remove("mp-loading");
  }
  if (!active(revision)) return false;
  const old = primaryPage();
  const animate = old && dir && !spreadOn() && getZ() === 1 && !landscape.matches && __wMotionEnabled();
  if (animate) {
   old.classList.add("mp-out", dir > 0 ? "mp-turn-next" : "mp-turn-prev");
   old.style.zIndex = 2;
   book.replaceChildren(el, old);
   Promise.allSettled(old.getAnimations().map(animation => animation.finished)).then(() => old.remove());
  } else book.replaceChildren(el);
  if (pl.paused) stopPlay();
  cur = n;
  syncSpread();
  book.parentElement.scrollTo(0, 0);
  label(turnPages);
  desktopPanels?.select();
  if (pl.on) startPage();
  for (const k of [n + 1, n - 1])
   if (k >= 1 && k <= 604) {
    data(k).catch(() => {});
    font(k).catch(() => {});
   }
  return true;
 }
 const pl = { on: false, paused: false, list: [], i: 0, c: 1 };
 const AU = id =>
  window.__qariUrl ? __qariUrl(id) : "https://cdn.islamic.network/quran/audio/128/ar.alafasy/" + id + ".mp3";
 function setBtn(on) {
  const b = ov && ov.querySelector(".r-play");
  if (!b) return;
  b.classList.toggle("on", on);
  b.setAttribute("aria-label", on ? "إيقاف التلاوة" : "استماع");
 }
 function unmark() {
  ov && ov.querySelectorAll(".ayah-play").forEach(e => e.classList.remove("ayah-play"));
 }
 function mark(v) {
  unmark();
  const [s, a] = v.verse_key.split(":");
  const ws = ov.querySelectorAll('.mp-w[data-s="' + s + '"][data-a="' + a + '"]');
  ws.forEach(e => e.classList.add("ayah-play"));
  if (ws[0] && ws[0].scrollIntoView) ws[0].scrollIntoView({ block: "nearest", behavior: __wScrollBehavior() });
 }
 let playback = 0,
  pre;
 function audioError() {
  if (!pl.on) return;
  stopPlay();
  if (typeof toast === "function") toast("تعذّر تشغيل التلاوة، تأكد من الاتصال بالإنترنت");
 }
 function ensureAudio() {
  if (audio) return;
  audio = new (window.__BgAudio || Audio)();
  audio.preload = "auto";
  audio.addEventListener("superseded", stopPlay);
  audio.onended = () => {
   if (!pl.on || navigation.target !== cur) return;
   const repeat = +(localStorage.getItem("wird-mp-rep") || 1);
   if (pl.c < repeat) {
    pl.c++;
    audio.currentTime = 0;
    playI(true);
   } else {
    pl.c = 1;
    pl.i++;
    playI();
   }
   repLbl();
  };
  audio.onerror = audioError;
 }
 function clearPreload() {
  if (!pre) return;
  pre.removeAttribute("src");
  pre.load();
  pre = null;
 }
 function playI(resume = false) {
  if (!pl.on) return;
  const v = pl.list[pl.i];
  if (!v) {
   if (cur < 604) go(cur + 1, 1);
   else stopPlay();
   return;
  }
  ensureAudio();
  window.__wAudioFocus.claim(audio, stopPlay);
  window.__wAudioFocus.present(audio, "تلاوة القرآن الكريم", "صفحة " + AR(cur), null);
  const token = ++playback;
  if (!resume) audio.src = AU(v.id);
  audio
   .play()
   .then(() => {
    if (token === playback && pl.on) setBtn(true);
   })
   .catch(() => {
    if (token === playback) audioError();
   });
  mark(v);
  const next = pl.list[pl.i + 1];
  if (window.__BgAudio || !next || navigator.connection?.saveData) {
   clearPreload();
   return;
  }
  if (!resume) {
   pre = pre || new Audio();
   pre.preload = "auto";
   pre.src = AU(next.id);
  }
 }
 function startPage() {
  if (!CACHE[cur]) return;
  pl.paused = false;
  pl.list = CACHE[cur].verses;
  pl.i = 0;
  pl.c = 1;
  playI();
 }
 function repLbl() {
  const b = ov && ov.querySelector(".mp-rep");
  if (!b) return;
  const v = +(localStorage.getItem("wird-mp-rep") || 1);
  b.classList.toggle("on", v > 1);
  b.innerHTML =
   '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></svg><span>' +
   (v > 1 ? (pl.on && pl.c > 1 ? AR(pl.c) + "/" : "") + AR(v) : "") +
   "</span>";
  b.setAttribute("aria-label", v > 1 ? "تكرار الآية " + v + " مرات" : "تكرار الآية: متوقف");
 }
 function stopPlay() {
  playback++;
  pl.on = false;
  pl.c = 1;
  pl.list = [];
  pl.paused = false;
  window.__wAudioFocus.release(audio);
  if (audio) {
   audio.pause();
   audio.removeAttribute("src");
   audio.load();
  }
  clearPreload();
  repLbl();
  setBtn(false);
  unmark();
 }
 function play() {
  if (pl.on) {
   playback++;
   pl.on = false;
   pl.paused = true;
   audio.pause();
   clearPreload();
   setBtn(false);
   unmark();
   return;
  }
  if (!cur || navigation.target !== cur) return;
  pl.on = true;
  setBtn(true);
  if (pl.paused && pl.list === CACHE[cur]?.verses && audio.src === AU(pl.list[pl.i]?.id)) {
   pl.paused = false;
   playI(true);
  } else startPage();
 }
 window.__mpReplay = () => {
  if (pl.on) playI();
 };
 /* side: فتح سورة من «سور اليوم» أو كروت السور: بتقرا من غير ما يتغيّر مكان «أكمل القراءة» ولا تتحسب في الختمة */
 const wideScreen = matchMedia("(min-width:1100px)");
 wideScreen.addEventListener("change", () => {
  turnEpoch++;
 });
 let wide = false;
 try {
  wide = localStorage.getItem("wird-mp-spread") === "1";
 } catch (_) {}
 function spreadOn() {
  return wide && wideScreen.matches && getZ() <= 1;
 }
 /* الصفحات المعروضة فعلًا (الأساسية + المصاحبة لو اترسمت): الختمة بتحسب منها، مش من رقم الصفحة بس */
 function visiblePages() {
  if (!cur || side || document.hidden) return [];
  return ov.querySelector(".mp-companion")?.isConnected ? [cur, cur + 1] : [cur];
 }
 function announceView(turnPages) {
  if (!ov || ov.hidden || side || !cur) return;
  const pages = [cur];
  if (ov.querySelector(".mp-companion")?.isConnected) pages.push(cur + 1);
  dispatchEvent(new CustomEvent("wird-mp-view", { detail: { pages, turnPages } }));
 }
 function updateNext() {
  const last = cur >= 604 || (cur === 603 && !!ov.querySelector(".mp-companion"));
  ov.querySelectorAll("[data-m=next]").forEach(b => (b.disabled = last));
 }
 async function step(dir) {
  if (!ov || ov.hidden || !navigation.target || ![-1, 1].includes(dir)) return;
  const epoch = turnEpoch,
   atPress = visiblePages();
  /* الصفحة المصاحبة لسه بتتحمّل: الخطوة بتستنى عرضها (أو فشلها) بدل ما تقفز فوق صفحة ما اتعرضتش */
  if (spreadOn() && ov.classList.contains("mp-spread") && !ov.querySelector(".mp-companion")) {
   await spreadSettled(epoch);
   if (epoch !== turnEpoch) return;
   if (!ov || ov.hidden || !navigation.target) return;
  }
  const pair = spreadOn() && ov.classList.contains("mp-spread");
  const target = navigation.target;
  if (dir > 0 && pair && target >= 603) return;
  const n = Math.min(604, Math.max(1, target + dir * (pair ? 2 : 1)));
  if (n !== target) return go(n, dir, atPress);
 }
 let spreadRequest = 0,
  spreadPending = Promise.resolve();
 function syncSpread() {
  const run = spreadRun();
  spreadPending = run;
  return run;
 }
 async function spreadSettled(epoch) {
  let run;
  do {
   run = spreadPending;
   await run;
  } while (epoch === turnEpoch && run !== spreadPending);
 }
 async function spreadRun() {
  if (!ov || ov.hidden) return;
  zoomControls();
  const token = ++spreadRequest,
   book = ov.querySelector(".mp-book"),
   primary = book.querySelector(".mp-page:not(.mp-out):not(.mp-companion)");
  const on = spreadOn() && cur < 604;
  ov.classList.toggle("mp-spread", on);
  ov.querySelector(".mp-spread-toggle").setAttribute("aria-pressed", String(spreadOn()));
  const existing = book.querySelector(".mp-companion");
  if (existing && (!on || +existing.dataset.p !== cur + 1)) {
   existing.remove();
   announceView();
  }
  updateNext();
  if (primary) layout(primary);
  if (!on || !primary) return;
  if (existing?.isConnected) {
   layout(existing);
   return;
  }
  try {
   const companion = await pageEl(cur + 1);
   if (token !== spreadRequest || ov.hidden) return;
   companion.classList.add("mp-companion");
   book.append(companion);
   layout(companion);
   updateNext();
   announceView();
  } catch (_) {
   if (token !== spreadRequest) return;
   ov.classList.remove("mp-spread");
   layout(primary);
  }
 }
 let lf,
  side = false;
 function endSession() {
  turnEpoch++;
  navigation.revision++;
  navigation.target = 0;
  spreadRequest++;
  resetGesture();
  stopPlay();
  dispatchEvent(new Event("wird-mp-leave"));
 }
 async function open(n, from, opt) {
  if (!ov) build();
  if (!ov.hidden) endSession();
  if (ov.hidden || from) lf = from || document.activeElement;
  side = !!opt?.side;
  cur = 0;
  ov.querySelector(".mp-book").replaceChildren();
  setupDesktop();
  repLbl();
  ov.querySelector(".mp-resume").hidden = true;
  ov.hidden = false;
  document.documentElement.classList.add("reader-open");
  const ready = await go(Number(n) || 1, 0);
  if (ready && !ov.hidden) ov.querySelector("[data-m=close]").focus({ preventScroll: true });
  return ready;
 }
 function close() {
  ov.hidden = true;
  endSession();
  if (!document.querySelector(".reader:not([hidden]),.mushaf-index:not([hidden])"))
   document.documentElement.classList.remove("reader-open");
  if (lf instanceof HTMLElement) lf.focus({ preventScroll: true });
 }
 window.__openPage = open;
 async function openAyah(s, a, from) {
  try {
   if (!Number.isInteger(s) || !Number.isInteger(a) || s < 1 || a < 1) return false;
   const revision = navigation.revision;
   const m = await meta(),
    n = m.p?.[s - 1]?.[a - 1];
   if (!n) return false;
   if (revision !== navigation.revision || !(await open(n, from, { side: true }))) return false;
   const words = ov.querySelectorAll('.mp-page:not(.mp-out) .mp-w[data-s="' + s + '"][data-a="' + a + '"]');
   if (!words.length) {
    close();
    return false;
   }
   words.forEach(el => el.classList.add("ayah-hit"));
   words[0].scrollIntoView({ block: "nearest", behavior: "instant" });
   return true;
  } catch (e) {
   return false;
  }
 }
 window.__openAyah = openAyah;
 document.addEventListener(
  "click",
  async e => {
   const ix = e.target.closest(".mushaf-index");
   if (!ix) return;
   const b = e.target.closest(".mi-list [data-n],.mi-last");
   if (!b) return;
   e.preventDefault();
   e.stopImmediatePropagation();
   const m = await meta(),
    n = b.classList.contains("mi-last")
     ? +localStorage.getItem(LAST) || m.p[+b.dataset.n - 1][0]
     : m.p[+b.dataset.n - 1][0];
   ix.hidden = true;
   open(n, b);
  },
  true
 );
 document.addEventListener(
  "click",
  async e => {
   const r = e.target.closest(".mi-hits [data-s]");
   if (!r) return;
   e.preventDefault();
   e.stopImmediatePropagation();
   if (r.disabled) return;
   r.disabled = true;
   const opened = await openAyah(+r.dataset.s, +r.dataset.a, r);
   r.disabled = false;
   if (!opened && typeof toast === "function") toast("تعذّر فتح الآية، حاول مرة أخرى");
  },
  true
 );
 new MutationObserver(() => {
  const b = document.querySelector(".mi-last");
  let p = 0;
  try {
   p = +localStorage.getItem(LAST);
  } catch (_) {}
  if (b && p && !b.dataset.pg) {
   b.dataset.pg = 1;
   b.hidden = false;
   b.textContent = "تابع القراءة من صفحة " + AR(p);
  }
 }).observe(document.body, { childList: true });
})();
