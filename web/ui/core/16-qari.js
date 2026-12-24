(function () {
 const ar = __ar;
 const T = m => typeof toast === "function" && toast(m);
 const ls = (k, v) => {
  try {
   if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null");
   localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {
   return null;
  }
 };
 /* ===== القرّاء ===== */
 const QARI = {
  "ar.alafasy": ["مشاري العفاسي", 128],
  "ar.husary": ["محمود خليل الحصري", 128],
  "ar.husarymujawwad": ["الحصري (مجوّد)", 128],
  "ar.minshawi": ["محمد صديق المنشاوي", 128],
  "ar.minshawimujawwad": ["المنشاوي (مجوّد)", 64],
  "ar.abdulbasitmurattal": ["عبد الباسط عبد الصمد", 64],
  "ar.abdurrahmaansudais": ["عبد الرحمن السديس", 64],
  "ar.saoodshuraym": ["سعود الشريم", 64],
  "ar.mahermuaiqly": ["ماهر المعيقلي", 128],
  "ar.hudhaify": ["علي الحذيفي", 128],
  "ar.muhammadayyoub": ["محمد أيوب", 128],
  "ar.shaatree": ["أبو بكر الشاطري", 128],
  "ar.ahmedajamy": ["أحمد العجمي", 128]
 };
 const qk = () => {
  const k = ls("wird-qari");
  return QARI[k] ? k : "ar.alafasy";
 };
 window.__QARI = QARI;
 window.__qk = qk;
 window.__qariUrl = id => {
  const k = qk();
  return "https://cdn.islamic.network/quran/audio/" + QARI[k][1] + "/" + k + "/" + id + ".mp3";
 };
 /* ===== مشاركة كصورة ===== */
 /* مشاركة كصورة: ورقة كريمي بإطار دهبي، ورسمة مائية بتتغيّر مع الوقت (شروق/غروب/ليل/سجادة)، والنص بخط المصحف */
 const ART = () => {
  let k = "prayer";
  try {
   k = timeCategory();
  } catch (e) {}
  return "/art/" + ({ morning: "wc-sunrise", evening: "wc-sunset", sleep: "wc-night" }[k] || "wc-rug") + ".webp";
 };
 const img = u =>
  new Promise(r => {
   const i = new Image();
   i.onload = () => r(i);
   i.onerror = () => r(null);
   i.src = u;
  });
 window.__shareImg = async (text, ref) => {
  try {
   if (document.fonts && document.fonts.load)
    await Promise.all([document.fonts.load("40px Amiri"), document.fonts.load("40px WirdNast")]).catch(() => {});
   const W = 1080,
    H = 1350,
    cv = document.createElement("canvas");
   cv.width = W;
   cv.height = H;
   const x = cv.getContext("2d");
   const INK = "#123f30",
    GOLD = "#b08a3e",
    PAPER = "#f6f1e6";
   x.fillStyle = PAPER;
   x.fillRect(0, 0, W, H);
   const vg = x.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75);
   vg.addColorStop(0, "rgba(255,255,255,0)");
   vg.addColorStop(1, "rgba(176,138,62,.10)");
   x.fillStyle = vg;
   x.fillRect(0, 0, W, H);
   x.strokeStyle = "rgba(176,138,62,.75)";
   x.lineWidth = 3;
   x.strokeRect(50, 50, W - 100, H - 100);
   x.strokeStyle = "rgba(176,138,62,.35)";
   x.lineWidth = 1.5;
   x.strokeRect(66, 66, W - 132, H - 132);
   const art = await img(ART());
   let top = 150;
   if (art) {
    const aw = 360,
     ah = Math.round((aw * art.height) / art.width);
    x.drawImage(art, (W - aw) / 2, 96, aw, ah);
    top = 96 + ah + 20;
   } else {
    x.direction = "rtl";
    x.textAlign = "center";
    x.fillStyle = GOLD;
    x.font = "56px WirdNast, Amiri, serif";
    x.fillText("وِرد", W / 2, 170);
    top = 210;
   }
   x.direction = "rtl";
   x.textAlign = "center";
   let fs = text.length > 420 ? 38 : text.length > 250 ? 44 : text.length > 120 ? 52 : 60;
   const wrap = (t, f) => {
    x.font = f;
    const words = t.split(/\s+/),
     lines = [];
    let l = "";
    for (const w of words) {
     const tt = l ? l + " " + w : w;
     if (x.measureText(tt).width > W - 220 && l) {
      lines.push(l);
      l = w;
     } else l = tt;
    }
    l && lines.push(l);
    return lines;
   };
   const bottom = H - 250;
   let lines, lh;
   for (;;) {
    const f = "500 " + fs + "px Amiri, 'Noto Naskh Arabic', serif";
    lines = [];
    text.split("\n").forEach(p => lines.push(...wrap(p, f)));
    lh = fs * 1.75;
    if (lines.length * lh < bottom - top || fs <= 26) break;
    fs -= 3;
   }
   x.font = "500 " + fs + "px Amiri, 'Noto Naskh Arabic', serif";
   x.fillStyle = INK;
   let y = top + (bottom - top - lines.length * lh) / 2 + fs * 0.8;
   lines.forEach(l => {
    x.fillText(l, W / 2, y);
    y += lh;
   });
   /* آية: اسم السورة لوحة بين خطين، ورقم الآية تحتها. أي مرجع تاني بيتكتب زي ما هو */
   const verse = /^سورة (.+?) — (الآية [٠-٩\d]+)$/.exec((ref || "").trim()),
    no = verse ? __wName.surahNo(verse[1]) : 0,
    plate = no ? await __wName.image(no).catch(() => null) : null;
   if (plate) {
    const ph = 88,
     pw = Math.round((ph * plate.naturalWidth) / plate.naturalHeight),
     cy = H - 296,
     ink = document.createElement("canvas");
    ink.width = pw * 2;
    ink.height = ph * 2;
    const k = ink.getContext("2d");
    k.drawImage(plate, 0, 0, pw * 2, ph * 2);
    k.globalCompositeOperation = "source-in";
    k.fillStyle = INK;
    k.fillRect(0, 0, pw * 2, ph * 2);
    x.drawImage(ink, (W - pw) / 2, cy - ph / 2, pw, ph);
    for (const side of [-1, 1]) {
     const from = W / 2 + side * (pw / 2 + 34),
      to = from + side * 176,
      g = x.createLinearGradient(from, 0, to, 0);
     g.addColorStop(0, "rgba(176,138,62,.9)");
     g.addColorStop(1, "rgba(176,138,62,0)");
     x.fillStyle = g;
     x.fillRect(Math.min(from, to), cy - 1, 176, 2);
     x.save();
     x.translate(from, cy);
     x.rotate(Math.PI / 4);
     x.fillStyle = GOLD;
     x.fillRect(-5, -5, 10, 10);
     x.restore();
    }
    x.font = "700 36px Amiri, serif";
    x.fillStyle = GOLD;
    x.fillText(verse[2], W / 2, H - 212);
   } else if (ref) {
    x.font = "500 34px Amiri, serif";
    x.fillStyle = GOLD;
    x.fillText(ref, W / 2, H - 200);
   }
   x.fillStyle = INK;
   x.font = "44px WirdNast, Amiri, serif";
   x.fillText("وِرد", W / 2, H - 128);
   x.font = "500 24px system-ui, sans-serif";
   x.fillStyle = "rgba(18,63,48,.6)";
   x.direction = "ltr";
   x.fillText("wird-azkar.pages.dev", W / 2, H - 90);
   const blob = await new Promise(r => cv.toBlob(r, "image/png"));
   const file = new File([blob], "wird.png", { type: "image/png" });
   if (navigator.canShare && navigator.canShare({ files: [file] }))
    await navigator
     .share({ files: [file], text: "من تطبيق وِرد — ثبّته من هنا: https://wird-azkar.pages.dev/?i=1" })
     .catch(() => {});
   else {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "wird.png";
    a.click();
    T("تم حفظ الصورة");
   }
  } catch (e) {
   T("تعذّر إنشاء الصورة");
  }
 };
 const addImgBtn = () => {
  [
   ["#ayText", ".ayah-day:not(.hadith-day)"],
   ["#hdText", ".hadith-day"]
  ].forEach(([tx, sec]) => {
   const s = document.querySelector(sec);
   if (!s || s.querySelector(".img-sh")) return;
   const act = s.querySelector(".dy-act");
   if (!act) return;
   const b = document.createElement("button");
   b.type = "button";
   b.className = "btn btn-ghost btn-sm img-sh";
   b.textContent = "شارك كصورة";
   b.onclick = () => {
    const t = (s.querySelector(tx) || {}).textContent || "";
    const ref = (s.querySelector(".dy-ref") || {}).textContent || "";
    if (t.length > 3) __shareImg(t.trim(), ref);
   };
   act.appendChild(b);
  });
  const wd = document.querySelector(".wd-sheet:not([hidden]) .wd-act");
  if (wd && !wd.querySelector(".img-sh")) {
   const b = document.createElement("button");
   b.type = "button";
   b.className = "btn btn-ghost btn-sm img-sh";
   b.textContent = "شارك كصورة";
   b.onclick = () => {
    const c = wd.closest(".wd-card");
    __shareImg(
     (c.querySelector(".wd-ayah") || {}).textContent || "",
     (c.querySelector(".wd-meta") || {}).textContent.replace(/^.*·\s*/, "")
    );
   };
   wd.appendChild(b);
  }
  const fc = document.querySelector("#focus:not([hidden])");
  if (fc && !fc.querySelector(".img-sh")) {
   const tx = fc.querySelector(".f-text,.focus-text,.dh-text,[class*=text]");
   const host = fc.querySelector(".f-actions,.focus-actions,.f-tools,footer") || null;
   if (tx && host) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-ghost btn-sm img-sh";
    b.textContent = "مشاركة كصورة";
    b.onclick = () => __shareImg(tx.textContent.trim(), "");
    host.appendChild(b);
   }
  }
 };
 /* ===== الإعدادات ===== */
 const addSet = () => {
  const st = document.querySelector(".st");
  if (!st) return;
  const look = st.querySelector("#st-look");
  if (look && !document.getElementById("st-qari")) {
   const sec = document.createElement("section");
   sec.className = "st-sec";
   sec.id = "st-qari";
   sec.innerHTML =
    '<h2>القارئ</h2><div class="st-row"><div class="st-l"><strong>صوت التلاوة في المصحف</strong><small>يُستخدم عند الضغط على «استماع»</small></div><div class="st-c"><select id="qariSel" aria-label="صوت التلاوة في المصحف">' +
    Object.entries(QARI)
     .map(([k, v]) => '<option value="' + k + '"' + (k === qk() ? " selected" : "") + ">" + v[0] + "</option>")
     .join("") +
    "</select></div></div>";
   look.after(sec);
   sec.insertAdjacentHTML(
    "beforeend",
    '<div class="st-row"><div class="st-l"><strong>تقليب صفحات المصحف</strong><small>اتجاه السحب للانتقال للصفحة التالية</small></div><div class="st-c"><select id="swipeSel" aria-label="اتجاه تقليب صفحات المصحف"><option value="rtl">كالمصحف الورقي: اسحب لليمين →</option><option value="ltr">اسحب لليسار ←</option></select></div></div>'
   );
   {
    const sw = sec.querySelector("#swipeSel");
    try {
     sw.value = localStorage.getItem("wird-swipe") === "ltr" ? "ltr" : "rtl";
    } catch (e) {}
    sw.onchange = e => {
     try {
      localStorage.setItem("wird-swipe", e.target.value);
     } catch (x) {}
     T("تم حفظ اتجاه التقليب");
    };
   }
   sec.insertAdjacentHTML(
    "beforeend",
    '<div class="st-row"><div class="st-l"><strong>الوضع الليلي للمصحف</strong><small>يغيّر إضاءة صفحات المصحف أثناء القراءة.</small></div><div class="st-c"><label class="st-sw"><input type="checkbox" id="stMushafNight" aria-label="الوضع الليلي للمصحف"><span></span></label></div></div>' +
     '<div class="st-row"><div class="st-l"><strong>القراءة دون إنترنت</strong><small>' +
     (window.__WIRD_NATIVE
      ? "المصحف والتفسير الميسر مضمّنان في التطبيق."
      : "افتح بطاقة المصحف للوصول إلى خيار القراءة بلا إنترنت.") +
     "</small></div>" +
     (window.__WIRD_NATIVE
      ? ""
      : '<div class="st-c"><button type="button" class="btn btn-ghost" id="stMushafOffline">فتح بطاقة المصحف</button></div>') +
     "</div>"
   );
   const night = sec.querySelector("#stMushafNight");
   night.checked = localStorage.getItem("wird-mp-night") === "1";
   night.onchange = () => window.__wReaderState.saveNight(night.checked);
   const offline = sec.querySelector("#stMushafOffline");
   if (offline)
    offline.onclick = () => {
     window.__closeOverlays?.(true);
     window.__goTab?.("home");
     requestAnimationFrame(() =>
      document.getElementById("quranCard")?.scrollIntoView({ block: "center", behavior: "instant" })
     );
    };
   sec.querySelector("#qariSel").onchange = e => {
    ls("wird-qari", e.target.value);
    T("القارئ: " + QARI[e.target.value][0]);
   };
  }
 };
 addSet();
 document.addEventListener("wird-settings-ready", addSet);
 const tick = addImgBtn;
 tick();
 __wOnDom(() => {
  clearTimeout(tick.t);
  tick.t = setTimeout(tick, 120);
 });
})();
