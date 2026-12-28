/*home*/
/* الرئيسية: كارت اليوم، آية/حديث اليوم، أذكار اليوم، المصحف */
(function () {
 var R = document.documentElement;
 var ar = __ar;
 var hm = __t12;

 /* 3) آية وحديث اليوم في كارت واحد بتبويبين */
 function findAy(main) {
  var out = [];
  [].forEach.call(
   main.querySelectorAll('.hadith-day,section.ay,[class*="ayah-day"],[class*="aya-day"],h2,h3,.eyebrow'),
   function (el) {
    if (
     !el.classList.contains("hadith-day") &&
     !el.classList.contains("ay") &&
     !/day/.test(el.className) &&
     !/^\s*(آية|حديث) اليوم/.test(el.textContent)
    )
     return;
    var box = /^(H2|H3|P)$/.test(el.tagName) ? el.closest(".card,[class*='-card'],section,aside") || el.parentNode : el;
    if (
     box === main ||
     box.closest(
      "#homeAlerts,#ayCard,.today-card,#skyCard,#library,#favoritesSection,#prayer,#surahs,#tasbih,#stats,#mushafView,.wp-page"
     )
    )
     return;
    if (box.parentNode !== main) {
     var top = box.closest("main>*");
     if (top && top !== box && !top.classList.contains("hero") && !top.querySelector(".today-card")) box = top;
     else main.appendChild(box);
    }
    if (
     out.indexOf(box) < 0 &&
     !out.some(function (o) {
      return o.contains(box);
     })
    )
     out.push(box);
   }
  );
  return out;
 }
 function card(list) {
  var c = document.getElementById("ayCard");
  if (!c) {
   c = document.createElement("section");
   c.id = "ayCard";
   c.className = "container";
   c.dataset.v = "home";
   c.setAttribute("aria-label", "آية وحديث اليوم");
  }
  /* رسمة كارت اليوم بتتبع الوقت (CSS: #ayCard[data-tod]) */ try {
   c.dataset.tod = timeCategory();
  } catch (e) {}
  if (!list.length) return c;
  list.sort(function (x, y) {
   return isHd(x) - isHd(y);
  });
  list.forEach(function (x) {
   if (x.parentNode !== c) c.appendChild(x);
  });
  var w = c.querySelector(".ay-tabs");
  if (list.length > 1 && !w) {
   w = document.createElement("div");
   w.className = "ay-tabs";
   w.setAttribute("role", "tablist");
   list.forEach(function (sec, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "tab");
    b.textContent = isHd(sec) ? "حديث اليوم" : "آية اليوم";
    b.onclick = function () {
     list.forEach(function (x, k) {
      x.classList.toggle("ay-hide", k !== i);
     });
     [].forEach.call(w.children, function (t, k) {
      t.setAttribute("aria-selected", String(k === i));
     });
    };
    w.appendChild(b);
   });
   c.insertBefore(w, c.firstChild);
   w.firstChild.click();
  }
  return c;
 }
 function isHd(x) {
  return x.classList.contains("hadith-day") ||
   !!x.querySelector(".hadith-day") ||
   /حديث اليوم/.test((x.querySelector("h2,h3,.eyebrow") || {}).textContent || "")
   ? 1
   : 0;
 }
 /* 4) ترتيب الرئيسية */
 function order() {
  var main = document.querySelector("main");
  if (!main) return;
  var today = document.querySelector(".today-card"),
   tsec = today && today.closest("main>*");
  var ac0 = document.getElementById("ayCard"),
   ays = ac0 && ac0.children.length > 1 ? [] : findAy(main);
  var ac = card(ays);
  var al = document.getElementById("homeAlerts");
  if (!al) {
   al = document.createElement("section");
   al.id = "homeAlerts";
   al.className = "container";
   al.dataset.v = "home";
   al.setAttribute("aria-label", "أذكار اليوم");
   window.__renderDayArc && __renderDayArc(al);
  }
  var prev = tsec && tsec.parentNode === main ? tsec : null;
  /* أذكار اليوم بتتحط جوه مشهد السماء لو موجود (window.__placeDayArc تحت)، وإلا مكانها العادي */
  var sky = document.getElementById("skyCard");
  if (sky && al.parentElement !== sky) sky.appendChild(al);
  (sky ? [ac] : [al, ac]).forEach(function (x) {
   var want = prev ? prev.nextSibling : main.firstChild;
   if (x !== want) main.insertBefore(x, want);
   prev = x;
  });
  R.classList.add("home-v2");
 }
 function run() {
  order();
 }
 /* يعيد الترتيب كل ما محتوى الرئيسية يتغيّر (الحديث مثلًا بيوصل متأخر) — الترتيب نفسه ما بيحرّكش حاجة لو كل شيء في مكانه */
 var q = 0;
 function later() {
  if (!q)
   q = requestAnimationFrame(function () {
    q = 0;
    run();
   });
 }
 run();
 var M = document.querySelector("main");
 M && new MutationObserver(later).observe(M, { childList: true, subtree: true });
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
})();

