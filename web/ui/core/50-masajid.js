(function () {
 /* مساجد العالم: صورة طولية لكل مسجد، ومسجد مختلف كل يوم. البيانات والصور من /masajid/ (العدّاد والترتيب محسوبين من الفهرس).
   الفكرة اللي بتجمعهم: كلهم على قبلة واحدة، فكل مسجد معاه اتجاه الكعبة منه وبُعده عنها. */
 const DIR = "/masajid/",
  KAABA = [21.4225, 39.8262],
  COMMONS = "https://commons.wikimedia.org/wiki/File:";
 const REG = [
  ["", "الكل"],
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
  return (await r.json()).items.map(measure).sort((a, b) => a.km - b.km);
 }
 /* نفس المسجد لكل الناس في نفس اليوم. الخطوة ٢٩ أولية مع أي عدد ما يقبلش القسمة عليها، فالأيام المتتالية من قارات مختلفة */
 const today = L => L[(Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) * 29) % L.length];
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
 const credit = s =>
  `<a href="${COMMONS}${encodeURIComponent(s.f.replace(/ /g, "_"))}" target="_blank" rel="noopener">تصوير <bdi>${esc(s.by)}</bdi>، <bdi data-latn>${esc(s.li)}</bdi>، ${s.k === "g" ? "والسما والإضاءة معدّلة" : "والمقاس والسما معدّلين"}</a>`;
 const needle = x =>
  `<span class="mj-q"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5"/><g transform="rotate(${x.q.toFixed(1)} 16 16)"><path d="M16 5l5.5 19-5.5-4-5.5 4z"/></g></svg><span>الكعبة ناحية ${x.dir}، على بُعد ${km(x.km)} كم</span></span>`;
 const tile = x =>
  `<button type="button" class="mj-t" data-m="${x.id}">${img(x, 1)}<span class="mj-cap"><b>${esc(x.n)}</b><span>${esc(x.c)}</span></span></button>`;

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
   html:
    `<button type="button" class="mj-hero" data-m="${d.id}">${img(d, 0, 1)}<span class="mj-cap"><span class="mj-day">مسجد اليوم</span><b>${esc(d.n)}</b><span>${esc(d.p === d.c ? d.c : d.p + "، " + d.c)}</span>${needle(d)}</span></button>` +
    `<div class="mj-f" role="group" aria-label="القارة">${REG.map((r, i) => `<button type="button" data-r="${r[0]}" aria-pressed="${!i}">${r[1]}</button>`).join("")}</div>` +
    `<h2 class="mj-h">من الأقرب إلى الكعبة</h2><div class="mj-g"></div>`
  });
  const grid = pg.body.querySelector(".mj-g");
  let shown = L;
  const draw = r => {
   shown = r ? L.filter(x => x.r === r) : L;
   grid.innerHTML = shown.map(tile).join("");
  };
  draw("");
  pg.body.addEventListener("click", e => {
   const f = e.target.closest("[data-r]"),
    m = e.target.closest("[data-m]");
   if (f) {
    pg.body.querySelectorAll("[data-r]").forEach(b => b.setAttribute("aria-pressed", String(b === f)));
    draw(f.dataset.r);
   }
   if (m) view(m.classList.contains("mj-hero") ? L : shown, m.dataset.m);
  });
  if (id && L.some(x => x.id === id)) view(L, id, src);
 }

 function view(L, id, src) {
  const fit = () => go(cur, false);
  const pg = __wPage({
   title: "مساجد العالم",
   cls: "mj-view",
   onClose: () => removeEventListener("resize", fit),
   html:
    '<div class="mj-s" tabindex="0" aria-label="اسحب للمسجد التالي">' +
    L.map(
     x =>
      `<article data-m="${x.id}">${x.x ? `<button type="button" class="mj-sw" data-i="0">${SHOT[shots(x)[1].k]}</button>` : ""}<img alt="${esc(x.n + "، " + x.c)}" decoding="async"><div class="mj-cap"><b>${esc(x.n)}</b><span>${esc(x.p === x.c ? x.c : x.p + "، " + x.c)}</span>${needle(x)}<span class="mj-cr">${credit(shots(x)[0])}</span></div></article>`
    ).join("") +
    '</div><button type="button" class="mj-share">مشاركة الصورة</button>'
  });
  const row = pg.body.querySelector(".mj-s"),
   arts = Array.from(row.children);
  let cur = Math.max(
   0,
   L.findIndex(x => x.id === id)
  );
  const near = () =>
   [cur, cur + 1, cur - 1].forEach(i => {
    const im = arts[i] && arts[i].querySelector("img");
    if (im && !im.src) im.src = DIR + L[i].id + ".webp";
   });
  const shotOf = i => shots(L[i])[+(arts[i].querySelector(".mj-sw")?.dataset.i || 0)];
  const switchShot = b => {
   const i = arts.indexOf(b.closest("article")),
    two = shots(L[i]);
   b.textContent = SHOT[two[+b.dataset.i].k];
   b.dataset.i = String(1 - +b.dataset.i);
   arts[i].querySelector("img").src = shotOf(i).src;
   arts[i].querySelector(".mj-cr").innerHTML = credit(shotOf(i));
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
 window.dispatchEvent(new Event("wird-masajid-ready"));
})();
