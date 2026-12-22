(function () {
 function has(cat) {
  try {
   return cat && cat !== "all" && cat !== "mine" && catItems(cat).length > 0;
  } catch (e) {
   return false;
  }
 }
 document.addEventListener(
  "click",
  function (e) {
   var a = e.target.closest(".cat-tile[data-tile],a[data-cat],.cat-card[data-cat]");
   if (!a || e.defaultPrevented || window.__noInt) return;
   if (a.closest("#focus")) return;
   var cat = a.dataset.tile || a.dataset.cat;
   if (!has(cat)) return;
   if (a.closest("#stats,.settings,#settings")) return;
   e.preventDefault();
   e.stopImmediatePropagation();
   try {
    window.__lastCat = cat;
    openFocus(cat);
   } catch (x) {}
  },
  true
 );
 function list() {
  var cat = (window.F && F.cat) || window.__lastCat;
  try {
   closeFocus(true);
  } catch (e) {}
  setTimeout(function () {
   try {
    if (window.__setView) __setView("library");
   } catch (e) {}
   var t = document.querySelector('.cat-tile[data-tile="' + cat + '"]');
   if (t) {
    window.__noInt = 1;
    try {
     t.click();
    } finally {
     window.__noInt = 0;
    }
   }
  }, 60);
 }
 function btn() {
  var cl = document.getElementById("fClose");
  if (!cl || document.getElementById("fList")) return;
  var b = document.createElement("button");
  b.id = "fList";
  b.type = "button";
  b.className = cl.className;
  b.setAttribute("aria-label", "عرض كقائمة");
  b.title = "عرض كقائمة";
  b.innerHTML =
   '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>';
  cl.parentElement.insertBefore(b, cl);
  b.addEventListener("click", function (e) {
   e.stopPropagation();
   list();
  });
 }
 btn();
 setTimeout(btn, 1000);
 /* فتح مباشر من الرابط /morning */
 function deep() {
  /* صفحات الأقسام روابطها عربي (/اذكار-الصباح): السيرفر بيحط اسم القسم في __wirdCat */ var p =
   window.__wirdCat || location.pathname.replace(/^\//, "").replace(/\/$/, "");
  if (!p || sessionStorage.getItem("wird-deep") === p + location.search) return;
  if (has(p) && document.getElementById("focus") && document.getElementById("focus").hidden) {
   try {
    openFocus(p);
   } catch (e) {}
   if (!document.getElementById("focus").hidden) sessionStorage.setItem("wird-deep", p + location.search);
  }
 }
 (function t(n) {
  try {
   deep();
  } catch (e) {}
  var f = document.getElementById("focus");
  if ((!f || f.hidden) && n < 90)
   requestAnimationFrame(function () {
    t(n + 1);
   });
 })(0);
 setTimeout(deep, 900);
})();