/* أذكار اليوم */ (function () {
 var R = document.documentElement;
 var book = '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m19.648 5.437l-.659-1.043c-.364-.577-.546-.866-.785-.892c-.238-.027-.505.247-1.038.795c-1.722 1.77-3.444 1.508-5.166 4.691c-1.722-3.183-3.444-2.921-5.166-4.691c-.533-.548-.8-.822-1.038-.795c-.239.026-.421.315-.785.892l-.658 1.043c-.255.402-.382.604-.347.816c.034.212.217.357.584.647l6.182 4.898c.591.468.887.702 1.228.702s.637-.234 1.228-.702L19.41 6.9c.367-.29.55-.435.584-.647c.035-.212-.092-.414-.346-.816M22 8.5l-16 12v-4.696M2 8.5l16 12v-4.696"/>';
 function cat(rx) {
  try {
   return (
    categories.find(function (c) {
     return rx.test(c.name);
    }) || {}
   ).id;
  } catch (e) {
   return null;
  }
 }
 function hours() {
  return __nowH();
 }
 /* محطة «أذكار اليوم»: أيقونة Solar مليانة (duotone) بلون دهبي — شروق/شمس/غروب/هلال ونجوم (رخصة MIT/CC-BY عبر Iconify) */
 function render(box) {
  if (!box) return;
  var t = null;
  try {
   t = prayerDay(0).t;
  } catch (e) {}
  if (!t) {
   box.innerHTML = "";
   return;
  }
  var now = hours();
  var st = [
   {
    k: "morning",
    n: "الصباح",
    rx: /الصباح/
   },
   {
    k: "duha",
    n: "الضحى",
    rx: /الضحى/
   },
   { k: "evening", n: "المساء", rx: /المساء/ },
   { k: "sleep", n: "النوم", rx: /النوم/ }
  ];
  var night = now < t.fajr || now >= t.isha,
   gap = !night && now >= t.dhuhr && now < t.asr,
   /* بعد الظهر لحد العصر: الصباح خلص، والجاي المساء */ cur = night
    ? "sleep"
    : now >= t.asr || gap
      ? "evening"
      : now >= t.sunrise + 1 / 3 && now < t.dhuhr - 1 / 6
        ? "duha"
        : "morning";
  var labels =
   '<div class="da-labels">' +
   st
    .map(function (x) {
     var on = x.k === cur;
     return (
      '<button type="button" class="da-lb' +
      (on ? " is-now" : "") +
      '" data-k="' +
      x.k +
      '"><b>' +
      x.n +
      "</b>" +
      (on ? "<small>" + (gap ? "بعد العصر" : "الآن") + "</small>" : "") +
      "</button>"
     );
    })
    .join("") +
   "</div>";
  var curS = st.filter(function (x) {
    return x.k === cur;
   })[0],
   fri = new Date().getDay() === 5;
  var sky = night ? "sky-night" : now >= t.asr ? "sky-sunset" : "sky-dawn";
  const id = cat(curS.rx);
  const items = id && !gap && cur !== "duha" ? catItems(id) : [];
  const first = items.findIndex(item => (progress[item.id] || 0) < item.repeat);
  const done = items.length > 0 && first < 0;
  const index = first < 0 ? 0 : (window.__dailyResumeIndex?.(id, items, first) ?? first);
  const pct = items.length ? Math.min(done ? 100 : 99, catPct(id)) : 0;
  const label = cur === "duha" ? "حان وقت صلاة الضحى" : gap ? "أذكار المساء تبدأ بعد العصر" :
   done ? "أتممت أذكارك" : index || pct ? "أكمل من الذكر " + __ar(index + 1) : "ابدأ أذكار " + curS.n;
  const path = done ? "M4 12l5 5L20 6" : night ? "M21 12.8A9 9 0 1 1 11.2 3A7 7 0 0 0 21 12.8Z" :
   "M3 18h18M6 21h12M7 15a5 5 0 0 1 10 0M12 3v3M3 8l2 2M21 8l-2 2M2 15h2M20 15h2";
  box.innerHTML =
   '<div class="da-card ' +
   sky +
   '"><div class="da-hd"><h2>أذكار اليوم</h2>' +
   (fri
    ? '<button type="button" class="da-kahf" data-sura="18"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      book +
      "</svg>سورة الكهف</button>"
    : "") +
   "</div>" +
   labels +
   '<button type="button" class="da-go" data-k="' +
   cur + '" data-complete="' + done + '">' +
   '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="' + path + '"/></svg>' +
   '<span>' + label + '</span>' + (done ? '' : '<i style="--pct:' + pct + '%">' + (pct ? __ar(pct) + '٪' : '') + '</i>') +
   "</button></div>";
  box.dataset.min = Math.floor(now * 60);
  box._st = st;
  place();
 }
 function place() {
  var box = document.getElementById("homeAlerts"),
   sky = document.getElementById("skyCard");
  if (box && sky && box.parentElement !== sky) sky.appendChild(box);
 }
 window.__placeDayArc = place;
 place();
 function open(k) {
  var box = document.getElementById("homeAlerts"),
   x = ((box && box._st) || []).filter(function (s) {
    return s.k === k;
   })[0];
  if (!x) return;
  var id = cat(x.rx);
  if (!id && k === "duha") {
   var g = box.querySelector(".da-go");
   if (g) {
    g.textContent = "صلاة الضحى: من ارتفاع الشمس حتى قبيل الظهر";
    g.classList.add("is-note");
   }
   return;
  }
  try {
   openFocus(id || k);
  } catch (e) {}
 }
 document.addEventListener("click", function (e) {
  var el = e.target.closest && e.target.closest("#homeAlerts [data-k],#homeAlerts [data-sura]");
  if (!el) return;
  if (el.dataset.sura) {
   window.__openSurahN && __openSurahN(+el.dataset.sura, el, { side: true });
   return;
  }
  open(el.dataset.k);
 });
 window.__renderDayArc = render;
 function tick() {
  var b = document.getElementById("homeAlerts");
  if (!b || document.hidden) return;
  if ((R.dataset.view || "home") !== "home") return;
  if (b.dataset.min !== String(Math.floor(hours() * 60))) render(b);
 }
 render(document.getElementById("homeAlerts"));
 __wEvery(60, tick);
 document.addEventListener("visibilitychange", tick);
})();

