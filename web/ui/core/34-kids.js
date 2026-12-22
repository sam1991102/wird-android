(function () {
 /* ركن الأطفال: مكتبة قصص واحدة (فيديو + نص + أسئلة). البيانات من /kids/lib/ (tools/kids-lib.mjs) والعدّاد مشتق من الفهرس.
   الصفحة الرئيسية للركن هي المكتبة نفسها: تقدّم القراءة، بحث، أقسام، وكل قصة ليها رابط مستقل /kids/story/<قصة>. الفيديو (يوتيوب) مش بيتحمّل إلا بعد ما الطفل يدوس تشغيل. */
 var AR = __ar,
  LIB = "/kids/lib/",
  IX = null,
  root = null,
  homeApi = null;
 var G = function (k, d) {
   try {
    var v = localStorage.getItem(k);
    return v == null ? d : v;
   } catch (e) {
    return d;
   }
  },
  S = function (k, v) {
   try {
    localStorage.setItem(k, v);
   } catch (e) {}
  };
 var esc = function (s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
   return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
 };
 /* تطبيع عربي للبحث: من غير تشكيل وبتوحيد الألف والياء والتاء المربوطة */
 var norm = function (s) {
  return String(s || "")
   .replace(/[ً-ٰٟـ]/g, "")
   .replace(/[إأآٱ]/g, "ا")
   .replace(/ى/g, "ي")
   .replace(/ة/g, "ه")
   .replace(/\s+/g, " ")
   .trim();
 };
 function say(m) {
  try {
   toast(m);
  } catch (e) {}
 }
 function cnt(n) {
  return "عدد القصص: " + AR(n);
 }
 /* تقدّم الطفل: القصص اللي خلّصها + آخر قصة فتحها (محلي على الجهاز بس) */
 function readMap() {
  try {
   return JSON.parse(G("wird-kids-read", "{}")) || {};
  } catch (e) {
   return {};
  }
 }
 function load(cb) {
  if (IX) return cb();
  fetch(LIB + "index.json")
   .then(function (r) {
    if (!r.ok) throw 0;
    return r.json();
   })
   .then(function (j) {
    IX = j;
    cb();
   })
   .catch(function () {
    say("تعذّر تحميل المكتبة، اتأكد من الاتصال");
   });
 }
 function secOf(id) {
  return IX.sections.filter(function (x) {
   return x.id === id;
  })[0];
 }
 function byslug(slug) {
  return IX.stories.filter(function (s) {
   return s.slug === slug;
  })[0];
 }
 function cover(s, eager) {
  return (
   '<img class="kl-cv" src="' +
   LIB +
   s.slug +
   '.webp" width="960" height="540" alt=""' +
   (eager ? "" : ' loading="lazy"') +
   ' decoding="async">'
  );
 }
 function plain(e) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
 }

 /* الصفحة الجذرية للركن. مدير الصفحات الفوقية في 10-shell بيسجّل لكل wp-page خطوة في سجل المتصفح، فصفحات القصص ما بتزقّش سجل لوحدها: بنضبط رابط الخطوة بس (setUrl/fixUrl) */
 function close(silent) {
  if (!root) return;
  document.querySelectorAll(".kd-sub").forEach(function (x) {
   x.remove();
  });
  root.remove();
  root = null;
  homeApi = null;
  document.documentElement.classList.remove("wp-open");
  if (!silent && history.state && history.state.kd) history.back();
 }
 addEventListener("popstate", function () {
  if (root && !(history.state && history.state.kd)) close(true);
 });
 function setUrl(u) {
  try {
   history.replaceState(history.state, "", u);
  } catch (e) {}
 }
 /* الرابط بيتضبط بعد ما المدير يسجّل خطوة الصفحة (ovd = عدد الصفحات المفتوحة)، مش بمؤقت تخمين، عشان ما يتكتبش على خطوة غيرها */
 function fixUrl(u, cb) {
  var t0 = Date.now();
  (function tick() {
   var d = (history.state && history.state.ovd) || 0,
    n = [].filter.call(document.querySelectorAll(".wp-page"), function (e) {
     return e.getClientRects().length;
    }).length;
   if (d >= n || Date.now() - t0 > 2500) {
    setUrl(u);
    cb && cb();
    return;
   }
   setTimeout(tick, 50);
  })();
 }
 function shell(title, sb) {
  if (root) close(true);
  root = document.createElement("div");
  root.className = "wp-page tl-page kd-page";
  root.id = "kidsCorner";
  root.innerHTML =
   '<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>' +
   title +
   "</h1><p>" +
   sb +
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
  if (!history.state || !history.state.kd)
   try {
    history.pushState({ kd: 1 }, "", "/kids");
   } catch (e) {}
  return root.querySelector(".kd-body");
 }
 function sub(title, sb, cls, url) {
  var el = document.createElement("div");
  el.className = "wp-page tl-page kd-page kd-sub";
  el.innerHTML =
   '<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1></h1><p></p></div></header><div class="wp-body kd-body ' +
   cls +
   '"></div>';
  el.querySelector("h1").textContent = title;
  el.querySelector("p").textContent = sb;
  el.querySelector(".wp-back").onclick = function () {
   el.classList.remove("in");
   setTimeout(function () {
    el.remove();
    if (homeApi) homeApi.paint();
   }, 180);
  };
  document.body.appendChild(el);
  requestAnimationFrame(function () {
   el.classList.add("in");
  });
  setTimeout(function () {
   el.classList.add("in");
  }, 60);
  var cbs = [],
   done = 0;
  fixUrl(url, function () {
   done = 1;
   cbs.forEach(function (f) {
    f();
   });
  });
  return {
   el: el,
   b: el.querySelector(".kd-body"),
   ready: function (f) {
    done ? f() : cbs.push(f);
   }
  };
 }

 /* ---------- الصفحة الرئيسية للركن = المكتبة ---------- */
 function list(sec) {
  load(function () {
   list0(sec);
  });
 }
 function list0(sec) {
  document.querySelectorAll(".kd-sub").forEach(function (x) {
   x.remove();
  });
  var b = shell("رُكن الأطفال", "قصص الأنبياء والقرآن والسيرة"),
   cur = sec && secOf(sec) ? sec : "",
   q = "";
  b.classList.add("kd-home", "kl-lib");
  b.innerHTML =
   '<div class="kl-prog"></div><div class="kl-tools"><input type="search" class="kl-search" placeholder="ابحث عن قصة" aria-label="ابحث عن قصة" enterkeyhint="search" autocomplete="off"><div class="kl-chips" role="group" aria-label="الأقسام"></div><p class="kl-count" aria-live="polite"></p></div><div class="kl-list"></div>';
  var inp = b.querySelector(".kl-search"),
   chips = b.querySelector(".kl-chips"),
   ct = b.querySelector(".kl-count"),
   box = b.querySelector(".kl-list"),
   pr = b.querySelector(".kl-prog");
  function card(s, rd) {
   return (
    '<a class="kd-card kl-card" href="/kids/story/' +
    s.slug +
    '" data-slug="' +
    s.slug +
    '">' +
    cover(s) +
    (rd[s.slug] ? '<span class="kl-done" aria-hidden="true">✓</span>' : "") +
    '<span class="kd-ct"><b>' +
    esc(s.title) +
    '</b><small class="kd-n">' +
    (s.yt ? "فيديو · " : "") +
    AR(s.scenes) +
    " مشهدًا" +
    (rd[s.slug] ? " · تمت قراءتها" : "") +
    "</small></span></a>"
   );
  }
  function paint() {
   var all = IX.stories,
    rd = readMap(),
    n = all.filter(function (s) {
     return rd[s.slug];
    }).length,
    last = G("wird-kids-last", ""),
    ls = last && !rd[last] ? byslug(last) : null;
   pr.innerHTML =
    '<div class="kl-pt"><b>قرأت ' +
    AR(n) +
    " من " +
    AR(all.length) +
    "</b>" +
    (ls
     ? '<button type="button" class="btn btn-primary kl-go" data-slug="' +
       ls.slug +
       '">كمّل: ' +
       esc(ls.title) +
       "</button>"
     : "") +
    '</div><div class="kl-bar" role="progressbar" aria-label="تقدّم القراءة" aria-valuemin="0" aria-valuemax="' +
    all.length +
    '" aria-valuenow="' +
    n +
    '"><i style="width:' +
    (all.length ? Math.round((n * 100) / all.length) : 0) +
    '%"></i></div>';
   chips.innerHTML = [["", "الكل", all.length]]
    .concat(
     IX.sections.map(function (x) {
      return [
       x.id,
       x.title,
       all.filter(function (s) {
        return s.section === x.id;
       }).length
      ];
     })
    )
    .map(function (c) {
     return (
      '<button type="button" class="kl-chip" data-s="' +
      c[0] +
      '" aria-pressed="' +
      (cur === c[0]) +
      '">' +
      esc(c[1]) +
      " <small>" +
      AR(c[2]) +
      "</small></button>"
     );
    })
    .join("");
   var res = all.filter(function (s) {
    return (!cur || s.section === cur) && (!q || norm(s.title).indexOf(q) > -1);
   });
   ct.textContent = cnt(res.length);
   if (!res.length) {
    box.innerHTML = '<p class="kd-note kl-empty">مفيش قصص مطابقة للبحث</p>';
    return;
   }
   /* من غير بحث ولا تصفية: القصص متجمّعة تحت عنوان كل قسم؛ غير كده: شبكة واحدة بالنتايج */
   if (!cur && !q)
    box.innerHTML = IX.sections
     .map(function (x) {
      var l = res.filter(function (s) {
       return s.section === x.id;
      });
      return l.length
       ? '<section class="kl-sec" aria-labelledby="ks-' +
          x.id +
          '"><div class="kl-sh"><h2 id="ks-' +
          x.id +
          '">' +
          esc(x.title) +
          "</h2><small>" +
          cnt(l.length) +
          (x.sub ? " · " + esc(x.sub) : "") +
          '</small></div><div class="kl-grid">' +
          l
           .map(function (s) {
            return card(s, rd);
           })
           .join("") +
          "</div></section>"
       : "";
     })
     .join("");
   else
    box.innerHTML =
     '<div class="kl-grid">' +
     res
      .map(function (s) {
       return card(s, rd);
      })
      .join("") +
     "</div>";
  }
  homeApi = { paint: paint };
  paint();
  inp.addEventListener("input", function () {
   q = norm(inp.value);
   paint();
  });
  chips.addEventListener("click", function (e) {
   var c = e.target.closest("[data-s]");
   if (!c) return;
   cur = c.dataset.s;
   paint();
   setUrl(cur ? "/kids/library/" + cur : "/kids");
  });
  b.addEventListener("click", function (e) {
   var a = e.target.closest(".kl-card,.kl-go");
   if (!a || !plain(e)) return;
   e.preventDefault();
   story(a.dataset.slug);
  });
  try {
   root.scrollTo(0, 0);
  } catch (e) {}
 }

 /* ---------- صفحة القصة ---------- */
 function player(s) {
  if (!s.yt) return '<figure class="kl-fig">' + cover(s, 1) + "</figure>";
  return (
   '<div class="kl-vid"><button type="button" class="kl-play" aria-label="تشغيل فيديو القصة: ' +
   esc(s.title) +
   '">' +
   cover(s, 1) +
   '<span class="kl-pi" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></button></div>'
  );
 }
 function arm(b, s) {
  var p = b.querySelector(".kl-play");
  if (!p) return;
  p.addEventListener("click", function () {
   var w = p.parentNode,
    f = document.createElement("iframe");
   f.src =
    "https://www.youtube-nocookie.com/embed/" +
    s.yt +
    "?autoplay=1&rel=0&playsinline=1&hl=ar&cc_lang_pref=ar&cc_load_policy=1";
   f.title = "فيديو القصة: " + s.title;
   f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
   f.allowFullscreen = true;
   f.referrerPolicy = "strict-origin-when-cross-origin";
   w.replaceChildren(f);
   f.focus();
  });
 }
 function story(slug, reuse) {
  var s = byslug(slug);
  if (!s) {
   say("القصة مش موجودة");
   return;
  }
  var sc = secOf(s.section),
   pg = reuse || sub(s.title, sc ? sc.title : "", "kd-read kl-story", "/kids/story/" + s.slug),
   b = pg.b;
  if (reuse) {
   reuse.el.querySelector("h1").textContent = s.title;
   reuse.el.querySelector("p").textContent = sc ? sc.title : "";
   setUrl("/kids/story/" + s.slug);
   var nb = b.cloneNode(false);
   b.replaceWith(nb);
   pg.b = b = nb;
   try {
    reuse.el.scrollTo(0, 0);
   } catch (e) {}
  }
  S("wird-kids-last", s.slug);
  b.innerHTML = player(s) + '<p class="kd-note kl-load" role="status">بنحمّل القصة…</p>';
  arm(b, s);
  fetch(LIB + s.slug + ".json")
   .then(function (r) {
    if (!r.ok) throw 0;
    return r.json();
   })
   .then(function (j) {
    var sib = IX.stories.filter(function (x) {
      return x.section === s.section;
     }),
     i = sib.indexOf(s),
     nx = sib[i + 1],
     pv = sib[i - 1],
     rd = !!readMap()[s.slug];
    b.querySelector(".kl-load").remove();
    b.insertAdjacentHTML(
     "beforeend",
     '<h2 class="kl-h">نص القصة</h2>' +
      j.scenes
       .map(function (x, k) {
        return (
         '<article class="kd-sc kl-sc"><h3 class="kl-st">' +
         esc(x.title) +
         '</h3><figure class="kl-sf"><img class="kl-cv" src="' +
         LIB +
         s.slug +
         (k ? "-" + (k < 10 ? "0" : "") + k : "") +
         '.webp" width="' +
         (k ? 800 : 960) +
         '" height="' +
         (k ? 450 : 540) +
         '" alt="' +
         esc(x.alt) +
         '" loading="lazy" decoding="async"></figure>' +
         x.text
          .map(function (t) {
           return '<p class="kd-text">' + esc(t) + "</p>";
          })
          .join("") +
         "</article>"
        );
       })
       .join('<div class="kd-sep" aria-hidden="true">✦</div>') +
      (j.lessons && j.lessons.length
       ? '<section class="kd-learn"><h2>ماذا تعلّمنا؟</h2><ul>' +
         j.lessons
          .map(function (l) {
           return "<li>" + esc(l) + "</li>";
          })
          .join("") +
         "</ul></section>"
       : "") +
      (j.questions && j.questions.length
       ? '<section class="kl-qs"><h2 class="kl-h">أسئلة للتفكير</h2>' +
         j.questions
          .map(function (x) {
           return '<details class="kl-q"><summary>' + esc(x.q) + "</summary><p>" + esc(x.a) + "</p></details>";
          })
          .join("") +
         "</section>"
       : "") +
      (j.source_note ? '<p class="kd-src">' + esc(j.source_note) + "</p>" : "") +
      '<button type="button" class="btn kl-fin" data-k="fin" aria-pressed="' +
      rd +
      '">' +
      (rd ? "✓ خلّصت القصة" : "خلّصت القصة") +
      "</button>" +
      '<div class="kd-nav">' +
      (pv ? '<button type="button" class="btn btn-ghost" data-k="prev">السابقة: ' + esc(pv.title) + "</button>" : "") +
      '<button type="button" class="btn btn-ghost" data-k="lib">كل القصص</button>' +
      (nx
       ? '<button type="button" class="btn btn-primary" data-k="next">التالية: ' + esc(nx.title) + "</button>"
       : "") +
      "</div>"
    );
    b.addEventListener("click", function (e) {
     var k = e.target.closest("[data-k]");
     if (!k) return;
     var v = k.dataset.k;
     if (v === "fin") {
      var m = readMap();
      if (m[s.slug]) delete m[s.slug];
      else m[s.slug] = 1;
      S("wird-kids-read", JSON.stringify(m));
      var on = !!m[s.slug];
      k.setAttribute("aria-pressed", on);
      k.textContent = on ? "✓ خلّصت القصة" : "خلّصت القصة";
     } else if (v === "lib") pg.el.querySelector(".wp-back").click();
     else if (v === "next") story(nx.slug, pg);
     else if (v === "prev") story(pv.slug, pg);
    });
   })
   .catch(function () {
    var l = b.querySelector(".kl-load");
    if (l) l.textContent = "تعذّر تحميل نص القصة، اتأكد من الاتصال";
   });
  return pg;
 }

 window.__openKids = function (sec) {
  list(sec);
 };

 /* ---------- مداخل الركن في الرئيسية ---------- */
 function tile() {
  if (document.getElementById("kidsTile")) return;
  var hp = document.getElementById("homePlus") || document.querySelector(".hero");
  if (!hp) return;
  var t = document.createElement("button");
  t.type = "button";
  t.id = "kidsTile";
  t.className = "kd-tile container";
  t.innerHTML =
   '<span class="kd-art kl-tph" aria-hidden="true"></span><span><b>رُكن الأطفال</b><small>قصص الأنبياء والقرآن والسيرة</small></span>';
  t.onclick = function () {
   list();
  };
  var place = function () {
   var v = document.documentElement.dataset.view || "home";
   t.hidden = v !== "home";
   var q = document.getElementById("quranCard");
   if (q && q.parentNode === hp.parentNode && t.previousElementSibling !== q) q.after(t);
   else if (!t.parentNode) hp.after(t);
  };
  place();
  __wOnView(place);
  dress(t);
 }
 /* صورة التايل = غلاف أول قصة من الفهرس (بتتحمّل وقت الفراغ عشان ما تبطّئش فتح التطبيق) */
 function dress(t) {
  (
   window.requestIdleCallback ||
   function (f) {
    setTimeout(f, 1500);
   }
  )(function () {
   load(function () {
    var ph = t.querySelector(".kl-tph");
    if (!ph || !IX.stories.length) return;
    var im = document.createElement("img");
    im.className = "kd-art kl-tcv";
    im.alt = "";
    im.width = 96;
    im.height = 60;
    im.decoding = "async";
    im.src = LIB + IX.stories[0].slug + ".webp";
    ph.replaceWith(im);
   });
  });
 }
 var homeReg = 0;
 function homeTile() {
  if (homeReg) return;
  homeReg = 1;
  window.__wLibCards &&
   __wLibCards.add({
    key: "kids",
    order: 40,
    title: "رُكن الأطفال",
    sub: "قصص بالفيديو والنص",
    icon: '<circle cx="12" cy="8" r="3.2"/><path d="M5.5 20a6.5 6.5 0 0 1 13 0"/>',
    open: list
   });
 }

 /* روابط مستقلة: /kids و/kids/library/<قسم> و/kids/story/<قصة> */
 function route() {
  var m = location.pathname.match(/^\/kids(?:\/(library|story)(?:\/([^\/]+))?)?\/?$/);
  if (!m) return;
  var kind = m[1] || "",
   arg = m[2] ? decodeURIComponent(m[2]) : "";
  load(function () {
   if (kind === "story" && !byslug(arg)) {
    setUrl("/kids");
    list0();
    say("القصة مش موجودة");
    return;
   }
   if (kind === "library" && arg && !secOf(arg)) arg = "";
   setUrl("/kids");
   list0(kind === "library" ? arg : "");
   if (kind === "library" && arg) setUrl("/kids/library/" + arg);
   if (kind === "story")
    __wWait(
     function () {
      return document.querySelector("#kidsCorner .kl-list .kl-grid");
     },
     function () {
      story(arg);
     },
     6000
    );
  });
 }
 function boot() {
  tile();
  homeTile();
  if (/^\/kids(\/|$)/.test(location.pathname)) setTimeout(route, 300);
 }
 if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
 else boot();
 var kdT;
 __wOnDom(function () {
  clearTimeout(kdT);
  kdT = setTimeout(function () {
   homeTile();
   if (!document.getElementById("kidsTile")) tile();
  }, 0);
 });
})();
