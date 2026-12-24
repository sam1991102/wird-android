(() => {
 "use strict";
 /* ===== أسماء الصلوات والسور كلوحات خط =====
 النص الحقيقي بيفضل في العنصر (قارئ الشاشة، وأي كود بيقرا textContent)، واللوحة قناع فوقه بلون الكلام نفسه.
 لو الصورة ما اتحمّلتش بيفضل النص العادي. المقاس من --nh في css/32-names.css، والقاعدة: لوحة واحدة في الشاشة. */
 const PRAYER = {
  الفجر: "fajr",
  الظهر: "dhuhr",
  العصر: "asr",
  المغرب: "maghrib",
  العشاء: "isha",
  الجمعة: "jumuah"
 };
 const url = key => "/art/names/" + key + ".webp";
 const cache = new Map();
 const load = key => {
  if (!cache.has(key)) {
   const img = new Image();
   img.src = url(key);
   const job = img.decode().then(() => img);
   job.catch(() => cache.delete(key));
   cache.set(key, job);
  }
  return cache.get(key);
 };
 const clear = el => {
  el.classList.remove("w-nm");
  el.style.removeProperty("--nm");
  el.style.removeProperty("--nr");
 };
 const show = (el, key) => {
  if (!el || (el.dataset.nm || "") === (key || "")) return;
  el.dataset.nm = key || "";
  clear(el);
  if (!key) return;
  load(key).then(
   img => {
    if (el.dataset.nm !== key) return;
    el.style.setProperty("--nm", 'url("' + url(key) + '")');
    el.style.setProperty("--nr", img.naturalWidth / img.naturalHeight);
    el.classList.add("w-nm");
   },
   () => {}
  );
 };
 const plain = s =>
  String(s)
   .replace(/^\s*سُ?ورَ?ةُ?\s+/, "")
   .replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g, "")
   .replace(/[أإآٱ]/g, "ا")
   .replace(/\s+/g, " ")
   .trim();
 window.__wName = {
  prayer: (el, name) => show(el, PRAYER[String(name || "").trim()] || ""),
  surah: (el, n) => show(el, n >= 1 && n <= 114 ? "s" + n : ""),
  /* اللوحة كصورة، لصور المشاركة */
  image: n => load("s" + n),
  surahNo: name => (window.__MUSHAF_IDX || []).findIndex(r => plain(r[0]) === plain(name)) + 1
 };
 addEventListener("wird-prayer-tick", () => {
  const el = document.getElementById("nextName");
  if (el) window.__wName.prayer(el, el.textContent);
 });
})();