/* ── كارت اليوم: ميعاد الصلاة القادمة ── */ (function () {
 /* كارت اليوم: ميعاد الصلاة القادمة نفسه بخط كبير، وتحت اسمها «بعد كذا» */
 var P = [
  ["fajr", "الفجر"],
  ["dhuhr", "الظهر"],
  ["asr", "العصر"],
  ["maghrib", "المغرب"],
  ["isha", "العشاء"]
 ];
 var ar = __ar;
 function left(s) {
  s = Math.max(0, s);
  if (s < 60) return "بعد " + ar(s) + " ثانية";
  var m = Math.ceil(s / 60);
  if (m < 60) return "بعد " + ar(m) + " دقيقة";
  var H = Math.floor(m / 60),
   M = m % 60;
  return "بعد " + ar(H) + " س" + (M ? " " + ar(M) + " د" : "");
 }
 var last = "";
 function paint() {
  var box = document.querySelector("#skyCard .sk-next");
  if (!box) return;
  var x = window.__prayerClock;
  if (!x) return;
  var el = box.querySelector(".sk-x");
  if (!el) {
   el = document.createElement("div");
   el.className = "sk-x";
   el.innerHTML = '<div class="sk-x-n"><b></b> <small></small></div> <div class="sk-x-t"><span></span> <i></i></div>';
   box.appendChild(el);
   box.classList.add("sk-x-on");
  }
  var tp = x.time.split(" "),
   c = { t: tp[0], p: (tp[1] || "") + (x.tomorrow ? " غدًا" : "") },
   key = x.n + "|" + c.t + c.p + "|" + left(x.seconds);
  if (key === last) return;
  last = key;
  el.querySelector("b").textContent = x.n;
  el.querySelector("small").textContent = left(x.seconds);
  el.querySelector(".sk-x-t span").textContent = c.t;
  el.querySelector(".sk-x-t i").textContent = c.p;
  box.setAttribute("aria-label", x.n + " " + left(x.seconds) + " " + c.t + " " + c.p);
 }
 __wEverySec(function () {
  if (!document.hidden && (document.documentElement.dataset.view || "home") === "home") paint();
 });
 paint();
})();

// Blend only the home toolbar. Measure its real height including the safe area.
(() => {
 const root = document.documentElement;
 const media = matchMedia("(max-width:760px)");
 const card = document.getElementById("skyCard");
 let pending = false;
 function paint() {
  pending = false;
  if (!media.matches || !card || (root.dataset.view && root.dataset.view !== "home")) return;
  const bar = document.querySelector(".topbar.tb2");
  if (!bar) return;
  const h = bar.offsetHeight;
  const rect = card.getBoundingClientRect();
  const fade = Math.min(1, Math.max(0, -rect.top / Math.max(1,h)));
  const solid = Math.max(0, Math.min(1, 1 - (rect.bottom - h) / 140));
  root.style.setProperty("--sky-header", h + "px");
  bar.style.setProperty("--sky-opacity", (fade * (72 + 28 * solid)).toFixed(1) + "%");
  bar.style.setProperty("--sky-blur", (fade * 16).toFixed(1) + "px");
 }
 function schedule() {
  if (!pending && media.matches) {
   pending = true;
   requestAnimationFrame(paint);
  }
 }
 ["scroll","resize","pageshow","hashchange"].forEach(name => window.addEventListener(name,schedule,{passive:true}));
 schedule();
})();
