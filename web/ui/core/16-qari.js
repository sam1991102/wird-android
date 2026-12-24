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
 /* كروت المشاركة: ui/core/16b-share-card.js */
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
    const el = s.querySelector(tx),
     /* الحديث المعروض مختصر؛ المشاركة بالنص الكامل */
     t = (el?.dataset.full || el?.textContent || "").trim();
    const ref = (s.querySelector(".dy-ref") || {}).textContent || "";
    if (t.length <= 3) return;
    if (tx === "#hdText") __shareCard({ kind: "hadith", title: "حديث اليوم", text: t, source: ref });
    else __shareImg(t, ref);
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
