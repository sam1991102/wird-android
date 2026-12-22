/* فتح أي سورة بيروح لمصحف المدينة بالصفحات (08-mushaf-pages.js) من أول صفحة في السورة.
   كان فيه قارئ نصّي قديم (سطر متصل) بيتفتح من كروت الكهف والملك والسجدة — اتشال، ومكانه دلوقتي القارئ الواحد. */
(() => {
 "use strict";
 const NAMED = { kahf: 18, mulk: 67, sajdah: 32 };
 document.addEventListener("click", e => {
  const b = e.target.closest("[data-surah]");
  if (!b) return;
  const n = NAMED[b.dataset.surah] || +String(b.dataset.surah).replace(/^q/, "");
  if (n) window.__openSurahN(n, b, { side: true });
 });
 const s = document.getElementById("season");
 if (s && !s.hidden && new Date().getDay() === 5 && !s.querySelector("[data-surah]")) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn btn-ghost season-btn";
  b.dataset.surah = "kahf";
  b.textContent = "اقرأ الكهف";
  s.append(b);
 }
})();
window.__MUSHAF_IDX = [
 ["سُورَةُ ٱلْفَاتِحَةِ", "m", 7],
 ["سُورَةُ البَقَرَةِ", "d", 286],
 ["سُورَةُ آلِ عِمۡرَانَ", "d", 200],
 ["سُورَةُ النِّسَاءِ", "d", 176],
 ["سُورَةُ المَائـِدَةِ", "d", 120],
 ["سُورَةُ الأَنۡعَامِ", "m", 165],
 ["سُورَةُ الأَعۡرَافِ", "m", 206],
 ["سُورَةُ الأَنفَالِ", "d", 75],
 ["سُورَةُ التَّوۡبَةِ", "d", 129],
 ["سُورَةُ يُونُسَ", "m", 109],
 ["سُورَةُ هُودٍ", "m", 123],
 ["سُورَةُ يُوسُفَ", "m", 111],
 ["سُورَةُ الرَّعۡدِ", "d", 43],
 ["سُورَةُ إِبۡرَاهِيمَ", "m", 52],
 ["سُورَةُ الحِجۡرِ", "m", 99],
 ["سُورَةُ النَّحۡلِ", "m", 128],
 ["سُورَةُ الإِسۡرَاءِ", "m", 111],
 ["سُورَةُ الكَهۡفِ", "m", 110],
 ["سُورَةُ مَرۡيَمَ", "m", 98],
 ["سُورَةُ طه", "m", 135],
 ["سُورَةُ الأَنبِيَاءِ", "m", 112],
 ["سُورَةُ الحَجِّ", "d", 78],
 ["سُورَةُ المُؤۡمِنُونَ", "m", 118],
 ["سُورَةُ النُّورِ", "d", 64],
 ["سُورَةُ الفُرۡقَانِ", "m", 77],
 ["سُورَةُ الشُّعَرَاءِ", "m", 227],
 ["سُورَةُ النَّمۡلِ", "m", 93],
 ["سُورَةُ القَصَصِ", "m", 88],
 ["سُورَةُ العَنكَبُوتِ", "m", 69],
 ["سُورَةُ الرُّومِ", "m", 60],
 ["سُورَةُ لُقۡمَانَ", "m", 34],
 ["سُورَةُ السَّجۡدَةِ", "m", 30],
 ["سُورَةُ الأَحۡزَابِ", "d", 73],
 ["سُورَةُ سَبَإٍ", "m", 54],
 ["سُورَةُ فَاطِرٍ", "m", 45],
 ["سُورَةُ يسٓ", "m", 83],
 ["سُورَةُ الصَّافَّاتِ", "m", 182],
 ["سُورَةُ صٓ", "m", 88],
 ["سُورَةُ الزُّمَرِ", "m", 75],
 ["سُورَةُ غَافِرٍ", "m", 85],
 ["سُورَةُ فُصِّلَتۡ", "m", 54],
 ["سُورَةُ الشُّورَىٰ", "m", 53],
 ["سُورَةُ الزُّخۡرُفِ", "m", 89],
 ["سُورَةُ الدُّخَانِ", "m", 59],
 ["سُورَةُ الجَاثِيَةِ", "m", 37],
 ["سُورَةُ الأَحۡقَافِ", "m", 35],
 ["سُورَةُ مُحَمَّدٍ", "d", 38],
 ["سُورَةُ الفَتۡحِ", "d", 29],
 ["سُورَةُ الحُجُرَاتِ", "d", 18],
 ["سُورَةُ قٓ", "m", 45],
 ["سُورَةُ الذَّارِيَاتِ", "m", 60],
 ["سُورَةُ الطُّورِ", "m", 49],
 ["سُورَةُ النَّجۡمِ", "m", 62],
 ["سُورَةُ القَمَرِ", "m", 55],
 ["سُورَةُ الرَّحۡمَٰن", "d", 78],
 ["سُورَةُ الوَاقِعَةِ", "m", 96],
 ["سُورَةُ الحَدِيدِ", "d", 29],
 ["سُورَةُ المُجَادلَةِ", "d", 22],
 ["سُورَةُ الحَشۡرِ", "d", 24],
 ["سُورَةُ المُمۡتَحنَةِ", "d", 13],
 ["سُورَةُ الصَّفِّ", "d", 14],
 ["سُورَةُ الجُمُعَةِ", "d", 11],
 ["سُورَةُ المُنَافِقُونَ", "d", 11],
 ["سُورَةُ التَّغَابُنِ", "d", 18],
 ["سُورَةُ الطَّلَاقِ", "d", 12],
 ["سُورَةُ التَّحۡرِيمِ", "d", 12],
 ["سُورَةُ المُلۡكِ", "m", 30],
 ["سُورَةُ القَلَمِ", "m", 52],
 ["سُورَةُ الحَاقَّةِ", "m", 52],
 ["سُورَةُ المَعَارِجِ", "m", 44],
 ["سُورَةُ نُوحٍ", "m", 28],
 ["سُورَةُ الجِنِّ", "m", 28],
 ["سُورَةُ المُزَّمِّلِ", "m", 20],
 ["سُورَةُ المُدَّثِّرِ", "m", 56],
 ["سُورَةُ القِيَامَةِ", "m", 40],
 ["سُورَةُ الإِنسَانِ", "d", 31],
 ["سُورَةُ المُرۡسَلَاتِ", "m", 50],
 ["سُورَةُ النَّبَإِ", "m", 40],
 ["سُورَةُ النَّازِعَاتِ", "m", 46],
 ["سُورَةُ عَبَسَ", "m", 42],
 ["سُورَةُ التَّكۡوِيرِ", "m", 29],
 ["سُورَةُ الانفِطَارِ", "m", 19],
 ["سُورَةُ المُطَفِّفِينَ", "m", 36],
 ["سُورَةُ الانشِقَاقِ", "m", 25],
 ["سُورَةُ البُرُوجِ", "m", 22],
 ["سُورَةُ الطَّارِقِ", "m", 17],
 ["سُورَةُ الأَعۡلَىٰ", "m", 19],
 ["سُورَةُ الغَاشِيَةِ", "m", 26],
 ["سُورَةُ الفَجۡرِ", "m", 30],
 ["سُورَةُ البَلَدِ", "m", 20],
 ["سُورَةُ الشَّمۡسِ", "m", 15],
 ["سُورَةُ اللَّيۡلِ", "m", 21],
 ["سُورَةُ الضُّحَىٰ", "m", 11],
 ["سُورَةُ الشَّرۡحِ", "m", 8],
 ["سُورَةُ التِّينِ", "m", 8],
 ["سُورَةُ العَلَقِ", "m", 19],
 ["سُورَةُ القَدۡرِ", "m", 5],
 ["سُورَةُ البَيِّنَةِ", "d", 8],
 ["سُورَةُ الزَّلۡزَلَةِ", "d", 8],
 ["سُورَةُ العَادِيَاتِ", "m", 11],
 ["سُورَةُ القَارِعَةِ", "m", 11],
 ["سُورَةُ التَّكَاثُرِ", "m", 8],
 ["سُورَةُ العَصۡرِ", "m", 3],
 ["سُورَةُ الهُمَزَةِ", "m", 9],
 ["سُورَةُ الفِيلِ", "m", 5],
 ["سُورَةُ قُرَيۡشٍ", "m", 4],
 ["سُورَةُ المَاعُونِ", "m", 7],
 ["سُورَةُ الكَوۡثَرِ", "m", 3],
 ["سُورَةُ الكَافِرُونَ", "m", 6],
 ["سُورَةُ النَّصۡرِ", "d", 3],
 ["سُورَةُ المَسَدِ", "m", 5],
 ["سُورَةُ الإِخۡلَاصِ", "m", 4],
 ["سُورَةُ الفَلَقِ", "m", 5],
 ["سُورَةُ النَّاسِ", "m", 6]
];
(() => {
 "use strict";
 const AR = __ar;
 const IDX = window.__MUSHAF_IDX || [];
 const norm = t =>
  t
   .replace(/[ً-ٰٟۖ-ۭـ]/g, "")
   .replace(/[ٱأإآ]/g, "ا")
   .replace(/ى/g, "ي")
   .replace(/ة/g, "ه")
   .replace(/^سوره\s*/, "");
 const meta = window.__loadMushafMeta;
 async function openSurahN(n, from, opt) {
  let pg = 0;
  try {
   const m = await meta();
   pg = m.p && m.p[n - 1] && m.p[n - 1][0];
  } catch (e) {}
  if (!pg) {
   typeof toast === "function" && toast("تعذّر فتح السورة، تحقّق من الاتصال وأعد المحاولة");
   return;
  }
  if (!(opt && opt.side))
   try {
    localStorage.setItem("wird-last-surah", n);
   } catch (e) {}
  if (ix && !ix.hidden) closeIdx();
  window.__openPage(pg, from, opt);
  updateLast();
 }
 let ix;
 function buildIndex() {
  ix = document.createElement("div");
  ix.className = "reader mushaf-index";
  ix.setAttribute("role", "dialog");
  ix.setAttribute("aria-modal", "true");
  ix.setAttribute("aria-label", "فهرس المصحف");
  ix.hidden = true;
  ix.innerHTML =
   '<header class="reader-bar"><button type="button" class="r-btn" data-x="close" aria-label="إغلاق"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="reader-title"><strong>المصحف الشريف</strong><small>114 سورة · برواية حفص عن عاصم</small></div><span style="width:42px"></span></header><div class="mi-search"><input type="search" placeholder="ابحث باسم السورة أو رقمها" aria-label="ابحث عن سورة"></div><div class="reader-body mi-body"><button type="button" class="mi-last" hidden></button><ol class="mi-list"></ol></div>';
  document.body.append(ix);
  ix.querySelector(".mi-list").innerHTML = IDX.map(
   (m, i) =>
    '<li><button type="button" data-n="' +
    (i + 1) +
    '"><span class="mi-num">' +
    (i + 1) +
    '</span><span class="mi-name">' +
    m[0] +
    '</span><span class="mi-meta">' +
    (m[1] === "m" ? "مكية" : "مدنية") +
    " · " +
    (n => n + (n >= 3 && n <= 10 ? " آيات" : " آية"))(m[2]) +
    "</span></button></li>"
  ).join("");
  const inp = ix.querySelector("input");
  inp.addEventListener("input", () => {
   const q = norm(inp.value.trim());
   ix.querySelectorAll(".mi-list li").forEach((li, i) => {
    li.hidden = !!q && !(norm(IDX[i][0]).includes(q) || String(i + 1) === q.replace(/[٠-٩]/g, __en));
   });
  });
  ix.addEventListener("click", e => {
   if (e.target.closest('[data-x="close"]')) return closeIdx();
   const b = e.target.closest("[data-n]");
   if (b) openSurahN(+b.dataset.n, b);
  });
  document.addEventListener("keydown", e => {
   if (
    e.key === "Escape" &&
    !ix.hidden &&
    document.querySelector(".reader:not(.mushaf-index):not([hidden]),.mp:not([hidden])") == null
   )
    closeIdx();
  });
 }
 function updateLast() {
  if (!ix) return;
  let n = 0;
  try {
   n = +localStorage.getItem("wird-last-surah");
  } catch (e) {}
  const b = ix.querySelector(".mi-last");
  if (n && IDX[n - 1]) {
   b.hidden = false;
   b.dataset.n = n;
   b.textContent = "تابع القراءة: " + IDX[n - 1][0];
  }
 }
 let lastFocus;
 function openIdx(from, query) {
  lastFocus = from;
  if (!ix) buildIndex();
  updateLast();
  ix.hidden = false;
  document.documentElement.classList.add("reader-open");
  const input = ix.querySelector("input");
  if (window.__initMushafVerseSearch) window.__initMushafVerseSearch();
  if (typeof query === "string") {
   input.value = query;
   input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  input.focus({ preventScroll: true });
 }
 function closeIdx() {
  ix.hidden = true;
  if (!document.querySelector(".reader:not(.mushaf-index):not([hidden])"))
   document.documentElement.classList.remove("reader-open");
  lastFocus && lastFocus.focus && lastFocus.focus();
 }
 new MutationObserver(() => {
  if (ix && !ix.hidden && !document.documentElement.classList.contains("reader-open"))
   document.documentElement.classList.add("reader-open");
 }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
 document.addEventListener("click", e => {
  const b = e.target.closest("[data-mushaf]");
  if (b) openIdx(b);
 });
 window.__openMushaf = openIdx;
 window.__openSurahN = openSurahN;
 if (location.hash === "#mushaf") setTimeout(() => openIdx(), 300);
})();
