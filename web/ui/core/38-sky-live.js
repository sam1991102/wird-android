(function () {
 /* ===== كارت اليوم: سما حيّة + الجو الفعلي =====
 ١) لون السما: نقاط ثابتة على مواعيد الصلاة في مدينة المستخدم (الفجر، الشروق، الضحى، الظهر، العصر، قبيل المغرب، المغرب، الشفق، العشاء)،
    واللون بيتدرّج بينهم حسب الوقت الحالي — فالسما بتتغيّر مع النهار بالتدريج زي الحقيقة.
 ٢) الجو (Open-Meteo، مجاني ومن غير حساب): درجة الحرارة وحالة الجو، بإحداثيات مقرّبة لرقم عشري واحد، ومحفوظة ٣٠ دقيقة.
    من غير نت: السما بتشتغل بالوقت بس والشارة بتختفي. الستايل في css/17-sky-live.css */
 var ar = __ar;
 /* [أعلى، وسط، أسفل، توهّج] لكل نقطة */
 /* ألوان مأخوذة من صور سما حقيقية: الأزرق بيفضل لحد الغروب، والبرتقالي عند الأفق بس، والبنفسجي بعد ما الشمس تغيب */
 /* [أعلى، وسط، أسفل، توهّج، كثبان بعيدة، كثبان قريبة] — الكثبان بتاخد لون النور: رملي بالنهار، دافي وقت الغروب، كحلي بالليل */
 var K = {
  night: ["#04060f", "#0a1230", "#16244a", "rgba(190,205,255,.08)", "#0b1230", "#060914"],
  fajr: ["#0b1230", "#23305e", "#5d5a86", "rgba(255,170,130,.22)", "#1d1d3a", "#121228"],
  dawn: ["#1d3566", "#5d6f9e", "#e9a46f", "rgba(255,180,120,.45)", "#4a3a48", "#2e2433"],
  sunrise: ["#2f5e9e", "#7fa3cf", "#f6c48f", "rgba(255,210,150,.55)", "#b98c62", "#8f6743"],
  morning: ["#2b6cb6", "#5a9ad8", "#a6cdee", "rgba(255,250,225,.35)", "#cfa676", "#ac8150"],
  noon: ["#1d64b8", "#3a87d6", "#8cc0ec", "rgba(255,255,235,.35)", "#d1aa78", "#b08552"],
  asr: ["#2463aa", "#4f8bc8", "#b8d3e6", "rgba(255,235,190,.35)", "#c99a64", "#a57444"],
  golden: ["#2a5c9c", "#6e95c0", "#f0c38e", "rgba(255,200,120,.55)", "#b07a4e", "#86583a"],
  maghrib: ["#22396e", "#8a6f9a", "#f08a52", "rgba(255,150,80,.60)", "#7a4a3c", "#4f2f2a"],
  dusk: ["#141d44", "#3d3566", "#a45a5c", "rgba(220,120,110,.25)", "#2c2238", "#1b1626"],
  isha: ["#0a1030", "#141f45", "#2a325e", "rgba(190,200,255,.10)", "#141a33", "#0b0f22"]
 };
 /* سما العشا الثابتة لركن الأطفال (سماء النجوم): نفس ألوان كارت اليوم */
 window.__skyIsha = K.isha;
 function hex(c) {
  var m = c.match(/[\d.]+/g);
  if (c[0] === "#") return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1];
  return m.map(Number);
 }
 function mix(a, b, f) {
  var x = hex(a),
   y = hex(b);
  if (a[0] === "#" && b[0] === "#")
   return (
    "#" +
    [0, 1, 2]
     .map(function (i) {
      return ("0" + Math.round(x[i] + (y[i] - x[i]) * f).toString(16)).slice(-2);
     })
     .join("")
   );
  return (
   "rgba(" +
   [0, 1, 2]
    .map(function (i) {
     return Math.round(x[i] + (y[i] - x[i]) * f);
    })
    .join(",") +
   "," +
   (x[3] + (y[3] - x[3]) * f).toFixed(3) +
   ")"
  );
 }
 function stops() {
  var t = prayerDay(0).t;
  return [
   [t.fajr - 1.2, "night"],
   [t.fajr, "fajr"],
   [t.sunrise - 0.4, "dawn"],
   [t.sunrise, "sunrise"],
   [t.sunrise + 1.3, "morning"],
   [t.dhuhr, "noon"],
   [t.asr, "asr"],
   [t.maghrib - 0.6, "golden"],
   [t.maghrib, "maghrib"],
   [t.maghrib + 0.45, "dusk"],
   [t.isha, "isha"],
   [t.isha + 1.2, "night"]
  ];
 }
 function colors(h) {
  var s = stops();
  if (h < s[0][0]) return K.night;
  for (var i = 0; i < s.length - 1; i++) {
   var a = s[i],
    b = s[i + 1];
   if (h >= a[0] && h < b[0]) {
    var f = (h - a[0]) / (b[0] - a[0]);
    f = f * f * (3 - 2 * f);
    return K[a[1]].map(function (c, j) {
     return mix(c, K[b[1]][j], f);
    });
   }
  }
  return K.night;
 }
 /* مكان التوهّج: مع الشمس بالنهار، وفوق ناحية القمر بالليل */
 /* التوهّج على الشمس نفسها (نفس معادلة مكانها في 31-sky.js)، وعند الأفق قبل الشروق وبعد الغروب */
 function glowAt(h) {
  try {
   var t = prayerDay(0).t;
   if (h >= t.sunrise - 0.5 && h <= t.maghrib + 0.5) {
    var f = Math.max(0, Math.min(1, (h - t.sunrise) / (t.maghrib - t.sunrise)));
    return [86 - 74 * f + "%", 96 - 74 * Math.sin(Math.PI * f) + "%"];
   }
  } catch (e) {}
  return ["30%", "10%"];
 }

 /* الكروت اللي عليها السما: كارت اليوم في الرئيسية، وكارت الصلاة القادمة في المواقيت */
 function cards() {
  var a = [],
   k = document.getElementById("skyCard"),
   p = document.querySelector("#prayer .pc2 .prayer-head");
  if (k) a.push(k);
  if (p) a.push(p);
  return a;
 }
 /* كارت المواقيت: طبقة سما ورا المحتوى (نفس طبقات كارت اليوم) */
 function layer(el) {
  if (el.id === "skyCard" || el.querySelector(".w-skyl")) return;
  var l = document.createElement("div");
  l.className = "w-skyl";
  l.setAttribute("aria-hidden", "true");
  l.innerHTML = '<div class="sk-bg"></div><div class="sk-scene"></div><div class="sk-clouds"></div>';
  el.insertBefore(l, el.firstChild);
 }
 // الإحداثيات تُستخدم محليًا فقط حين يحفظ منتقي المدن المدينة بوضع geo.
 var landmarks = [
  ["makkah", 21.4225, 39.8262, 0.22],
  ["madinah", 24.4672, 39.6111, 0.25],
  ["cairo", 30.032, 31.256, 0.25],
  ["jerusalem", 31.7781, 35.2354, 0.12],
  ["riyadh", 24.7136, 46.6753, 0.45],
  ["jeddah", 21.5433, 39.1728, 0.35],
  ["tabuk", 28.3838, 36.555, 0.35],
  ["hail", 27.5114, 41.7208, 0.35],
  ["sharjah", 25.3463, 55.4209, 0.1],
  ["dubai", 25.2048, 55.2708, 0.25],
  ["marrakech", 31.6295, -7.9811, 0.3],
  ["casablanca", 33.5731, -7.5898, 0.3],
  ["islamabad", 33.6844, 73.0479, 0.25],
  ["tunis", 36.8065, 10.1815, 0.3],
  ["accra", 5.6037, -0.187, 0.25],
  ["pristina", 42.6629, 21.1655, 0.2],
  ["prizren", 42.2139, 20.7397, 0.2]
 ];
 /* المدينة اللي ملهاش صورة خاصة بتاخد صورة عاصمة دولتها. مكة والمدينة والقدس صورهم ليهم هم بس، فمش هنا */
 var capitals = { SA: "riyadh" };
 /* صورة حقيقية لمسجد من المكان نفسه: "صورة النهار|صورة الليل" من /masajid/ (بيانات المصورين في index.json، وبتظهر في «مساجد العالم»).
    المدينة اللي ليها مسجد عندنا بتاخد مسجدها، والباقي بياخد مسجد دولته. مكة والمدينة والقدس لمدنهم هم بس. اللي ملوش صورة ليل بياخد صورة النهار مظلّلة (17-sky-live.css)،
    واللي لقطة نهاره ضعيفة بياخد صورة المعرض طول اليوم، واللي ملوش صورة نهار خالص بياخد رسمة المنطقة */
 var photo = {
  AE: "ae|n/ae",
  AF: "af|",
  AL: "al|",
  AR: "argentina|argentina",
  AT: "d/austria|austria",
  AU: "d/australia|australia",
  AZ: "az|",
  BA: "ba|n/ba",
  BB: "bb|",
  BD: "bd2|",
  BE: "belgium|belgium",
  BF: "bf|",
  BG: "d/bulgaria|bulgaria",
  BH: "bh|n/bh",
  BJ: "bj|",
  BN: "bn|n/bn",
  BR: "d/brazil|brazil",
  BW: "bw|",
  BY: "d/belarus|belarus",
  CA: "d/canada|canada",
  CH: "d/switzerland|switzerland",
  CI: "ci|",
  CL: "chile|chile",
  CM: "cm|",
  CN: "cn|",
  CO: "colombia|colombia",
  CW: "cw|",
  CY: "d/cyprus|cyprus",
  DE: "d/germany|germany",
  DJ: "dj|",
  DK: "denmark|denmark",
  DZ: "|dz",
  EG: "eg|",
  ER: "er|",
  ES: "d/spain|spain",
  ET: "et|",
  FI: "d/finland|finland",
  FR: "d/france|france",
  GA: "ga|",
  GB: "gb|",
  GE: "d/georgia|georgia",
  GH: "gh|",
  GI: "gi|",
  GM: "gm|",
  GN: "gn|",
  GR: "gr|n/gr",
  GW: "gw|",
  HK: "hk|",
  HR: "croatia|croatia",
  HU: "d/hungary|hungary",
  ID: "id|",
  IE: "ie|",
  IL: "js2|n/js2",
  IN: "in|n/in",
  IQ: "iq|",
  IR: "ir|",
  IT: "d/italy|italy",
  JO: "jo|n/jo",
  JP: "d/japan|japan",
  KE: "ke|",
  KG: "kg|",
  KH: "cambodia|cambodia",
  KM: "km|n/km",
  KR: "kr|",
  KW: "kw|n/kw",
  KZ: "kz|",
  LA: "la|",
  LB: "lb|n/lb",
  LK: "d/sri-lanka|sri-lanka",
  LT: "d/lithuania|lithuania",
  LY: "ly|",
  MA: "ma|",
  ME: "d/montenegro|montenegro",
  MK: "d/north-macedonia|north-macedonia",
  ML: "ml|",
  MM: "myanmar|myanmar",
  MN: "mn|",
  MR: "mr2|",
  MT: "d/malta|malta",
  MU: "mu|",
  MV: "mv|n/mv",
  MY: "my|n/my",
  MZ: "mz|",
  NE: "ne|",
  NG: "ng|",
  NL: "d/netherlands|netherlands",
  NO: "d/norway|norway",
  NP: "np|",
  NZ: "d/new-zealand|new-zealand",
  OM: "om|n/om",
  PA: "d/panama|panama",
  PE: "pe|",
  PH: "ph|",
  PK: "pk|n/pk",
  PL: "d/poland|poland",
  PR: "pr|",
  PS: "ps|",
  PT: "pt|",
  PY: "paraguay|paraguay",
  QA: "qa4|n/qa4",
  RE: "re|n/re",
  RO: "d/romania|romania",
  RS: "d/serbia|serbia",
  RU: "d/russia|russia",
  RW: "rw|",
  riyadh: "kk|",
  SA: "d/jd|jd",
  SC: "sc|",
  SD: "sd2|",
  SE: "sweden|sweden",
  SG: "d/singapore|singapore",
  SI: "slovenia|slovenia",
  SN: "sn|",
  SO: "so|",
  SY: "sy|n/sy",
  TG: "tg|",
  TH: "th2|",
  TJ: "tj|",
  TL: "tl|",
  TM: "tm|",
  TN: "d/tunisia|tunisia",
  TR: "tr|n/tr",
  TT: "trinidad-and-tobago|trinidad-and-tobago",
  TW: "tw2|",
  TZ: "tz|",
  UA: "d/ukraine|ukraine",
  UG: "ug|",
  US: "d/united-states|united-states",
  UZ: "d/uzbekistan|uzbekistan",
  VE: "ve|",
  VN: "vn|",
  WS: "samoa|samoa",
  XK: "xk|",
  YE: "ye|",
  YT: "yt|",
  ZA: "za|",
  ZM: "zm|zm",
  ZW: "zw|",
  jerusalem: "js2|n/js2",
  madinah: "md|n/md",
  makkah: "mk|n/mk",
  accra: "|gh2",
  casablanca: "|ma2",
  dubai: "ae2|",
  hail: "|rj",
  islamabad: "pk2|",
  jeddah: "d/jd|jd",
  marrakech: "ma|",
  pristina: "xk|",
  prizren: "|xk2",
  sharjah: "ae|n/ae",
  tabuk: "tb|n/tb",
  tunis: "tn|"
 };
 /* مكان المسجد في كل صورة بالنسبة المئوية من ارتفاعها: من راس المئذنة لحد القاعدة. البنر العريض بيتظبط عليه */
 var frame = Object.create(null);
 (
  "d/argentina:1-67 d/belgium:1-92 d/canada:12-89 canada:24-76 d/chile:22-89 d/spain:19-66 spain:19-66 " +
  "d/finland:10-94 d/georgia:4-90 d/japan:13-89 d/cambodia:17-89 kw:44-86 d/lithuania:12-81 d/myanmar:11-89 " +
  "d/poland:5-95 poland:11-79 d/paraguay:1-89 d/serbia:6-95 d/sweden:1-90 tw:36-78 d/uzbekistan:50-86 uzbekistan:28-75 " +
  "ae2:9-97 n/ae:10-54 af:4-98 al:4-88 argentina:27-56 d/austria:16-76 austria:11-72 d/australia:34-86 " +
  "australia:14-86 az:9-85 ba:4-90 n/ba:32-73 bb:39-82 bd2:42-80 belgium:12-66 bf:31-78 d/bulgaria:38-80 " +
  "bulgaria:18-78 bh:4-70 n/bh:47-88 bj:13-64 bn:55-84 n/bn:18-60 d/brazil:10-98 brazil:10-98 bw:42-75 " +
  "d/belarus:7-90 belarus:28-72 ca2:16-96 d/switzerland:41-88 switzerland:22-80 ci:6-96 chile:22-84 " +
  "cm:46-74 cn:10-86 colombia:21-98 cw:46-84 d/cyprus:12-80 cyprus:22-52 d/germany:3-97 germany:10-86 " +
  "dj:11-76 denmark:22-70 dz2:7-96 dz:8-82 eg:31-82 eg3:42-88 er:38-84 es2:23-92 et2:26-98 finland:23-74 " +
  "d/france:13-95 france:4-86 ga:2-80 gb:10-70 georgia:11-92 gh:53-86 gh2:24-80 gi:6-98 gm:6-56 gn:31-78 " +
  "gr:49-82 n/gr:50-84 gw:42-84 hk:19-97 croatia:42-84 d/hungary:14-92 hungary:14-92 id:45-70 ie:45-86 " +
  "js2:55-86 n/js2:32-74 in:11-94 n/in:53-86 iq:23-96 ir:16-88 d/italy:2-80 italy:2-80 jo:34-80 n/jo:22-78 " +
  "japan:22-88 ke:3-92 kg:1-98 cambodia:28-77 km:33-57 n/km:26-66 kr:33-88 kw2:16-98 n/kw:53-78 kz:11-56 " +
  "la:48-76 lb:23-96 n/lb:16-76 d/sri-lanka:6-94 sri-lanka:14-90 lithuania:30-73 ly:22-74 ma:7-86 " +
  "ma2:33-58 d/montenegro:3-92 montenegro:9-92 d/north-macedonia:2-92 north-macedonia:3-90 ml:43-78 " +
  "myanmar:18-84 mn:53-82 mr2:45-84 d/malta:15-92 malta:7-90 mu:43-86 mv:12-56 n/mv:20-70 my:5-53 " +
  "n/my:17-56 mz:3-97 ne:7-62 ng:7-78 d/netherlands:12-92 netherlands:3-90 d/norway:1-92 norway:3-92 " +
  "np:9-88 d/new-zealand:10-88 new-zealand:18-74 om:2-96 n/om:1-90 d/panama:6-86 panama:12-78 pe:16-88 " +
  "ph:22-92 pk:47-74 n/pk:51-84 pl2:15-94 pr:6-94 ps:3-92 pt:38-80 paraguay:11-78 qa4:10-93 n/qa4:42-84 " +
  "re:21-86 n/re:41-82 d/romania:17-98 romania:10-94 serbia:5-88 d/russia:2-92 russia:10-94 rw:28-74 " +
  "kk:55-80 d/rk:59-78 rk:59-78 sc:38-86 sd2:4-92 sweden:10-88 d/singapore:32-78 singapore:5-92 slovenia:35-70 " +
  "sn:12-88 so:22-82 sy:36-80 n/sy:42-80 tg:16-92 th2:46-82 tj2:14-66 tl:39-77 tm:55-82 d/tunisia:18-54 " +
  "tunisia:24-51 tr:8-86 n/tr:42-78 trinidad-and-tobago:26-80 tw2:50-78 n/tw:43-78 tz:6-92 d/ukraine:35-94 " +
  "ukraine:38-74 ug:7-92 d/united-states:12-96 united-states:4-90 uz2:14-92 uz3:23-74 ve:5-90 vn:43-76 " +
  "samoa:30-76 xk:11-92 xk2:4-76 ye:1-94 yt:8-97 za:14-58 zm:20-88 zw:40-86 md:46-88 n/md:44-84 mk:29-70 " +
  "d/croatia:41-92 quba:34-80 rr:7-91 hl:2-95 js:40-79 n/js:24-93 eg2:14-94 qa:39-82 qa2:56-76 sd:28-70 mr:29-97 bd:59-79 tj:37-71 et:17-79 th:54-78 " +
  "n/mk:20-88 rj:48-86 pk2:23-76 d/jd:46-86 jd:11-84 ae:1-70 tb:46-85 n/tb:12-68 tn:29-84"
 )
  .split(" ")
  .forEach(function (x) {
   var at = x.split(":");
   frame[at[0]] = at[1].split("-");
  });
 // Bounds of the landmark in the timed artwork, independent of gallery photos.
 const timedFrames = {
  kk: {at:[51,81], ratio:1122/698},
  mk: {at:[39,85], ratio:909/570},
  md: {at:[47,82], ratio:724/430},
  js2: {at:[47,84], ratio:724/430}
 };
 function hasSeries(id) {
  return Object.hasOwn(timedFrames,id);
 }
 function realPhoto(ph) {
  if (!window.__mosqueBanner) return null;
  const selected = window.__mosqueBanner(ph);
  if (selected) {
   const name = selected.src.slice("/masajid/".length, -5);
   const id = name.split("/").pop();
   return {id, pinned:true, timed:hasSeries(id), url:selected.src, shot:selected.night ? "night" : "day", at:frame[name] || [30,85]};
  }
  const cityShot = shotOf(photo[ownLandmark()], ph);
  const shot = cityShot || shotOf(photo[cityCountry()], ph) || shotOf(photo.makkah, ph);
  return shot && hasSeries(shot.id) ? {...shot, timed:true} : shot; // أي بلد من غير صورة مسجد: الكعبة
 }
 function shotOf(pair, ph) {
  if (!pair) return null;
  var two = pair.split("|"),
   golden = /^d\//.test(two[0]) || two[0] === two[1], // صورة المساء بتاعته بإضاءة غروب، فتنفع للفجر والمغرب كمان
   night = !!two[1] && (!two[0] || (ph !== "day" && (golden || /night|dusk/.test(ph)))),
   name = night ? two[1] : two[0];
  return name
   ? {
      id: name.replace(/^.*\//, ""),
      url: "/masajid/" + name + ".webp",
      shot: night ? "night" : "day",
      at: frame[name] || [30, 85]
     }
   : null;
 }
 /* اسم المسجد اللي في الصورة جنب المدينة، ومعاه مدينته لو مش مدينة المستخدم. الضغط عليه بيفتحه في «مساجد العالم» */
 var wanted = "";
 // Sample only the decoded local photograph. Never stretch the architecture.
 function skyPalette(image, card, light, dayShot) {
  const canvas = document.createElement("canvas");
  canvas.width = 12; canvas.height = 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  for (let y = 0; y < 2; y++) ctx.drawImage(image, 0, y * (image.naturalHeight - 3), image.naturalWidth, 3, 0, y, 12, 1);
  const pixel = ctx.getImageData(0, 0, 12, 2).data;
  const tones = {
   day: [122,191,244,.0], asr:[21,53,99,.10], dawn:[22,39,70,.44],
   sunset:[38,22,55,.41], night:[6,21,43,dayShot ? .74 : .2]
  };
  const tint = tones[light] || tones.day;
  const edge = (start, mix) => [0,1,2].map(channel => {
   let sum = 0;
   for (let i = start; i < start+12; i++) sum += pixel[i*4+channel];
   return Math.round(sum/12*(1-mix)+tint[channel]*mix);
  });
  const sky = edge(0,tint[3]), ground = edge(12,light==="night" && dayShot ? .47 : 0);
  const rgb = values => "rgb("+values.join(",")+")";
  card.style.setProperty("--sky-seam",rgb(sky));
  card.style.setProperty("--court",rgb(ground));
  // Pick ink by relative luminance, including overcast and dark daytime skies.
  const linear = sky.map(v=>v<=10 ? v/3294.6 : ((v/255+.055)/1.055)**2.4);
  const luminance = .2126*linear[0]+.7152*linear[1]+.0722*linear[2];
  const bright = card.hasAttribute("data-sharjah") ? light==="day" || light==="asr" : luminance>.21;
  // Keep mid-tone horizons away from the contrast crossover under small labels.
  if (luminance>.12 && luminance<.31 && !card.hasAttribute("data-sharjah")) {
   const anchor = bright ? 255 : 0;
   card.style.setProperty("--sky-seam",rgb(sky.map(c=>Math.round(.76*c+.24*anchor))));
  }
  const zenith = bright ? (light==="asr" ? [245,198,140] : [94,181,239]) : light==="sunset" ? [102,48,64] : [9,29,65];
  const top = sky.map((c,i)=>Math.round(.33*c+.67*zenith[i]));
  card.style.setProperty("--sky-high",rgb(top));
  card.style.setProperty("--sky-ink",bright ? "#061e32" : "#fff9ed");
 }
 let panoramaFailed = false;
 function retryPanorama() {
  if (!panoramaFailed) return;
  wanted = "";
  paintSky(true);
 }
 window.addEventListener("online", retryPanorama);
 matchMedia("(min-width: 761px)").addEventListener("change", retryPanorama);
 let cardForMosque;
 function nameMosque(own, light) {
  var b = document.querySelector("#skyCard .sk-msj"),
   key = own ? own.url + "|" + !!own.pinned + "|" + light + "|" + own.shot + "|" + P.name : "";
  if (!b || (key === wanted && cardForMosque === b)) return;
  if (own && !window.__masajid) return;
  const card = document.getElementById("skyCard");
  const sameMosque = cardForMosque === b && b.dataset.mosqueId === own?.id;
  cardForMosque = b;
  panoramaFailed = false;
  wanted = key;
  function clearPanorama() {
   delete card.dataset.rahma;
   delete card.dataset.sharjah;
   delete card.dataset.khalid;
   delete card.dataset.hassan;
   delete card.dataset.haramPhoto;
   delete card.dataset.panorama;
   delete card.dataset.wideDay;
   delete card.dataset.framed;
   delete card.dataset.extended;
   card.style.removeProperty("--wide-image");
   for (const prop of ["--wide-y", "--wide-top", "--wide-base", "--wide-ratio"]) card.style.removeProperty(prop);
  }
  if (!sameMosque) {
   clearPanorama();
   b.hidden = true;
  }
  if (!own) return;
  window
   .__masajid()
   .then(function (list) {
    var x = list.find(function (m) {
     return m.id === own.id;
    });
    if (!x || key !== wanted) return;
    // Prefer a matching night exposure, otherwise light the same skyline.
    // For single exposures keep the same architecture across all five phases.
    const wide = x.wide && (
     ((light === "night" || light === "sunset") && x.wide.night) ||
     x.wide.day || x.wide.night
    );
    if (wide && /^[a-z0-9_-]+$/.test(wide.id)) {
     // Keep the decoded city photo visible during a slow or failed download.
     const image = new Image();
     // The same exposure is used at every viewport width. Keep gallery pins photographic.
     const rahma = x.id === "jd" && !own.pinned;
     const exposure = light === "night" || light === "dawn" ? "night" : "day";
     const sharjah = x.id === "ae" && !own.pinned;
     const evening = !own.pinned && (light === "night" || light === "dawn" || light === "sunset");
     const haram = evening && (x.id === "mk" ? "makkah" : x.id === "md" ? "medina" : "");
     const khalid = x.id === "kk" && !own.pinned;
     const hassan = x.id === "ma2" && !own.pinned;
     const src = hassan ? "/art/hassan-"+exposure+".webp" : khalid ? "/art/khalid-"+exposure+".webp" : haram ? "/art/"+haram+"-evening.webp" : sharjah ? "/art/sharjah-" + exposure + ".webp" : rahma ? "/art/rahma-" + exposure + ".webp" : "/masajid/w/" + wide.id + ".webp";
     image.src = src;
     image.decode().then(() => {
      if (key !== wanted) return;
      clearPanorama();
      card.style.setProperty("--wide-image", 'url("' + src + '")');
      card.style.setProperty("--wide-y", (wide.y || 50) + "%");
      card.toggleAttribute("data-sharjah",sharjah);
      if (haram) card.dataset.haramPhoto = haram;
      if (khalid) {
       card.dataset.khalid = exposure;
       b.setAttribute("aria-label","تصوّر فني لجامع الملك خالد، افتح الصورة الأصلية في مساجد العالم");
      }
      if (hassan) {
       card.dataset.hassan = exposure;
       b.setAttribute("aria-label","تصوّر فني لمسجد الحسن الثاني، افتح الصورة الأصلية في مساجد العالم");
      }
      skyPalette(image, card, light, !hassan && !khalid && !haram && !rahma && !sharjah && wide === x.wide.day);
      if (sharjah) b.setAttribute("aria-label","تصوّر فني لمسجد الشارقة الكبير، افتح الصورة الأصلية في مساجد العالم");
      card.dataset.panorama = wide.id;
      if (rahma) {
       card.dataset.rahma = exposure;
       b.setAttribute("aria-label", "تصوّر فني لمسجد الرحمة، افتح الصورة الأصلية في مساجد العالم");
      }
      if (!sharjah && wide.relit) b.setAttribute("aria-label", "تصوّر نهاري لـ" + b.textContent + "، افتح الصورة الأصلية في مساجد العالم");
      if (!rahma && wide.extended) card.dataset.extended = "true";
      if (!hassan && !khalid && !haram && !sharjah && !rahma && wide === x.wide.day) card.dataset.wideDay = "true";
      const ratio = haram === "medina" ? .76 : image.naturalHeight / image.naturalWidth;
      card.style.setProperty("--wide-ratio", ratio);
      if (wide.at || rahma || haram) {
       card.dataset.framed = "true";
       card.style.setProperty("--wide-top", hassan ? .28 : khalid ? .55 : haram ? .025 : sharjah ? .61 : rahma ? .18 : wide.at[0] / 100);
       card.style.setProperty("--wide-base", khalid || hassan ? .87 : haram ? .82 : sharjah ? .91 : rahma ? .79 : wide.at[1] / 100);
      }
     }).catch(() => { if (key === wanted) panoramaFailed = true; });
    } else clearPanorama();
    b.textContent = x.n + ((P.name + x.n).indexOf(x.p) >= 0 ? "" : "، " + x.p);
    b.dataset.k = key;
    b.dataset.mosqueId = own.id;
    b.setAttribute("aria-label", "صورة " + b.textContent + "، افتحها في مساجد العالم");
    b.onclick = function () {
     __openMasajid(x.id, own.url);
    };
    b.hidden = false;
   })
   .catch(function () {
    if (key !== wanted) return;
    wanted = "";
    b.hidden = true;
   });
 }
 function ownLandmark() {
  if (typeof P === "undefined" || !P) return "";
  var lat = Number(P.lat),
   lng = Number(P.lng);
  for (var i = 0; i < landmarks.length; i++) {
   var l = landmarks[i];
   if (
    P.city === l[0] ||
    (P.city === "geo" && Math.hypot(lat - l[1], (lng - l[2]) * Math.cos((l[1] * Math.PI) / 180)) <= l[3])
   )
    return l[0];
  }
  return "";
 }
 /* المدن اللي ملهاش صورة خاصة: رسمة بطراز عمارة المنطقة (حسب المنطقة الزمنية للمدينة) */
 var REGION = {
  maghreb: /^Africa\/(Algiers|Casablanca|El_Aaiun|Tunis|Tripoli|Nouakchott)$/,
  levant: /^Asia\/(Damascus|Beirut|Amman|Jerusalem|Gaza|Hebron|Baghdad)$/,
  turkey: /^(Europe\/(Istanbul|Sarajevo|Tirane|Skopje|Belgrade|Sofia|Podgorica)|Asia\/(Baku|Nicosia))$/,
  gulf: /^Asia\/(Riyadh|Dubai|Muscat|Qatar|Bahrain|Kuwait|Aden)$/,
  southasia: /^Asia\/(Karachi|Kolkata|Calcutta|Dhaka|Kabul|Colombo|Kathmandu|Thimphu)$/,
  seasia: /^Asia\/(Kuala_Lumpur|Kuching|Jakarta|Pontianak|Makassar|Jayapura|Brunei|Singapore|Manila)$/
 };
 var regionCountries = {
  maghreb: "MA DZ TN LY MR EH",
  levant: "SY LB JO PS IQ",
  turkey: "TR AL BA BG GR HR ME MK RO RS SI XK AZ CY",
  gulf: "SA AE BH KW OM QA YE",
  southasia: "AF BD BT IN LK MV NP PK",
  seasia: "BN ID KH LA MY MM PH SG TH TL VN"
 };
 var regionByCountry = Object.create(null),
  regionByZone = Object.create(null),
  countryByZone = Object.create(null);
 function only(map, key, value) {
  map[key] = key in map && map[key] !== value ? "" : value;
 }
 Object.keys(regionCountries).forEach(function (region) {
  regionCountries[region].split(" ").forEach(function (code) {
   regionByCountry[code] = region;
  });
 });
 /* المنطقة الزمنية بتحدد الدولة لما تكون لدولة واحدة بس في قايمة المدن */
 Object.entries(WIRD_CITY_GROUPS).forEach(function (entry) {
  entry[1].forEach(function (city) {
   only(countryByZone, city[4], entry[0]);
   only(regionByZone, city[4], regionByCountry[entry[0]] || "");
  });
 });
 function cityCountry() {
  if (typeof P === "undefined" || !P) return "";
  return P.countryCode || countryByZone[P.tz] || "";
 }
 function cityLandmark() {
  const city = ownLandmark();
  return ["riyadh","makkah","madinah","jerusalem","cairo"].includes(city) ? city : capitals[cityCountry()] || "";
 }
 function cityRegion() {
  if (typeof P === "undefined" || !P) return "";
  if (P.countryCode) return regionByCountry[P.countryCode] || "";
  if (P.tz in regionByZone) return regionByZone[P.tz];
  for (var k in REGION) if (REGION[k].test(P.tz)) return k;
  return "";
 }
 // Only display a decoded image. Ignore completions for cities the user left.
 var pendingPhoto, visiblePhoto;
 function readyPhoto(shot) {
  if (!shot) {pendingPhoto = visiblePhoto = null; return null;}
  if (visiblePhoto?.url === shot.url) {
   pendingPhoto = null;
   return {...shot, height:visiblePhoto.height};
  }
  const previous = visiblePhoto?.id === shot.id ? visiblePhoto : null;
  if (pendingPhoto?.url === shot.url) return previous;
  const image = new Image();
  image.fetchPriority = "high";
  const request = pendingPhoto = {url:shot.url, height:0};
  image.src = shot.url;
  image.decode().then(() => {
   if (pendingPhoto !== request) return;
   visiblePhoto = {...shot, height:100 * image.naturalHeight / image.naturalWidth};
   paintSky(true);
  }).catch(() => {
   if (pendingPhoto === request) pendingPhoto = null;
  });
  return previous;
 }
 window.addEventListener("wird-masajid-ready", () => paintSky(true));
 var lastSky = -1;
 function paintSky(force) {
  var h;
  try {
   h = __nowH();
  } catch (e) {
   return;
  }
  var k = Math.round(h * 30);
  if (k === lastSky && !force) return;
  lastSky = k; /* كل دقيقتين كفاية: التغيير بطيء */
  var c;
  try {
   c = colors(h);
  } catch (e) {
   return;
  }
  var g = glowAt(h),
   ph = phase(h),
   own = readyPhoto(realPhoto(ph)),
   landmark = own ? "photo" : cityLandmark(),
   region = landmark ? "" : cityRegion();
  const light = homeLight(ph, h);
  nameMosque(own, light);
  cards().forEach(function (el) {
   var st = el.style;
   st.setProperty("--sk-top", c[0]);
   st.setProperty("--sk-mid", c[1]);
   st.setProperty("--sk-low", c[2]);
   st.setProperty("--sk-glow", c[3]);
   st.setProperty("--sk-gx", g[0]);
   st.setProperty("--sk-gy", g[1]);
   st.setProperty("--dune-far", c[4]);
   st.setProperty("--dune-near", c[5]);
   if (el.dataset.ph !== ph) el.dataset.ph = ph;
   if (landmark) el.dataset.landmark = landmark;
   else delete el.dataset.landmark;
   if (el.id === "skyCard" && own) {
    el.dataset.light = light;
    el.dataset.mosque = own.id;
    el.dataset.scene = own.timed ? "series" : "photo";
    if (own.timed) st.setProperty("--home-light", 'url("/art/' + own.id + '-sky-' + light + '.webp")');
    else st.removeProperty("--home-light");
   } else {
    delete el.dataset.light;
    delete el.dataset.mosque;
    delete el.dataset.scene;
    st.removeProperty("--home-light");
   }
   if (own) {
    st.setProperty("--prayer-art", 'url("' + own.url + '")');
    const scene = el.dataset.scene === "series" ? timedFrames[own.id] : null;
    const bounds = scene?.at || own.at;
    st.setProperty("--top", bounds[0] / 100);
    st.setProperty("--sky-ratio", String(scene?.ratio || own.height / 100));
    st.setProperty("--sky-height", own.height + "vw");
    st.setProperty("--base", bounds[1] / 100);
    el.dataset.shot = own.shot;
   } else {
    st.removeProperty("--prayer-art");
    delete el.dataset.shot;
   }
   if (region) el.dataset.region = region;
   else delete el.dataset.region;
   /* كارت اليوم بيرسم مشهده بنفسه (31-sky.js)؛ كارت المواقيت بياخد القمر والنجوم بالليل بس — الشمس عنده على القوس (39-prayer-card.js) */
   if (el.id !== "skyCard" && window.__skyScene) {
    var sc = el.querySelector(".w-skyl .sk-scene"),
     sn = __skyScene(),
     night = /^(night|twilight)/.test(sn.key),
     k2 = night ? sn.key : "day";
    if (sc && sc.dataset.k !== k2) {
     sc.dataset.k = k2;
     sc.innerHTML = night ? sn.html : "";
    }
   }
  });
 }

 /* ===== الجو ===== */
 var WX = {
  0: ["clear", "صافي"],
  1: ["clear", "صافي غالبًا"],
  2: ["partly", "غائم جزئيًا"],
  3: ["cloudy", "غائم"],
  45: ["fog", "ضباب"],
  48: ["fog", "ضباب"],
  51: ["rain", "رذاذ"],
  53: ["rain", "رذاذ"],
  55: ["rain", "رذاذ"],
  56: ["rain", "رذاذ متجمّد"],
  57: ["rain", "رذاذ متجمّد"],
  61: ["rain", "مطر خفيف"],
  63: ["rain", "مطر"],
  65: ["rain", "مطر غزير"],
  66: ["rain", "مطر متجمّد"],
  67: ["rain", "مطر متجمّد"],
  71: ["snow", "ثلج خفيف"],
  73: ["snow", "ثلج"],
  75: ["snow", "ثلج كثيف"],
  77: ["snow", "ثلج"],
  80: ["rain", "زخّات مطر"],
  81: ["rain", "زخّات مطر"],
  82: ["rain", "زخّات غزيرة"],
  85: ["snow", "زخّات ثلج"],
  86: ["snow", "زخّات ثلج"],
  95: ["storm", "عاصفة رعدية"],
  96: ["storm", "عاصفة رعدية"],
  99: ["storm", "عاصفة رعدية"]
 };
 var IC = {
  clear:
   '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  night: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  partly:
   '<path d="M8 4.5v1.5M3.5 9H5M4.8 5.8l1 1M12.2 5.8l-1 1"/><path d="M5.6 11.5A3.5 3.5 0 0 1 11.6 8"/><path d="M8 20h9.5a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3 3 0 0 0 8 20z"/>',
  cloudy: '<path d="M7 19h10.5a4 4 0 0 0 0-8 6 6 0 0 0-11.4 1.8A3.2 3.2 0 0 0 7 19z"/>',
  fog: '<path d="M4 9h16M3 13h18M5 17h14"/>',
  rain:
   '<path d="M7 15h10.5a4 4 0 0 0 0-8 6 6 0 0 0-11.4 1.8A3.2 3.2 0 0 0 7 15z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
  snow:
   '<path d="M7 15h10.5a4 4 0 0 0 0-8 6 6 0 0 0-11.4 1.8A3.2 3.2 0 0 0 7 15z"/><path d="M8 19h.01M12 20h.01M16 19h.01"/>',
  storm:
   '<path d="M7 14h10.5a4 4 0 0 0 0-8 6 6 0 0 0-11.4 1.8A3.2 3.2 0 0 0 7 14z"/><path d="M12.5 15l-2 3.5h3l-2 3.5"/>'
 };
 /* الطقس زينة مش أساسي: يتحدّث كل ٣ ساعات بالكتير، ولو الخدمة رفضت (زحمة ٤٢٩ أو عطل) نسكت ١٢ ساعة — عشان آلاف الفتحات مايضربوش open-meteo */
 var KEY = "wird-wx",
  TTL = 3 * 36e5,
  BACK = "wird-wx-off";
 var CITY_BACK = BACK + "-cities";
 function failures() {
  try {
   return JSON.parse(sessionStorage.getItem(CITY_BACK) || "[]").filter(function (v) {
    return v.until > Date.now();
   });
  } catch (e) {
   return [];
  }
 }
 function off(key) {
  try {
   return (
    Date.now() < +(localStorage.getItem(BACK) || 0) ||
    failures().some(function (v) {
     return v.key === key;
    })
   );
  } catch (e) {
   return false;
  }
 }
 function coords() {
  try {
   if (typeof P === "undefined" || P.lat == null) return null;
   return [(+P.lat).toFixed(1), (+P.lng).toFixed(1)];
  } catch (e) {
   return null;
  }
 }
 function cached(c) {
  try {
   var v = JSON.parse(localStorage.getItem(KEY) || "null");
   if (v && v.k === c.join(",")) return v;
  } catch (e) {}
  return null;
 }
 var req = null,
  seq = 0;
 function stop(r) {
  if (!r) return;
  r.gone = 1;
  clearTimeout(r.tm);
  try {
   r.ac && r.ac.abort();
  } catch (e) {}
 }
 function load() {
  var c = coords();
  if (req && (!c || req.key !== c.join(","))) {
   stop(req);
   req = null;
  }
  if (!c) {
   hideWx();
   return;
  }
  var key = c.join(","),
   v = cached(c);
  if (v) show(v);
  else if (lastWx && lastWx.k !== key)
   hideWx(); /* مدينة جديدة من غير طقس محفوظ: ما نسيبش طقس المدينة اللي قبلها معروض */
  if ((v && Date.now() - v.at < TTL) || !navigator.onLine || off(key)) return;
  if (req && req.key === key) return; /* نفس المدينة وطلبها شغال */

  var r = (req = { id: ++seq, key: key, gone: 0, ac: window.AbortController ? new AbortController() : null, tm: 0 });
  /* مهلة ٨ ثوانٍ على الطلب كله بما فيه قراءة الجسم: لو الرؤوس وصلت والجسم علّق بنلغي برضه */
  if (r.ac)
   r.tm = setTimeout(function () {
    r.timedOut = 1;
    r.ac.abort();
   }, 8000);
  function back(ms, global) {
   if (r.gone || req !== r) return;
   try {
    var until = Date.now() + ms;
    if (global) localStorage.setItem(BACK, String(until));
    else sessionStorage.setItem(CITY_BACK, JSON.stringify(failures().concat({ key: key, until: until }).slice(-8)));
   } catch (e) {}
  }
  fetch(
   "https://api.open-meteo.com/v1/forecast?latitude=" +
    c[0] +
    "&longitude=" +
    c[1] +
    "&current=temperature_2m,weather_code,is_day&timezone=auto",
   r.ac ? { signal: r.ac.signal } : undefined
  )
   .then(function (x) {
    if (!x.ok) {
     back(x.status === 429 ? 12 * 36e5 : 15 * 6e4, x.status === 429);
     return;
    }
    return x.json();
   })
   .then(function (j) {
    if (r.gone || j === undefined) return;
    if (!j || !j.current || !Number.isFinite(j.current.temperature_2m) || !Number.isFinite(j.current.weather_code))
     return back(15 * 6e4);
    var o = {
     k: key,
     at: Date.now(),
     t: Math.round(j.current.temperature_2m),
     w: j.current.weather_code,
     d: j.current.is_day
    };
    if (!isFinite(o.t)) return back(15 * 6e4);
    try {
     localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
    var now = coords();
    if (now && now.join(",") === key) show(o); /* لو المدينة اتغيّرت أثناء الطلب ما نعرضش نتيجتها */
   })
   .catch(function () {
    if (!r.gone) back(15 * 6e4);
   }) /* إلغاء بسبب تغيّر المدينة مش فشل فما نسكتش عنه */
   .then(function () {
    clearTimeout(r.tm);
    if (req === r) req = null;
   }); /* نحرر طلبنا إحنا بس، مش طلب أحدث */
 }
 function hideWx() {
  lastWx = null;
  cards().forEach(function (el) {
   var b = el.querySelector(".sk-wx");
   if (b) {
    b.hidden = true;
    delete b.dataset.h;
   }
  });
 }
 var lastWx = null;
 function show(o) {
  lastWx = o;
  cards().forEach(function (el) {
   showOn(el, o);
  });
 }
 function showOn(el, o) {
  var m = WX[o.w] || WX[0],
   kind = m[0];
  if (el.dataset.wx !== kind) el.dataset.wx = kind;
  clouds(el, kind);
  var b = el.querySelector(".sk-wx");
  if (!b) {
   b = document.createElement("span");
   b.className = "sk-wx";
   el.appendChild(b);
  }
  var ic = kind === "clear" && !o.d ? "night" : kind,
   html =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[ic] + "</svg><b>" + ar(o.t) + "°</b><span>" + m[1] + "</span>";
  if (b.dataset.h !== html) {
   b.innerHTML = html;
   b.dataset.h = html;
  }
  b.hidden = false;
  b.setAttribute("aria-label", "الجو الآن: " + m[1] + "، " + ar(o.t) + " درجة");
 }
 /* ===== السحاب الواقعي =====
 بيتولّد من ضوضاء طبيعية (fractal noise) متكررة بالعرض من غير خط فاصل (تردد = ٤ دورات بالظبط في ٧٦٠) بنفس طريقة رسم السحاب في الألعاب، ويتحوّل لصورة مرة واحدة لكل كثافة
 (الرسم من الضوضاء تقيل، والصورة الجاهزة خفيفة وهي بتتحرّك). الكثافة من حالة الجو، واللون من نور الوقت (data-ph في CSS) */
 var COV = { partly: 0.32, cloudy: 0.9, rain: 0.95, storm: 0.97, snow: 0.85 },
  CL = {};
 function cloudSVG(cov) {
  var b = (-(2.55 - cov * 1.55)).toFixed(2),
   sh = cov > 0.8 ? 0.12 : 0.14,
   f =
    "<feTurbulence type='fractalNoise' baseFrequency='0.0052632 0.011' numOctaves='6' seed='7' stitchTiles='stitch'/>";
  return (
   "<svg xmlns='http://www.w3.org/2000/svg' width='760' height='380'><defs>" +
   "<filter id='c' x='0' y='0' width='100%' height='100%'>" +
   f +
   "<feColorMatrix type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  4 0 0 0 " +
   b +
   "'/></filter>" +
   "<filter id='s' x='0' y='0' width='100%' height='100%'>" +
   f +
   "<feColorMatrix type='matrix' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 0 0 0 " +
   (b - 0.15).toFixed(2) +
   "'/><feOffset dy='10'/><feGaussianBlur stdDeviation='0 6'/></filter>" +
   "<linearGradient id='v' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='white'/><stop offset='.6' stop-color='white' stop-opacity='.85'/><stop offset='1' stop-color='white' stop-opacity='.2'/></linearGradient><mask id='m'><rect width='760' height='380' fill='url(#v)'/></mask></defs>" +
   "<g mask='url(#m)'><rect width='760' height='380' filter='url(#s)' opacity='" +
   sh +
   "'/><rect width='760' height='380' filter='url(#c)'/></g></svg>"
  );
 }
 function cloudImg(kind, cb) {
  var cov = COV[kind];
  if (!cov) return cb(null);
  if (CL[kind]) return cb(CL[kind]);
  var im = new Image();
  im.onload = function () {
   try {
    var c = document.createElement("canvas");
    c.width = 760;
    c.height = 380;
    c.getContext("2d").drawImage(im, 0, 0);
    CL[kind] = "url(" + c.toDataURL("image/png") + ")";
   } catch (e) {
    CL[kind] = 'url("' + im.src + '")';
   }
   cb(CL[kind]);
  };
  im.onerror = function () {
   cb(null);
  };
  im.src = "data:image/svg+xml," + encodeURIComponent(cloudSVG(cov));
 }
 function clouds(el, kind) {
  var c = el.querySelector(".sk-clouds");
  if (!c || c.dataset.k === kind) return;
  c.dataset.k = kind;
  cloudImg(kind, function (u) {
   if (c.dataset.k !== kind) return;
   if (u) {
    c.style.backgroundImage = u;
    c.classList.add("on");
   } else c.classList.remove("on");
  });
 }
 /* مرحلة النور (للون السحاب): من نفس نقاط الوقت */
 function homeLight(ph, h) {
  if (ph === "dusk") return "sunset";
  if (ph !== "day") return ph;
  try { return h >= prayerDay(0).t.asr ? "asr" : "day"; }
  catch { return "day"; }
 }
 function phase(h) {
  try {
   var t = prayerDay(0).t;
   if (h < t.fajr - 0.2 || h >= t.maghrib + 0.8) return "night";
   if (h < t.sunrise + 0.6) return "dawn";
   if (h < t.maghrib - 0.6) return "day";
   if (h < t.maghrib + 0.2) return "sunset";
   return "dusk";
  } catch (e) {
   return "day";
  }
 }

 /* طبقة المطر/الثلج: بتتعمل مرة واحدة لكل كارت */
 function fx(el) {
  if (el.querySelector(".sk-fx")) return;
  var d = document.createElement("div");
  d.className = "sk-fx";
  d.setAttribute("aria-hidden", "true");
  var h = "";
  for (var i = 0; i < 48; i++)
   h +=
    '<i style="left:' +
    ((i * 17) % 100) +
    "%;animation-delay:-" +
    ((i % 12) * 0.31).toFixed(2) +
    "s;animation-duration:" +
    (0.55 + (i % 5) * 0.09).toFixed(2) +
    's"></i>';
  d.innerHTML = h;
  var L = el.querySelector(".w-skyl");
  if (L) L.appendChild(d);
  else el.insertBefore(d, el.querySelector(".sk-info"));
 }
 /* الحركة تقف لما الكارت مش ظاهر */
 var io = window.IntersectionObserver
  ? new IntersectionObserver(function (es) {
     es.forEach(function (e) {
      e.target.classList.toggle("sk-off", !e.isIntersecting);
     });
    })
  : null;
 function setup(el) {
  if (el.dataset.wsky) return;
  el.dataset.wsky = "1";
  el.classList.add("w-sky");
  layer(el);
  fx(el);
  if (io) io.observe(el);
  if (lastWx) showOn(el, lastWx);
 }
 function run() {
  var a = cards();
  if (!a.length) return;
  a.forEach(setup);
  paintSky(true);
  load();
 }
 __wOnDom(function () {
  if (
   cards().some(function (el) {
    return !el.dataset.wsky;
   })
  )
   run();
 });
 var n = 0;
 __wEverySec(function () {
  var v = document.documentElement.dataset.view || "home";
  if (v !== "home" && v !== "prayer") return;
  paintSky();
  if (++n % 60 === 0) load();
 });
 document.addEventListener("visibilitychange", function () {
  if (!document.hidden) load();
 });
 /* لما المستخدم يغيّر مدينته */
 window.addEventListener("wird-prayer", function () {
  paintSky(true);
  load();
 });
 window.addEventListener("storage", function (e) {
  if (e.key === "wird-prayer") {
   paintSky(true);
   load();
  }
 });
 run();
})();
