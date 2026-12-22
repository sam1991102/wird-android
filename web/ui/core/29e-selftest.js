(function () {
 /* صفحة الاختبار التلقائي /test و __wirdSelfTest */
 var ar = __ar;
 /* ---------- ٤) صفحة الاختبار التلقائي /test ---------- */
 var ERR = window.__wirdErrors || (window.__wirdErrors = []);
 addEventListener("error", function (e) {
  ERR.push(String(e.message || e));
 });
 addEventListener("unhandledrejection", function (e) {
  ERR.push("promise: " + String(e.reason));
 });
 async function selfTest() {
  window.__wirdTesting = 1;
  try {
   return await runTest();
  } finally {
   window.__wirdTesting = 0;
  }
 }
 async function runTest() {
  var out = [];
  function ok(n, c, d) {
   out.push({ n: n, ok: !!c, d: d || "" });
  }
  var G = [
   "openFocus",
   "closeFocus",
   "renderFocus",
   "catItems",
   "catPct",
   "catName",
   "prayerDay",
   "fmtT",
   "__openTools",
   "__openHajj",
   "__openRuqya",
   "__openNames",
   "__openSettings",
   "__openDrawer",
   "__shareImg",
   "__hijriEvents"
  ];
  var TY = {
   openFocus: typeof openFocus,
   closeFocus: typeof closeFocus,
   renderFocus: typeof renderFocus,
   catItems: typeof catItems,
   catPct: typeof catPct,
   catName: typeof catName,
   prayerDay: typeof prayerDay,
   fmtT: typeof fmtT
  };
  var gm = G.filter(function (g) {
   return (TY[g] || typeof window[g]) !== "function";
  });
  ok("الدوال الأساسية موجودة (" + ar(G.length) + ")", !gm.length, gm.join("، "));
  try {
   ok("الأذكار محمّلة", adhkar.length > 150, ar(adhkar.length) + " ذكر");
   var bad = adhkar.filter(function (a) {
    return !a.text || !a.source || !(a.repeat > 0);
   });
   ok(
    "كل ذكر له نص ومصدر وعدد",
    !bad.length,
    bad
     .slice(0, 5)
     .map(function (a) {
      return a.id;
     })
     .join("، ")
   );
  } catch (e) {
   ok("الأذكار محمّلة", false, e.message);
  }
  var cats = [];
  try {
   cats = categories
    .map(function (c) {
     return c.id;
    })
    .filter(function (c) {
     return c !== "all" && c !== "mine";
    });
  } catch (e) {}
  var ce = [];
  cats.forEach(function (c) {
   try {
    if (!catItems(c).length) ce.push(c + " فاضي");
    openFocus(c);
    if (document.getElementById("focus").hidden) ce.push(c + " لم يُفتح");
    closeFocus(true);
   } catch (e) {
    ce.push(c + ": " + e.message);
   }
  });
  ok("كل الأقسام تفتح في القراءة المتتابعة", !ce.length, ce.length ? ce.join("، ") : ar(cats.length) + " قسم");
  try {
   var d = prayerDay(0).t;
   var seq = [d.fajr, d.sunrise, d.dhuhr, d.asr, d.maghrib, d.isha];
   var inc = seq.every(function (v, i) {
    return isFinite(v) && (i === 0 || v > seq[i - 1]);
   });
   ok(
    "مواقيت اليوم مرتّبة ومنطقية",
    inc,
    ["fajr", "dhuhr", "maghrib"]
     .map(function (k) {
      return fmtT(d[k]);
     })
     .join(" • ")
   );
  } catch (e) {
   ok("مواقيت اليوم", false, e.message);
  }
  var pe = [];
  ["streak", "challenge", "summary", "mood", "plan", "sleep", "imsak", "mosque", "zakat", "qada", "rahim"].forEach(
   function (t) {
    try {
     __openTools();
     var b = document.querySelector('#tools [data-t="' + t + '"]');
     b.click();
     var p = document.querySelector(".tl-page:not(#selfTest)");
     if (!p || p.id === "tools") pe.push(t);
    } catch (e) {
     pe.push(t + ": " + e.message);
    }
   }
  );
  document.querySelectorAll(".tl-page:not(#selfTest)").forEach(function (p) {
   p.remove();
  });
  ok("أدوات المسلم الـ١١ تفتح", !pe.length, pe.join("، "));
  ["__openHajj", "__openRuqya", "__openNames"].forEach(function (g) {
   try {
    window[g]();
    var p = document.querySelector(".wp-page:not(.tl-page),.nm-sheet");
    ok(
     "صفحة " + { __openHajj: "الحج والعمرة", __openRuqya: "الرقية", __openNames: "الأسماء الحسنى" }[g] + " تفتح",
     !!p
    );
    document.querySelectorAll(".wp-page:not(#selfTest),.nm-sheet").forEach(function (x) {
     x.remove();
    });
   } catch (e) {
    ok("صفحة " + g, false, e.message);
   }
  });
  try {
   var ev = __hijriEvents(7) || [];
   ok("التذكيرات المجدولة تتولّد", Array.isArray(ev), ar(ev.length) + " تذكير خلال ٧ أيام");
  } catch (e) {
   ok("التذكيرات", false, e.message);
  }
  var ids = {};
  document.querySelectorAll("[id]").forEach(function (e) {
   ids[e.id] = (ids[e.id] || 0) + 1;
  });
  var dup = Object.keys(ids).filter(function (k) {
   return ids[k] > 1;
  });
  ok("لا توجد عناصر مكررة الاسم", !dup.length, dup.join("، "));
  var A = [
   "/",
   "/styles.css",
   "/app.js",
   "/ui.js",
   "/ui2.js",
   "/ui3.js",
   "/data.js",
   "/quran.js",
   "/sw.js",
   "/manifest.webmanifest",
   "/gulzar.woff2",
   "/og/site.jpg",
   "/badge-96.png",
   "/icon-512.png",
   "/logo-word.png",
   "/privacy",
   "/tools",
   "/ruqya",
   "/names",
   "/sitemap.xml",
   "/robots.txt",
   "/.well-known/assetlinks.json"
  ];
  var fa = [];
  await Promise.all(
   A.map(function (u) {
    return fetch(u, { cache: "no-store" })
     .then(function (r) {
      if (r.status !== 200) fa.push(u + " (" + r.status + ")");
     })
     .catch(function () {
      fa.push(u + " (لا اتصال)");
     });
   })
  );
  ok("كل الملفات والروابط المهمة تعمل", !fa.length, fa.length ? fa.join("، ") : ar(A.length) + " رابط");
  try {
   var reg = await navigator.serviceWorker.getRegistration();
   ok("العمل بدون إنترنت مفعّل", !!(reg && reg.active), (await caches.keys()).join("، "));
  } catch (e) {
   ok("العمل بدون إنترنت", false, e.message);
  }
  ok(
   "مساحة الحفظ شغّالة",
   (function () {
    try {
     localStorage.setItem("__t", "1");
     localStorage.removeItem("__t");
     return true;
    } catch (e) {
     return false;
    }
   })()
  );
  ok("مافيش أخطاء برمجية من وقت الفتح", !ERR.length, ERR.slice(0, 5).join(" | "));
  var W = window.__wirdWarnings;
  ok("تنبيهات اتعامل معاها التطبيق (للمعلومة): " + ar(W.length), true, W.slice(-5).join(" | "));
  try {
   var OKF = /^(Tajawal|Plex Arabic|Amiri|Amiri Quran|WirdNast|qcf\d+)$/,
    bf = {};
   document.querySelectorAll("body *").forEach(function (e) {
    if (!e.getClientRects().length) return;
    if (
     ![].some.call(e.childNodes, function (n) {
      return n.nodeType === 3 && n.textContent.trim();
     })
    )
     return;
    var f = getComputedStyle(e).fontFamily.split(",")[0].replace(/"/g, "").trim();
    if (!OKF.test(f)) bf[f] = (bf[f] || 0) + 1;
   });
   var bk = Object.keys(bf);
   ok(
    "كل النصوص بخطوط التطبيق الأربعة",
    !bk.length,
    bk
     .map(function (k) {
      return k + " (" + ar(bf[k]) + ")";
     })
     .join("، ")
   );
  } catch (e) {}
  try {
   var dm = [];
   [].forEach.call(document.styleSheets, function (s) {
    try {
     [].forEach.call(s.cssRules, function r(x) {
      if (x.cssRules && !x.selectorText) {
       [].forEach.call(x.cssRules, r);
       return;
      }
      /* الاختصار font:…var(--font-…) بيسيب font-family فاضي في CSSOM — ده من متغيّرات التصميم برضه */ /* شاشة البداية (#wSplash) بتترسم قبل ما ملف التصميم يتحمّل، فليها خطوطها المضمّنة عن قصد */ if (
       x.selectorText &&
       !/^#wSplash/.test(x.selectorText) &&
       x.style &&
       x.style.fontFamily &&
       !/var\(--font|inherit|unset|initial/.test(x.style.fontFamily)
      )
       dm.push(x.selectorText);
     });
    } catch (e) {}
   });
   ok("الخطوط كلها من متغيّرات التصميم", !dm.length, ar(dm.length) + " قاعدة خارج النظام");
  } catch (e) {}
  try {
   var lat = [];
   document.querySelectorAll("main *,.wp-page *").forEach(function (e) {
    if (!e.getClientRects().length || e.closest("input,svg,[dir=ltr],.ltr")) return;
    [].forEach.call(e.childNodes, function (n) {
     if (n.nodeType === 3 && /[0-9]/.test(n.textContent) && /[؀-ۿ]/.test(n.textContent))
      lat.push(n.textContent.trim().slice(0, 20));
    });
   });
   ok("الأرقام عربية في النصوص", !lat.length, lat.slice(0, 4).join(" | "));
  } catch (e) {}
  document.documentElement.classList.toggle("wp-open", !!document.querySelector(".wp-page"));
  return out;
 }
 window.__wirdSelfTest = selfTest;
 async function testPage() {
  var p = document.createElement("div");
  p.className = "wp-page tl-page";
  p.id = "selfTest";
  p.innerHTML =
   '<header class="wp-h"><button type="button" class="wp-back" aria-label="رجوع">→</button><div><h1>فحص وِرد</h1><p>جارٍ الفحص…</p></div></header><div class="wp-body"></div>';
  document.body.appendChild(p);
  document.documentElement.classList.add("wp-open");
  p.querySelector(".wp-back").onclick = function () {
   location.href = "/";
  };
  var r = await selfTest();
  var bad = r.filter(function (x) {
   return !x.ok;
  }).length;
  p.querySelector(".wp-h p").textContent = bad
   ? "فيه " + ar(bad) + " مشكلة من " + ar(r.length) + " فحص"
   : "كل الفحوصات سليمة (" + ar(r.length) + ")";
  p.querySelector(".wp-body").innerHTML =
   '<section class="wp-card st-res">' +
   r
    .map(function (x) {
     return (
      '<div class="st-r' +
      (x.ok ? "" : " bad") +
      '"><i>' +
      (x.ok ? "✓" : "✗") +
      "</i><span><b>" +
      x.n +
      "</b>" +
      (x.d ? "<small>" + String(x.d).replace(/[<>&]/g, "") + "</small>" : "") +
      "</span></div>"
     );
    })
    .join("") +
   '</section><p class="wp-note">' +
   new Date().toLocaleString("ar-EG") +
   "</p>";
 }
 if (location.pathname.replace(/^\/|\/$/g, "") === "test") setTimeout(testPage, 2500);
})();
