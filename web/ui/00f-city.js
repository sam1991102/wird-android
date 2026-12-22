/* البحث عن مدينة لمواقيت الصلاة: من قائمة المدن المحلية، وأي مدينة في العالم عبر Open-Meteo (بدون حساب).
   window.__wirdCity(done) يفتح النافذة؛ الاختيار يحفظ wird-prayer بنفس شكل «موقعي الحالي» مع pick:1 */
(function () {
 "use strict";
 var N = function (s) {
  return String(s || "")
   .replace(/[ً-ٰٟـ]/g, "")
   .replace(/[أإآٱ]/g, "ا")
   .replace(/ة/g, "ه")
   .replace(/ى/g, "ي")
   .toLowerCase()
   .trim();
 };
 var esc = function (s) {
  return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
   return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
 };
 var countryNames = new Intl.DisplayNames(["ar"], { type: "region" });
 var countryList = Object.keys(WIRD_CITY_GROUPS)
  .map(function (code) {
   return [code, countryNames.of(code)];
  })
  .sort(function (a, b) {
   return a[1].localeCompare(b[1], "ar");
  });
 var countryMethods = {
  SA: "uq",
  EG: "egypt",
  AE: "gulf",
  KW: "kuwait",
  QA: "qatar",
  TR: "turkey",
  PK: "karachi",
  US: "isna",
  CA: "isna"
 };
 function T(m) {
  try {
   toast(m);
  } catch (e) {}
 }
 function apply(c) {
  try {
   var autoCityMethod = c.method || __nearMethod(c.lat, c.lng);
   var near = P.mUser ? {} : { method: autoCityMethod };
   P = Object.assign(
    {},
    P,
    {
     city: "geo",
     name: c.name,
     lat: +(+c.lat).toFixed(4),
     lng: +(+c.lng).toFixed(4),
     tz: c.tz || P.tz,
     geoT: Date.now(),
     pick: 1,
     countryCode: c.country || null,
     autoCityMethod: autoCityMethod
    },
    near
   );
   savePrayer();
   T("تم: المواقيت حسب " + c.name + " ✓");
   return true;
  } catch (e) {
   T("تعذّر حفظ المدينة");
   return false;
  }
 }
 window.__wirdCityApply = apply;
 window.__wirdCity = function (done) {
  var o = document.createElement("div");
  o.className = "wd-sheet cp-ov";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-label", "اختيار المدينة");
  o.innerHTML =
   '<div class="wd-card cp-card"><div class="cp-h"><b>اختر مدينتك</b><button type="button" class="cp-x" data-x aria-label="إغلاق">×</button></div>' +
   '<select class="cp-q cp-country" aria-label="الدولة"><option value="">كل الدول</option>' +
   countryList
    .map(function (entry) {
     return '<option value="' + entry[0] + '">' + esc(entry[1]) + "</option>";
    })
    .join("") +
   "</select>" +
   '<input type="search" class="cp-q" placeholder="اكتب اسم مدينتك… مثال: القاهرة" autocomplete="off" enterkeyhint="search" aria-label="اسم المدينة">' +
   '<button type="button" class="cp-geo">' +
   (typeof ic === "function" ? ic("pin") : "") +
   ' <span>استخدم موقعي الحالي</span></button><ul class="cp-l" role="listbox"></ul><p class="cp-s" aria-live="polite"></p></div>';
  document.body.appendChild(o);
  var q = o.querySelector("input.cp-q"),
   L = o.querySelector(".cp-l"),
   S = o.querySelector(".cp-s"),
   country = o.querySelector(".cp-country"),
   request,
   tm = 0,
   rows = [];
  function close() {
   if (!o.isConnected) return;
   clearTimeout(tm);
   request?.abort();
   o.remove();
   done && done();
  }
  o.querySelector(".cp-x").onclick = close;
  o.addEventListener("click", function (e) {
   if (e.target === o) close();
  });
  o.addEventListener("keydown", function (e) {
   if (e.key === "Escape") close();
  });
  o.querySelector(".cp-geo").onclick = function () {
   var b = this;
   b.lastChild.textContent = "جارٍ تحديد موقعك…";
   __wirdGeo(false).then(function (ok) {
    if (ok) close();
    else {
     b.lastChild.textContent = "استخدم موقعي الحالي";
     S.textContent = "تعذّر تحديد موقعك — اكتب اسم مدينتك فوق";
    }
   });
  };
  function draw() {
   L.innerHTML = rows
    .map(function (r, i) {
     return (
      '<li><button type="button" role="option" data-i="' +
      i +
      '"><b>' +
      esc(r.name) +
      "</b><small>" +
      esc(r.sub || "") +
      "</small></button></li>"
     );
    })
    .join("");
  }
  L.addEventListener("click", function (e) {
   var b = e.target.closest("[data-i]");
   if (!b) return;
   if (apply(rows[+b.dataset.i])) close();
  });
  function local(v, code) {
   var term = N(v);
   var groups = code ? [[code, countryNames.of(code)]] : countryList;
   return groups.flatMap(function (entry) {
    var key = entry[0],
     label = entry[1];
    var matches = WIRD_CITY_GROUPS[key].filter(function (c) {
     return !term || N(c[0]).includes(term) || N(c[1]).includes(term) || N(label).includes(term);
    });
    if (!code && !term) matches = matches.slice(0, 1);
    return matches.map(function (c) {
     return {
      name: c[0],
      sub: label,
      lat: c[2],
      lng: c[3],
      tz: c[4],
      method: countryMethods[key] || c[5] || "mwl",
      country: key
     };
    });
   });
  }
  function showLocal() {
   clearTimeout(tm);
   request?.abort();
   rows = local(q.value, country.value);
   draw();
   L.scrollTop = 0;
   S.textContent = rows.length ? "" : "لا توجد نتائج في المدن المحفوظة";
  }
  async function searchOnline() {
   var v = q.value.trim(),
    code = country.value;
   if (v.length < 2) return;
   var controller = new AbortController();
   request = controller;
   if (!rows.length) S.textContent = "جارٍ البحث…";
   var params = new URLSearchParams({ count: "15", language: "ar", format: "json", name: v });
   if (code) params.set("countryCode", code);
   try {
    var response = await fetch("https://geocoding-api.open-meteo.com/v1/search?" + params, {
     signal: controller.signal
    });
    if (!response.ok) throw Error("Geocoding failed");
    var result = await response.json();
    if (controller.signal.aborted) return;
    (result.results || []).forEach(function (x) {
     if (
      !x.name ||
      !x.timezone ||
      !Number.isFinite(x.latitude) ||
      !Number.isFinite(x.longitude) ||
      (code && x.country_code !== code)
     )
      return;
     if (
      rows.some(function (r) {
       return (
        r.country === x.country_code &&
        Math.hypot(r.lat - x.latitude, (r.lng - x.longitude) * Math.cos((x.latitude * Math.PI) / 180)) < 0.14
       );
      })
     )
      return;
     rows.push({
      name: x.name,
      sub: [x.admin1, x.country].filter(Boolean).join("، "),
      lat: x.latitude,
      lng: x.longitude,
      tz: x.timezone,
      method: countryMethods[x.country_code] || "mwl",
      country: x.country_code
     });
    });
    draw();
    S.textContent = rows.length ? "" : "لا توجد نتائج — جرّب الاسم بالإنجليزية";
   } catch (e) {
    if (!controller.signal.aborted && !rows.length) S.textContent = "البحث عن مدن إضافية يحتاج إلى اتصال بالإنترنت";
   }
  }
  function change() {
   showLocal();
   tm = setTimeout(searchOnline, 300);
  }
  q.addEventListener("input", change);
  country.addEventListener("change", function () {
   q.value = "";
   showLocal();
  });
  showLocal();
  return o;
 };
})();
