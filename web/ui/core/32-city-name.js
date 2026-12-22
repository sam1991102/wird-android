(function () {
 /* اسم المدينة الحقيقي بدل «موقعي الحالي»: بيتنفّذ لما الموقع يتغيّر (حدث wird-prayer) أو التطبيق يرجع */
 function km(a, b, c, d) {
  var r = Math.PI / 180,
   x = Math.sin(((c - a) * r) / 2),
   y = Math.sin(((d - b) * r) / 2);
  return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a * r) * Math.cos(c * r) * y * y));
 }
 var busy = 0;
 function set(n, k) {
  P.name = n;
  P.geoKey = k;
  try {
   savePrayer();
  } catch (e) {}
 }
 function fix() {
  try {
   if (busy || typeof P === "undefined" || P.pick || P.city !== "geo" || P.lat == null) return;
   var k = (+P.lat).toFixed(2) + "," + (+P.lng).toFixed(2);
   if (P.geoKey === k && P.name && P.name !== "موقعي الحالي") return;
   var best = null,
    bd = 1e9;
   (typeof CITIES !== "undefined" ? CITIES : []).forEach(function (c) {
    var d = km(+P.lat, +P.lng, c[2], c[3]);
    if (d < bd) {
     bd = d;
     best = c;
    }
   });
   if (best && bd < 35) return set(best[1], k);
   if (!navigator.onLine) return;
   busy = 1;
   fetch(
    "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" +
     (+P.lat).toFixed(1) +
     "&longitude=" +
     (+P.lng).toFixed(1) +
     "&localityLanguage=ar"
   )
    .then(function (r) {
     return r.json();
    })
    .then(function (j) {
     if (P.pick || k !== (+P.lat).toFixed(2) + "," + (+P.lng).toFixed(2)) return;
     var n = j.city || j.locality || j.principalSubdivision;
     if (n) set(n, k);
     else P.geoKey = k;
    })
    .catch(function () {})
    .then(function () {
     busy = 0;
    });
  } catch (e) {}
 }
 fix();
 addEventListener("wird-prayer", fix);
 document.addEventListener("visibilitychange", function () {
  if (!document.hidden) fix();
 });
})();
