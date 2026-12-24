(function () {
 /* v249: تعليم العبادات — الوضوء، الصلاة، التيمم، الغسل */
 var AR = __ar;
 var esc = function (s) {
  return String(s).replace(/[&<>"]/g, function (c) {
   return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
 };
 var IC = {
  drop: '<path d="M12 3c-3 4.5-6 7.8-6 11a6 6 0 0 0 12 0c0-3.2-3-6.5-6-11z"/>',
  hand:
   '<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5M10 10V3.5a1.5 1.5 0 0 1 3 0V10M13 10V4.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v5c0 4-3 7-7 7s-6-2-7-5l-2-4a1.5 1.5 0 0 1 2.5-1.5L7 13"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  stand: '<path d="M12 4v16M8 20h8"/><circle cx="12" cy="4" r="1.5"/>',
  bow: '<path d="M4 9h12M16 9v11M4 9v2"/>',
  down: '<path d="M3 19h18M6 19l4-6h6"/>',
  sit: '<path d="M5 19h14M8 19v-6h6l3 6"/>',
  book: '<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>',
  salam: '<path d="M4 12a8 8 0 1 0 16 0 8 8 0 0 0-16 0M12 4v16"/>',
  earth: '<path d="M3 17h18M6 17c1-4 3-6 6-6s5 2 6 6"/>',
  check: '<path d="M5 12l5 5 9-10"/>'
 };
 var ic = function (k) {
  return (
   '<svg viewBox="0 0 24 24" class="lr-ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
   (IC[k] || IC.check) +
   "</svg>"
  );
 };
 var L, loading;
 var learnURL = "/learn-data.js" + new URL(document.currentScript.src).search;
 function load() {
  if (L) return Promise.resolve(L);
  return (
   loading ||
   (loading = new Promise(function (resolve, reject) {
    var s = document.createElement("script");
    s.src = learnURL;
    s.onload = function () {
     if (window.__learnData) resolve((L = window.__learnData));
     else reject(Error("Missing lessons"));
    };
    s.onerror = function () {
     s.remove();
     reject(Error("Could not load lessons"));
    };
    document.head.appendChild(s);
   }).catch(function (error) {
    loading = null;
    throw error;
   }))
  );
 }
 var root = null;
 function close(silent) {
  if (!root) return;
  root.remove();
  root = null;
  document.documentElement.classList.remove("wp-open");
  if (!silent && history.state && history.state.lr) history.back();
 }
 addEventListener("popstate", function () {
  if (root && !(history.state && history.state.lr)) close(true);
 });
 function shell(t, s) {
  if (root) close(true);
  root = document.createElement("div");
  root.className = "wp-page tl-page lr-page";
  root.id = "learnPage";
  root.innerHTML =
   '<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>' +
   t +
   "</h1><p>" +
   s +
   '</p></div></header><div class="wp-body kd-body"></div>';
  document.body.appendChild(root);
  document.documentElement.classList.add("wp-open");
  root.querySelector(".wp-back").onclick = function () {
   close();
  };
  requestAnimationFrame(function () {
   root && root.classList.add("in");
  });
  setTimeout(function () {
   root && root.classList.add("in");
  }, 60);
  if (!history.state || !history.state.lr)
   try {
    history.pushState({ lr: 1 }, "", "/learn");
   } catch (e) {}
  return root.querySelector(".kd-body");
 }
 function list() {
  var b = shell("تعليم العبادات", "خطوة بخطوة من القرآن والسنة");
  b.innerHTML =
   L.map(function (x, i) {
    return (
     '<button type="button" class="lr-card" data-i="' +
     i +
     '"><span class="lr-num" data-icon="' +
     (x.steps[0].k === "heart" ? "water" : "learn") +
     '">' +
     ic(x.steps[0].k === "heart" ? "drop" : "stand") +
     '</span><span class="kd-ct"><b>' +
     x.title +
     "</b><small>" +
     x.sub +
     " · " +
     AR(x.steps.length) +
     " خطوات</small></span></button>"
    );
   }).join("") + '<p class="kd-note">مأخوذ من نصوص القرآن والصحيحين والسنن، مع ذكر المصدر تحت كل خطوة.</p>';
  b.onclick = function (e) {
   var c = e.target.closest(".lr-card");
   if (c) one(+c.dataset.i, -1);
  };
 }
 function one(i, p) {
  var x = L[i],
   N = x.steps.length,
   b = root.querySelector(".kd-body");
  root.querySelector(".wp-h h1").textContent = x.title;
  root.querySelector(".wp-h p").textContent = x.sub;
  function prog() {
   return (
    '<div class="kd-prog">' +
    x.steps
     .map(function (_, k) {
      return '<i class="' + (k <= p ? "on" : "") + '"></i>';
     })
     .join("") +
    "</div>"
   );
  }
  function draw() {
   if (p < 0) {
    b.innerHTML =
     '<section class="lr-intro">' +
     esc(x.intro) +
     '</section><ol class="lr-list">' +
     x.steps
      .map(function (s, k) {
       return (
        '<li><button type="button" data-go="' +
        k +
        '"><span class="lr-n">' +
        AR(k + 1) +
        "</span><span>" +
        esc(s.t) +
        '</span><em class="lr-tag t-' +
        s.tag +
        '">' +
        s.tag +
        "</em></button></li>"
       );
      })
      .join("") +
     "</ol>" +
     (x.notes
      ? '<section class="kd-learn"><h2>تنبيهات</h2><ul>' +
        x.notes
         .map(function (n) {
          return "<li>" + esc(n) + "</li>";
         })
         .join("") +
        "</ul></section>"
      : "") +
     '<div class="kd-nav"><button type="button" class="btn btn-primary" data-k="next">ابدأ خطوة بخطوة</button></div>';
   } else if (p < N) {
    var s = x.steps[p];
    b.innerHTML =
     prog() +
     '<section class="lr-step"><div class="lr-big">' +
     ic(s.k) +
     "<span>" +
     AR(p + 1) +
     "</span></div><h2>" +
     esc(s.t) +
     ' <em class="lr-tag t-' +
     s.tag +
     '">' +
     s.tag +
     '</em></h2><p class="kd-text">' +
     esc(s.d) +
     "</p>" +
     (s.say ? '<p class="lr-say">' + esc(s.say) + "</p>" : "") +
     '<p class="kd-src">المصدر: ' +
     esc(s.src) +
     '</p></section><div class="kd-nav"><button type="button" class="btn btn-ghost" data-k="prev">السابق</button><button type="button" class="btn btn-primary" data-k="next">' +
     (p < N - 1 ? "التالي" : "تمّ ✓") +
     "</button></div>";
   } else {
    b.innerHTML =
     prog() +
     '<section class="kd-learn"><h2>أحسنت! أتممت «' +
     esc(x.title) +
     "»</h2><ul>" +
     (x.notes || [])
      .map(function (n) {
       return "<li>" + esc(n) + "</li>";
      })
      .join("") +
     '</ul></section><div class="kd-nav"><button type="button" class="btn btn-ghost" data-k="restart">من البداية</button><button type="button" class="btn btn-primary" data-k="list">كل الدروس</button></div>';
   }
   try {
    root.scrollTo(0, 0);
   } catch (e) {}
  }
  b.onclick = function (e) {
   var g = e.target.closest("[data-go]");
   if (g) {
    p = +g.dataset.go;
    draw();
    return;
   }
   var k = e.target.closest("[data-k]");
   if (!k) return;
   var a = k.dataset.k;
   if (a === "next") {
    p++;
    draw();
   } else if (a === "prev") {
    p--;
    draw();
   } else if (a === "restart") {
    p = -1;
    draw();
   } else if (a === "list") list();
  };
  var sx = null;
  b.ontouchstart = function (e) {
   sx = e.touches[0].clientX;
  };
  b.ontouchend = function (e) {
   if (sx == null) return;
   var dx = e.changedTouches[0].clientX - sx;
   sx = null;
   if (Math.abs(dx) > 60) {
    if (dx > 0 && p < N) {
     p++;
     draw();
    } else if (dx < 0 && p > -1) {
     p--;
     draw();
    }
   }
  };
  draw();
 }
 window.__openLearn = function (id) {
  return load()
   .then(function () {
    list();
    if (id) {
     for (var i = 0; i < L.length; i++) if (L[i].id === id) one(i, -1);
    }
   })
   .catch(function () {
    typeof toast === "function" && toast("تعذّر تحميل تعليم العبادات، حاول مرة أخرى");
   });
 };
 var lrReg = 0;
 function tile() {
  if (lrReg) return;
  lrReg = 1;
  window.__wLibCards &&
   __wLibCards.add({
    key: "learn",
    order: 50,
    title: "تعليم العبادات",
    sub: "الوضوء والصلاة",
    icon: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 8h7M8 12h5"/>',
    // الدروس بتتحمّل عند أول فتح، فالصفحة مابتترسمش قبلها
    open: () => window.__openLearn()
   });
 }
 function boot() {
  tile();
  if (location.pathname.replace(/\/$/, "") === "/learn") setTimeout(() => window.__openLearn(), 300);
 }
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
 else boot();
 var T;
 __wOnDom(function () {
  clearTimeout(T);
  T = setTimeout(function () {
   tile();
  }, 0);
 });
})();
