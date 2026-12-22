(function () {
 const R = document.documentElement;
 const hijri = () => {
  try {
   return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long" }).format(new Date());
  } catch (e) {
   return "";
  }
 };
 const build = () => {
  const tb = document.querySelector(".topbar"),
   inn = tb && tb.querySelector(".topbar-in");
  if (!inn || inn.dataset.v2) return;
  const brand = inn.querySelector(".brand"),
   menu = document.getElementById("menuBtn"),
   search = document.getElementById("searchBtn"),
   pill = document.getElementById("nextPill");
  if (!brand || !menu || !search) return;
  inn.dataset.v2 = 1;
  tb.classList.add("tb2");
  document.documentElement.classList.add("tb2-on");
  brand.innerHTML =
   '<img class="tb-logo" fetchpriority="high" src="/logo-word.png?v=4" alt="وِرد" width="74" height="44"><span class="tb-date">' +
   hijri() +
   "</span>";
  const r = document.createElement("div");
  r.className = "tb-row";
  r.append(menu, brand, search);
  inn.prepend(r);
  if (pill) {
   const s = document.createElement("a");
   s.className = "tb-strip";
   s.href = "#prayer";
   s.setAttribute("aria-label", "الصلاة القادمة");
   s.innerHTML =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/></svg>';
   s.appendChild(pill);
   s.addEventListener("click", e => {
    e.preventDefault();
    window.__wirdGo && __wirdGo("prayer");
   });
   tb.appendChild(s);
  }
 };
 build();
 __wOnDom(() => {
  if (!document.querySelector(".topbar-in[data-v2]")) build();
 });
 let sc = false;
 addEventListener(
  "scroll",
  () => {
   const s = scrollY > 48;
   if (s !== sc) {
    sc = s;
    R.classList.toggle("tb-scrolled", s);
   }
  },
  { passive: true }
 );
 __wEvery(600, () => {
  const d = document.querySelector(".tb-date");
  if (d) d.textContent = hijri();
 });
})();

(function () {
 const ar = __ar;
 const upd = () => {
  const c = window.__prayerClock,
   s = document.querySelector(".tb-strip");
  if (!c || !s) return;
  let box = s.querySelector(".tb-np");
  if (!box) {
   box = document.createElement("span");
   box.className = "tb-np";
   s.appendChild(box);
  }
  const html =
   '<span class="tb-np-k">الصلاة القادمة</span><b class="tb-np-n">' +
   c.n +
   '</b><span class="tb-np-r">بعد ' +
   c.short +
   '</span><span class="tb-np-t">' +
   c.time +
   (c.tomorrow ? " غدًا" : "") +
   "</span>";
  if (box.innerHTML !== html) box.innerHTML = html;
 };
 addEventListener("wird-prayer-tick", upd);
 __wOnDom(upd);
 upd();
})();

(function () {
 try {
  function f() {
   var h = document.getElementById("greetTitle");
   if (!h || h.querySelector(".g2")) return;
   var w = h.textContent.trim().split(/\s+/);
   if (w.length < 3) return;
   var k = Math.floor(w.length / 2);
   h.innerHTML = w.slice(0, k).join(" ") + ' <span class="g2">' + w.slice(k).join(" ") + "</span>";
  }
  f();
  var h = document.getElementById("greetTitle");
  if (h) new MutationObserver(f).observe(h, { childList: true, characterData: true, subtree: true });
 } catch (e) {}
})();
(function () {
 function f() {
  var b = document.getElementById("heroStart"),
   l = document.getElementById("greetLead");
  if (!b || !l) return;
  var s = b.querySelector(".hs-sub");
  if (!s) {
   s = document.createElement("span");
   s.className = "hs-sub";
   b.appendChild(s);
  }
  var t = l.textContent.trim().replace(/^قبل أن تنام:\s*/, "");
  if (s.textContent !== t) s.textContent = t;
 }
 f();
 var l = document.getElementById("greetLead");
 if (l) new MutationObserver(f).observe(l, { childList: true, characterData: true, subtree: true });
})();
(function () {
 var SUN =
   '<svg class="ge-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
  MOON =
   '<svg class="ge-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3.5v3M15.5 5h3"/></svg>';
 function g() {
  var e = document.getElementById("greetEyebrow");
  if (!e || e.dataset.done === e.textContent) return;
  var t = e.textContent;
  var m = t.match(/(صباح الخير|مساء الخير|طاب يومك)/);
  if (!m) return;
  var h = new Date().getHours();
  var ic = h >= 4 && h < 17 ? SUN : MOON;
  e.innerHTML = '<span class="ge-t">السلام عليكم — ' + m[1] + "</span>" + ic;
  e.dataset.done = e.textContent;
 }
 function t() {
  var h = document.getElementById("greetTitle");
  /* العنوان ده مخفي في التصميم الحالي: مفيش داعي نقيسه */ if (!h || getComputedStyle(h).display === "none") return;
  var w1 = h.querySelector(".w1"),
   g2 = h.querySelector(".g2");
  if (!g2) return;
  if (!w1) {
   var tx = h.childNodes[0];
   if (!tx || tx.nodeType !== 3) return;
   var ws = tx.textContent.trim().split(/\s+/);
   if (ws.length < 2) return;
   h.innerHTML = '<span class="w1">' + ws[0] + "</span> " + ws.slice(1).join(" ") + " " + g2.outerHTML;
   w1 = h.querySelector(".w1");
   g2 = h.querySelector(".g2");
  }
  h.style.fontSize = "";
  g2.style.paddingRight = "0px";
  var fs = parseFloat(getComputedStyle(h).fontSize);
  var ind = w1.getBoundingClientRect().width + fs * 0.25;
  var need = ind + g2.scrollWidth,
   avail = h.clientWidth;
  if (need > avail) {
   var k = (avail / need) * 0.98;
   fs = fs * k;
   h.style.setProperty("font-size", fs + "px", "important");
   ind = w1.getBoundingClientRect().width + fs * 0.25;
  }
  g2.style.paddingRight = Math.max(0, Math.min(ind, h.clientWidth - g2.scrollWidth)) + "px";
 }
 function run() {
  g();
  t();
 }
 requestAnimationFrame(run);
 setTimeout(run, 300);
 document.fonts && document.fonts.ready.then(run);
 addEventListener("resize", run);
 ["greetEyebrow", "greetTitle"].forEach(function (i) {
  var e = document.getElementById(i);
  if (e)
   new MutationObserver(function () {
    setTimeout(run, 0);
   }).observe(e, { childList: true, characterData: true, subtree: true });
 });
})();
(function () {
 function sa() {
  return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
 }
 function m() {
  var b = document.getElementById("installBtn"),
   r = document.querySelector(".tb-row");
  if (!b || !r) return setTimeout(m, 400);
  if (sa()) {
   b.classList.remove("tb-inst");
   return;
  }
  if (b.parentElement !== r) r.appendChild(b);
  b.classList.remove("tb-hide");
  b.classList.add("tb-inst");
  b.hidden = false;
  b.setAttribute("aria-label", "تثبيت التطبيق");
  b.title = "تثبيت التطبيق";
  if (!b.querySelector("svg"))
   b.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>تثبيت';
 }
 m();
 addEventListener("appinstalled", function () {
  var b = document.getElementById("installBtn");
  if (b) b.classList.remove("tb-inst");
 });
})();
