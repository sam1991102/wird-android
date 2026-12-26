(function () {
 const P = {
  home:
   '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  library:
   '<path d="M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95"/><path d="m2 15 6 6"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91"/>',
  mushaf:
   '<path d="M12 5v16"/><path d="M16 13h2"/><path d="M16 9h2"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/><path d="M6 13h2"/><path d="M6 9h2"/>',
  tasbih:
   '<circle cx="12" cy="4.5" r="1.6"/><circle cx="17.3" cy="6.7" r="1.6"/><circle cx="19.5" cy="12" r="1.6"/><circle cx="17.3" cy="17.3" r="1.6"/><circle cx="6.7" cy="6.7" r="1.6"/><circle cx="4.5" cy="12" r="1.6"/><circle cx="6.7" cy="17.3" r="1.6"/><path d="M12 19v3"/>',
  prayer:
   '<path d="M3 21h7v-2a2 2 0 1 1 4 0v2h7"/><path d="M4 21v-10"/><path d="M20 21v-10"/><path d="M4 16h3v-3h10v3h3"/><path d="M17 13a5 5 0 0 0 -10 0"/><path d="M21 10.5c0 -.329 -.077 -.653 -.224 -.947l-.776 -1.553l-.776 1.553a2.118 2.118 0 0 0 -.224 .947a.5 .5 0 0 0 .5 .5h1a.5 .5 0 0 0 .5 -.5"/><path d="M5 10.5c0 -.329 -.077 -.653 -.224 -.947l-.776 -1.553l-.776 1.553a2.118 2.118 0 0 0 -.224 .947a.5 .5 0 0 0 .5 .5h1a.5 .5 0 0 0 .5 -.5"/><path d="M12 2a2 2 0 1 0 2 2"/><path d="M12 6v2"/>',
  hijri:
   '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',
  qibla:
   '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
  duas:
   '<path d="M7 12V7.5a1.5 1.5 0 0 1 3 0V12M14 12V7.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 5 14.5V12"/><path d="M10 12h4"/>',
  hajj:
   '<path d="M4 8.5 12 5l8 3.5v9L12 21l-8-3.5z"/><path d="m4 8.5 8 3.5 8-3.5M12 12v9"/><path d="m4 13 8 3.5 8-3.5"/>',
  names:
   '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
  bm: '<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/>',
  alarm:
   '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/><path d="M6.38 18.7 4 21"/><path d="M17.64 18.67 20 21"/>',
  khatma:
   '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="m9 9.5 2 2 4-4"/>',
  adhan:
   '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M22 8c0-2.3-.8-4.3-2-6"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/><path d="M4 2C2.8 3.7 2 5.7 2 8"/>',
  set: '<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',
  update:
   '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  install: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  share:
   '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
  tools:
   '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  radio:
   '<path d="M16.247 7.761a6 6 0 0 1 0 8.478"/><path d="M19.075 4.933a10 10 0 0 1 0 14.134"/><path d="M4.925 19.067a10 10 0 0 1 0-14.134"/><path d="M7.753 16.239a6 6 0 0 1 0-8.478"/><circle cx="12" cy="12" r="2"/>',
  kids:
   '<path d="M8.3 10a.7.7 0 0 1-.626-1.079L11.4 3a.7.7 0 0 1 1.198-.043L16.3 8.9a.7.7 0 0 1-.572 1.1Z"/><rect x="3" y="14" width="7" height="7" rx="1"/><circle cx="17.5" cy="17.5" r="3.5"/>',
  learn:
   '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  hadith:
   '<path d="M15 12h-5"/><path d="M15 8h-5"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3"/>',
  ruqya:
   '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  masajid:
   '<path d="M12 3v2.5"/><path d="M6 13c0-4 3.5-5 6-7.5 2.5 2.5 6 3.5 6 7.5"/><path d="M4.5 13h15V21h-15z"/><path d="M10 21v-3a2 2 0 0 1 4 0v3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
 };
 const I = k =>
  '<svg class="ic2" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
  (P[k] || P.info) +
  "</svg>";
 const T = m => typeof toast === "function" && toast(m);
 const ar = __ar;
 /* بطاقات الأدوات */
 const TM = { h: "hijri", q: "qibla", d: "duas", u: "hajj", n: "names", b: "bm" };
 const fixTiles = () =>
  document.querySelectorAll(".tl-tile").forEach(t => {
   const ic = t.querySelector(".tl-ic");
   const k = TM[t.dataset.t];
   if (ic && k && !ic.querySelector("svg")) ic.innerHTML = I(k);
  });
 /* القائمة الجانبية الجديدة */
 const act = {
  home: () => __wirdGo("home"),
  library: () => __wirdGo("library"),
  mushaf: () => __wirdGo("mushaf"),
  tasbih: () => __wirdGo("tasbih"),
  prayer: () => __wirdGo("prayer"),
  hijri: () => __openHijri(),
  qibla: () => __openQibla(),
  duas: () => __openDuas(),
  hajj: () => __openHajj(),
  names: () => __openNames(),
  bm: () => __openBookmarks(),
  alarm: () => window.__openAlarm && __openAlarm(),
  khatma: () => {
   __wirdGo("mushaf");
   setTimeout(() => {
    const k = document.querySelector("#mushafView .kh");
    k && k.scrollIntoView({ block: "start", behavior: __wScrollBehavior() });
   }, 300);
  },
  search: () => __openSearch(),
  adhan: () => __openAdhanSettings(),
  set: () => __openSettings(),
  install: () => __wirdInstall(),
  update: () => {
   __openSettings();
   setTimeout(() => {
    const b = document.getElementById("updChk");
    if (b) {
     b.scrollIntoView({ block: "center" });
     b.click();
    }
   }, 400);
  },
  share: () => window.__shareWird(),
  tools: () => window.__openTools && __openTools(),
  radio: () => window.__openRadio && __openRadio(),
  kids: () => window.__openKids && __openKids(),
  learn: () => window.__openLearn && __openLearn(),
  masajid: () => window.__openMasajid && __openMasajid(),
  hadith: () => window.__openHadith && __openHadith(),
  ruqya: () => window.__openRuqya && __openRuqya()
 };
 const G = [
  [
   "",
   [
    ["الرئيسية", "home"],
    ["الأذكار والأدعية", "library"],
    ["المصحف الشريف", "mushaf"],
    ["السبحة", "tasbih"],
    ["مواقيت الصلاة", "prayer"]
   ]
  ],
  [
   "الصلاة",
   [
    ["اتجاه القبلة", "qibla"],
    ["التقويم الهجري", "hijri"],
    ["منبّه الفجر", "alarm"]
   ]
  ],
  [
   "القرآن",
   [
    ["الختمة", "khatma"],
    ["آياتي المحفوظة", "bm"],
    ["إذاعة القرآن الكريم", "radio"]
   ]
  ],
  [
   "الأذكار",
   [
    ["الرقية الشرعية", "ruqya"],
    ["الحج والعمرة", "hajj"],
    ["أسماء الله الحسنى", "names"],
    ["مكتبة الأحاديث", "hadith"]
   ]
  ],
  [
   "المزيد",
   [
    ["أدوات المسلم", "tools"],
    ["رُكن الأطفال", "kids"],
    ["تعليم العبادات", "learn"],
    ["مساجد العالم", "masajid"]
   ]
  ],
  [
   "التطبيق",
   [
    ["التنبيهات", "adhan"],
    ["الإعدادات", "set"],
    ["تحقّق من التحديث", "update"],
    ["تثبيت التطبيق", "install"],
    ["شارك وِرد مع غيرك", "share"]
   ]
  ]
 ];
 const hijriToday = () => {
  try {
   return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long" }).format(new Date());
  } catch (e) {
   return "";
  }
 };
 /* قائمة الموبايل ☰ والشريط الجانبي على الكمبيوتر بيرسموا من نفس البنود والأوامر دي (الرسم في 18e): أي قسم جديد يتضاف هنا بس */
 window.__wDrawer = { G: G, act: act, I: I, hijri: hijriToday };
 window.__shareWird = () => window.__shareWirdCard(T);
 const hook = () => {
  const m = document.getElementById("menuBtn");
  if (m && window.__openDrawer && m.onclick !== window.__openDrawer) m.onclick = window.__openDrawer;
  fixTiles();
  const st = document.getElementById("searchBtn");
  if (st && !st.dataset.f) {
   st.dataset.f = 1;
  }
 };
 hook();
 __wOnDom(() => {
  clearTimeout(hook.t);
  hook.t = setTimeout(hook, 100);
 });
})();
