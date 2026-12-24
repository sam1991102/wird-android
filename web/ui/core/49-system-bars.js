/* تطبيق أندرويد: الساعة والبطارية وأزرار النظام بتاخد لون الصفحة اللي تحتها (فاتح أو غامق)، فمايبقوش أبيض على أبيض.
   المصحف له وضع ليلي لوحده، فلونه بيتاخد منه وهو مفتوح. */
(function () {
 "use strict";
 const plugin = window.Capacitor?.Plugins?.WirdBars;
 if (!plugin) return;
 let last = "";
 function sync() {
  const reader = document.querySelector(".mp:not([hidden])");
  const source = reader || document.body;
  const [r, g, b, a = 1] = (getComputedStyle(source).backgroundColor.match(/[\d.]+/g) || []).map(Number);
  if (b === undefined || a < 1) return;
  const color = "#" + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  if (color === last) return;
  last = color;
  plugin.set({ color, dark: (r * 299 + g * 587 + b * 114) / 1000 < 128 }).catch(() => {
   last = "";
  });
 }
 let frame = 0;
 window.__wSystemBars = () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(sync);
 };
 __wOnDom(window.__wSystemBars);
 __wOnView(window.__wSystemBars);
 for (const name of ["sysdark", "wird-reader-night", "wird-mp-leave", "wird-mp-page"])
  addEventListener(name, window.__wSystemBars);
 // تغيير المظهر من الإعدادات أو زر الليلي: أي ضغطة بعدها بنقارن اللون
 document.addEventListener("click", () => setTimeout(window.__wSystemBars, 350));
})();
