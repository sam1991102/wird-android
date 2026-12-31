(function () {
 /* مساجد العالم: صورة طولية لكل مسجد، ومسجد مختلف كل يوم. البيانات والصور من /masajid/ (العدّاد والترتيب محسوبين من الفهرس).
   الفكرة اللي بتجمعهم: كلهم على قبلة واحدة، فكل مسجد معاه اتجاه الكعبة منه وبُعده عنها. */
 const DIR = "/masajid/",
  KAABA = [21.4225, 39.8262],
  COMMONS = "https://commons.wikimedia.org/wiki/File:";
 const REG = [
  ["", "الكل"],
  ["fav", "المفضلة"],
  ["eu", "أوروبا"],
  ["as", "آسيا"],
  ["af", "أفريقيا"],
  ["am", "الأمريكتان"],
  ["oc", "أستراليا وجزرها"]
 ];
 const DIRS = [
  "الشمال",
  "الشمال الشرقي",
  "الشرق",
  "الجنوب الشرقي",
  "الجنوب",
  "الجنوب الغربي",
  "الغرب",
  "الشمال الغربي"
 ];
 const ar = __ar,
  R = Math.PI / 180;
 let loading;
 const esc = s =>
  String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
 const say = m => window.toast && toast(m);

 function measure(x) {
  const a = x.a * R,
   k = KAABA[0] * R,
   d = (KAABA[1] - x.o) * R;
  const h = Math.sin((k - a) / 2) ** 2 + Math.cos(a) * Math.cos(k) * Math.sin(d / 2) ** 2;
  x.km = Math.round((12742 * Math.asin(Math.sqrt(h))) / 10) * 10;
  x.q = (Math.atan2(Math.sin(d), Math.cos(a) * Math.tan(k) - Math.sin(a) * Math.cos(d)) / R + 360) % 360;
  x.dir = DIRS[Math.round(x.q / 45) % 8];
  return x;
 }
 function load() {
  if (!loading) loading = readIndex().catch(error => {
   loading = undefined;
   throw error;
  });
  return loading;
 }
 async function readIndex() {
  const r = await fetch(DIR + "index.json");
  if (!r.ok) throw Error("masajid " + r.status);
  const items = (await r.json()).items;
  if (!Array.isArray(items) || !items.length) throw Error("Empty mosque index");
  catalog = items.map(measure).sort((a, b) => a.km - b.km);
  return catalog;
 }
 /* نفس المسجد لكل الناس في نفس اليوم. الخطوة ٢٩ أولية مع أي عدد ما يقبلش القسمة عليها، فالأيام المتتالية من قارات مختلفة */
 const today = L => {
  const now = new Date();
  let day;
  try {
   const parts = new Intl.DateTimeFormat("en-US", {timeZone:P.tz, year:"numeric", month:"numeric", day:"numeric"}).formatToParts(now);
   const date = Object.fromEntries(parts.map(p => [p.type, p.value]));
   day = Date.UTC(+date.year, +date.month - 1, +date.day);
  } catch { day = now.getTime(); }
  return L[Math.floor(day / 864e5) * 29 % L.length];
 };
 const KEY = "wird-mosque-banner", FAV = "wird-mosque-favorites";
 const modes = {city:"مدينتي", daily:"مسجد اليوم", fixed:"مسجد ثابت"};
 const read = key => {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
 };
 const write = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { say("تعذّر الحفظ على الجهاز"); return false; }
  dispatchEvent(new Event(key));
  return true;
 };
 const prefs = () => read(KEY) || {};
 const favorites = () => {
  const saved = read(FAV);
  return new Set(Array.isArray(saved) ? saved : []);
 };
 const slow = () => navigator.connection?.saveData || /^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType);
 let catalog;
 const refresh = () => dispatchEvent(new Event("wird-masajid-ready"));
 function updateBanner() {
  document.documentElement.classList.toggle("mj-no-weather", prefs().weather === false);
  refresh();
  if (!catalog && ["daily","fixed"].includes(prefs().mode)) load().then(refresh, () => {});
 }
 addEventListener(KEY, updateBanner);
 addEventListener("storage", e => {
  if (!e.key || e.key === KEY) updateBanner();
  if (!e.key || e.key === FAV) dispatchEvent(new Event(FAV));
 });
 addEventListener("online", updateBanner);
 const km = n => ar(String(n).replace(/\B(?=(\d{3})+$)/g, "٬"));
 const img = (x, t, eager) =>
  `<img src="${DIR}${t ? "t/" : ""}${x.id}.webp" alt="${esc(x.n + "، " + x.c)}"${eager ? "" : ' loading="lazy"'} decoding="async">`;
 /* لقطات المسجد: الأساسية، ومعاها النهار أو الليل لو موجودة. كل لقطة ليها مصورها ورخصتها */
 const SHOT = { d: "بالنهار", n: "بالليل", g: "وقت الغروب", e: "وقت الغروب" };
 const shots = x => {
  const a = [{ k: x.g ? "g" : x.s || "d", src: DIR + x.id + ".webp", by: x.by, li: x.li, f: x.f }];
  if (x.x) a.push({ k: x.x.k || x.x.s, src: DIR + x.x.s + "/" + x.id + ".webp", by: x.x.by, li: x.x.li, f: x.x.f });
  return a;
 };
 // Saved paths must refer to local gallery assets. The original URL also identifies the photographer.
 const valid = src => typeof src === "string" && /^\/masajid\/(?:[a-z]\/)?[a-z0-9_-]+\.webp$/i.test(src);
 window.__mosqueBanner = ph => {
  const { mode, src, night } = prefs();
  if (mode === "fixed" && valid(src) && (!catalog || catalog.some(x => shots(x).some(s => s.src === src)))) return {src, night:/^\/masajid\/n\//.test(src) || !!night};
  if (mode !== "daily" || !catalog?.length) return null;
  const pics = shots(today(catalog));
  const order = /night|dusk/.test(ph) ? "negd" : ph === "day" ? "dgen" : "gedn";
  const pick = pics.reduce((a,b) => order.indexOf(a.k) <= order.indexOf(b.k) ? a : b);
  return {src:pick.src, night:pick.k === "n"};
 };
 const credit = s =>
  `<a href="${COMMONS}${encodeURIComponent(s.f.replace(/ /g, "_"))}" target="_blank" rel="noopener">تصوير <bdi>${esc(s.by)}</bdi>، <bdi data-latn>${esc(s.li)}</bdi>، ${s.k === "g" ? "والسما والإضاءة معدّلة" : "والمقاس والسما معدّلين"}</a>`;
 const galleryCredit = (x, shot) => {
  const extra = Object.values(x.wide || {}).filter(w => w.by).map(w =>
   `<a href="${COMMONS}${encodeURIComponent(w.f)}" target="_blank" rel="noopener">بانوراما <bdi>${esc(w.by)}</bdi>، ${esc(w.li)} (${w.relit ? "تصوّر نهاري مولّد بالذكاء الاصطناعي عن الصورة الأصلية" : "تغيير المقاس"})</a>`);
  if (x.id === "jd") extra.push("خلفية اليوم تصوّر فني مولّد بالذكاء الاصطناعي عن صورة Ilmarry وفق CC BY-SA 4.0");
  if (x.wide?.day?.extended) extra.push("الصورة البانورامية امتداد جانبي بالذكاء الاصطناعي للصورة الأصلية");
  return [credit(shot), ...extra].join(" · ");
 };
 const needle = x =>
  `<span class="mj-q"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5"/><g transform="rotate(${x.q.toFixed(1)} 16 16)"><path d="M16 5l5.5 19-5.5-4-5.5 4z"/></g></svg><span>الكعبة ناحية ${x.dir}، على بُعد ${km(x.km)} كم</span></span>`;
 const tile = x =>
  `<button type="button" class="mj-t" data-m="${x.id}">${x.saved ? '<img loading="lazy" decoding="async" alt="" src="' + x.saved + '">' : img(x, 1)}<span class="mj-cap"><b>${esc(x.n)}</b><span>${esc(x.c)}</span></span></button>`;

 async function open(id, src) {
  let L;
  try {
   L = await load();
  } catch (e) {
   return say("تعذّر فتح مساجد العالم، راجع الاتصال وجرّب تاني");
  }
  if (document.querySelector(".mj-page")) return;
  const d = today(L);
  const pg = __wPage({
   title: "مساجد العالم",
   sub: ar(L.length) + " مسجدًا في " + ar(new Set(L.map(x => x.c)).size) + " دولة، على قبلة واحدة",
   cls: "mj-page",
   onClose: () => {
    removeEventListener(KEY, sync);
    removeEventListener(FAV, redraw);
   },
   html:
    `<div class="mj-options"><b>صورة كارت اليوم</b><div class="mj-modes" role="group" aria-label="صورة كارت اليوم">${Object.entries(modes).map(([k,v]) => `<button type="button" data-mode="${k}">${v}</button>`).join("")}</div><small aria-live="polite"></small><label class="mj-weather"><input type="checkbox">مؤثرات الطقس على الصورة</label></div>` +
    `<button type="button" class="mj-hero" data-m="${d.id}">${img(d, slow(), 1)}<span class="mj-cap"><span class="mj-day">مسجد اليوم</span><b>${esc(d.n)}</b><span>${esc(d.p === d.c ? d.c : d.p + "، " + d.c)}</span>${needle(d)}</span></button>` +
    `<div class="mj-f" role="group" aria-label="تصفية المساجد">${REG.map((r, i) => `<button type="button" data-r="${r[0]}" aria-pressed="${!i}">${r[1]}</button>`).join("")}</div>` +
    `<h2 class="mj-h">من الأقرب إلى الكعبة</h2><div class="mj-g"></div>`
  });
  const grid = pg.body.querySelector(".mj-g");
  let shown = L, filter = "";
  const hint = pg.body.querySelector(".mj-options small");
  const weather = pg.body.querySelector(".mj-weather input");
  weather.onchange = () => {
   if (!write(KEY, {...prefs(), weather:weather.checked})) sync();
  };
  function sync() {
   const {mode, src} = prefs();
   weather.checked = prefs().weather !== false;
   const fixed = L.find(x => shots(x).some(s => s.src === src));
   const current = mode === "daily" || (mode === "fixed" && fixed) ? mode : "city";
   pg.body.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === current)));
   hint.textContent = current === "fixed" ? fixed.n + " · تتغيّر الإضاءة مع الوقت والمواقيت حسب مدينتك" :
    current === "daily" ? "يتغيّر المسجد عند منتصف الليل بتوقيت مدينتك" : "حسب المدينة ووقت الصلاة والطقس المتاح";
  }
  function redraw() { if (filter === "fav") draw(filter); }
  addEventListener(KEY, sync);
  addEventListener(FAV, redraw);
  sync();
  const draw = r => {
   filter = r;
   const fav = favorites();
   shown = r === "fav" ? L.flatMap(x => shots(x).filter(s => fav.has(s.src)).map(s => ({...x, saved:s.src}))) : r ? L.filter(x => x.r === r) : L;
   pg.body.querySelector(".mj-h").textContent = r !== "fav" ? "من الأقرب إلى الكعبة" : shown.length ? "صوري المفضلة" : "افتح صورة واضغط «المفضلة» لحفظها هنا";
   grid.innerHTML = shown.map(tile).join("");
  };
  draw("");
  pg.body.addEventListener("click", e => {
   const f = e.target.closest("[data-r]"),
    m = e.target.closest("[data-m]");
   const mode = e.target.closest("[data-mode]")?.dataset.mode;
   if (mode) {
    if (mode === "fixed" && !L.some(x => shots(x).some(s => s.src === prefs().src))) {
     hint.textContent = "افتح أي صورة من المعرض ثم اضغط «تثبيت المسجد»";
     return;
    }
    write(KEY, {...prefs(), mode});
    return;
   }
   if (f) {
    pg.body.querySelectorAll("[data-r]").forEach(b => b.setAttribute("aria-pressed", String(b === f)));
    draw(f.dataset.r);
   }
   if (m) view(m.classList.contains("mj-hero") ? L : shown, m.dataset.m, undefined, m.classList.contains("mj-t") ? [...grid.children].indexOf(m) : -1);
  });
  if (id && L.some(x => x.id === id)) view(L, id, src);
 }

 function view(L, id, src, start = -1) {
  const fit = () => go(cur, false);
  const pg = __wPage({
   title: "مساجد العالم",
   cls: "mj-view",
   onClose: () => {
    removeEventListener("resize", fit);
    removeEventListener(KEY, syncActions);
    removeEventListener(FAV, syncActions);
   },
   html:
    '<div class="mj-s" tabindex="0" aria-label="اسحب للمسجد التالي">' +
    L.map(
     x =>
      `<article data-m="${x.id}">${x.x ? `<button type="button" class="mj-sw" data-i="0">${SHOT[shots(x)[1].k]}</button>` : ""}<img alt="${esc(x.n + "، " + x.c)}" decoding="async"><div class="mj-cap"><b>${esc(x.n)}</b><span>${esc(x.p === x.c ? x.c : x.p + "، " + x.c)}</span>${needle(x)}<span class="mj-cr">${galleryCredit(x, shots(x)[0])}</span></div></article>`
    ).join("") +
    '</div><div class="mj-actions"><button type="button" data-fav>المفضلة</button><button type="button" data-pin>تثبيت المسجد</button></div><button type="button" class="mj-share">مشاركة الصورة</button>'
  });
  const row = pg.body.querySelector(".mj-s"),
   arts = Array.from(row.children);
  let cur = Math.max(
   0,
   start >= 0 ? start : L.findIndex(x => x.id === id)
  );
  const shotOf = i => shots(L[i])[+(arts[i].querySelector(".mj-sw")?.dataset.i || 0)];
  const favBtn = pg.body.querySelector("[data-fav]"), pin = pg.body.querySelector("[data-pin]");
  const syncActions = () => {
   const {src} = shotOf(cur), pref = prefs();
   const pinned = pref.mode === "fixed" && shots(L[cur]).some(s => s.src === pref.src);
   favBtn.setAttribute("aria-pressed", String(favorites().has(src)));
   pin.setAttribute("aria-pressed", String(pinned));
   pin.textContent = pinned ? "مثبّت" : "تثبيت المسجد";
   pin.setAttribute("aria-label", pinned ? "إلغاء تثبيت المسجد والعودة إلى مدينتي" : "تثبيت المسجد على كارت اليوم");
  };
  addEventListener(KEY, syncActions);
  addEventListener(FAV, syncActions);
  favBtn.onclick = () => {
   const set = favorites(), {src} = shotOf(cur);
   if (set.has(src)) set.delete(src); else set.add(src);
   write(FAV, [...set]);
  };
  pin.onclick = () => {
   const {src,k} = shotOf(cur);
   const pinned = pin.getAttribute("aria-pressed") === "true";
   write(KEY, pinned ? {...prefs(),mode:"city"} : {...prefs(),mode:"fixed",src,night:k === "n"});
  };
  const near = () => {
   syncActions();
   for (const i of slow() ? [cur] : [cur,cur+1,cur-1]) {
    const im = arts[i]?.querySelector("img");
    if (!im || im.src) continue;
    if (L[i].saved && L[i].saved === shots(L[i])[1]?.src) switchShot(arts[i].querySelector(".mj-sw"));
    else im.src = shotOf(i).src;
   }
  };
  const switchShot = b => {
   const i = arts.indexOf(b.closest("article")),
    two = shots(L[i]);
   b.textContent = SHOT[two[+b.dataset.i].k];
   b.dataset.i = String(1 - +b.dataset.i);
   arts[i].querySelector("img").src = shotOf(i).src;
   arts[i].querySelector(".mj-cr").innerHTML = galleryCredit(L[i], shotOf(i));
   if (i === cur) syncActions();
  };
  row.addEventListener("click", e => {
   const b = e.target.closest(".mj-sw");
   if (b) switchShot(b);
  });
  const go = (i, smooth) => {
   const w = row.clientWidth;
   row.scrollTo({
    left: -i * w,
    behavior: smooth && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "instant"
   });
  };
  if (src && shots(L[cur])[1]?.src === src) switchShot(arts[cur].querySelector(".mj-sw"));
  near();
  go(cur);
  row.addEventListener(
   "scroll",
   () => {
    const i = Math.round(Math.abs(row.scrollLeft) / (row.clientWidth || 1));
    if (i !== cur && arts[i]) {
     cur = i;
     near();
    }
   },
   { passive: true }
  );
  row.addEventListener("keydown", e => {
   const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
   if (!s) return;
   e.preventDefault();
   go(Math.min(arts.length - 1, Math.max(0, cur + s)), true);
  });
  addEventListener("resize", fit);
  pg.body.querySelector(".mj-share").onclick = e => share(L[cur], shotOf(cur), e.currentTarget);
 }

 /* صورة المشاركة: المسجد واسمه ومصدر الصورة (شرط الرخصة إن اسم المصور يفضل معاها) */
 async function share(x, shot, btn) {
  btn.disabled = true;
  try {
   const im = new Image();
   im.src = shot.src;
   await im.decode();
   await document.fonts.load("64px Amiri", x.n);
   const W = 1080,
    H = 1620,
    c = document.createElement("canvas"),
    g = c.getContext("2d");
   c.width = W;
   c.height = H;
   const k = Math.max(W / im.naturalWidth, H / im.naturalHeight);
   g.drawImage(
    im,
    (W - im.naturalWidth * k) / 2,
    (H - im.naturalHeight * k) / 2,
    im.naturalWidth * k,
    im.naturalHeight * k
   );
   const s = g.createLinearGradient(0, H * 0.58, 0, H);
   s.addColorStop(0, "transparent");
   s.addColorStop(0.7, "#060c1ae0");
   g.fillStyle = s;
   g.fillRect(0, 0, W, H);
   g.direction = "rtl";
   g.textAlign = "right";
   const line = (t, y, f, o) => {
    g.font = f;
    g.fillStyle = "#fff";
    g.globalAlpha = o;
    g.fillText(t, W - 72, y, W - 144);
   };
   line(x.n, H - 250, "76px Amiri,serif", 1);
   line(x.p === x.c ? x.c : x.p + "، " + x.c, H - 180, "40px Tajawal,sans-serif", 0.92);
   line("وِرد — مساجد العالم", H - 104, "32px Tajawal,sans-serif", 0.92);
   line(
    "تصوير " + shot.by + "، " + shot.li + (shot.k === "g" ? "، بتعديل الإضاءة" : "، بتعديل المقاس"),
    H - 56,
    "24px Tajawal,sans-serif",
    0.75
   );
   const b = await new Promise(r => c.toBlob(r, "image/jpeg", 0.9));
   const f = new File([b], "wird-" + x.id + ".jpg", { type: "image/jpeg" });
   if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: x.n });
   else {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    say("اتحفظت الصورة على جهازك");
   }
  } catch (e) {
   if (!e || e.name !== "AbortError") say("تعذّرت مشاركة الصورة، جرّب تاني");
  } finally {
   btn.disabled = false;
  }
 }
 window.__openMasajid = open;
 window.__masajid = load;
 updateBanner();
})();
