/*focus*/ (function () {
 /* قارئ الأذكار: النص الطويل يبدأ من أوله، حواف ناعمة مع «باقي النص»، والأزرار تتلم في «⋯» */
 var q = 0;
 function els() {
  var f = document.getElementById("focus");
  return (
   f && {
    f: f,
    st: document.getElementById("fStage"),
    acts: document.getElementById("fActs"),
    bot: f.querySelector(".focus-bottom")
   }
  );
 }
 function ensure(e) {
  if (!e.f.querySelector(".f-more")) {
   var m = document.createElement("button");
   m.type = "button";
   m.className = "f-more";
   m.setAttribute("aria-label", "باقي النص");
   m.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><span>باقي النص</span>';
   m.addEventListener("click", function (ev) {
    ev.stopPropagation();
    e.st.scrollBy({ top: e.st.clientHeight * 0.7, behavior: __wScrollBehavior() });
   });
   e.st.after(m);
   e.st.addEventListener(
    "scroll",
    function () {
     paint(e);
    },
    { passive: true }
   );
  }
  if (e.bot && !e.bot.querySelector(".f-dots")) {
   var d = document.createElement("button");
   d.type = "button";
   d.className = "icon-btn lg f-dots";
   d.setAttribute("aria-label", "المزيد");
   d.setAttribute("aria-expanded", "false");
   d.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
   d.addEventListener("click", function (ev) {
    ev.stopPropagation();
    var o = !e.f.classList.contains("f-acts-open");
    e.f.classList.toggle("f-acts-open", o);
    d.setAttribute("aria-expanded", String(o));
   });
   e.bot.appendChild(d);
   e.acts.addEventListener("click", function () {
    e.f.classList.remove("f-acts-open");
    d.setAttribute("aria-expanded", "false");
   });
  }
 }
 /* «طويل» يتقاس دايمًا على ارتفاع المسرح في الوضع العادي (والأزرار ظاهرة)؛ لأن f-long بيخفي الأزرار فالمسرح بيكبر،
   ولو اتقاس بعدها النص يبان قصير فيتشال الكلاس وترجع الأزرار — حلقة كانت بترعش الشاشة كل فريم */
 /* لما الذكر أو حجم الخط يتغيّر نرجع للوضع العادي ونقيس من جديد؛ من غير كده «طويل» كان بيفضل ثابت بعد أول ذكر طويل
   (المسرح في وضع «طويل» أكبر فبيبان أي ذكر قصير أطول من المقاس القديم) فالأزرار تفضل مخفية و«⋯» ظاهر على أذكار قصيرة */
 function sig(st) {
  var t = st.querySelector("#fText");
  return (
   document.getElementById("fPos").textContent +
   "|" +
   st.textContent.length +
   "|" +
   (t ? getComputedStyle(t).fontSize : "")
  );
 }
 function paint(e) {
  var st = e.st,
   lg = e.f.classList.contains("f-long"),
   sg = sig(st);
  if (sg !== e.f._sg) {
   e.f._sg = sg;
   e.f._h0 = 0;
   st.scrollTop = 0;
   if (lg) {
    e.f.classList.remove("f-long");
    lg = false;
   }
  }
  if (!lg || !e.f._h0) e.f._h0 = st.clientHeight;
  var over = st.scrollHeight - e.f._h0 > 4,
   top = st.scrollTop > 4,
   end = st.scrollTop + st.clientHeight >= st.scrollHeight - 4;
  e.f.classList.toggle("f-long", over);
  st.classList.toggle("f-fade-t", over && top);
  st.classList.toggle("f-fade-b", over && !end);
  e.f.classList.toggle("f-has-more", over && !end);
 }
 // Keep the source string intact, including its original verse delimiters.
 function desktopReader(e) {
  var text = e.st.querySelector("#fText");
  if (!text) return;
  if (!matchMedia("(min-width: 1100px)").matches || !document.documentElement.matches(".sb-on")) {
   if (text.querySelector(".reader-end")) text.textContent = text.textContent;
   return;
  }
  if (typeof F !== "undefined" && F.list && F.list.length) {
   var bar = e.f.querySelector(".focus-bar");
   var step = 100 / F.list.length + "%",
    offset = (100 * F.i) / F.list.length + "%";
   if (bar && bar.style.getPropertyValue("--reader-offset") !== offset)
    bar.style.setProperty("--reader-offset", offset);
   if (bar && bar.style.getPropertyValue("--reader-step") !== step) bar.style.setProperty("--reader-step", step);
   if (bar) bar.classList.toggle("reader-steps", F.list.length <= 50);
  }
  if (text.childElementCount) return;
  var source = text.textContent,
   pattern = /(\S+?\s*)?(﴿[٠-٩0-9]+﴾)/g,
   match,
   start = 0;
  var fragment = document.createDocumentFragment();
  while ((match = pattern.exec(source))) {
   var end = document.createElement("span"),
    number = document.createElement("span");
   end.className = "reader-end";
   number.className = "reader-verse";
   number.textContent = match[2];
   end.append(match[1] || "", number);
   // Prefer a line break between short verses, while longer verses wrap normally.
   var prefix = source.slice(start, match.index);
   if (prefix.length < 65) {
    var verse = document.createElement("span");
    verse.className = "reader-short";
    var space = prefix.match(/^\s*/)[0];
    verse.append(prefix.slice(space.length), end);
    fragment.append(space, verse);
   } else fragment.append(prefix, end);
   start = pattern.lastIndex;
  }
  if (start) {
   fragment.append(source.slice(start));
   text.replaceChildren(fragment);
  }
 }
 function run() {
  q = 0;
  var e = els();
  if (!e || !e.st || !e.acts) return;
  ensure(e);
  if (e.f.hidden) return;
  desktopReader(e);
  paint(e);
 }
 function later() {
  if (!q) q = requestAnimationFrame(run);
 }
 function bind() {
  var e = els();
  if (!e || e.f.dataset.wFx) return;
  e.f.dataset.wFx = 1;
  new MutationObserver(later).observe(e.f, {
   subtree: true,
   childList: true,
   characterData: true,
   attributes: true,
   attributeFilter: ["class", "style", "hidden"]
  });
  document.addEventListener("click", function (ev) {
   if (!ev.target.closest("#fActs,.f-dots")) e.f.classList.remove("f-acts-open");
  });
  addEventListener("resize", function () {
   e.f._h0 = 0;
   e.f.classList.remove("f-long");
   later();
  });
  later();
 }
 __wOnDom(bind);
})();
