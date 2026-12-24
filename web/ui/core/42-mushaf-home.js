(function () {
 "use strict";
 /* ===== صفحة المصحف: «المصحف المفتوح» =====
 فوق: المصحف مفتوح على الصفحتين اللي وقفت عندهم (بإطار الصفحة وعلامة القراءة) + «أكمل».
 تحته: الختمة كشريط ٣٠ جزء، البحث، سور اليوم، وكل السور كروت بزخرفة المصحف.
 لما تنزل لتحت، بيظهر شريط «أكمل» صغير ثابت فوق.
 القارئ: __openPage (08-mushaf-pages.js). الختمة: __khatma / __openKhatma (13-khatma.js). البحث: __mvResolve (02-mv-jump.js).
 الستايل: css/21-mushaf-home.css (التصميم: نفس التصوّر المعتمد بالظبط) */
 var ar = __ar,
  TOT = 604;
 /* Coordinates generated and verified by tools/mushaf-index-check.mjs. */
 // prettier-ignore
 var HIZB=[[1,1,1],[11,2,75],[22,2,142],[32,2,203],[42,2,253],[51,3,15],[62,3,93],[72,3,171],[82,4,24],[92,4,88],[102,4,148],[112,5,27],[121,5,82],[132,6,36],[142,6,111],[151,7,1],[162,7,88],[173,7,171],[182,8,41],[192,9,34],[201,9,93],[212,10,26],[222,11,6],[231,11,84],[242,12,53],[252,13,19],[262,15,1],[272,16,51],[282,17,1],[292,17,99],[302,18,75],[312,20,1],[322,21,1],[332,22,1],[342,23,1],[352,24,21],[362,25,21],[371,26,111],[382,27,56],[392,28,51],[402,29,46],[413,31,22],[422,33,31],[431,34,24],[442,36,28],[451,37,145],[462,39,32],[472,40,41],[482,41,47],[491,43,24],[502,46,1],[513,48,18],[522,51,31],[531,55,1],[542,58,1],[553,62,1],[562,67,1],[572,72,1],[582,78,1],[591,87,1]],SURA_PAGE=[1,2,50,77,106,128,151,177,187,208,221,235,249,255,262,267,282,293,305,312,322,332,342,350,359,367,377,385,396,404,411,415,418,428,434,440,446,453,458,467,477,483,489,496,499,502,507,511,515,518,520,523,526,528,531,534,537,542,545,549,551,553,554,556,558,560,562,564,566,568,570,572,574,575,577,578,580,582,583,585,586,587,587,589,590,591,591,592,593,594,595,595,596,596,597,597,598,598,599,599,600,600,601,601,601,602,602,602,603,603,603,604,604,604];
 var JUZ = HIZB.filter(function (_, i) {
  return i % 2 === 0;
 }).map(function (row) {
  return row[0];
 });
 var IDX = window.__MUSHAF_IDX || [];
 var nm = function (i) {
  return String((IDX[i] || [""])[0])
   .replace(/^سُورَةُ\s*/, "")
   .replace(/[ً-ْٰ]/g, "");
 };
 var searchName = function (text) {
  return text
   .trim()
   .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, "")
   .replace(/[أإآٱ]/g, "ا")
   .replace(/ى/g, "ي")
   .replace(/ة/g, "ه")
   .replace(/^سوره\s+/, "")
   .replace(/\s+/g, " ");
 };
 var ayt = function (n) {
  return ar(n) + (n >= 3 && n <= 10 ? " آيات" : " آية");
 };
 var G = function (k, d) {
  try {
   var v = localStorage.getItem(k);
   return v == null ? d : v;
  } catch (e) {
   return d;
  }
 };
 var juzOf = function (p) {
  var j = 1;
  for (var i = 0; i < 30; i++) if (p >= JUZ[i]) j = i + 1;
  return j;
 };
 var page = function () {
  var v = parseInt(String(G("wird-mushaf-page", "")).replace(/\D/g, ""), 10);
  return v >= 1 && v <= TOT ? v : 0;
 };
 var meta = window.__loadMushafMeta;
 var TXT = {};
 function sura(s) {
  return TXT[s]
   ? Promise.resolve(TXT[s])
   : window.__mushafText(s).then(function (d) {
      return (TXT[s] = d);
     });
 }
 /* آيات صفحة: [[سورة، آية]...] من meta.p */
 function onPage(m, p) {
  var out = [];
  for (var s = 0; s < 114; s++) {
   var P = m.p[s];
   if (!P || P[0] > p || P[P.length - 1] < p) continue;
   for (var a = 0; a < P.length; a++) if (P[a] === p) out.push([s + 1, a + 1]);
  }
  return out;
 }
 function leafText(p) {
  return meta()
   .then(function (m) {
    var v = onPage(m, p);
    if (!v.length) return { s: 0, t: "" };
    var s = v[0][0];
    return sura(s)
     .then(function (d) {
      return {
       s: s,
       a: v[0][1],
       t: v
        .filter(function (x) {
         return x[0] === s;
        })
        .map(function (x) {
         return (d[x[1] - 1] || "") + " \uFD3F" + ar(x[1]) + "\uFD3E";
        })
        .join(" ")
      };
     })
     .catch(function () {
      return { s: s, a: v[0][1], t: "" };
     });
   })
   .catch(function () {
    return { s: 0, t: "" };
   });
 }
 window.__mushafLeaf = leafText;
 window.__mushafJuz = juzOf;
 function when(t) {
  if (!t) return "";
  var d = new Date(+t),
   n = new Date(),
   y = new Date(n);
  y.setDate(n.getDate() - 1);
  var hm = d.getHours() % 12 || 12,
   mm = String(d.getMinutes()).padStart(2, "0"),
   ap = d.getHours() < 12 ? "ص" : "م",
   tm = ar(hm + ":" + mm) + " " + ap;
  return d.toDateString() === n.toDateString()
   ? "اليوم " + tm
   : d.toDateString() === y.toDateString()
     ? "أمس " + tm
     : ar(d.getDate() + "/" + (d.getMonth() + 1));
 }
 var I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bm: '<path d="M7 3h10v18l-5-4-5 4z"/>',
  go: '<path d="M2 5Q7 3 12 7Q17 3 22 5V19Q17 17 12 21Q7 17 2 19Z M12 7V21 M17 5V12L19 10V5"/>'
 };
 var svg = function (d, c) {
  return '<svg viewBox="0 0 24 24"' + (c ? ' class="' + c + '"' : "") + ' aria-hidden="true">' + d + "</svg>";
 };
 /* سور اليوم: الجمعة الكهف، وبالليل الملك */
 function today() {
  var night = false,
   fri = new Date().getDay() === 5;
  try {
   var t = prayerDay(0).t,
    h = __nowH();
   night = h >= t.maghrib || h < t.fajr;
   fri = prayerDay(0).isFri || fri;
  } catch (e) {}
  var L = [
   [18, "يوم الجمعة"],
   [67, "قبل النوم"],
   [32, "قبل النوم"],
   [36, null]
  ];
  var hl = fri ? 18 : night ? 67 : 0;
  return {
   label: fri ? "الجمعة" : night ? "الليلة" : "",
   list: L.map(function (x) {
    return { n: x[0], sub: x[1] || ayt((IDX[x[0] - 1] || [])[2] || 0), hl: x[0] === hl };
   })
  };
 }
 function tile(n, sub, hl) {
  return (
   '<button type="button" class="mh-sc' +
   (hl ? " today" : "") +
   '" data-s="' +
   n +
   '"><span class="mh-med">' +
   ar(n) +
   "</span><span><b>" +
   nm(n - 1) +
   "</b><small>" +
   sub +
   "</small></span></button>"
  );
 }
 // Quarter starts (quran-meta, Hafs). Read the actual text and page from Wird.
 // prettier-ignore
 var QUARTERS=[[1,1],[2,26],[2,44],[2,60],[2,75],[2,92],[2,106],[2,124],[2,142],[2,158],[2,177],[2,189],[2,203],[2,219],[2,233],[2,243],[2,253],[2,263],[2,272],[2,283],[3,15],[3,33],[3,52],[3,75],[3,93],[3,113],[3,133],[3,153],[3,171],[3,186],[4,1],[4,12],[4,24],[4,36],[4,58],[4,74],[4,88],[4,100],[4,114],[4,135],[4,148],[4,163],[5,1],[5,12],[5,27],[5,41],[5,51],[5,67],[5,82],[5,97],[5,109],[6,13],[6,36],[6,59],[6,74],[6,95],[6,111],[6,127],[6,141],[6,151],[7,1],[7,31],[7,47],[7,65],[7,88],[7,117],[7,142],[7,156],[7,171],[7,189],[8,1],[8,22],[8,41],[8,61],[9,1],[9,19],[9,34],[9,46],[9,60],[9,75],[9,93],[9,111],[9,122],[10,11],[10,26],[10,53],[10,71],[10,90],[11,6],[11,24],[11,41],[11,61],[11,84],[11,108],[12,7],[12,30],[12,53],[12,77],[12,101],[13,5],[13,19],[13,35],[14,10],[14,28],[15,1],[15,50],[16,1],[16,30],[16,51],[16,75],[16,90],[16,111],[17,1],[17,23],[17,50],[17,70],[17,99],[18,17],[18,32],[18,51],[18,75],[18,99],[19,22],[19,59],[20,1],[20,55],[20,83],[20,111],[21,1],[21,29],[21,51],[21,83],[22,1],[22,19],[22,38],[22,60],[23,1],[23,36],[23,75],[24,1],[24,21],[24,35],[24,53],[25,1],[25,21],[25,53],[26,1],[26,52],[26,111],[26,181],[27,1],[27,27],[27,56],[27,82],[28,12],[28,29],[28,51],[28,76],[29,1],[29,26],[29,46],[30,1],[30,31],[30,54],[31,22],[32,11],[33,1],[33,18],[33,31],[33,51],[33,60],[34,10],[34,24],[34,46],[35,15],[35,41],[36,28],[36,60],[37,22],[37,83],[37,145],[38,21],[38,52],[39,8],[39,32],[39,53],[40,1],[40,21],[40,41],[40,66],[41,9],[41,25],[41,47],[42,13],[42,27],[42,51],[43,24],[43,57],[44,17],[45,12],[46,1],[46,21],[47,10],[47,33],[48,18],[49,1],[49,14],[50,27],[51,31],[52,24],[53,26],[54,9],[55,1],[56,1],[56,75],[57,16],[58,1],[58,14],[59,11],[60,7],[62,1],[63,4],[65,1],[66,1],[67,1],[68,1],[69,1],[70,19],[72,1],[73,20],[75,1],[76,19],[78,1],[80,1],[82,1],[84,1],[87,1],[90,1],[94,1],[100,9]];
 function chapter(m, i) {
  var n = i + 1,
   name = nm(i),
   title = "سورة " + name;
  return (
   '<div class="mh-chapter"><div class="mh-rail"><span>' +
   ar(n) +
   '</span><button type="button" data-listen="' +
   n +
   '" aria-label="استمع إلى ' +
   title +
   '">▶</button></div>' +
   '<button type="button" class="mh-sc" data-s="' +
   n +
   '"><span class="mh-script" aria-label="' +
   title +
   '">' +
   m[0] +
   "</span><small>" +
   (m[1] === "m" ? "مكية" : "مدنية") +
   "، آياتها : " +
   ar(m[2]) +
   "</small><small>الصفحة " +
   ar(SURA_PAGE[i]) +
   "</small></button></div>"
  );
 }
 function quarters() {
  return JUZ.map(function (p, j) {
   var html = '<h3 class="mh-part">الْجُزْءُ ' + ar(j + 1) + "</h3>";
   for (var k = j * 8; k < j * 8 + 8; k++) {
    var h = Math.floor(k / 4),
     r = k % 4,
     pair = QUARTERS[k];
    if (!r) html += '<h4 class="mh-hname">الْحِزْبُ ' + ar(h + 1) + "</h4>";
    html +=
     '<button type="button" class="mh-quarter" data-quarter="' +
     k +
     '" ' +
     (r ? "" : 'data-hizb="' + h + '"') +
     '><span aria-hidden="true">' +
     (r ? ["", "◔", "◑", "◕"][r] : ar(h + 1)) +
     "</span><span><b></b><small>" +
     nm(pair[0] - 1) +
     " · آية " +
     ar(pair[1]) +
     "</small></span></button>";
   }
   return html;
  }).join("");
 }
 function loadQuarters() {
  var rows = v.querySelectorAll("[data-quarter]");
  meta()
   .then(function (m) {
    rows.forEach(function (b, i) {
     var pair = QUARTERS[i],
      s = pair[0],
      a = pair[1];
     b.querySelector("small").textContent = nm(s - 1) + " · آية " + ar(a) + " · ص " + ar(m.p[s - 1][a - 1]);
    });
   })
   .catch(function () {});
  var observer = new IntersectionObserver(
   function (entries) {
    entries.forEach(function (entry) {
     if (!entry.isIntersecting) return;
     var b = entry.target,
      pair = QUARTERS[+b.dataset.quarter];
     observer.unobserve(b);
     sura(pair[0])
      .then(function (text) {
       b.querySelector("b").textContent = text[pair[1] - 1];
      })
      .catch(function () {});
    });
   },
   { rootMargin: "160px" }
  );
  rows.forEach(function (b) {
   observer.observe(b);
  });
 }

 /* السور والأحزاب والصفحات مخفية في الأول، وكل قسم بيتبني أول ما يتفتح: ده أغلب عناصر الصفحة */
 function directory() {
  var labels = { surahs: "السور", juz: "الأجزاء", hizb: "الأحزاب", pages: "الصفحات" };
  var switches = Object.keys(labels)
   .map(function (k) {
    return (
     '<button type="button" data-index="' +
     k +
     '" aria-pressed="' +
     (k === "juz") +
     '" aria-controls="mh-' +
     k +
     '">' +
     labels[k] +
     "</button>"
    );
   })
   .join("");
  return (
   '<div class="mh-directory"><div class="mh-switch" role="group" aria-label="فهرس المصحف">' +
   switches +
   "</div>" +
   '<div id="mh-surahs" hidden><div class="mh-sec"><b>كل السور</b><small data-k="matches">' +
   ar(IDX.length) +
   " سورة</small></div>" +
   '<div class="mh-grid" data-k="all">' +
   "</div></div>" +
   '<div id="mh-juz"><div class="mh-sec mh-jh"><b>الأجزاء الثلاثون</b><small>اختر جزءًا للقراءة</small></div><div class="mh-strip" role="group" aria-label="الأجزاء الثلاثون">' +
   JUZ.map(function (p, i) {
    var n = nm(HIZB[i * 2][1] - 1);
    return (
     '<button type="button" data-j="' +
     (i + 1) +
     '" aria-label="الجزء ' +
     ar(i + 1) +
     "، يبدأ في سورة " +
     n +
     "، صفحة " +
     ar(p) +
     '"><b>الْجُزْءُ ' +
     ar(i + 1) +
     '</b><small class="mh-js">الصفحة ' +
     ar(p) +
     "</small></button>"
    );
   }).join("") +
   "</div></div>" +
   '<div id="mh-hizb" hidden><div data-k="hizb-status" role="status"></div></div>' +
   '<div id="mh-pages" hidden><div class="mh-wheel" role="listbox" tabindex="0" aria-label="اختيار الصفحة"></div>' +
   '<form class="mh-pick"><input class="wds-field" aria-label="رقم الصفحة" placeholder="اكتب رقم الصفحة" inputmode="numeric" autocomplete="off">' +
   '<button type="submit" class="wds-action"></button><button type="button" class="mh-save-page"></button></form>' +
   '<div class="mh-saved-pages"></div></div></div>'
  );
 }
 function bindDirectory(input, msg) {
  var tabs = v.querySelectorAll("[data-index]");
  var tiles = [];
  function surahs() {
   if (tiles.length) return;
   var grid = v.querySelector('[data-k="all"]');
   grid.innerHTML = IDX.map(chapter).join("");
   tiles = Array.from(grid.children, function (row, i) {
    return [row, searchName(nm(i))];
   });
  }
  var selected = "juz";
  var loaded = false;
  var audio = new (window.__BgAudio || Audio)(),
   active;
  const voices = [
   ["مشاري العفاسي", "afasy", "https://server8.mp3quran.net/afs/"],
   ["محمود خليل الحصري", "Hussary", "mahmoud-husary"],
   ["محمد صديق المنشاوي", "Elminshwey", "muhammad-minshawi"],
   ["ماهر المعيقلي", "Maher_Al_Mueaqly", "maher-muaiqly"]
  ].map(([name, file, path]) => ({
   name,
   file,
   portrait: "/art/qari-" + file + (file === "Hussary" ? ".png" : ".jpg"),
   base: path.startsWith("https:") ? path : "https://cdn.mp3quran.net/audio/" + path + "/r1/"
  }));
  let voice = voices[0],
   turn = 0,
   repeat = false,
   continuous = false;
  try {
   voice = voices.find(x => x.file === localStorage.getItem("wird-surah-voice")) || voice;
  } catch (e) {}
  function stop() {
   turn++;
   audio.pause();
   audio.removeAttribute("src");
   audio.load();
   window.__wAudioFocus.release(audio);
   if (active) {
    active.textContent = "▶";
    active.setAttribute("aria-pressed", "false");
    active = null;
   }
  }
  v.addEventListener("click", function (e) {
   var b = e.target.closest("[data-listen]");
   if (!b) return;
   var same = active === b;
   stop();
   if (same) return;
   playChapter(b);
  });
  function playChapter(b) {
   active = b;
   b.textContent = "Ⅱ";
   b.setAttribute("aria-pressed", "true");
   window.__wAudioFocus.claim(audio, stop);
   presentSurah();
   if ("defaultPlaybackRate" in audio) audio.defaultPlaybackRate = audio.playbackRate;
   const token = ++turn;
   audio.src = voice.base + b.dataset.listen.padStart(3, "0") + ".mp3";
   audio.play().catch(function () {
    if (turn === token && active === b) {
     stop();
     msg.textContent = "تعذّر تشغيل التلاوة، تحقّق من الاتصال";
    }
   });
  }
  audio.onended = () => {
   if (!active) return;
   if (repeat) {
    audio.removeAttribute("src");
    playChapter(active);
   } else if (continuous && +active.dataset.listen < 114) changeChapter(1);
   else stop();
  };
  audio.onerror = function () {
   if (active) {
    stop();
    msg.textContent = "تعذّر تشغيل التلاوة، تحقّق من الاتصال";
   }
  };
  window.addEventListener("pagehide", stop);
  function presentSurah() {
   if (!active) return;
   const title = active.getAttribute("aria-label").replace(/^استمع إلى /, "");
   window.__wAudioFocus.present(audio, title, voice.name, () => window.__goTab("mushaf"), true, {
    portrait: voice.portrait,
    voice,
    voices,
    repeat,
    continuous,
    choose(item) {
     if (item === voice) return;
     voice = item;
     try {
      localStorage.setItem("wird-surah-voice", voice.file);
     } catch (e) {}
     playChapter(active);
    },
    cycle() {
     repeat = !repeat;
     presentSurah();
    },
    follow() {
     continuous = !continuous;
     presentSurah();
    },
    number: Number(active.dataset.listen),
    chapterName: n => nm(n - 1),
    selectChapter(n) {
     if (active && n !== Number(active.dataset.listen)) changeChapter(n - Number(active.dataset.listen));
    },
    queue: Array.from({ length: Math.min(4, 114 - Number(active.dataset.listen)) }, (_, i) => {
     const number = Number(active.dataset.listen) + i + 1;
     return { number, name: nm(number - 1), play: () => changeChapter(i + 1) };
    }),
    prev: +active.dataset.listen > 1 ? () => changeChapter(-1) : null,
    next: +active.dataset.listen < 114 ? () => changeChapter(1) : null
   });
  }
  function changeChapter(step) {
   const next = v.querySelector('[data-listen="' + (+active.dataset.listen + step) + '"]');
   if (!next) return;
   active.textContent = "▶";
   active.setAttribute("aria-pressed", "false");
   playChapter(next);
  }
  __wOnView(presentSurah);

  function show(key) {
   tabs.forEach(function (t) {
    var active = t.dataset.index === key;
    t.setAttribute("aria-pressed", String(active));
    v.querySelector("#mh-" + t.dataset.index).hidden = !active;
   });
   if (key === "surahs") surahs();
   if (key === "hizb" && !loaded) {
    loaded = true;
    v.querySelector("#mh-hizb").insertAdjacentHTML("beforeend", quarters());
    loadQuarters();
   }
   if (key === "pages") pages();
  }
  var wheel = v.querySelector(".mh-wheel"),
   form = v.querySelector(".mh-pick"),
   field = form.querySelector("input");
  var go = form.querySelector("button"),
   save = form.querySelector(".mh-save-page"),
   saved = v.querySelector(".mh-saved-pages");
  var keyPages = "wird-saved-pages",
   chosen = page() || 1,
   marks = [];
  try {
   var raw = JSON.parse(G(keyPages, "[]"));
   if (Array.isArray(raw))
    marks = raw.filter(function (p) {
     return Number.isInteger(p) && p >= 1 && p <= TOT;
    });
  } catch (e) {}
  function list() {
   saved.innerHTML = marks.length
    ? "<h3>صفحاتي المحفوظة</h3>" +
      marks
       .map(function (p) {
        return '<button type="button" data-page="' + p + '">صفحة ' + ar(p) + "</button>";
       })
       .join("")
    : "";
  }
  function choose(p, move) {
   if (p < 1 || p > TOT || !Number.isInteger(p)) return;
   var old = wheel.children[chosen - 1];
   if (old) old.setAttribute("aria-selected", "false");
   chosen = p;
   var el = wheel.children[p - 1];
   el.setAttribute("aria-selected", "true");
   wheel.setAttribute("aria-activedescendant", el.id);
   if (move) wheel.scrollTop = (p - 1) * el.offsetHeight;
   go.disabled = save.disabled = false;
   go.textContent = "اذهب إلى الصفحة " + ar(p);
   save.textContent = marks.includes(p) ? "إزالة الصفحة من المحفوظات" : "احفظ رقم الصفحة";
  }
  function pages() {
   if (!wheel.children.length) {
    chosen = page() || 1;
    var html = "";
    for (var i = 1; i <= TOT; i++) html += '<div role="option" id="mh-p-' + i + '">الصفحة ' + ar(i) + "</div>";
    wheel.innerHTML = html;
    list();
   }
   if (!go.disabled) choose(chosen, true);
  }
  wheel.addEventListener(
   "scroll",
   function () {
    if (!wheel.offsetHeight) return;
    var p = Math.round(wheel.scrollTop / wheel.firstElementChild.offsetHeight) + 1;
    if (p !== chosen) {
     field.value = "";
     choose(p, false);
    }
   },
   { passive: true }
  );
  wheel.onclick = function (e) {
   var b = e.target.closest("[role=option]");
   if (!b) return;
   field.value = "";
   choose(+b.id.slice(5), true);
  };
  wheel.onkeydown = function (e) {
   var next = { ArrowDown: chosen + 1, ArrowUp: chosen - 1, Home: 1, End: TOT };
   if (e.key === "Enter") {
    e.preventDefault();
    go.click();
   }
   if (Object.prototype.hasOwnProperty.call(next, e.key)) {
    e.preventDefault();
    field.value = "";
    choose(next[e.key], true);
   }
  };
  field.oninput = function () {
   var text = field.value.trim().replace(/[٠-٩]/g, function (c) {
    return String(c.charCodeAt(0) - 1632);
   });
   if (!text) {
    choose(chosen, true);
    return;
   }
   if (!/^[0-9]+$/.test(text) || +text < 1 || +text > TOT) {
    go.disabled = save.disabled = true;
    go.textContent = "أدخل رقمًا من ١ إلى ٦٠٤";
    return;
   }
   choose(+text, true);
  };
  form.onsubmit = function (e) {
   e.preventDefault();
   if (!go.disabled) __openPage(chosen, go, { side: true });
  };
  save.onclick = function () {
   var next = marks.includes(chosen)
    ? marks.filter(function (n) {
       return n !== chosen;
      })
    : [chosen].concat(marks);
   try {
    localStorage.setItem(keyPages, JSON.stringify(next));
   } catch (e) {
    msg.textContent = "تعذّر حفظ الصفحة";
    return;
   }
   marks = next;
   list();
   choose(chosen, false);
  };

  function filter() {
   var q = searchName(input.value),
    count = 0;
   if (q) surahs();
   tiles.forEach(function (row) {
    row[0].hidden = !!q && !row[1].includes(q);
    if (!row[0].hidden) count++;
   });
   put("matches", q ? ar(count) + " من " + ar(IDX.length) : ar(IDX.length) + " سورة");
   msg.textContent = q && !count ? "اضغط بحث للانتقال إلى صفحة أو آية أو البحث في النص" : "";
   v.querySelector(".mh-today").hidden = !!q;
   show(q ? "surahs" : selected);
  }
  input.addEventListener("input", filter);
  tabs.forEach(function (t) {
   t.addEventListener("click", function () {
    selected = t.dataset.index;

    input.value = "";
    filter();
   });
  });
 }
 var v,
  built = false;
 function build() {
  v = document.getElementById("mushafView");
  if (!v || built) return;
  built = true;
  v.classList.add("mh");
  v.classList.remove("container");
  v.innerHTML =
   '<div class="mh-stage">' +
   '<div class="mh-hd"><button type="button" class="mh-ic" data-a="find" aria-label="بحث في المصحف">' +
   svg(I.search) +
   '</button><h2>المصحف الشريف</h2><button type="button" class="mh-ic" data-a="bm" aria-label="آياتي المحفوظة">' +
   svg(I.bm) +
   "</button></div>" +
   '<button type="button" class="mh-book" data-a="go" aria-label="ابدأ من الفاتحة"><span class="mh-leaf r"><span class="mh-fr"></span><span class="mh-sh"><span data-k="rsh"></span></span><span class="mh-tx" data-k="rtx"></span><span class="mh-pn" data-k="rpn"></span></span><span class="mh-leaf l"><span class="mh-fr"></span><span class="mh-mark"></span><span class="mh-sh"><span data-k="lsh"></span></span><span class="mh-tx" data-k="ltx"></span><span class="mh-pn" data-k="lpn"></span></span></button>' +
   '<div class="mh-under wds-row"><div class="mh-t wds-grow"><b data-k="ut"></b><small data-k="us"></small></div><button type="button" class="mh-go wds-action" data-kind="reading" data-a="go"><span data-k="gl">أكمل</span>' +
   svg(I.go, "wds-symbol") +
   "</button></div>" +
   "</div>" +
   '<div class="mh-mini" aria-hidden="true"><div class="mh-t"><b data-k="mt"></b><small data-k="ms"></small></div><button type="button" class="mh-go" data-a="go" tabindex="-1"><span data-k="gl2">أكمل</span>' +
   svg(I.go, "wds-symbol") +
   "</button></div>" +
   '<div class="mh-jz"><div class="mh-lb"><button type="button" data-a="kh" data-k="kl"></button><span data-k="kr"></span></div><button type="button" class="mh-khc" data-a="kh"><span class="mh-khr"><b data-k="kt"></b><small data-k="ks"></small></span><span class="mh-khb" data-k="kb"></span></button>' +
   '<label class="mh-find">' +
   svg(I.search) +
   '<input type="search" enterkeyhint="go" autocomplete="off" placeholder="سورة، صفحة، ٢:٢٥٥، أو كلمة" aria-label="بحث في المصحف"></label><p class="mh-msg" aria-live="polite"></p>' +
   '<div class="mh-today"><div class="mh-sec"><b>سور اليوم</b><small data-k="tl"></small></div><div class="mh-grid" data-k="today"></div></div></div>' +
   directory();

  v.addEventListener("click", click);
  var inp = v.querySelector(".mh-find input"),
   msg = v.querySelector(".mh-msg");
  bindDirectory(inp, msg);

  inp.form ||
   inp.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    var q = inp.value.trim();
    if (!q) return;
    (window.__mvResolve ? __mvResolve(q) : Promise.resolve(null))
     .then(function (r) {
      if (inp.value.trim() !== q) return;
      if (r && r.p) {
       inp.blur();
       if (r.s && r.a)
        return window.__openAyah(r.s, r.a, inp).then(function (ok) {
         if (!ok) msg.textContent = "تعذّر فتح الآية. حاول مرة أخرى.";
        });
       __openPage(r.p, inp, { side: true });
       return;
      }
      if (r && r.err) {
       msg.textContent = r.err;
       return;
      }
      if (window.__openMushaf) window.__openMushaf(inp, q);
      else msg.textContent = "لا توجد نتائج";
     })
     .catch(function () {
      msg.textContent = "تعذّر تحميل فهرس المصحف. حاول مرة أخرى.";
     });
   });
  addEventListener("scroll", mini, { passive: true });
  draw();
 }
 function click(e) {
  var b = e.target.closest("[data-a],[data-s],[data-j],[data-quarter],[data-page]");
  if (!b || !v.contains(b)) return;
  if (b.dataset.page) {
   __openPage(+b.dataset.page, b, { side: true });
   return;
  }
  if (b.dataset.quarter !== undefined) {
   var pair = QUARTERS[+b.dataset.quarter];
   put("hizb-status", "");
   window.__openAyah(pair[0], pair[1], b).then(function (ok) {
    if (!ok && b.isConnected && !b.closest("[hidden]")) put("hizb-status", "تعذّر فتح الحزب. حاول مرة أخرى.");
   });
   return;
  }
  if (b.dataset.s) {
   window.__openSurahN(+b.dataset.s, b, { side: true });
   return;
  }
  if (b.dataset.j) {
   __openPage(JUZ[+b.dataset.j - 1], b);
   return;
  }
  var a = b.dataset.a;
  if (a === "go") __openPage(page() || 1, b);
  else if (a === "find") {
   var i = v.querySelector(".mh-find input");
   i.scrollIntoView({ block: "center", behavior: __wScrollBehavior() });
   setTimeout(function () {
    i.focus();
   }, 250);
  } else if (a === "bm") window.__openBookmarks && __openBookmarks();
  else if (a === "kh") window.__openKhatma && __openKhatma();
 }
 var drawVersion = 0,
  mq = 0;
 function mini() {
  if (mq || !v) return;
  mq = requestAnimationFrame(function () {
   mq = 0;
   var st = v.querySelector(".mh-stage");
   if (!st) return;
   var on = document.documentElement.dataset.view === "mushaf" && st.getBoundingClientRect().bottom < 70;
   v.classList.toggle("mh-scrolled", on);
  });
 }
 function put(k, t) {
  var e = v.querySelector('[data-k="' + k + '"]');
  if (e && e.textContent !== t) e.textContent = t;
 }
 function draw() {
  if (!v) return;
  var version = ++drawVersion,
   p = page(),
   start = !p,
   P = p || 1,
   R = P % 2 === 0 ? P - 1 : P,
   Lp = Math.min(TOT, R + 1);

  if (window.__webMushafPreview && document.documentElement.dataset.view === "mushaf" && !window.__WIRD_NATIVE) {
   var book = v.querySelector(".mh-book");
   book.dataset.right = String(R);
   window.__webMushafPreview(book, R, Lp);
  }
  v.querySelector(".mh-book").setAttribute("aria-label", start ? "ابدأ من الفاتحة" : "أكمل القراءة من صفحة " + ar(P));
  /* صفحة اليمين فردية واللي على الشمال بعدها، زي المصحف الحقيقي؛ العلامة على الصفحة اللي وقفت عندها */
  v.querySelector(".mh-mark").style.display = P === Lp && P !== R ? "" : "none";
  v.querySelector(".mh-leaf.r").classList.toggle("cur", P === R);
  put("rpn", ar(R));
  put("lpn", ar(Lp));
  put("lsh", "الجزء " + ar(juzOf(Lp)));
  leafText(R).then(function (x) {
   if (version !== drawVersion) return;
   put("rsh", x.s ? "سورة " + nm(x.s - 1) : "");
   __wName.surah(v.querySelector('[data-k="rsh"]'), x.s);
   put("rtx", x.t);
  });
  leafText(Lp).then(function (x) {
   if (version !== drawVersion) return;
   put("ltx", x.t);
  });
  leafText(P).then(function (x) {
   if (version !== drawVersion) return;
   var s = x.s ? nm(x.s - 1) : "";
   if (start) {
    put("ut", "ابدأ من الفاتحة");
    put("us", "صفحة ١ · الجزء ١");
    put("mt", "ابدأ من الفاتحة");
    put("ms", "صفحة ١");
   } else {
    put("ut", "أكمل من " + (s || "صفحة " + ar(P)));
    put(
     "us",
     "صفحة " +
      ar(P) +
      " · الجزء " +
      ar(juzOf(P)) +
      (when(G("wird-mushaf-at", "")) ? " · " + when(G("wird-mushaf-at", "")) : "")
    );
    put("mt", "أكمل من " + (s || "المصحف"));
    put("ms", "صفحة " + ar(P) + " · الجزء " + ar(juzOf(P)));
   }
  });
  put("gl", start ? "ابدأ" : "أكمل");
  put("gl2", start ? "ابدأ" : "أكمل");
  /* الختمة */
  var k = window.__khatma && __khatma.load(),
   strip = v.querySelectorAll(".mh-strip [data-j]");
  if (k && k.pos < TOT) {
   var pl = __khatma.plan(k),
    cj = juzOf(Math.min(TOT, k.pos + 1));
   var d = pl.d,
    prev = d === 0 ? k.sp - 1 : pl.endFor(Math.min(d, k.days - 1) - 1),
    tot = Math.max(1, pl.endFor(Math.min(d, k.days - 1)) - prev),
    rd = Math.max(0, Math.min(tot, k.pos - prev));
   put("kl", "ختمتك " + ar(pl.pct) + "٪ · الجزء " + ar(cj));
   put("kr", "وِرد اليوم " + ar(rd) + " من " + ar(tot) + " صفحة");
   strip.forEach(function (b, i) {
    var j = i + 1,
     end = j < 30 ? JUZ[j] - 1 : TOT;
    b.className = end <= k.pos ? "d" : j === cj ? "c" : "";
   });
  } else {
   put("kl", k ? "أتممت الختمة · ابدأ ختمة جديدة" : "ابدأ ختمة");
   put("kr", p ? "أنت في الجزء " + ar(juzOf(P)) : "");
   var cj2 = p ? juzOf(P) : 0;
   strip.forEach(function (b, i) {
    b.className = i + 1 === cj2 ? "c" : "";
   });
  }
  v.querySelector(".mh-lb [data-a=kh]").classList.toggle("lnk", !(k && k.pos < TOT));
  /* كارت الختمة: المدة والخطة، وبيفتح صفحة الختمة (تبدأ/تغيّر المدة/تلغي) */
  if (k && k.pos < TOT) {
   var q = __khatma.plan(k);
   put(
    "kt",
    "ختمة في " +
     ar(k.days) +
     (k.days >= 3 && k.days <= 10 ? " أيام" : " يوم") +
     " · اليوم " +
     ar(q.dayNo) +
     " من " +
     ar(k.days)
   );
   put("ks", q.ahead ? "أنجزت وِرد اليوم ✓" : "وِرد اليوم: صفحة " + ar(q.from) + " – " + ar(q.to));
   put("kb", "الخطة");
  } else if (k) {
   put("kt", "مبارك، أتممت الختمة");
   put("ks", "عدد ختماتك: " + ar(k.count || 1));
   put("kb", "ختمة جديدة");
  } else {
   put("kt", "ابدأ ختمة");
   put("ks", "اختر مدة الختمة بالأيام، ونقسّم لك وِردًا يوميًا");
   put("kb", "ابدأ");
  }
  /* سور اليوم */
  var td = today();
  put("tl", td.label);
  var g = v.querySelector('[data-k="today"]'),
   h = td.list
    .map(function (x) {
     return tile(x.n, x.sub, x.hl);
    })
    .join("");
  if (g.dataset.h !== h) {
   g.innerHTML = h;
   g.dataset.h = h;
  }
 }
 /* وقت آخر قراءة */
 addEventListener("wird-mp-page", function () {
  if (v) draw();
 });
 __wWait(
  function () {
   return document.getElementById("mushafView");
  },
  build,
  15000
 );
 __wOnView(function () {
  if (document.documentElement.dataset.view === "mushaf") {
   build();
   draw();
   mini();
  }
 });
 document.addEventListener("visibilitychange", function () {
  if (!document.hidden && v) draw();
 });
 addEventListener("wird-khatma", function () {
  if (v) draw();
 });
})();
