(() => {
 "use strict";
 /* ===== بحث في آيات المصحف ===== */
 const IDX = window.__MUSHAF_IDX || [];
 let ALL = null,
  loading = null;
 const nq = t =>
  t
   .replace(/\u0648\u0670/g, "ا")
   .replace(/\u06E5|\u06E6/g, "")
   .replace(/\u06E7/g, "ي")
   .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "")
   .replace(/[ٱأإآ]/g, "ا")
   .replace(/ى/g, "ي")
   .replace(/ة/g, "ه")
   .replace(/ؤ/g, "و")
   .replace(/ئ/g, "ي")
   .replace(/\s+/g, " ")
   .trim()
   .replace(/[اء\s]/g, "");
 const AR = __ar;
 function loadAll() {
  if (ALL) return Promise.resolve(ALL);
  if (loading) return loading;
  loading = Promise.all(IDX.map((_, i) => window.__mushafText(i + 1)))
   .then(arr => {
    ALL = arr.map((a, i) => a.map((t, j) => ({ s: i + 1, a: j + 1, t, n: nq(t) })));
    return ALL;
   })
   .catch(e => {
    loading = null;
    throw e;
   });
  return loading;
 }
 function setup() {
  const ix = document.querySelector(".mushaf-index");
  if (!ix || ix.dataset.q) return;
  ix.dataset.q = 1;
  const inp = ix.querySelector(".mi-search input"),
   body = ix.querySelector(".mi-body");
  inp.placeholder = "ابحث باسم السورة أو بكلمة من آية";
  const res = document.createElement("div");
  res.className = "mi-ayat";
  res.hidden = true;
  body.prepend(res);
  let tm,
   revision = 0;
  inp.addEventListener("input", () => {
   clearTimeout(tm);
   const request = ++revision,
    q = nq(inp.value);
   if (q.length < 3 || /^[0-9٠-٩]+$/.test(q)) {
    res.hidden = true;
    return;
   }
   tm = setTimeout(async () => {
    res.hidden = false;
    if (!ALL) res.innerHTML = '<p class="mi-note">جارٍ تحميل نص المصحف للبحث…</p>';
    try {
     await loadAll();
    } catch (e) {
     if (request !== revision) return;
     res.innerHTML = '<p class="mi-note">تعذّر تحميل المصحف للبحث. تأكد من الاتصال بالإنترنت.</p>';
     return;
    }
    if (request !== revision) return;
    const hits = ALL.flatMap(s => s.filter(v => v.n.includes(q)));
    const total = hits.length;
    res.innerHTML =
     '<h3 class="mi-h">في الآيات <small>' +
     (AR(total) + " نتيجة") +
     "</small></h3>" +
     (total
      ? '<ol class="mi-hits"></ol><button type="button" class="btn btn-soft mi-more">عرض المزيد</button>'
      : '<p class="mi-note">لا توجد آية بهذه الكلمة. جرّب كتابتها بطريقة أخرى، فالرسم العثماني يكتب بعض الكلمات بشكل مختلف (مثل: الصلوة، الزكوة).</p>');
    const ol = res.querySelector(".mi-hits"),
     more = res.querySelector(".mi-more");
    if (!ol) return;
    let shown = 0;
    function append() {
     const first = shown;
     shown = Math.min(shown + 40, total);
     hits.slice(first, shown).forEach(v => {
      const li = document.createElement("li"),
       b = document.createElement("button");
      b.type = "button";
      b.dataset.s = v.s;
      b.dataset.a = v.a;
      const m = document.createElement("span");
      m.className = "mi-hm";
      m.textContent = IDX[v.s - 1][0].replace(/^سُورَةُ\s*/, "") + " · آية " + v.a;
      const t = document.createElement("span");
      t.className = "mi-ht";
      t.textContent = v.t.length > 220 ? v.t.slice(0, 220) + "…" : v.t;
      b.append(m, t);
      li.append(b);
      ol.append(li);
     });
     more.hidden = shown >= total;
     if (first) ol.children[first]?.querySelector("button")?.focus();
    }
    more.addEventListener("click", append);
    append();
   }, 300);
  });
  res.addEventListener("click", async e => {
   const b = e.target.closest("[data-s]");
   if (!b) return;
   e.stopPropagation();
   await window.__openSurahN(+b.dataset.s, b);
   const ay = document.querySelectorAll(".reader:not(.mushaf-index) .ayah")[+b.dataset.a - 1];
   if (ay) {
    ay.scrollIntoView({ block: "center" });
    ay.classList.add("ayah-hit");
    setTimeout(() => ay.classList.remove("ayah-hit"), 2600);
   }
  });
 }
 window.__initMushafVerseSearch = setup;

 /* ===== تثبيت التطبيق ===== */
 const ib = document.getElementById("installBtn"),
  standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
 const ios =
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
 let dlg;
 function guide() {
  if (!dlg) {
   dlg = document.createElement("div");
   dlg.className = "sheet";
   dlg.setAttribute("role", "dialog");
   dlg.setAttribute("aria-modal", "true");
   dlg.setAttribute("aria-labelledby", "instT");
   dlg.hidden = true;
   const steps = ios
    ? [
       "افتح الموقع من متصفح Safari.",
       "اضغط زر المشاركة <b>⬆︎</b> أسفل الشاشة.",
       "اختر «إضافة إلى الشاشة الرئيسية».",
       "اضغط «إضافة»، وسيظهر وِرد بين تطبيقاتك."
      ]
    : [
       "افتح قائمة المتصفح <b>⋮</b> أعلى الشاشة.",
       "اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",
       "وافق على التثبيت، وسيظهر وِرد بين تطبيقاتك."
      ];
   dlg.innerHTML =
    '<div class="sheet-card"><h2 id="instT">ثبّت وِرد على هاتفك</h2><p class="muted">يفتح بلمسة من الشاشة الرئيسية، بلا شريط متصفح، ويعمل دون إنترنت.</p><ol class="steps">' +
    steps.map(s => "<li>" + s + "</li>").join("") +
    '</ol><button type="button" class="btn btn-primary sheet-close">فهمت</button></div>';
   document.body.append(dlg);
   dlg.addEventListener("click", e => {
    if (e.target === dlg || e.target.closest(".sheet-close")) close();
   });
   document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !dlg.hidden) close();
   });
  }
  dlg.hidden = false;
  dlg.querySelector(".sheet-close").focus();
 }
 function close() {
  dlg.hidden = true;
  ib && ib.focus();
 }
 if (ib && !standalone) {
  let native = false;
  window.addEventListener("beforeinstallprompt", () => {
   native = true;
  });
  ib.addEventListener(
   "click",
   e => {
    if (!native) {
     e.stopImmediatePropagation();
     guide();
    }
   },
   true
  );
  if (ios || matchMedia("(max-width:760px)").matches) ib.hidden = false;
 }
})();
