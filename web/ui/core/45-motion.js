/* الحركة: التبويب الجديد بيدخل من الجنب حسب ترتيبه في الشريط السفلي، والشريطين ثابتين.
   التبديل نفسه بيحصل فورًا، والحركة شكل بس فوقه. ما نستخدمش View Transitions هنا: المتصفح بيأجّل التبديل
   ويحط صورة فوق الصفحة طول الحركة، فأي ضغطة في الوقت ده بتضيع.
   element.animate مش CSS animation، لأن html.nav-fast بيقفل حركات CSS بعد الضغط على الشريط.
   بتتقفل مع «تقليل الحركة»، وعلى WebView التنقل مباشر. */
(function () {
 var R = document.documentElement,
  main = document.getElementById("main"),
  switchView = window.__setView,
  running = null;
 if (typeof switchView !== "function" || !main || !main.animate || window.__WIRD_NATIVE) return;
 function order(view) {
  var tabs = [].map.call(document.querySelectorAll(".bottom-nav [data-tab]"), function (tab) {
   return tab.dataset.tab;
  });
  return Math.max(0, tabs.indexOf(view));
 }
 function stop() {
  if (running) running.cancel();
  running = null;
 }
 window.__setView = function (view) {
  var from = R.dataset.view;
  if (from === view || !window.__wMotionEnabled() || document.hidden) {
   if (from !== view) stop();
   return switchView.apply(this, arguments);
  }
  var css = getComputedStyle(R),
   side = order(view) > order(from) ? "14%" : "-14%",
   timing = {
    duration: parseFloat(css.getPropertyValue("--dur-view")) * 1000,
    easing: css.getPropertyValue("--ease-out-ios").trim()
   };
  stop();
  switchView.apply(this, arguments);
  var animation = main.animate(
   [
    { transform: "translateX(" + side + ")", opacity: 0 },
    { transform: "none", opacity: 1 }
   ],
   timing
  );
  running = animation;
  animation.onfinish = function () {
   if (running === animation) running = null;
  };
 };
 /* العنصر المتحرك بيبقى مرجع لأي position:fixed جواه (السبحة بملء الشاشة، شريط المصحف المصغّر).
    أول ما المستخدم يتعامل مع الصفحة نقفل الحركة فتفضل العناصر دي في مكانها. */
 addEventListener("click", stop, true);
 addEventListener(
  "scroll",
  function () {
   if (running && scrollY > 0) stop();
  },
  { passive: true }
 );
})();
