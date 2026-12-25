/*mp-hint*/ (function () {
 /* تلميح بيظهر مرة واحدة بس لكل مفتاح */
 window.__mpTip = function (key, text) {
  try {
   if (localStorage.getItem(key)) return;
   localStorage.setItem(key, "1");
  } catch (e) {
   return;
  }
  document.querySelectorAll(".mp-hint").forEach(function (x) {
   x.remove();
  });
  var t = document.createElement("div");
  t.className = "mp-hint";
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(function () {
   t.classList.add("out");
  }, 4200);
  setTimeout(function () {
   t.remove();
  }, 5000);
 };
 function h() {
  if (document.querySelector(".mp-book .mp-w"))
   window.__mpTip("wird-mp-hint", "اضغط على أي كلمة لعرض الآية وتفسيرها الميسّر");
 }
 __wOnDom(h);
})();
