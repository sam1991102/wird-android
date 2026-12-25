(function () {
 /* ركن الأطفال: مكتبة قصص واحدة (فيديو + نص + أسئلة). البيانات من /kids/lib/ (tools/kids-lib.mjs) والعدّاد مشتق من الفهرس.
   الصفحة الرئيسية: سماء النجوم (نجمة لكل قصة خلّصها)، القصة الجاية، بطاقات الأقسام /kids/library/<قسم>، وكل قصة ليها رابط مستقل /kids/story/<قصة>. الفيديو (يوتيوب) مش بيتحمّل إلا بعد ما الطفل يدوس تشغيل. */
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
 /* ليل سماء النجوم بياخد ألوان سما العشا من 38-sky-live */
 function night(el) {
  (window.__skyIsha || []).slice(0, 3).forEach(function (c, i) {
   el.style.setProperty(["--sk-top", "--sk-mid", "--sk-low"][i], c);
  });
 }
 function shell(title, sb) {
  if (root) close(true);
  root = document.createElement("div");
  root.className = "wp-page tl-page kd-page";
  root.id = "kidsCorner";
  night(root);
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
  night(el);
  el.innerHTML =
   '<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1></h1><p></p></div></header><div class="wp-body kd-body ' +
   cls +
   '"></div>';
  el.querySelector("h1").textContent = title;
  el.querySelector("p").textContent = sb;
  el.querySelector(".wp-back").onclick = function () {
   hush(el);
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

 /* ---------- أدوات مشتركة ---------- */
 /* العدد والمعدود: ١ و٢ لهم صيغتهم، ومن ٣ لـ١٠ جمع، وبعد كده مفرد */
 function many(n, one, two, few, lots) {
  return n === 1 ? one : n === 2 ? two : AR(n) + " " + (n > 2 && n < 11 ? few : lots);
 }
 function stories(n) {
  return n ? many(n, "قصة واحدة", "قصتان", "قصص", "قصة") : "مفيش قصص";
 }
 function mapOf(k) {
  try {
   return JSON.parse(G(k, "{}")) || {};
  } catch (e) {
   return {};
  }
 }
 /* مكان الطفل جوّه كل قصة (رقم المشهد)، عشان «كمّل» ترجّعه لنفس المشهد */
 function posOf(slug) {
  return +mapOf("wird-kids-pos")[slug] || 0;
 }
 function setPos(slug, k) {
  var m = mapOf("wird-kids-pos");
  if ((+m[slug] || 0) === k) return;
  if (k) m[slug] = k;
  else delete m[slug];
  S("wird-kids-pos", JSON.stringify(m));
 }
 function inSec(id) {
  return IX.stories.filter(function (s) {
   return s.section === id;
  });
 }
 function shot(slug, k) {
  return LIB + slug + (k ? "-" + (k < 10 ? "0" : "") + k : "") + ".webp";
 }
 /* «مشهد ٣: غسل الكفّين» ← الرقم لوحده والعنوان لوحده (النص نفسه زي ما هو) */
 function sceneName(t) {
  var m = /^(مشهد [^:]+): (.+)$/.exec(t);
  return m ? { n: m[1], t: m[2] } : { n: "", t: t };
 }
 var STAR = "M0-6C.7-1.6 1.6-.7 6 0 1.6.7.7 1.6 0 6-.7 1.6-1.6.7-6 0-1.6-.7-.7-1.6 0-6Z";
 function star(cls) {
  return '<svg class="' + cls + '" viewBox="-6 -6 12 12" aria-hidden="true"><path d="' + STAR + '"/></svg>';
 }

 /* ---------- سماء النجوم: نجمة لكل قصة، وكل قسم مجموعة نجمية بتترسم خطوطها مع القراءة ----------
    [بداية x، خطوة x، وسط y، ارتفاع الموجة، سرعتها] على لوحة ٣٦٠×١٥٠ */
 var SKY = {
  anbiya: [338, -12.6, 64, 17, 0.62],
  quran: [150, -13.5, 122, 10, 0.95],
  habits: [334, -14.2, 124, 10, 0.85],
  sahaba: [138, -17, 24, 7, 1.4],
  ibadah: [318, -22, 24, 6, 2],
  seerah: [222, 0, 24, 0, 0]
 };
 function sky(rd) {
  var dots = "",
   lines = "";
  IX.sections.forEach(function (x) {
   var c = SKY[x.id],
    prev = null;
   if (!c) return;
   inSec(x.id).forEach(function (s, i) {
    var px = Math.round((c[0] + i * c[1]) * 10) / 10,
     py = Math.round((c[2] + c[3] * Math.sin(i * c[4]) + ((i * 7) % 5) - 2) * 10) / 10,
     on = !!rd[s.slug];
    if (on && prev) lines += "M" + prev + "L" + px + " " + py;
    prev = on ? px + " " + py : null;
    dots += on
     ? '<path class="on" transform="translate(' + px + " " + py + ')" d="' + STAR + '"/>'
     : '<circle cx="' + px + '" cy="' + py + '" r="' + (i % 3 ? 1.1 : 1.5) + '"/>';
   });
  });
  return (
   '<svg class="kl-stars" viewBox="0 0 360 150" aria-hidden="true"><path class="moon" d="M36 13a15 15 0 1 0 11 25A17 17 0 0 1 36 13Z"/>' +
   (lines ? '<path class="ln" d="' + lines + '"/>' : "") +
   dots +
   "</svg>"
  );
 }

 /* ---------- الصفحة الرئيسية للركن: السماء، القصة الجاية، الأقسام، البحث ---------- */
 var painters = [];
 function repaint() {
  painters = painters.filter(function (f) {
   return f.el.isConnected;
  });
  painters.forEach(function (f) {
   f.paint();
  });
 }
 var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
 function mins(s) {
  return many(Math.max(1, Math.round(s.v / 60)), "دقيقة", "دقيقتين", "دقايق", "دقيقة");
 }
 /* غلاف كل قسم وترتيب ظهوره: «تعلّم عبادتك» أول بطاقة */
 var FACE = [
  ["ibadah", "salat"],
  ["anbiya", "noah"],
  ["quran", "kahf"],
  ["seerah", "muhammad"],
  ["sahaba", "uthman"],
  ["habits", "time"]
 ];
 function card(s, rd) {
  return (
   '<a class="kd-card kl-card" href="/kids/story/' +
   s.slug +
   '" data-slug="' +
   s.slug +
   '">' +
   cover(s) +
   (s.v ? '<span class="kl-vt">' + PLAY + '<span class="kl-sr">فيديو </span>' + mins(s) + "</span>" : "") +
   (rd[s.slug] ? '<span class="kl-done" role="img" aria-label="خلّصتها">' + star("kl-dst") + "</span>" : "") +
   '<span class="kd-ct"><b>' +
   esc(s.title) +
   "</b>" +
   "</span></a>"
  );
 }
 function opener(e) {
  var a = e.target.closest("[data-slug],[data-sec],[data-game]");
  if (!a || !plain(e)) return;
  e.preventDefault();
  if (a.dataset.sec) category(a.dataset.sec);
  else if (a.dataset.game) gamePage(a.dataset.game);
  else story(a.dataset.slug, null, a.classList.contains("kl-go"));
 }
 /* القصة المقترحة: اللي بدأها ومخلّصهاش، وإلا قصة اليوم من اللي لسه ما قرأهاش */
 function nextUp(rd) {
  var last = byslug(G("wird-kids-last", ""));
  if (last && !rd[last.slug]) return { s: last, k: Math.min(posOf(last.slug), last.scenes - 1), go: 1 };
  var all = IX.stories,
   d = new Date(),
   at = (Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) * 7) % all.length;
  for (var i = 0; i < all.length; i++) {
   var s = all[(at + i) % all.length];
   if (!rd[s.slug]) return { s: s, k: 0 };
  }
  return { s: all[at], k: 0 };
 }
 function list(sec) {
  load(function () {
   list0();
   if (sec && secOf(sec)) category(sec);
  });
 }
 function list0() {
  document.querySelectorAll(".kd-sub").forEach(function (x) {
   x.remove();
  });
  var b = shell("رُكن الأطفال", "قصص الأنبياء والقرآن والسيرة"),
   q = "";
  b.classList.add("kd-home", "kl-lib");
  b.innerHTML =
   '<div class="kl-top"></div><input type="search" class="kl-search" placeholder="ابحث عن قصة" aria-label="ابحث عن قصة" enterkeyhint="search" autocomplete="off"><p class="kl-count" role="status" aria-live="polite" hidden></p><div class="kl-list"></div>';
  var inp = b.querySelector(".kl-search"),
   ct = b.querySelector(".kl-count"),
   box = b.querySelector(".kl-list"),
   top = b.querySelector(".kl-top");
  function paint() {
   var all = IX.stories,
    rd = readMap(),
    n = all.filter(function (s) {
     return rd[s.slug];
    }).length,
    up = nextUp(rd);
   top.hidden = !!q;
   ct.hidden = !q;
   if (q) {
    var res = all.filter(function (s) {
     return norm(s.title).indexOf(q) > -1;
    });
    ct.textContent = stories(res.length);
    box.innerHTML = res.length
     ? '<div class="kl-grid">' +
       res
        .map(function (s) {
         return card(s, rd);
        })
        .join("") +
       "</div>"
     : '<p class="kd-note kl-empty">مفيش قصة بالاسم ده. جرّب كلمة أقصر.</p>';
    return;
   }
   top.innerHTML =
    '<div class="kl-sky">' +
    sky(rd) +
    '<p class="kl-pt" data-n="' +
    n +
    '">' +
    (!n
     ? "كل قصة تخلّصها بتنوّر نجمة في سماك"
     : n === all.length
       ? "ما شاء الله، نوّرت السما كلها"
       : "نوّرت " + many(n, "نجمة واحدة", "نجمتين", "نجوم", "نجمة") + " من " + AR(all.length)) +
    '</p></div><a class="kl-go" href="/kids/story/' +
    up.s.slug +
    '" data-slug="' +
    up.s.slug +
    '"><img class="kl-cv" src="' +
    shot(up.s.slug, up.k) +
    '" width="800" height="450" alt="" decoding="async"><span class="kl-gt"><small>' +
    (up.go ? "كمّل القصة" : "قصة اليوم") +
    "</small><b>" +
    esc(up.s.title) +
    "</b></span>" +
    (up.go
     ? '<i class="kl-gb" aria-hidden="true"><i style="width:' +
       Math.round((up.k * 100) / (up.s.scenes - 1)) +
       '%"></i></i>'
     : "") +
    "</a>";
   box.innerHTML =
    '<div class="kl-cats">' +
    FACE.map(function (f) {
     var x = secOf(f[0]);
     if (!x) return "";
     var l = inSec(x.id),
      d = l.filter(function (s) {
       return rd[s.slug];
      }).length;
     return (
      '<a class="kl-cat" href="/kids/library/' +
      x.id +
      '" data-sec="' +
      x.id +
      '"><img class="kl-cv" src="' +
      shot(f[1], 0) +
      '" width="960" height="540" alt="" decoding="async"><span class="kl-ci"><b>' +
      esc(x.title) +
      "</b><small>" +
      stories(l.length) +
      (d ? '<span class="kl-cn">' + star("kl-dst") + AR(d) + "</span>" : "") +
      "</small></span></a>"
     );
    }).join("") +
    "</div>";
  }
  homeApi = { paint: repaint };
  painters = [{ el: b, paint: paint }];
  paint();
  inp.addEventListener("input", function () {
   q = norm(inp.value);
   paint();
  });
  b.addEventListener("click", opener);
  try {
   root.scrollTo(0, 0);
  } catch (e) {}
 }

 /* ---------- صفحة القسم ---------- */
 function category(id) {
  var x = secOf(id);
  if (!x) return;
  var pg = sub(x.title, x.sub || "", "kd-home kl-lib kl-catp", "/kids/library/" + id),
   b = pg.b;
  function paint() {
   var rd = readMap(),
    l = inSec(id);
   b.innerHTML =
    '<div class="kl-grid">' +
    l
     .map(function (s) {
      return card(s, rd);
     })
     .join("") +
    "</div>" +
    l
     .filter(function (s) {
      return GAMES[s.slug];
     })
     .map(function (s, i) {
      return (
       (i ? "" : '<h2 class="kl-h">العب واتعلّم</h2>') +
       '<button type="button" class="kl-gm" data-game="' +
       s.slug +
       '"><span class="kl-g3" aria-hidden="true">' +
       GAMES[s.slug].pick
        .map(function (k) {
         return '<img src="' + shot(s.slug, k) + '" width="800" height="450" alt="" loading="lazy" decoding="async">';
        })
        .join("") +
       "</span><b>" +
       GAMES[s.slug].title +
       "</b></button>"
      );
     })
     .join("");
  }
  painters.push({ el: b, paint: paint });
  paint();
  b.addEventListener("click", opener);
  return pg;
 }

 /* ---------- لعبة الترتيب: مشاهد القصة نفسها بصورها وعناوينها، والطفل يضغطها بالترتيب ---------- */
 var GAMES = {
  wudu: { title: "رتّب خطوات الوضوء", from: 3, to: 11, pick: [3, 6, 9] },
  salat: { title: "رتّب خطوات الصلاة", from: 4, to: 12, pick: [4, 6, 8] }
 };
 function game(box, slug, scenes) {
  var g = GAMES[slug],
   steps = [],
   at = 0;
  for (var k = g.from; k <= g.to; k++) steps.push({ k: k, t: sceneName(scenes[k].title).t });
  function start() {
   at = 0;
   var o = steps.slice();
   for (var i = o.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)),
     t = o[i];
    o[i] = o[j];
    o[j] = t;
   }
   if (o[0] === steps[0]) o.push(o.shift());
   box.innerHTML =
    '<p class="kl-gs" role="status" aria-live="polite">ابدأ بأول خطوة</p><div class="kl-tiles">' +
    o
     .map(function (s) {
      return (
       '<button type="button" class="kl-tl" data-i="' +
       steps.indexOf(s) +
       '"><img src="' +
       shot(slug, s.k) +
       '" width="800" height="450" alt="" decoding="async"><span>' +
       esc(s.t) +
       "</span></button>"
      );
     })
     .join("") +
    "</div>";
  }
  box.addEventListener("click", function (e) {
   if (e.target.closest(".kl-again")) return start();
   var t = e.target.closest(".kl-tl");
   if (!t || t.dataset.ok) return;
   var msg = box.querySelector(".kl-gs");
   if (+t.dataset.i !== at) {
    t.classList.remove("no");
    void t.offsetWidth;
    t.classList.add("no");
    msg.textContent = "لسه دورها ما جاش. جرّب صورة تانية";
    return;
   }
   at++;
   t.dataset.ok = "1";
   t.setAttribute("aria-label", AR(at) + ": " + steps[at - 1].t);
   t.insertAdjacentHTML("beforeend", '<i class="kl-no" aria-hidden="true">' + AR(at) + "</i>");
   if (at < steps.length) msg.textContent = "صح! إيه اللي بعد «" + steps[at - 1].t + "»؟";
   else {
    msg.textContent = "ما شاء الله، رتّبتها كلها صح";
    box.insertAdjacentHTML("beforeend", '<button type="button" class="btn kl-again">العب تاني</button>');
   }
  });
  start();
 }
 function gamePage(slug) {
  var s = byslug(slug),
   pg = sub(GAMES[slug].title, "اضغط الصور بالترتيب", "kl-gamep", "/kids/library/" + s.section);
  pg.b.innerHTML = '<p class="kd-note" role="status">بنحضّر اللعبة…</p>';
  fetchStory(slug)
   .then(function (j) {
    game(pg.b, slug, j.scenes);
   })
   .catch(function () {
    pg.b.innerHTML = '<p class="kd-note">محتاجين إنترنت أول مرة. اتأكد من الاتصال وافتحها تاني.</p>';
   });
 }

 /* ---------- صفحة القصة ---------- */
 function fetchStory(slug) {
  return fetch(LIB + slug + ".json").then(function (r) {
   if (!r.ok) throw 0;
   return r.json();
  });
 }
 /* فيديو القصة من موقع وِرد نفسه. ما بيتحملش غير لما الطفل يدوس، وبيكمّل من آخر مكان وقف عنده */
 function vidMap() {
  try {
   return JSON.parse(G("wird-kids-vid", "{}")) || {};
  } catch (e) {
   return {};
  }
 }
 function vidAt(slug, sec) {
  var m = vidMap();
  if (sec > 0) m[slug] = sec;
  else delete m[slug];
  S("wird-kids-vid", JSON.stringify(m));
 }
 function player(s) {
  if (!s.v) return '<figure class="kl-fig">' + cover(s, 1) + "</figure>";
  return (
   '<div class="kl-vid"><button type="button" class="kl-play" aria-label="تشغيل فيديو القصة: ' +
   esc(s.title) +
   '">' +
   cover(s, 1) +
   '<span class="kl-pi" aria-hidden="true">' +
   PLAY +
   '</span><span class="kl-vt">' +
   (vidMap()[s.slug] ? "كمّل الفيديو" : "شاهد القصة · " + mins(s)) +
   "</span></button></div>"
  );
 }
 function arm(b, s, finished) {
  var box = b.querySelector(".kl-vid");
  if (!box) return;
  var html = box.innerHTML;
  function begin() {
   var hub = window.__wAudioFocus,
    v = document.createElement("video"),
    saved = 0;
   v.controls = true;
   v.playsInline = true;
   v.preload = "auto";
   v.poster = shot(s.slug, 0);
   v.setAttribute("controlslist", "nodownload");
   v.setAttribute("aria-label", "فيديو القصة: " + s.title);
   v.src = "/kids/video/" + s.slug + ".mp4";
   function leave() {
    hub.release(v);
    v.pause();
    document.removeEventListener("visibilitychange", hide);
   }
   function hide() {
    if (document.hidden && document.pictureInPictureElement !== v) v.pause();
   }
   v.addEventListener("loadedmetadata", function () {
    var at = vidMap()[s.slug] || 0;
    if (at > 5 && at < v.duration - 15) v.currentTime = at;
   });
   v.addEventListener("play", function () {
    hub.claim(v, function () {
     v.pause();
    });
   });
   v.addEventListener("timeupdate", function () {
    /* الصفحة اتقفلت أو اتنقل لقصة تانية */
    if (!v.isConnected) return leave();
    if (Math.abs(v.currentTime - saved) < 5) return;
    saved = v.currentTime;
    vidAt(s.slug, Math.floor(saved));
   });
   v.addEventListener("ended", function () {
    vidAt(s.slug, 0);
    finished();
   });
   v.addEventListener("error", function () {
    leave();
    if (!box.isConnected) return;
    box.innerHTML = html;
    box.insertAdjacentHTML(
     "beforeend",
     '<p class="kl-ve" role="alert">الفيديو محتاج إنترنت. اتأكد من الاتصال ودوس تاني.</p>'
    );
    ready();
   });
   document.addEventListener("visibilitychange", hide);
   box.__stop = leave;
   box.replaceChildren(v);
   v.focus({ preventScroll: true });
   v.play().catch(function () {});
  }
  function ready() {
   box.querySelector(".kl-play").addEventListener("click", begin);
  }
  ready();
 }
 function hush(el) {
  [].forEach.call(el.querySelectorAll(".kl-vid"), function (x) {
   x.__stop && x.__stop();
  });
 }
 /* المشهد الأول صورته هي الغلاف المعروض فوق، فما بتتكررش */
 function scene(s, x, k) {
  var h = sceneName(x.title);
  return (
   '<article class="kd-sc kl-sc" data-k="' +
   k +
   '"><h2 class="kl-st">' +
   (h.n ? "<small>" + esc(h.n) + '<span class="kl-sr">: </span></small>' : "") +
   esc(h.t) +
   "</h2>" +
   (k
    ? '<figure class="kl-sf"><img class="kl-cv" src="' +
      shot(s.slug, k) +
      '" width="800" height="450" alt="' +
      esc(h.t) +
      '" loading="lazy" decoding="async"></figure>'
    : "") +
   x.text
    .map(function (t) {
     return '<p class="kd-text">' + esc(t) + "</p>";
    })
    .join("") +
   "</article>"
  );
 }
 /* أسئلة القصة: سؤال واحد في المرة. اللي لسه مش عارفه بيرجع له تاني في الآخر */
 function quiz(box, qs) {
  var left, known;
  function start() {
   known = 0;
   left = qs.slice();
   show();
  }
  function show() {
   var q = left[0];
   box.innerHTML =
    '<div class="kl-pips" role="img" aria-label="عرفت ' +
    AR(known) +
    " من " +
    AR(qs.length) +
    '">' +
    qs
     .map(function (x, i) {
      return "<i" + (i < known ? ' class="on"' : "") + "></i>";
     })
     .join("") +
    "</div>" +
    (q
     ? '<p class="kl-qq">' +
       esc(q.q) +
       '</p><div class="kl-qa" aria-live="polite"></div><div class="kl-qb"><button type="button" class="btn" data-q="show">اكشف الإجابة</button></div>'
     : '<p class="kl-qq">عرفت إجابات القصة كلها</p><div class="kl-qb"><button type="button" class="kl-lnk" data-q="again">جاوب من الأول</button></div>');
  }
  box.addEventListener("click", function (e) {
   var k = e.target.closest("[data-q]");
   if (!k) return;
   var v = k.dataset.q;
   if (v === "show") {
    box.querySelector(".kl-qa").innerHTML = "<p>" + esc(left[0].a) + "</p>";
    box.querySelector(".kl-qb").innerHTML =
     '<button type="button" class="btn" data-q="yes">عرفتها</button><button type="button" class="kl-lnk" data-q="later">اسألني تاني بعدين</button>';
    box.querySelector('[data-q="yes"]').focus({ preventScroll: true });
    return;
   }
   if (v === "yes") {
    known++;
    left.shift();
   } else if (v === "later") left.push(left.shift());
   else return start();
   show();
   var n = box.querySelector("[data-q]");
   n && n.focus({ preventScroll: true });
  });
  start();
 }
 function finText(on) {
  return on ? "نوّرت نجمة القصة" : "خلّصت القصة؟ نوّر نجمتها";
 }
 function story(slug, reuse, resume) {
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
   hush(b);
   var nb = b.cloneNode(false);
   b.replaceWith(nb);
   pg.b = b = nb;
   pg.el.onscroll = null;
   try {
    reuse.el.scrollTo(0, 0);
   } catch (e) {}
  } else pg.el.querySelector(".wp-h").insertAdjacentHTML("beforeend", '<i class="kl-rp" aria-hidden="true"></i>');
  var bar = pg.el.querySelector(".kl-rp");
  bar.style.width = "0";
  S("wird-kids-last", s.slug);
  b.innerHTML = player(s) + '<p class="kd-note kl-load" role="status">بنحمّل القصة…</p>';
  arm(b, s, function () {
   var f = b.querySelector('.kl-fin[aria-pressed="false"]');
   if (f) f.click();
  });
  fetchStory(s.slug)
   .then(function (j) {
    if (pg.b !== b) return;
    var sib = inSec(s.section),
     i = sib.indexOf(s),
     nx = sib[i + 1],
     pv = sib[i - 1],
     rd = !!readMap()[s.slug],
     from = rd ? 0 : posOf(s.slug),
     /* ملاحظة الرسم («لا وجوه…») للمراجعة مش مصدر، فما بتتعرضش للقارئ */
     src = j.source_note && !/^لا وجوه/.test(j.source_note) ? j.source_note : "";
    b.querySelector(".kl-load").remove();
    b.insertAdjacentHTML(
     "beforeend",
     (from > 0 && !resume
      ? '<button type="button" class="kl-lnk kl-res" data-k="res">كمّل من ' +
        esc(sceneName(j.scenes[from] ? j.scenes[from].title : "").n || "مكانك") +
        "</button>"
      : "") +
      j.scenes
       .map(function (x, k) {
        return scene(s, x, k);
       })
       .join("") +
      (j.lessons && j.lessons.length
       ? '<section class="kd-learn"><h2>ماذا تعلّمنا؟</h2><ul>' +
         j.lessons
          .map(function (l) {
           return "<li>" + esc(l) + "</li>";
          })
          .join("") +
         "</ul></section>"
       : "") +
      (GAMES[s.slug]
       ? '<section class="kl-gsec"><h2 class="kl-h">' +
         GAMES[s.slug].title +
         '</h2><div class="kl-game"></div></section>'
       : "") +
      (j.questions && j.questions.length
       ? '<section class="kl-qs"><h2 class="kl-h">فاكر القصة؟</h2><div class="kl-quiz"></div></section>'
       : "") +
      '<section class="kl-end"><button type="button" class="kl-fin" data-k="fin" aria-pressed="' +
      rd +
      '">' +
      star("kl-fs") +
      "<span>" +
      finText(rd) +
      "</span></button></section>" +
      (nx
       ? '<button type="button" class="kl-next" data-k="next"><img class="kl-cv" src="' +
         shot(nx.slug, 0) +
         '" width="960" height="540" alt="" loading="lazy" decoding="async"><span class="kl-gt"><small>القصة التالية</small><b>' +
         esc(nx.title) +
         "</b></span></button>"
       : "") +
      '<div class="kl-more">' +
      (pv ? '<button type="button" class="kl-lnk" data-k="prev">السابقة: ' + esc(pv.title) + "</button>" : "") +
      '<button type="button" class="kl-lnk" data-k="lib">كل القصص</button></div>' +
      (src ? '<p class="kd-src"><b>مصدر القصة</b> ' + esc(src) + "</p>" : "")
    );
    if (GAMES[s.slug]) game(b.querySelector(".kl-game"), s.slug, j.scenes);
    if (j.questions && j.questions.length) quiz(b.querySelector(".kl-quiz"), j.questions);
    var scs = [].slice.call(b.querySelectorAll(".kl-sc")),
     tk = 0;
    function goTo(k) {
     var t = scs[k];
     if (t)
      pg.el.scrollTop +=
       t.getBoundingClientRect().top - pg.el.querySelector(".wp-h").getBoundingClientRect().bottom - 12;
    }
    function track() {
     tk = 0;
     if (!b.isConnected) return;
     var line = innerHeight * 0.55,
      k = 0;
     scs.forEach(function (x, n) {
      if (x.getBoundingClientRect().top < line) k = n;
     });
     var last = scs[scs.length - 1].getBoundingClientRect().bottom < line;
     bar.style.width = (last ? 100 : Math.round((k * 100) / scs.length)) + "%";
     if (!readMap()[s.slug]) setPos(s.slug, k);
    }
    function follow() {
     pg.el.onscroll = function () {
      if (!tk) tk = requestAnimationFrame(track);
     };
    }
    /* خط القصة بيتحمّل بعد أول رسم وبيغيّر طول السطور، فمكان المشهد بيتحسب تاني بعده وقبل ما نبدأ نسجّل المكان */
    if (resume && from) {
     goTo(from);
     var tx = b.querySelector(".kd-text"),
      go = function () {
       if (!b.isConnected) return;
       goTo(from);
       follow();
       track();
      };
     document.fonts.load("22px " + getComputedStyle(tx).fontFamily, tx.textContent).then(go, go);
    } else follow();
    b.addEventListener("click", function (e) {
     var k = e.target.closest("[data-k]");
     if (!k || k.classList.contains("kl-sc")) return;
     var v = k.dataset.k;
     if (v === "fin") {
      var m = readMap();
      if (m[s.slug]) delete m[s.slug];
      else m[s.slug] = 1;
      S("wird-kids-read", JSON.stringify(m));
      setPos(s.slug, 0);
      var on = !!m[s.slug];
      k.setAttribute("aria-pressed", on);
      k.querySelector("span").textContent = finText(on);
     } else if (v === "res") {
      k.remove();
      goTo(from);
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
    sub: "قصص مصوّرة ونجوم وألعاب",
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
   list0();
   if (arg)
    __wWait(
     function () {
      return document.querySelector("#kidsCorner .kl-cats");
     },
     function () {
      if (kind === "story") story(arg);
      else category(arg);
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
