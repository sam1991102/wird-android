(function () {
 /* تحديث تطبيق الأندرويد: التطبيق شايل ملفات الموقع جواه، فالتحديث بييجي مع APK جديد مش من الموقع.
  نسخة التحميل المباشر بتحدّث نفسها: كل ما التطبيق يتفتح نقارن رقم النسخة المتثبتة بآخر إصدار رسمي، ولو فيه أحدث
  بينزل في الخلفية (واي فاي، أو بيانات الجوال لو المستخدم وافق) ويتثبّت بعد الخروج من التطبيق. الشغل الفعلي في
  android/app/src/direct (WirdUpdate). نسخة جوجل بلاي مفيهاش الإضافة دي، والمتجر هو اللي بيحدّثها. */
 var C = window.Capacitor;
 if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
 var U = C.isPluginAvailable && C.isPluginAvailable("WirdUpdate") ? C.Plugins.WirdUpdate : null,
  REPO = "sam1991102/wird-android",
  APK = "https://github.com/" + REPO + "/releases/latest/download/wird.apk",
  STORE = "https://play.google.com/store/apps/details?id=dev.pages.wird_azkar.app",
  KEY = "wird-upd",
  REQUIRED_KEY = "wird-apk-min-required",
  FRESH = 3 * 36e5,
  AWAY = 30 * 6e4;
 var T = function (m) {
   typeof toast === "function" && toast(m);
  },
  ar = function (n) {
   return String(n).replace(/\d/g, function (d) {
    return "٠١٢٣٤٥٦٧٨٩"[+d];
   });
  };
 /* رقم النسخة المتثبتة من ملفات التطبيق نفسه (SiteProxy بيخدمها من الجهاز دايمًا). فشل القراءة = «مش معروف»، مش «آخر نسخة» */
 var mine = function () {
  return fetch("/app-version.json", { cache: "no-store" })
   .then(function (r) {
    if (!r.ok) throw 0;
    return r.json();
   })
   .then(function (j) {
    var c = +j.code || 0;
    if (!c) throw 0;
    return { code: c, rel: +j.rel || 0 };
   })
   .catch(function () {
    return { code: 0, rel: 0, unknown: true };
   });
 };
 var nm = function (v) {
  return v.rel ? "إصدار " + ar(v.rel) : "نسخة تجريبية " + ar(v.code);
 };
 /* بيانات آخر إصدار: {code, rel, tag, size, sha256, minCode}. من ملف صغير جنب الـAPK، ولو مش موجود من GitHub API */
 var clean = function (j) {
  var v = {
   code: +j.code || 0,
   rel: j.rel || 0,
   tag: String(j.tag || ""),
   size: +j.size || 0,
   sha256: String(j.sha256 || ""),
   minCode: +j.minCode || 0
  };
  if (!v.code || !v.size || !/^[0-9a-f]{64}$/.test(v.sha256) || !/^v\d+-b\d+$/.test(v.tag)) throw 0;
  return v;
 };
 var fromApi = function () {
  return fetch("https://api.github.com/repos/" + REPO + "/releases/latest", {
   cache: "no-store",
   headers: { Accept: "application/vnd.github+json" }
  })
   .then(function (r) {
    if (!r.ok) throw 0;
    return r.json();
   })
   .then(function (j) {
    var m = String(j.tag_name).match(/^v(\d+)-b(\d+)$/),
     required = String(j.body || "").match(/^\s*wird-min-app-code\s*:\s*(\d+)\s*$/im),
     name = String(j.name || "").match(/إصدار\s+(\d+\.\d+)$/),
     file = (j.assets || []).find(function (x) {
      return x.name === "wird.apk";
     });
    if (!m || !file) throw 0;
    return clean({
     code: m[2],
     rel: name && name[1].split(".")[0] === m[1] ? name[1] : +m[1],
     tag: j.tag_name,
     size: file.size,
     sha256: String(file.digest || "").replace("sha256:", ""),
     minCode: required ? required[1] : 0
    });
   });
 };
 var saved = function () {
  try {
   var j = JSON.parse(localStorage.getItem(KEY) || "null");
   return j ? { v: clean(j), at: +j.at || 0 } : null;
  } catch (e) {
   return null;
  }
 };
 /* بنسأل كل كام ساعة، والتذكير نفسه بيظهر كل فتحة من المتسجّل */
 var latest = function (force) {
  var s = saved(),
   age = s ? Date.now() - s.at : Infinity;
  if (!force && s && age >= 0 && age < FRESH) return Promise.resolve(s.v);
  return U.latest()
   .then(clean)
   .catch(fromApi)
   .then(function (v) {
    try {
     localStorage.setItem(KEY, JSON.stringify(Object.assign({ at: Date.now() }, v)));
    } catch (e) {}
    return v;
   })
   .catch(function () {
    return s ? s.v : null;
   });
 };
 function requiredUpdate(n) {
  if (document.querySelector(".app-required-update")) return;
  var s = document.createElement("div");
  s.className = "wd-sheet app-required-update";
  s.setAttribute("role", "alertdialog");
  s.setAttribute("aria-modal", "true");
  s.setAttribute("aria-labelledby", "appUpdateTitle");
  s.innerHTML =
   '<div class="wd-card"><div class="wd-word" id="appUpdateTitle">التحديث مطلوب لبعض الخدمات</div><p class="wd-meta">إصدار وِرد الحالي يحتاج تحديثًا للتوافق مع الخدمات المتصلة. يظل المصحف والأذكار المحفوظة متاحين دون إنترنت، وقد تتأثر الخدمات المتصلة حتى التحديث.</p><div class="wd-act"><button type="button" class="btn app-update-now">حدّث التطبيق</button><button type="button" class="btn btn-ghost app-update-offline">متابعة بالمحتوى المتاح</button></div></div>';
  s.querySelector(".app-update-now").onclick = function () {
   if (!U) return void (location.href = STORE);
   s.remove();
   hidden = false;
   pull(n, true);
  };
  s.querySelector(".app-update-offline").onclick = function () {
   s.remove();
  };
  document.body.appendChild(s);
 }
 /* ── بطاقة التحديث ── */
 var hidden = false, // «لاحقًا» لحد الفتحة الجاية بس
  wants = false, // ضغط «ثبّت» ولسه ناقص إذن أندرويد
  putting = false,
  timer = 0,
  now = null;
 var mb = function (n) {
  return ar(Math.max(1, Math.round(n / 1048576))) + " ميجابايت";
 };
 function drop() {
  clearTimeout(timer);
  var b = document.querySelector(".app-upd");
  if (b) b.remove();
 }
 /* [النص، الزرار، شغله] لكل حالة */
 function face(n, s) {
  if (putting || s.phase === "installing") return ["جارٍ التثبيت. سيُغلق وِرد لحظات، ثم افتحه من جديد"];
  if (s.phase === "ready") {
   if (!s.allowed) return ["التحديث جاهز. اسمح لوِرد بتثبيت تحديثاته، مرة واحدة فقط", "السماح والتثبيت", put];
   return [
    s.silent ? "جاهز، ويُثبَّت وحده بعد خروجك من التطبيق" : "جاهز للتثبيت، وبياناتك محفوظة كما هي",
    "ثبّت الآن",
    put
   ];
  }
  if (s.phase === "downloading") {
   if (!s.allowed) return ["ينزل في الخلفية. اسمح بالتثبيت ليكتمل التحديث وحده", "السماح", allow];
   return ["ينزل في الخلفية · " + ar(s.pct) + "٪"];
  }
  if (s.phase === "waiting")
   return s.metered
    ? ["ينزل وحده عند الاتصال بالواي فاي (" + mb(n.size) + ")", "نزّله الآن", again]
    : ["في انتظار الاتصال بالإنترنت"];
  if (s.phase === "failed")
   return s.error === "space"
    ? ["المساحة لا تكفي. وفّر نحو " + mb(n.size * 2.5) + " ثم أعد المحاولة", "إعادة المحاولة", again]
    : ["تعذّر إكمال التحديث", "إعادة المحاولة", again];
  return ["حجمه " + mb(n.size), "حدّث الآن", again];
 }
 function draw(n, s) {
  clearTimeout(timer);
  if (hidden || document.querySelector(".app-required-update")) return drop();
  now = n;
  var f = face(n, s),
   b = document.querySelector(".app-upd"),
   busy = putting || s.phase === "installing",
   key = f[0].replace(/[٠-٩]+٪/, "") + (f[1] || "");
  if (!b) {
   b = document.createElement("section");
   b.className = "app-upd";
   b.setAttribute("aria-label", "تحديث التطبيق");
   document.body.appendChild(b);
  }
  if (b.dataset.key !== key) {
   b.dataset.key = key;
   b.innerHTML =
    '<img src="/icon-192.png" alt="" width="44" height="44"><div class="au-tx"><b></b><p role="status"></p></div>' +
    (busy ? "" : '<button type="button" class="upd-x" aria-label="لاحقًا">×</button>') +
    (f[1] ? '<button type="button" class="btn btn-sm au-go"></button>' : "") +
    (s.phase === "downloading" ? '<progress class="au-bar" max="100" aria-label="تقدّم التنزيل"></progress>' : "");
   b.querySelector("b").textContent = "تحديث وِرد" + (n.rel ? " " + ar(n.rel) : "");
   var x = b.querySelector(".upd-x"),
    go = b.querySelector(".au-go");
   if (x)
    x.onclick = function () {
     hidden = true;
     drop();
    };
   if (go) {
    go.textContent = f[1];
    go.onclick = function () {
     go.disabled = true;
     f[2](n);
    };
   }
  }
  b.querySelector("p").textContent = f[0];
  var g = b.querySelector("progress");
  if (g) g.value = s.pct;
  if (s.phase === "downloading" || s.phase === "waiting") timer = setTimeout(look, s.phase === "waiting" ? 8000 : 1500);
 }
 function look() {
  if (!now || hidden || document.hidden) return;
  U.state().then(function (s) {
   draw(now, s);
  });
 }
 function pull(n, metered) {
  return U.download({ tag: n.tag, code: n.code, size: n.size, sha256: n.sha256, metered: metered }).then(
   function (s) {
    draw(n, s);
    return s;
   },
   function (e) {
    /* مدير التنزيلات مقفول على الجهاز: آخر حل هو المتصفح، وبضغطة من المستخدم بس */
    if (metered && e && e.message === "manager") location.href = APK;
    else draw(n, { phase: "failed", error: "" });
   }
  );
 }
 function again(n) {
  pull(n, true);
 }
 function allow() {
  U.allow().catch(function () {
   T("افتح إعدادات الجهاز، ثم اسمح لوِرد بتثبيت التطبيقات");
  });
 }
 function put(n) {
  U.state().then(function (s) {
   if (!s.allowed) {
    wants = true;
    draw(n, s);
    return allow();
   }
   wants = false;
   putting = true;
   draw(n, s);
   U.install().then(
    function (r) {
     if (!r.refused) return; /* النتيجة بتيجي من حدث change، أو التطبيق بيتقفل ويتحدّث */
     putting = false;
     if (r.refused === "space") draw(n, Object.assign({}, r, { phase: "failed", error: "space" }));
     else if (r.refused === "corrupt" || r.refused === "missing") pull(n, false);
     else draw(n, Object.assign({}, r, { phase: "failed", error: "" }));
    },
    function () {
     putting = false;
     look();
    }
   );
  });
 }
 async function check(loud) {
  var r = await Promise.all([mine(), latest(loud)]),
   m = r[0],
   n = r[1];
  if (!n) {
   loud && T("تعذّر التحقق، تأكد من الاتصال بالإنترنت");
   return;
  }
  if (m.unknown) {
   loud && T("تعذّر قراءة رقم النسخة المثبتة");
   return;
  }
  if (n.code <= m.code) {
   drop();
   try {
    localStorage.removeItem(REQUIRED_KEY);
   } catch (e) {}
   loud && T("أنت على أحدث نسخة (" + nm(m) + ")");
   return;
  }
  if (loud) hidden = false;
  if (n.minCode > m.code) {
   try {
    localStorage.setItem(REQUIRED_KEY, String(n.minCode));
   } catch (e) {}
   requiredUpdate(n);
  }
  var s = await U.state();
  /* إصدار أحدث من اللي نازل، أو لسه ما بدأش: ننزّله على الواي فاي من غير ما نستهلك باقة حد */
  if (s.target !== n.code || s.phase === "idle" || (s.phase === "failed" && s.error !== "space")) await pull(n, false);
  else draw(n, s);
 }
 /* القائمة الجانبية وزرار الإعدادات بيستخدموا نفس الفحص */
 window.__wirdCheck = function () {
  if (!U) return void (location.href = STORE);
  T("جارٍ التحقق من التحديث…");
  check(true).catch(function () {});
 };
 document.addEventListener(
  "click",
  function (e) {
   var b = e.target.closest && e.target.closest("#updChk");
   if (!b) return;
   e.preventDefault();
   e.stopImmediatePropagation();
   window.__wirdCheck();
  },
  true
 );
 if (!U) return;
 var quiet = function () {
  check(false).catch(function () {});
 };
 U.addListener("change", function () {
  if (!now) return;
  U.state().then(function (s) {
   putting = false;
   if (wants && s.allowed && s.phase === "ready") return put(now);
   draw(now, s);
  });
 });
 /* كل فتحة للتطبيق، وكل رجعة ليه بعد غياب */
 var left = 0;
 document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
   left = Date.now();
   return;
  }
  if (left && Date.now() - left > AWAY) {
   hidden = false;
   quiet();
  } else look();
 });
 setTimeout(quiet, 4000);
 window.addEventListener("online", quiet);
})();
