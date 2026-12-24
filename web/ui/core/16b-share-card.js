(() => {
 "use strict";
 /* ===== كروت المشاركة =====
 window.__shareCard({kind,text,...}) بترسم الكارت، وتفتح معاينة بمقاسين (بوست وستوري)، وبعدها مشاركة أو حفظ.
   ayah   : text, surah (رقم) أو name, number
   hadith : text, title, source
   dhikr  : text, title, fadl, source, repeat, time (morning | evening | sleep)
 النص بيتكتب كامل زي ما هو؛ الطويل بيصغر، ولو لسه أكبر من الكارت بيتقسم على كذا صورة.
 window.__shareImg(text, ref) القديمة بتختار النوع من المرجع. الستايل: css/33-share-card.css */
 const W = 1080,
  SIZES = { post: 1350, story: 1920 },
  URL_TEXT = "wird-azkar.pages.dev",
  ar = n => String(n).replace(/\d/g, __ar);
 const BODY = "Amiri, serif",
  DECO = "WirdNast, Amiri, serif",
  UI = '"Wird Num", "Plex Arabic", sans-serif',
  NUM = '"Wird Num", Amiri, serif';

 const pics = new Map();
 const pic = url => {
  if (!pics.has(url)) {
   const i = new Image();
   i.src = url;
   const job = i.decode().then(() => i);
   job.catch(() => pics.delete(url));
   pics.set(url, job);
  }
  return pics.get(url).catch(() => null);
 };
 const fonts = () =>
  Promise.all(
   [
    ["400 60px Amiri", "ق"],
    ["700 60px Amiri", "ق"],
    ["400 60px WirdNast", "وِرد"],
    ['700 60px "Wird Num"', "٢"],
    ['400 30px "Plex Arabic"', "ق"],
    ['500 30px "Plex Arabic"', "ق"]
   ].map(([f, t]) => document.fonts.load(f, t).catch(() => {}))
  );

 /* ---------- النص ---------- */
 const WAQF = /[\u06d6-\u06db]/;
 /* علامة الوقف والفاصلة المنفصلة بتفضل مع الكلمة اللي قبلها، وما تبدأش سطر */
 const words = s =>
  s
   .trim()
   .split(/\s+/)
   .reduce((a, w) => {
    if (a.length && (/^[،؛:.,؟!]+$/.test(w) || (w.length === 1 && WAQF.test(w)))) a[a.length - 1] += "\u00a0" + w;
    else a.push(w);
    return a;
   }, []);
 const wrap = (x, text, max) => {
  const out = [];
  for (const part of text.split("\n")) {
   let line = "";
   for (const w of words(part)) {
    const next = line ? line + " " + w : w;
    if (line && x.measureText(next).width > max) {
     out.push(line);
     line = w;
    } else line = next;
   }
   if (line) out.push(line);
  }
  return out;
 };
 /* نفس عدد السطور بس متساوية، عشان ما تفضلش كلمة لوحدها في الآخر */
 const balance = (x, text, max) => {
  const best = wrap(x, text, max);
  if (best.length < 2 || best.length > 8) return best;
  let lo = max * 0.5,
   hi = max,
   out = best;
  for (let i = 0; i < 9; i++) {
   const mid = (lo + hi) / 2,
    t = wrap(x, text, mid);
   if (t.length === best.length && t.every(l => x.measureText(l).width <= max)) {
    hi = mid;
    out = t;
   } else lo = mid;
  }
  return out;
 };
 const font = (weight, size, family) => weight + " " + size + "px " + family;
 const fit = (x, text, o) => {
  let size = o.max;
  for (; ; size -= 2) {
   x.font = font(o.weight, size, BODY);
   const n = wrap(x, text, o.w);
   if ((n.length * size * o.lh <= o.h && n.every(l => x.measureText(l).width <= o.w)) || size <= o.min) break;
  }
  const lines = balance(x, text, o.w),
   per = Math.max(1, Math.floor(o.h / (size * o.lh))),
   pages = [];
  for (let i = 0; i < lines.length; i += per) pages.push(lines.slice(i, i + per));
  return { size, pages };
 };
 const line = (x, t, cx, y, size, weight) => {
  if (!WAQF.test(t)) return x.fillText(t, cx, y);
  /* الخط بيرفع علامة الوقف فوق السطر لما تيجي بعد مسافة؛ بننزّلها جنب كلمتها */
  const parts = t.split(/(\u00a0[\u06d6-\u06db])/).filter(Boolean),
   set = p => (x.font = font(weight, WAQF.test(p) && p.length === 2 ? size * 0.8 : size, BODY)),
   wide = parts.map(p => (set(p), x.measureText(p).width));
  let at = cx + wide.reduce((a, b) => a + b, 0) / 2;
  x.textAlign = "right";
  parts.forEach((p, i) => {
   set(p);
   x.fillText(p, at, y + (WAQF.test(p) && p.length === 2 ? size * 0.27 : 0));
   at -= wide[i];
  });
  x.textAlign = "center";
  x.font = font(weight, size, BODY);
 };
 const block = (x, lines, o) => {
  const step = o.size * o.lh;
  let y = o.top + (o.h - lines.length * step) / 2 + step * 0.5 + o.size * 0.24;
  x.font = font(o.weight, o.size, BODY);
  for (const l of lines) {
   line(x, l, W / 2, y, o.size, o.weight);
   y += step;
  }
 };

 /* ---------- أدوات الرسم ---------- */
 const canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  x.direction = "rtl";
  x.textAlign = "center";
  return [c, x];
 };
 const linear = (x, x0, y0, x1, y1, stops) => {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([a, c]) => g.addColorStop(a, c));
  return g;
 };
 const radial = (x, cx, cy, r, stops) => {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  stops.forEach(([a, c]) => g.addColorStop(a, c));
  return g;
 };
 const fill = (x, style, h, y = 0) => {
  x.fillStyle = style;
  x.fillRect(0, y, W, h);
 };
 const tinted = (image, h, color) => {
  const w = Math.round((h * image.naturalWidth) / image.naturalHeight),
   [c, x] = canvas(w * 2, h * 2);
  x.drawImage(image, 0, 0, w * 2, h * 2);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, w * 2, h * 2);
  return { c, w, h };
 };
 const rule = (x, y, gap, len, color) => {
  for (const s of [-1, 1]) {
   const a = W / 2 + s * gap,
    b = a + s * len;
   fillLine(x, a, b, y, color);
  }
 };
 const fillLine = (x, a, b, y, color) => {
  x.save();
  x.fillStyle = linear(x, a, 0, b, 0, [
   [0, color],
   [1, "rgba(0,0,0,0)"]
  ]);
  x.fillRect(Math.min(a, b), y - 1, Math.abs(b - a), 2);
  x.restore();
 };
 const footer = (x, H, color, accent, page, pages) => {
  const y = H - 74;
  x.save();
  x.fillStyle = accent;
  x.textAlign = "right";
  x.font = font(400, 60, DECO);
  const logo = x.measureText("وِرد").width;
  x.font = "500 27px system-ui, sans-serif";
  const url = x.measureText(URL_TEXT).width,
   count = pages > 1 ? ar(page) + " من " + ar(pages) : "";
  x.font = font(500, 27, UI);
  const cw = count ? x.measureText(count).width + 46 : 0;
  let at = W / 2 + (logo + 46 + url + cw) / 2;
  x.font = font(400, 60, DECO);
  x.fillText("وِرد", at, y + 6);
  at -= logo + 23;
  x.fillStyle = color;
  const bar = () => {
   x.globalAlpha = 0.4;
   x.fillRect(at - 1, y - 24, 2, 34);
   x.globalAlpha = 1;
   at -= 23;
  };
  bar();
  x.font = "500 27px system-ui, sans-serif";
  x.direction = "ltr";
  x.fillText(URL_TEXT, at, y);
  x.direction = "rtl";
  at -= url + 23;
  if (count) {
   bar();
   x.font = font(500, 27, UI);
   x.fillText(count, at, y);
  }
  x.restore();
 };
 const title = (x, t, y, color) => {
  if (!t) return;
  x.fillStyle = color;
  let s = 60;
  do x.font = font(400, s, DECO);
  while (x.measureText(t).width > 760 && (s -= 2) > 30);
  x.fillText(t, W / 2, y);
 };
 /* سطور صغيرة تحت: بترجع ارتفاعها، ومفيش حاجة بتتقص من الجنب */
 const small = (x, t, weight, size, max) => {
  if (!t) return { lines: [], h: 0, step: 0 };
  x.font = font(weight, size, UI);
  const lines = balance(x, t, max),
   step = size * 1.62;
  return { lines, step, h: lines.length * step };
 };
 const putSmall = (x, s, weight, size, y, color) => {
  x.font = font(weight, size, UI);
  x.fillStyle = color;
  s.lines.forEach((l, i) => x.fillText(l, W / 2, y + s.step * (i + 0.72)));
 };

 /* ---------- الآية: نور المحراب ---------- */
 async function ayah(s, H) {
  const tall = H > 1500,
   gold = "#ffd79a",
   cream = "#fdf4df";
  const [photo, art] = await Promise.all([
   pic("/art/wird-maghrib.webp"),
   s.surah ? __wName.image(s.surah).catch(() => null) : null
  ]);
  const [bg, b] = canvas(W, H);
  fill(b, "#0a2b21", H);
  if (photo) {
   const [im, i] = canvas(W, 1400);
   i.drawImage(photo, -20, 0, 2100, 1400);
   i.globalCompositeOperation = "destination-in";
   i.fillStyle = linear(i, 0, 0, 0, 1400, [
    [0, "rgba(0,0,0,0)"],
    [0.34, "#000"]
   ]);
   i.fillRect(0, 0, W, 1400);
   b.drawImage(im, 0, H - 1400);
  }
  fill(
   b,
   linear(b, 0, 0, 0, H, [
    [0.1, "#0a2b21"],
    [0.46, "rgba(10,43,33,.63)"],
    [0.72, "rgba(10,43,33,.15)"],
    [0.97, "rgba(6,26,20,.95)"]
   ]),
   H
  );
  b.save();
  b.translate(W / 2, H * 0.44);
  b.scale(1, (H * 0.34) / 650);
  b.fillStyle = radial(b, 0, 0, 650, [
   [0, "rgba(10,43,33,.6)"],
   [1, "rgba(10,43,33,0)"]
  ]);
  b.fillRect(-W, -1400, W * 2, 2800);
  b.restore();
  const head = tall ? 210 : 104,
   hh = tall ? 150 : 118,
   top = head + hh + (tall ? 60 : 34),
   h = H - 306 - top;
  const t = fit(b, s.text, { weight: 400, max: tall ? 112 : 92, min: 44, lh: 1.95, w: 872, h });
  return t.pages.map((lines, i) => {
   const [c, x] = canvas(W, H);
   x.drawImage(bg, 0, 0);
   if (art) {
    const p = tinted(art, hh, gold);
    x.drawImage(p.c, (W - p.w) / 2, head, p.w, p.h);
   } else title(x, s.name ? "سورة " + s.name : "", head + hh * 0.66, gold);
   x.fillStyle = cream;
   x.shadowColor = "rgba(4,20,14,.75)";
   x.shadowBlur = 24;
   x.shadowOffsetY = 2;
   block(x, lines, { top, h, size: t.size, lh: 1.95, weight: 400 });
   x.shadowColor = "transparent";
   if (s.number) {
    const y = H - 222;
    rule(x, y, 78, 150, gold);
    x.strokeStyle = gold;
    x.lineWidth = 2.4;
    for (const a of [0, Math.PI / 4]) {
     x.save();
     x.translate(W / 2, y);
     x.rotate(a);
     x.strokeRect(-31, -31, 62, 62);
     x.restore();
    }
    x.fillStyle = gold;
    x.font = font(700, s.number > 99 ? 30 : 38, NUM);
    x.fillText(ar(s.number), W / 2, y + 12);
   }
   footer(x, H, "#f0dfc4", cream, i + 1, t.pages.length);
   return c;
  });
 }

 /* ---------- الحديث: محراب وفانوس ---------- */
 const arch = (x, w, h) => {
  const m = w / 2,
   s = Math.min(430, h * 0.3);
  x.beginPath();
  x.moveTo(4, h);
  x.lineTo(4, s);
  x.bezierCurveTo(4, s * 0.62, m * 0.55, s * 0.5, m * 0.8, s * 0.26);
  x.bezierCurveTo(m * 0.92, s * 0.15, m * 0.98, s * 0.07, m, 4);
  x.bezierCurveTo(m * 1.02, s * 0.07, m * 1.08, s * 0.15, m * 1.2, s * 0.26);
  x.bezierCurveTo(m * 1.45, s * 0.5, w - 4, s * 0.62, w - 4, s);
  x.lineTo(w - 4, h);
  x.closePath();
 };
 async function hadith(s, H) {
  const tall = H > 1500,
   gold = "#f0d48c",
   lantern = await pic("/art/wc-lantern.webp");
  const [bg, b] = canvas(W, H);
  b.save();
  b.translate(W / 2, H * 0.44);
  b.scale(1, (H * 0.42) / 756);
  b.fillStyle = radial(b, 0, 0, 1080, [
   [0, "#17634b"],
   [0.45, "#0b3327"],
   [0.8, "#072219"]
  ]);
  b.fillRect(-W, -2 * H, 2 * W, 4 * H);
  b.restore();
  const aw = 972,
   ah = H - 194;
  b.strokeStyle = "#d9b45a";
  b.save();
  b.translate(54, 44);
  arch(b, aw, ah);
  b.fillStyle = "rgba(255,255,255,.035)";
  b.fill();
  b.lineWidth = 3.5;
  b.stroke();
  b.translate(aw * 0.0215, aw * 0.05);
  b.scale(0.957, (ah - aw * 0.072) / ah);
  arch(b, aw, ah);
  b.globalAlpha = 0.55;
  b.lineWidth = 1.5;
  b.stroke();
  b.restore();
  const cord = tall ? 150 : 20,
   lw = tall ? 140 : 92,
   lh = lantern ? (lw * lantern.naturalHeight) / lantern.naturalWidth : 0;
  if (lantern) {
   b.fillStyle = "#d9b45a";
   b.fillRect(W / 2 - 1, 48, 2, cord);
   const cy = 44 + cord + lh * 0.55;
   b.fillStyle = radial(b, W / 2, cy, lw * 1.7, [
    [0, "rgba(255,207,111,.55)"],
    [1, "rgba(255,207,111,0)"]
   ]);
   b.fillRect(W / 2 - lw * 2, cy - lw * 2, lw * 4, lw * 4);
   b.drawImage(lantern, (W - lw) / 2, 44 + cord, lw, lh);
  }
  const head = tall ? 640 : 384,
   ss = String(s.source || "").length > 90 ? 25 : 31,
   src = small(b, s.source, 500, ss, 760),
   end = H - 190 - src.h,
   top = head + 44,
   h = end - 34 - top;
  const t = fit(b, s.text, { weight: 400, max: 56, min: 36, lh: 1.95, w: 790, h });
  return t.pages.map((lines, i) => {
   const [c, x] = canvas(W, H);
   x.drawImage(bg, 0, 0);
   title(x, s.title, head, gold);
   x.fillStyle = "#f6ecd4";
   block(x, lines, { top, h, size: t.size, lh: 1.95, weight: 400 });
   rule(x, end - 14, 0, 110, "#d9b45a");
   putSmall(x, src, 500, ss, end, gold);
   footer(x, H, "#cfe0d6", "#f6ecd4", i + 1, t.pages.length);
   return c;
  });
 }

 /* ---------- الذكر: مشهد وقته ---------- */
 const TIMES = {
  morning: {
   bg: ["#5d8f8a", "#1d5a4b", "#0f3f33"],
   veil: ["rgba(255,217,138,.13)", "rgba(29,90,75,.4)"],
   ink: "#fdf6e4",
   soft: "#cfe3d6"
  },
  evening: {
   bg: ["#40264a", "#4a2440", "#4f2329"],
   veil: ["rgba(214,112,62,.24)", "rgba(90,37,74,.62)"],
   ink: "#fbeedd",
   soft: "#e9c9b4"
  },
  sleep: {
   bg: ["#27345f", "#16203f", "#0d1530"],
   veil: ["rgba(22,32,63,0)", "rgba(22,32,63,.46)"],
   ink: "#eef1fb",
   soft: "#b9c4e6"
  }
 };
 const now = () => {
  try {
   return { morning: "morning", evening: "evening", sleep: "sleep" }[timeCategory()] || "morning";
  } catch (e) {
   return "morning";
  }
 };
 async function dhikr(s, H) {
  const tall = H > 1500,
   T = TIMES[s.time] || TIMES[now()],
   night = T === TIMES.sleep,
   gold = "#ffd79a",
   scene = await pic("/art/riyadh-wide.webp");
  const [, m] = canvas(W, 10);
  const fadl = small(m, s.fadl, 500, 36, 880),
   src = small(m, s.source, 400, 28, 880),
   ring = s.repeat > 1 ? 236 : 0,
   foot = H - 158,
   low = foot - src.h - fadl.h - (src.h && fadl.h ? 6 : 0) - ring - 26;
  const text = { weight: 700, max: 104, min: 38, lh: 1.9, w: 888 };
  let long = false,
   head = tall ? 830 : 500,
   t = fit(m, s.text, { ...text, h: low - head - 24 });
  /* نص طويل: المشهد بيقصر والنص بياخد مكانه */
  if (t.size < 50) {
   long = true;
   head = tall ? 520 : 300;
   t = fit(m, s.text, { ...text, max: 60, h: low - head - 24 });
  }
  const top = head + 24,
   h = low - top,
   sh = head + (long ? 70 : 145);
  const [bg, b] = canvas(W, H);
  fill(
   b,
   linear(b, 0, 0, 0, H, [
    [0, T.bg[0]],
    [0.46, T.bg[1]],
    [1, T.bg[2]]
   ]),
   H
  );
  if (scene) {
   const [im, i] = canvas(W, sh),
    half = scene.naturalHeight / 2,
    sw = (half * W) / sh;
   i.drawImage(scene, (scene.naturalWidth - sw) / 2, night ? half : 0, sw, half, 0, 0, W, sh);
   if (T === TIMES.evening) {
    i.globalCompositeOperation = "multiply";
    i.fillStyle = "#f3c6ae";
    i.fillRect(0, 0, W, sh);
    i.globalCompositeOperation = "source-over";
   }
   i.fillStyle = linear(i, 0, 0, 0, sh, [
    [0, T.veil[0]],
    [1, T.veil[1]]
   ]);
   i.fillRect(0, 0, W, sh);
   i.globalCompositeOperation = "destination-in";
   i.fillStyle = linear(i, 0, 0, 0, sh, [
    [long ? 0.3 : 0.45, "#000"],
    [1, "rgba(0,0,0,0)"]
   ]);
   i.fillRect(0, 0, W, sh);
   b.drawImage(im, 0, 0);
  }
  return t.pages.map((lines, n) => {
   const [c, x] = canvas(W, H);
   x.drawImage(bg, 0, 0);
   x.shadowColor = "rgba(0,0,0,.45)";
   x.shadowBlur = 18;
   x.shadowOffsetY = 3;
   title(x, s.title, head, gold);
   x.fillStyle = T.ink;
   block(x, lines, { top, h, size: t.size, lh: 1.9, weight: 700 });
   x.shadowColor = "transparent";
   if (ring) {
    const cy = low + ring / 2 + 2;
    for (let i = 0; i < 33; i++) {
     const a = (i / 33) * 2 * Math.PI - Math.PI / 2;
     x.fillStyle = i ? "#e8b77c" : gold;
     x.beginPath();
     x.arc(W / 2 + 95 * Math.cos(a), cy + 95 * Math.sin(a), i ? 6.2 : 9, 0, 7);
     x.fill();
    }
    x.fillStyle = T.ink;
    x.font = font(700, 74, NUM);
    x.fillText(ar(s.repeat), W / 2, cy + 12);
    x.fillStyle = gold;
    x.font = font(500, 28, UI);
    x.fillText(s.repeat === 2 ? "مرتان" : s.repeat <= 10 ? "مرات" : "مرة", W / 2, cy + 52);
   }
   putSmall(x, fadl, 500, 36, low + ring + 26, T.ink);
   putSmall(x, src, 400, 28, foot - src.h, T.soft);
   footer(x, H, T.soft, T.ink, n + 1, t.pages.length);
   return c;
  });
 }

 const KINDS = { ayah, hadith, dhikr };
 async function files(spec, size) {
  await fonts();
  const list = await KINDS[spec.kind](spec, SIZES[size]);
  return Promise.all(
   list.map(
    (c, i) =>
     new Promise((ok, no) =>
      c.toBlob(
       b =>
        b
         ? ok(
            new File([b], "wird-" + spec.kind + (list.length > 1 ? "-" + (i + 1) : "") + ".png", { type: "image/png" })
           )
         : no(new Error("empty image")),
       "image/png"
      )
     )
   )
  );
 }

 /* ---------- المعاينة ---------- */
 const native = () => !!window.Capacitor?.isNativePlatform?.();
 const ios =
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
 const canShare = f => {
  try {
   return !!(navigator.canShare && navigator.canShare({ files: f }));
  } catch (e) {
   return false;
  }
 };
 const SIZE_KEY = "wird-share-size";
 function open(spec) {
  document.querySelector(".sc-sheet [data-x]")?.click();
  const d = document.createElement("dialog"),
   ready = {},
   urls = [];
  let size = "post",
   closed = false;
  try {
   if (localStorage.getItem(SIZE_KEY) === "story") size = "story";
  } catch (e) {}
  d.className = "wd-sheet sc-sheet";
  d.setAttribute("aria-labelledby", "sc-title");
  d.innerHTML =
   '<div class="wd-card sc-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button><h2 id="sc-title">شارك كصورة</h2>' +
   '<div class="sc-view" role="group" aria-label="معاينة الصورة" aria-live="polite"></div>' +
   '<div class="sc-size" role="group" aria-label="مقاس الصورة"><button type="button" data-size="post">بوست</button><button type="button" data-size="story">ستوري</button></div>' +
   '<div class="sc-act"><button type="button" class="btn btn-primary" data-go="share">مشاركة</button><button type="button" class="btn btn-ghost" data-go="save">حفظ الصورة</button></div></div>';
  const view = d.querySelector(".sc-view"),
   go = d.querySelector('[data-go="share"]'),
   save = d.querySelector('[data-go="save"]');
  const paint = async () => {
   const want = size;
   d.querySelectorAll("[data-size]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.size === want)));
   view.dataset.size = want;
   go.disabled = save.disabled = true;
   if (!ready[want]) {
    view.innerHTML = '<p class="sc-wait">جارٍ تجهيز الصورة…</p>';
    try {
     ready[want] = await files(spec, want);
    } catch (e) {
     window.__wReport?.("share card", e);
     if (!closed && size === want) view.innerHTML = '<p class="sc-wait">تعذّر تجهيز الصورة. حاول مرة أخرى.</p>';
     return;
    }
   }
   if (closed || size !== want) return;
   view.textContent = "";
   ready[want].forEach((f, i) => {
    const im = document.createElement("img"),
     u = URL.createObjectURL(f);
    urls.push(u);
    im.src = u;
    im.alt = "صورة المشاركة" + (ready[want].length > 1 ? " " + ar(i + 1) + " من " + ar(ready[want].length) : "");
    view.append(im);
   });
   /* الآيفون والتطبيق: الحفظ من نافذة المشاركة نفسها */
   const shareable = canShare(ready[want]);
   go.hidden = !shareable;
   save.hidden = shareable && (native() || ios);
   go.disabled = save.disabled = false;
  };
  const close = window.__wShowSheet(d, "[data-x]");
  const done = () => {
   closed = true;
   urls.forEach(u => URL.revokeObjectURL(u));
   close();
  };
  d.addEventListener("click", async e => {
   if (e.target === d || e.target.closest("[data-x]")) return done();
   const s = e.target.closest("[data-size]");
   if (s && s.dataset.size !== size) {
    size = s.dataset.size;
    try {
     localStorage.setItem(SIZE_KEY, size);
    } catch (x) {}
    return void paint();
   }
   const b = e.target.closest("[data-go]"),
    list = ready[size];
   if (!b || !list) return;
   if (b.dataset.go === "share") {
    try {
     await navigator.share({
      files: list,
      text: "من تطبيق وِرد — ثبّته من هنا: https://" + URL_TEXT + "/?i=1"
     });
    } catch (x) {
     if (x?.name !== "AbortError") toast("تعذّرت المشاركة. حاول مرة أخرى.");
    }
    return;
   }
   list.forEach(f => {
    const a = document.createElement("a"),
     u = URL.createObjectURL(f);
    a.href = u;
    a.download = f.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
   });
   toast(list.length > 1 ? "تم حفظ الصور" : "تم حفظ الصورة");
  });
  void paint();
 }

 /* مرجع آية: «سورة الملك — الآية ٢» أو «الملك: ٢» */
 const verse = ref => {
  const m = /^(?:سورة\s+)?(.+?)\s*(?:—\s*الآية|:)\s*([٠-٩\d]+)\s*$/.exec(String(ref || "").trim()),
   surah = m ? __wName.surahNo(m[1]) : 0;
  return surah ? { surah, name: m[1], number: +m[2].replace(/[٠-٩]/g, c => "٠١٢٣٤٥٦٧٨٩".indexOf(c)) } : null;
 };
 window.__shareCard = spec => {
  if (!KINDS[spec?.kind] || !String(spec.text || "").trim()) return;
  open(spec);
 };
 window.__shareCard.files = files;
 window.__shareImg = (text, ref) => {
  const t = String(text || "").trim(),
   v = /^﴿[^﴾]*﴾$/.test(t) ? verse(ref) : null;
  window.__shareCard(v ? { kind: "ayah", text: t, ...v } : { kind: "dhikr", text: t, source: ref || "" });
 };
 window.__shareDhikr = (t, cat) =>
  window.__shareCard({
   kind: "dhikr",
   text: t.text,
   fadl: t.fadl,
   source: t.source,
   repeat: t.repeat,
   title: cat?.name || "",
   time: TIMES[t.cat] ? t.cat : t.cat === "wake" ? "morning" : ""
  });
})();
