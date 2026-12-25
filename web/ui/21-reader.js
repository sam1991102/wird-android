/*reader*/ (function () {
 /* شاشة القراءة: زر ملء الشاشة وزر الوضع الليلي. في ملء الشاشة أي لمسة على الصفحة (حتى على الكلام) بترجّع الشريطين، وخصائص الآية بتفتح والشريطين ظاهرين */
 var K = "wird-mp-night";
 function night() {
  try {
   return localStorage.getItem(K) === "1";
  } catch (e) {
   return false;
  }
 }
 var MOON =
  '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M233.54 142.23a8 8 0 0 0-8-2 88.08 88.08 0 0 1-109.8-109.8 8 8 0 0 0-10-10 104.84 104.84 0 0 0-52.91 37A104 104 0 0 0 136 224a103.09 103.09 0 0 0 62.52-20.88 104.84 104.84 0 0 0 37-52.91 8 8 0 0 0-1.98-7.98Z"/></svg>';
 var FULL =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';
 function full(mp, on) {
  mp.classList.toggle("mp-imm", on);
  window.__mpRefit?.();
  if (on) window.__mpTip("wird-mp-full-hint", "المس أي مكان في الصفحة لإظهار الشريط");
 }
 /* قبل ما الضغطة توصل للكلمة (ui/core/15-sheets.js). أزرار التقليب من الجنب للماوس بتفضل شغّالة */
 addEventListener(
  "click",
  function (e) {
   var mp = e.target.closest && e.target.closest(".mp.mp-imm");
   if (!mp || !e.target.closest(".mp-stage") || e.target.closest(".mp-edge")) return;
   e.stopPropagation();
   e.preventDefault();
   full(mp, false);
  },
  true
 );
 function setup(mp) {
  if (mp.dataset.wRd) return;
  mp.dataset.wRd = 1;
  mp.classList.toggle("mp-night", night());
  var bar = mp.querySelector(".mp-foot"),
   rep = bar && bar.querySelector(".mp-z");
  if (bar && !bar.querySelector(".mp-nt")) {
   var b = document.createElement("button");
   b.type = "button";
   b.className = "r-btn mp-nt";
   b.innerHTML = MOON;
   b.setAttribute("aria-pressed", String(night()));
   b.setAttribute("aria-label", "الوضع الليلي للقراءة");
   b.onclick = function (e) {
    e.stopPropagation();
    var on = !mp.classList.contains("mp-night");
    window.__wReaderState.saveNight(on);
    mp.classList.toggle("mp-night", on);
    b.setAttribute("aria-pressed", String(on));
   };
   rep ? bar.insertBefore(b, rep) : bar.appendChild(b);
   var f = document.createElement("button");
   f.type = "button";
   f.className = "r-btn mp-full";
   f.innerHTML = FULL;
   f.setAttribute("aria-label", "ملء الشاشة");
   f.onclick = function () {
    full(mp, true);
   };
   b.after(f);
  }
  mp.addEventListener("click", function (e) {
   var t = e.target;
   if (t.closest("button,input,label,a,.mp-bar,.mp-foot,[role=button]")) return;
   var line = t.closest(".mp-lines");
   if (line && t !== line && t.textContent.trim()) return;
   full(mp, !mp.classList.contains("mp-imm"));
  });
 }
 function scan() {
  var mp = document.querySelector(".mp");
  if (mp) setup(mp);
 }
 __wOnDom(scan);
 addEventListener("wird-reader-night", function (e) {
  var on = !!e.detail,
   mp = document.querySelector(".mp");
  if (mp) {
   mp.classList.toggle("mp-night", on);
   mp.querySelector(".mp-nt")?.setAttribute("aria-pressed", String(on));
  }
  var setting = document.getElementById("stMushafNight");
  if (setting) setting.checked = on;
 });
})();
