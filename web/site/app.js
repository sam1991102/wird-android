"use strict";
/* Restore only touched keys before any module reads its preferences. The journal
   is deliberately outside the wird-* namespace and never travels in a backup. */
(function () {
 const key = "restore:wird:v1";
 function undo(previous) {
  const keys = Object.keys(previous);
  if (keys.some(k => !/^wird-[a-z0-9_-]+$/i.test(k) || (previous[k] !== null && typeof previous[k] !== "string")))
   throw Error("Invalid rollback");
  // Free space from new / enlarged entries first. Never clear the whole store.
  keys.sort((a, b) => delta(a) - delta(b));
  function delta(k) {
   return (previous[k] || "").length - (localStorage.getItem(k) || "").length;
  }
  for (const k of keys) {
   if (localStorage.getItem(k) === previous[k]) continue;
   if (previous[k] === null) localStorage.removeItem(k);
   else localStorage.setItem(k, previous[k]);
   if (localStorage.getItem(k) !== previous[k]) throw Error("Rollback failed");
  }
 }
 // Another open reader may still have pre-restore progress in memory.
 const tabLock = "wird-open-reader";
 let releaseTab;
 function registerTab() {
  if (!navigator.locks || window.__WIRD_NATIVE || releaseTab) return;
  const lifetime = new Promise(resolve => {
   releaseTab = resolve;
  });
  navigator.locks
   .request(tabLock, { mode: "shared" }, () => lifetime)
   .catch(() => {
    releaseTab = null;
   });
 }
 registerTab();
 addEventListener("pagehide", () => {
  releaseTab?.();
  releaseTab = null;
 });
 addEventListener("pageshow", registerTab);
 window.__wRestoreJournal = { key, undo, tabLock };
 try {
  const pending = localStorage.getItem(key);
  if (pending) {
   const entry = JSON.parse(pending);
   if (!entry.localDone) undo(entry.previous);
  }
 } catch (e) {
  console.warn("Pending restore needs recovery", e);
 }
})();
/*digits*/ (function () {
 var A = "٠١٢٣٤٥٦٧٨٩",
  L;
 try {
  L = localStorage.getItem("wird-digits") === "latin";
 } catch (e) {
  L = false;
 }
 /* مصدر واحد لتحويل الأرقام: يحترم إعداد «123» */
 window.__ar = function (n) {
  n = String(n);
  return L
   ? n
   : n.replace(/\d/g, function (d) {
      return A[d];
     });
 };
 window.__en = function (s) {
  return String(s).replace(/[٠-٩]/g, function (d) {
   return A.indexOf(d);
  });
 };
})();
const $ = t => document.querySelector(t),
 $$ = t => [...document.querySelectorAll(t)],
 store = {
  get(t, e) {
   try {
    return JSON.parse(localStorage.getItem(t)) ?? e;
   } catch {
    return e;
   }
  },
  set(t, e) {
   try {
    localStorage.setItem(t, JSON.stringify(e));
   } catch {}
  }
 },
 pad = t => String(t).padStart(2, "0"),
 dayKey = (t = new Date()) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`,
 vib = t => {
  try {
   navigator.vibrate && navigator.vibrate(t);
  } catch {}
 },
 ICONS = {
  all: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  morning:
   "M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  sun: "M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
  evening: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  sleep: "M17.5 14.8A7 7 0 1 1 9.2 6.5a5.5 5.5 0 0 0 8.3 8.3zM15 3h4l-4 4h4",
  prayer: "M5 3h14v18H5zM8.5 21v-8c0-2.4 1.6-4 3.5-5 1.9 1 3.5 2.6 3.5 5v8",
  wake: "M12 3v3M4.9 9.9l1.4 1.4M19.1 9.9l-1.4 1.4M2 19h20M6 19a6 6 0 0 1 12 0",
  wudu: "M12 3s6 6.2 6 11a6 6 0 0 1-12 0c0-4.8 6-11 6-11z",
  masjid: "M2 21h20M5 21v-6a7 7 0 0 1 14 0v6M12 8V5.5M12.8 3.2a1.3 1.3 0 1 0 0 2.1 1 1 0 1 1 0-2.1zM21 21V11M20 11h2",
  food: "M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.2 0-3.5 3-3.5 7.5H17",
  home:
   "M5 21V12c0-3.8 3.2-6.8 7-9 3.8 2.2 7 5.2 7 9v9M3 21h18M9.5 21v-5.2c0-1.6 1.1-2.8 2.5-3.6 1.4.8 2.5 2 2.5 3.6V21",
  kurb: "M12 20s-7.5-4.6-9.2-9.3A5 5 0 0 1 12 6.5a5 5 0 0 1 9.2 4.2C19.5 15.4 12 20 12 20z",
  travel: "M21 3L10 14M21 3l-6.5 18-4-8-8-4z",
  quran:
   "M6 3h12a1.5 1.5 0 0 1 1.5 1.5V21H7.5A1.5 1.5 0 0 1 6 19.5zM6 18.5a1.5 1.5 0 0 1 1.5-1.5h12M10.4 7.6h3.6v3.6h-3.6zM12.2 6.85l2.6 2.55-2.6 2.55-2.6-2.55z",
  istikhara:
   "M8 21v-5.5L5.2 11a1.4 1.4 0 0 1 2.4-1.5L9.5 12V5a1.3 1.3 0 0 1 2.6 0v8M16 21v-5.5l2.8-4.5a1.4 1.4 0 0 0-2.4-1.5L14.5 12V5a1.3 1.3 0 0 0-2.6 0",
  sick: "M3 12h4l2.5-6 4 12 2.5-6H21",
  weather: "M7 15a4 4 0 1 1 .9-7.9A6 6 0 0 1 19.5 9a3.5 3.5 0 0 1-1 6.9M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5",
  adhan: "M9.5 21V10h5v11M8.5 10h7M9.5 10l2.5-4.5 2.5 4.5M12 5.5V3.5M7 21h10M11 14h2",
  daily: "M4 5h16v16H4zM4 9.5h16M8 3v4M16 3v4M13.5 12.6a2.4 2.4 0 1 0 0 3.8 1.9 1.9 0 1 1 0-3.8z",
  general:
   "M12 2.5l2.7 2.8h3.9v3.9l2.8 2.8-2.8 2.8v3.9h-3.9L12 21.5l-2.7-2.8H5.4v-3.9L2.6 12l2.8-2.8V5.3h3.9zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  flame: "M12 3c.8 3.3 4.5 4.6 4.5 9a4.5 4.5 0 0 1-9 0c0-2.4 1.5-3.6 2-5.6 1.3.9 2 2.2 2 2.2S12.4 6 12 3z",
  settings:
   "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1A2 2 0 1 1 7 4.2l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1A2 2 0 1 1 19.8 7l-.1.1A1.7 1.7 0 0 0 20.9 10H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  share: "M4 12v8h16v-8M12 3v12M8 7l4-4 4 4",
  heart: "M12 20s-7.5-4.6-9.2-9.3A5 5 0 0 1 12 6.5a5 5 0 0 1 9.2 4.2C19.5 15.4 12 20 12 20z",
  reset: "M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5",
  list: "M3 5.5c3-1.2 6-.7 9 1.3 3-2 6-2.5 9-1.3v13.2c-3-1.2-6-.7-9 1.3-3-2-6-2.5-9-1.3zM12 6.8v13.2",
  play: "M8 5v14l11-7z",
  tasbih:
   "M19.35 10.50a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM18.52 13.60a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM16.25 15.87a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM10.05 15.87a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM7.78 13.60a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM6.95 10.50a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM7.78 7.40a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM10.05 5.13a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM13.15 4.30a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM16.25 5.13a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM18.52 7.40a1.15 1.15 0 1 0-2.30 0a1.15 1.15 0 1 0 2.30 0zM12 16.7v2.3M10.6 20.2h2.8l-.6 2h-1.6z",
  clock:
   "M3 21h18M5.5 21v-6.5c0-3.4 2.9-6 6.5-7.4 3.6 1.4 6.5 4 6.5 7.4V21M12 7.1V4.6M12.9 2.3a1.4 1.4 0 1 0 0 2.2 1.1 1.1 0 1 1 0-2.2zM10 21v-3.5a2 2 0 0 1 4 0V21",
  x: "M6 6l12 12M18 6L6 18",
  friday: "M12 2.5l2.7 2.8h3.9v3.9l2.8 2.8-2.8 2.8v3.9h-3.9L12 21.5l-2.7-2.8H5.4v-3.9L2.6 12l2.8-2.8V5.3h3.9z",
  market: "M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8zM9 8V6a3 3 0 0 1 6 0v2",
  family:
   "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0",
  grief: "M12 21c-4 0-7-3-7-7 0-5 7-11 7-11s7 6 7 11c0 4-3 7-7 7zM12 21V11",
  ramadan: "M12 2v2.5M8.5 7.5l1-3h5l1 3M7.5 7.5h9l-1 10-3.5 3.5-3.5-3.5zM14 11.2a2 2 0 1 0 0 3.2 1.6 1.6 0 1 1 0-3.2z",
  hajj: "M4 8l8-4 8 4v10l-8 4-8-4zM4 8l8 4 8-4M12 12v10M4 11.5l8 4 8-4",
  mine: "M6 3h12v18l-6-4-6 4zM13.6 7.4a2.8 2.8 0 1 0 0 4.4 2.2 2.2 0 1 1 0-4.4z"
 },
 FILLED = { play: 1 },
 ic = (t, e = "") =>
  `<svg class="ic${FILLED[t] ? " f" : ""} ${e}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[t] || ICONS.general}"/></svg>`;
function hydrateIcons(t = document) {
 t.querySelectorAll("i[data-ic]").forEach(t => {
  t.outerHTML = ic(t.dataset.ic);
 });
}
const catById = Object.fromEntries(categories.map(t => [t.id, t])),
 catName = t => catById[t]?.name || "";
let day = store.get("wird-day", null);
(day && day.date === dayKey()) || (day = { date: dayKey(), counts: {}, tasbih: 0 });
let progress = day.counts,
 hist = store.get("wird-history", {}),
 favorites = new Set(store.get("wird-favorites", [])),
 activeCategory = "morning";
function rollDayIfNeeded() {
 day.date !== dayKey() &&
  ((day = { date: dayKey(), counts: {}, tasbih: 0 }), (progress = day.counts), store.set("wird-day", day), renderAll());
}
function catItems(t) {
 return adhkar.filter(e => "all" === t || e.cat === t);
}
function catPct(t) {
 const e = catItems(t);
 if (!e.length) return 0;
 let a = 0,
  r = 0;
 return (
  e.forEach(t => {
   ((a += t.repeat), (r += Math.min(progress[t.id] || 0, t.repeat)));
  }),
  Math.round((r / a) * 100)
 );
}
function catDone(t) {
 const e = catItems(t);
 return e.length > 0 && e.every(t => (progress[t.id] || 0) >= t.repeat);
}
function saveDay() {
 ((day.date = dayKey()), store.set("wird-day", day));
 const t = categories.filter(t => "all" !== t.id && catDone(t.id)).map(t => t.id),
  e = Object.values(progress).reduce((t, e) => t + e, 0) + (day.tasbih || 0);
 hist[day.date] = { done: t, n: e };
 const a = Object.keys(hist).sort();
 for (; a.length > 400;) delete hist[a.shift()];
 store.set("wird-history", hist);
}
const isActive = t => {
 const e = hist[t];
 return !!e && (e.done.includes("morning") || e.done.includes("evening"));
};
function streak() {
 const t = new Date();
 isActive(dayKey(t)) || t.setDate(t.getDate() - 1);
 let e = 0;
 for (; isActive(dayKey(t));) (e++, t.setDate(t.getDate() - 1));
 return e;
}
function bestStreak() {
 const t = Object.keys(hist).filter(isActive).sort();
 let e = 0,
  a = 0,
  r = null;
 return (
  t.forEach(t => {
   const n = new Date(t + "T12:00:00");
   ((a = r && (n - r) / 864e5 == 1 ? a + 1 : 1), (e = Math.max(e, a)), (r = n));
  }),
  e
 );
}
function timeCategory(t = __nowH()) {
 return t >= 3 && t < 12 ? "morning" : t >= 15 && t < 21 ? "evening" : t >= 21 || t < 3 ? "sleep" : "prayer";
}
const slugFromPath = () => {
 let slug;
 try {
  slug = decodeURIComponent(location.pathname).split("/")[1];
 } catch {
  return null;
 }
 if (Object.hasOwn(catById, slug)) return slug;
 const slugs = window.__wirdBoot?.slugs || {};
 return Object.keys(slugs).find(cat => slugs[cat] === slug && Object.hasOwn(catById, cat)) || null;
};
function cardMarkup(t, e, a) {
 const r = progress[t.id] || 0,
  n = favorites.has(t.id),
  s = r >= t.repeat,
  i = Math.round((Math.min(r, t.repeat) / t.repeat) * 100);
 return `<article class="dhikr-card ${s ? "done" : ""}" data-card="${t.id}" style="--p:${i}">\n<div class="dhikr-top"><span class="dhikr-number">${e + 1}</span><span class="repeat-tag">${1 === t.repeat ? "مرة واحدة" : 2 === t.repeat ? "مرتان" : t.repeat <= 10 ? `${t.repeat} مرات` : `${t.repeat} مرة`}</span>${a ? `<span class="cat-tag">${catName(t.cat)}</span>` : ""}<span class="done-badge">✓ تمّ</span></div>\n<p class="dhikr-text">${t.text}</p>\n${t.fadl ? `<div class="fadl">${t.fadl}</div>` : ""}${t.source ? `<div class="source">${t.source}</div>` : ""}\n<div class="bar"><span></span></div>\n<div class="dhikr-foot"><button class="count-ring" data-count="${t.id}" aria-label="عدّ: ${r} من ${t.repeat}"><span class="ring-num">${r}</span><span class="ring-tot">من ${t.repeat}</span></button>\n<div class="dhikr-actions"><button data-copy="${t.id}" aria-label="نسخ" title="نسخ">${ic("copy")}</button><button data-share="${t.id}" aria-label="مشاركة" title="مشاركة">${ic("share")}</button><button class="favorite-button ${n ? "saved" : ""}" data-fav="${t.id}" aria-label="${n ? "إزالة من المحفوظة" : "حفظ"}" title="حفظ">${ic("heart")}</button><button data-reset="${t.id}" aria-label="تصفير" title="تصفير">${ic("reset")}</button></div></div></article>`;
}
function countOne(t) {
 const e = adhkar.find(e => e.id === t),
  a = progress[t] || 0;
 if (a >= e.repeat) return !1;
 if (((progress[t] = a + 1), saveDay(), progress[t] >= e.repeat)) {
  vib([25, 60, 25]);
  const t = e.cat;
  catDone(t) ? toast(`ما شاء الله! أتممت ${catName(t)} 🌿`) : 0;
 } else vib(10);
 return !0;
}
function updateCard(t) {
 const e = adhkar.find(e => e.id === t),
  a = progress[t] || 0;
 ($$(`[data-card="${t}"]`).forEach(t => {
  t.style.setProperty("--p", Math.round((Math.min(a, e.repeat) / e.repeat) * 100));
  const r = t.classList.contains("done");
  (t.classList.toggle("done", a >= e.repeat),
   !r && a >= e.repeat && (t.classList.add("flash"), setTimeout(() => t.classList.remove("flash"), 800)),
   (t.querySelector(".ring-num").textContent = a),
   t.querySelector(".count-ring").setAttribute("aria-label", `عدّ: ${a} من ${e.repeat}`));
 }),
  renderCatProgress(),
  renderChips(),
  renderToday(),
  renderStats());
}
function bindCards(t) {
 t.addEventListener("click", t => {
  const e = t.target.closest("button");
  if (!e) return;
  const a = e.dataset;
  if (a.count) {
   const t = +a.count;
   (countOne(t) && (e.classList.remove("pulse"), e.offsetWidth, e.classList.add("pulse")), updateCard(t));
  } else if (a.reset) (delete progress[+a.reset], saveDay(), updateCard(+a.reset));
  else if (a.copy) copyText(adhkar.find(t => t.id === +a.copy).text);
  else if (a.share) shareText(adhkar.find(t => t.id === +a.share).text);
  else if (a.fav) {
   void toggleWirdFavorite(+a.fav);
  }
 });
}
function renderChips() {
 $("#categories").innerHTML = categories
  .map(t => {
   const e = catItems(t.id).length,
    a = "all" !== t.id && catDone(t.id);
   return `<a href="${"all" === t.id || "mine" === t.id ? "/#library" : "/" + (window.__wirdBoot?.slugs?.[t.id] || t.id)}" class="chip ${activeCategory === t.id ? "active" : ""} ${a ? "complete" : ""}" data-cat="${t.id}" aria-current="${activeCategory === t.id ? "page" : "false"}"><span class="ci">${ic(t.id)}</span>${t.name}<span class="cn">${e}</span></a>`;
  })
  .join("");
}
function setCategory(t, e = !0) {
 if (
  ((activeCategory = t),
  ($("#favoritesSection").hidden = !0),
  ($("#library").hidden = !1),
  ($("#searchInput").value = ""),
  renderChips(),
  renderList(),
  ($("#libTitle").textContent = "all" === t ? "كل الأذكار" : catName(t)),
  e)
 ) {
  const e = "all" === t ? "/" : "/" + t;
  location.pathname !== e && history.pushState({ cat: t }, "", e + ("all" === t ? "#library" : ""));
 }
 document.title = "all" === t ? "وِرد | الأذكار اليومية" : `${catName(t)} | وِرد`;
 const a = $("#categories .chip.active");
 a && a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
}
function renderList() {
 const t = $("#searchInput").value.trim(),
  e = t => t.replace(/[ً-ْٰـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه"),
  a = e(t);
 let r = t ? adhkar.filter(t => e(t.text + " " + t.fadl + " " + t.source).includes(a)) : catItems(activeCategory);
 const n = $("#sortSelect").value;
 ("favorites" === n && (r = [...r].sort((t, e) => favorites.has(e.id) - favorites.has(t.id))),
  "remaining" === n &&
   (r = [...r].sort((t, e) => ((progress[t.id] || 0) >= t.repeat) - ((progress[e.id] || 0) >= e.repeat))),
  ($("#clearSearch").hidden = !t),
  ($("#adhkarList").innerHTML = r.map((e, a) => cardMarkup(e, a, t || "all" === activeCategory)).join("")),
  ($("#emptyState").hidden = r.length > 0),
  ($("#catProgress").hidden = !!t),
  renderCatProgress());
}
function renderCatProgress() {
 const t = catItems(activeCategory),
  e = t.filter(t => (progress[t.id] || 0) >= t.repeat).length,
  a = catPct(activeCategory);
 (($("#catProgress").innerHTML =
  `<span><strong>${e}</strong> من ${t.length} مكتمل</span><div class="cp-bar"><span style="width:${a}%"></span></div><button class="cp-reset" id="resetCat">تصفير القسم</button>`),
  ($("#resetCat").onclick = () => {
   (window.__wConfirm
    ? __wConfirm
    : function (m) {
       return Promise.resolve(confirm(m));
      })("تصفير عدّ أذكار هذا القسم لليوم؟", { ok: "تصفير", danger: true }).then(y => {
    y && (t.forEach(t => delete progress[t.id]), saveDay(), renderAll());
   });
  }));
}
function renderFavorites() {
 const t = adhkar.filter(t => favorites.has(t.id));
 (($("#favoritesList").innerHTML = t.map((t, e) => cardMarkup(t, e, !0)).join("")),
  ($("#noFavorites").hidden = t.length > 0));
}
function readWirdFavorites() {
 const raw = localStorage.getItem("wird-favorites");
 const ids = raw === null ? [] : JSON.parse(raw);
 if (!Array.isArray(ids)) throw Error("Invalid favorites");
 return new Set(ids);
}
function syncWirdFavorites(next) {
 favorites.clear();
 for (const id of next) favorites.add(id);
 updateFav();
 for (const button of $$(".favorite-button[data-fav]")) {
  const saved = favorites.has(+button.dataset.fav);
  button.classList.toggle("saved", saved);
  button.setAttribute("aria-label", saved ? "إزالة من المحفوظة" : "حفظ");
 }
 if (!$("#favoritesSection").hidden) renderFavorites();
 window.dispatchEvent(new Event("wird-favorites-change"));
}
async function toggleWirdFavorite(id) {
 // Capture the action shown to the user. Two tabs saving the same item must not cancel each other.
 const save = !favorites.has(id);
 function commit() {
  const next = readWirdFavorites();
  if (save) next.add(id);
  else next.delete(id);
  const data = JSON.stringify([...next]);
  localStorage.setItem("wird-favorites", data);
  if (localStorage.getItem("wird-favorites") !== data) throw Error("Favorite write not confirmed");
  return next;
 }
 let next;
 try {
  // Use the restore lock so a backup import cannot interleave with this read-modify-write.
  next = navigator.locks && !window.__WIRD_NATIVE ? await navigator.locks.request("wird-restore", commit) : commit();
 } catch (error) {
  window.toast && window.toast("تعذّر حفظ التغيير. حاول مرة أخرى");
  return false;
 }
 syncWirdFavorites(next);
 return true;
}
window.addEventListener("storage", event => {
 if (event.key !== "wird-favorites" && event.key !== null) return;
 // Older storage events may arrive after a newer write.
 try {
  syncWirdFavorites(readWirdFavorites());
 } catch (e) {}
});
function updateFav() {
 $("#favCount").textContent = __ar(favorites.size);
 const t = dailyItem(),
  button = $("#saveDaily"),
  saved = favorites.has(t.id);
 button.setAttribute("aria-pressed", String(saved));
 button.innerHTML = ic("heart", saved ? "f" : "") + (saved ? " محفوظ" : " حفظ");
}
const dailyPool = adhkar.filter(t => t.text.length < 150 && t.fadl && !/^يقول|^الحمد لله —/.test(t.text));
let displayedDaily = null;
function dailyItem() {
 return displayedDaily || dailyPool[Math.floor(Date.now() / 864e5) % dailyPool.length];
}
function showDailyItem(item) {
 displayedDaily = item;
 renderDaily();
}
function renderDaily() {
 const t = dailyItem();
 (($("#dailyText").textContent = t.text),
  ($("#dailySource").textContent = [t.fadl, t.source].filter(Boolean).join(" — ")),
  updateFav());
}
const AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
function renderToday() {
 let t;
 ([
  ["morning", "Morning"],
  ["evening", "Evening"],
  ["sleep", "Sleep"]
 ].forEach(([t, e]) => {
  const a = catPct(t);
  ($("#ring" + e).style.setProperty("--p", a), ($(`#ring${e}Txt`).textContent = 100 === a ? "✓ تمّ" : a + "٪"));
 }),
  ($("#streakNum").textContent = streak()));
 try {
  t = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", {
   day: "numeric",
   month: "long",
   year: "numeric"
  }).format(new Date());
 } catch {
  t = "";
 }
 $("#todayDate").textContent = `${AR_DAYS[new Date().getDay()]}${t ? "، " + t : ""}`;
 const e = $("#week");
 let a = "";
 for (let t = 6; t >= 0; t--) {
  const e = new Date();
  e.setDate(e.getDate() - t);
  const r = dayKey(e),
   n = isActive(r),
   s = !n && hist[r] && hist[r].n > 0;
  a += `<div class="d ${n ? "on" : s ? "part" : ""} ${0 === t ? "today" : ""}"><i></i>${["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"][e.getDay()]}</div>`;
 }
 e.innerHTML = a;
}
function renderStats() {
 (($("#stStreak").textContent = streak()),
  ($("#stBest").textContent = Math.max(bestStreak(), streak())),
  ($("#stToday").textContent = Object.values(progress).reduce((t, e) => t + e, 0) + (day.tasbih || 0)),
  ($("#stDays").textContent = Object.values(hist).filter(t => t.n > 0).length));
 let t = "";
 for (let e = 29; e >= 0; e--) {
  const a = new Date();
  a.setDate(a.getDate() - e);
  const r = dayKey(a),
   n = hist[r];
  t += `<i class="l${n && n.n ? (isActive(r) ? (n.done.length >= 3 ? 3 : 2) : 1) : 0} ${0 === e ? "t" : ""}" title="${r}"></i>`;
 }
 $("#heat").innerHTML = t;
}
function renderGreeting() {
 const t = timeCategory(),
  e = new Date().getHours(),
  a = e >= 4 && e < 12 ? "صباح الخير" : e >= 12 && e < 17 ? "طاب يومك" : "مساء الخير",
  r = {
   morning: ["ابدأ أذكار الصباح", "وقت أذكار الصباح، ابدأ يومك بذكر الله."],
   evening: ["ابدأ أذكار المساء", "حان وقت أذكار المساء، حصّن ليلتك بذكر الله."],
   sleep: ["ابدأ أذكار النوم", "قبل أن تنام: أذكار قصيرة تختم بها يومك."],
   prayer: ["أذكار بعد الصلاة", "أذكارك اليومية في مكان واحد، واضحة ومرتّبة."]
  };
 (($("#greetEyebrow").textContent = `${a} — السلام عليكم`),
  ($("#heroStartText").textContent = r[t][0]),
  ($("#greetLead").textContent = r[t][1]),
  ($("#heroStart").dataset.focus = t));
}
let F = { list: [], i: 0, cat: "morning" };
function openFocus(t) {
 const e = catItems(t);
 if (!e.length) return;
 let a = e.findIndex(t => (progress[t.id] || 0) < t.repeat);
 (a < 0 && (a = 0),
  (F = { list: e, i: a, cat: t }),
  ($("#fDone").hidden = !0),
  ($("#focus").hidden = !1),
  document.body.classList.add("focus-open"),
  renderFocus(),
  $("#fRing").focus({ preventScroll: !0 }),
  history.pushState({ focus: 1 }, ""));
}
function closeFocus(t) {
 $("#focus").hidden ||
  (($("#focus").hidden = !0),
  document.body.classList.remove("focus-open"),
  renderAll(),
  !t && history.state && history.state.focus && history.back());
}
function renderFocus() {
 const t = F.list[F.i],
  e = progress[t.id] || 0;
 (($("#fCat").textContent = catName("all" === F.cat ? t.cat : F.cat)),
  ($("#fPos").textContent = `${F.i + 1} / ${F.list.length}`));
 const a = $("#fText");
 if (a.__item !== t) {
  a.__item = t;
  a.textContent = t.text;
  $("#fStage").scrollTop = 0;
 }
 (($("#fFadl").textContent = t.fadl),
  ($("#fSrc").textContent = t.source),
  ($("#fNum").textContent = e),
  ($("#fTot").textContent = `من ${t.repeat}`),
  $("#fRing").style.setProperty("--p", Math.round((Math.min(e, t.repeat) / t.repeat) * 100)),
  $("#focus").classList.toggle("done", e >= t.repeat),
  ($("#fBar").style.width = catPct(F.cat) + "%"),
  ($("#fPrev").disabled = 0 === F.i));
}
function focusTap() {
 const t = F.list[F.i];
 if (window.__wListeningManual) window.__wListeningManual();
 if ((progress[t.id] || 0) >= t.repeat) return;
 countOne(t.id);
 renderFocus();
 if ((progress[t.id] || 0) >= t.repeat) {
  const session = F;
  setTimeout(() => {
   if (F === session && !$("#focus").hidden && F.list[F.i] === t && progress[t.id] >= t.repeat) focusNext();
  }, 320);
 }
}
function focusNext() {
 if (F.i < F.list.length - 1) (F.i++, renderFocus());
 else if (catDone(F.cat)) showFocusDone();
 else {
  const t = F.list.findIndex(t => (progress[t.id] || 0) < t.repeat);
  t >= 0 && ((F.i = t), renderFocus(), toast("بقي ذكر لم يكتمل"));
 }
}
function focusPrev() {
 F.i > 0 && (F.i--, renderFocus());
}
function showFocusDone() {
 $("#fDoneTitle").textContent = `أتممت ${catName(F.cat)}`;
 const t = streak();
 (($("#fDoneStreak").textContent = t > 1 ? `مواظبتك: ${t} أيام متواصلة ✦` : ""),
  ($("#fDone").hidden = !1),
  vib([40, 80, 40, 80, 60]));
}
const PHRASES = [
 "سُبْحَانَ اللَّهِ",
 "الْحَمْدُ لِلَّهِ",
 "اللَّهُ أَكْبَرُ",
 "لَا إِلَهَ إِلَّا اللَّهُ",
 "أَسْتَغْفِرُ اللَّهَ",
 "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
 "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
 "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ"
];
let TS = store.get("wird-tasbih", { p: 0, target: 33, count: 0 });
function renderTasbih() {
 (($("#phraseChips").innerHTML = PHRASES.map(
  (t, e) => `<button class="${e === TS.p ? "active" : ""}" data-p="${e}">${t}</button>`
 ).join("")),
  $$("#targetSeg button").forEach(t => {
   const on = +t.dataset.t === TS.target;
   (t.classList.toggle("active", on), t.setAttribute("aria-pressed", on));
  }),
  ($("#dialPhrase").textContent = PHRASES[TS.p]),
  ($("#counterValue").textContent = TS.count),
  $("#dial").classList.toggle("zero", !TS.count),
  ($("#dialTarget").textContent = TS.target ? `من ${TS.target}` : "مفتوح"),
  $("#dial").style.setProperty("--p", TS.target ? Math.min(100, Math.round((TS.count / TS.target) * 100)) : 0),
  ($("#tasbihTotal").textContent = `مجموع تسبيحك اليوم: ${day.tasbih || 0}`),
  store.set("wird-tasbih", TS));
}
const PT = (() => {
  const t = Math.PI / 180,
   e = e => Math.sin(e * t),
   a = e => Math.cos(e * t),
   r = e => Math.asin(e) / t,
   n = (t, e) => ((t -= e * Math.floor(t / e)) < 0 ? t + e : t),
   s = s => {
    const i = s - 2451545,
     o = n(357.529 + 0.98560028 * i, 360),
     c = n(280.459 + 0.98564736 * i, 360),
     d = n(c + 1.915 * e(o) + 0.02 * e(2 * o), 360),
     l = 23.439 - 36e-8 * i,
     u = n(((h = a(l) * e(d)), (f = a(d)), Math.atan2(h, f) / t / 15), 24);
    var h, f;
    return { decl: r(e(l) * e(d)), eqt: c / 15 - u };
   };
  return function calculate(r, i, o, c, d, l, u, h) {
   const f =
     ((t, e, a) => {
      e <= 2 && (t--, (e += 12));
      const r = Math.floor(t / 100),
       n = 2 - r + Math.floor(r / 4);
      return Math.floor(365.25 * (t + 4716)) + Math.floor(30.6001 * (e + 1)) + a + n - 1524.5;
     })(r, i, o) -
     d / 360,
    g = t => n(12 - s(f + t).eqt, 24),
    v = (r, n, i) => {
     const o = s(f + n),
      d = ((l = (-e(r) - e(o.decl) * e(c)) / (a(o.decl) * a(c))), Math.acos(l) / t / 15);
     var l;
     return g(n) + (i ? -d : d);
    },
    p = (e, a) => {
     const r = s(f + a);
     return v(((n = e + (e => Math.tan(e * t))(Math.abs(c - r.decl))), -Math.atan(1 / n) / t), a);
     var n;
    };
   let y = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
   for (let t = 0; t < 6; t++) {
    const t = (value, guess) => (Number.isFinite(value) ? value / 24 : guess / 24);
    y = {
     fajr: v(u.fajr, t(y.fajr, 5), 1),
     sunrise: v(0.833, t(y.sunrise, 6), 1),
     dhuhr: g(t(y.dhuhr, 12)),
     asr: p(h, t(y.asr, 13)),
     maghrib: v(0.833, t(y.maghrib, 18)),
     isha: u.isha ? v(u.isha, t(y.isha, 18)) : 0
    };
   }
   const m = t => t + l - d / 15,
    $ = { fajr: m(y.fajr), sunrise: m(y.sunrise), dhuhr: m(y.dhuhr), asr: m(y.asr), maghrib: m(y.maghrib) };
   var _im = u.ishaMin;
   try {
    if (
     _im === 90 &&
     new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(r, i - 1, o, 12))
     ) === "9"
    )
     _im = 120;
   } catch (_e) {}
   // If there is no sunrise/sunset, estimate the horizon and Asr at latitude ±48.5°
   // for the same longitude/date. Otherwise retain the observed horizon.
   const horizonEstimated = !Number.isFinite($.sunrise) || !Number.isFinite($.maghrib);
   let estimated = horizonEstimated;
   if (horizonEstimated) {
    const proxy = calculate(r, i, o, Math.sign(c) * 48.5, d, l, u, h);
    $.sunrise = proxy.sunrise;
    $.asr = proxy.asr;
    $.maghrib = proxy.maghrib;
   }
   if (!Number.isFinite($.asr) || $.asr > $.maghrib || $.asr < $.dhuhr) {
    $.asr = ($.dhuhr + $.maghrib) / 2;
    estimated = true;
   }
   $.isha = _im ? $.maghrib + _im / 60 : m(y.isha);
   const night = 24 - ($.maghrib - $.sunrise);
   if (u.fajr) {
    const portion = (u.fajr / 60) * night;
    if (horizonEstimated || !Number.isFinite($.fajr) || $.sunrise - $.fajr > portion || $.fajr > $.sunrise) {
     $.fajr = $.sunrise - portion;
     estimated = true;
    }
   }
   if (u.isha) {
    const portion = (u.isha / 60) * night;
    if (horizonEstimated || !Number.isFinite($.isha) || $.isha - $.maghrib > portion || $.isha < $.maghrib) {
     $.isha = $.maghrib + portion;
     estimated = true;
    }
   }
   Object.defineProperty($, "estimated", { value: estimated });
   return $;
  };
 })(),
 METHODS = {
  uq: { fajr: 18.5, ishaMin: 90 },
  egypt: { fajr: 19.5, isha: 17.5 },
  mwl: { fajr: 18, isha: 17 },
  gulf: { fajr: 18.2, isha: 18.2 },
  kuwait: { fajr: 18, isha: 17.5 },
  qatar: { fajr: 18, ishaMin: 90 },
  karachi: { fajr: 18, isha: 18 },
  turkey: { fajr: 18, isha: 17 },
  isna: { fajr: 15, isha: 15 }
 },
 METHOD_NAMES = {
  uq: "أم القرى",
  egypt: "الهيئة المصرية العامة للمساحة",
  mwl: "رابطة العالم الإسلامي",
  gulf: "الخليج (دبي)",
  kuwait: "الكويت",
  qatar: "قطر",
  karachi: "جامعة العلوم الإسلامية بكراتشي",
  turkey: "رئاسة الشؤون الدينية التركية",
  isna: "أمريكا الشمالية (ISNA)"
 },
 CITIES = [
  ["riyadh", "الرياض", 24.7136, 46.6753, "Asia/Riyadh", "uq"],
  ["makkah", "مكة المكرمة", 21.3891, 39.8579, "Asia/Riyadh", "uq"],
  ["madinah", "المدينة المنورة", 24.5247, 39.5692, "Asia/Riyadh", "uq"],
  ["jeddah", "جدة", 21.4858, 39.1925, "Asia/Riyadh", "uq"],
  ["dammam", "الدمام", 26.4207, 50.0888, "Asia/Riyadh", "uq"],
  ["abha", "أبها", 18.2164, 42.5053, "Asia/Riyadh", "uq"],
  ["cairo", "القاهرة", 30.0444, 31.2357, "Africa/Cairo", "egypt"],
  ["alex", "الإسكندرية", 31.2001, 29.9187, "Africa/Cairo", "egypt"],
  ["mansoura", "المنصورة", 31.0409, 31.3785, "Africa/Cairo", "egypt"],
  ["aswan", "أسوان", 24.0889, 32.8998, "Africa/Cairo", "egypt"],
  ["dubai", "دبي", 25.2048, 55.2708, "Asia/Dubai", "gulf"],
  ["abudhabi", "أبوظبي", 24.4539, 54.3773, "Asia/Dubai", "gulf"],
  ["kuwait", "الكويت", 29.3759, 47.9774, "Asia/Kuwait", "mwl"],
  ["doha", "الدوحة", 25.2854, 51.531, "Asia/Qatar", "uq"],
  ["manama", "المنامة", 26.2235, 50.5876, "Asia/Bahrain", "uq"],
  ["muscat", "مسقط", 23.588, 58.3829, "Asia/Muscat", "mwl"],
  ["amman", "عمّان", 31.9454, 35.9284, "Asia/Amman", "mwl"],
  ["jerusalem", "القدس", 31.7683, 35.2137, "Asia/Jerusalem", "mwl"],
  ["baghdad", "بغداد", 33.3152, 44.3661, "Asia/Baghdad", "mwl"],
  ["damascus", "دمشق", 33.5138, 36.2765, "Asia/Damascus", "mwl"],
  ["beirut", "بيروت", 33.8938, 35.5018, "Asia/Beirut", "mwl"],
  ["khartoum", "الخرطوم", 15.5007, 32.5599, "Africa/Khartoum", "egypt"],
  ["tunis", "تونس", 36.8065, 10.1815, "Africa/Tunis", "mwl"],
  ["algiers", "الجزائر", 36.7538, 3.0588, "Africa/Algiers", "mwl"],
  ["casablanca", "الدار البيضاء", 33.5731, -7.5898, "Africa/Casablanca", "mwl"],
  ["istanbul", "إسطنبول", 41.0082, 28.9784, "Europe/Istanbul", "mwl"],
  ["london", "لندن", 51.5074, -0.1278, "Europe/London", "mwl"]
 ],
 TZ_DEFAULT = {
  "Asia/Riyadh": "riyadh",
  "Africa/Cairo": "cairo",
  "Asia/Dubai": "dubai",
  "Asia/Kuwait": "kuwait",
  "Asia/Qatar": "doha",
  "Asia/Bahrain": "manama",
  "Asia/Muscat": "muscat",
  "Asia/Amman": "amman",
  "Asia/Baghdad": "baghdad",
  "Asia/Damascus": "damascus",
  "Asia/Beirut": "beirut",
  "Africa/Khartoum": "khartoum",
  "Africa/Tunis": "tunis",
  "Africa/Algiers": "algiers",
  "Africa/Casablanca": "casablanca",
  "Europe/Istanbul": "istanbul",
  "Europe/London": "london"
 };
let deviceTZ = "";
try {
 deviceTZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
} catch {}
let P = store.get("wird-prayer", null);
if (!P) {
 const t = CITIES.find(t => t[0] === (TZ_DEFAULT[deviceTZ] || "makkah"));
 P = { city: t[0], name: t[1], lat: t[2], lng: t[3], tz: t[4], method: t[5], asr: 1 };
}
const __tzF = {};
function tzOffset(t, e) {
 if (!t) return -e.getTimezoneOffset() / 60;
 try {
  const a = (
    __tzF[t] ||
    (__tzF[t] = new Intl.DateTimeFormat("en-US", {
     timeZone: t,
     hourCycle: "h23",
     year: "numeric",
     month: "2-digit",
     day: "2-digit",
     hour: "2-digit",
     minute: "2-digit"
    }))
   ).formatToParts(e),
   r = t => +a.find(e => e.type === t).value;
  return (
   Math.round(((Date.UTC(r("year"), r("month") - 1, r("day"), r("hour"), r("minute")) - e.getTime()) / 36e5) * 4) / 4
  );
 } catch {
  return -e.getTimezoneOffset() / 60;
 }
}
function localParts(t, e) {
 const a = tzOffset(t, e),
  r = new Date(e.getTime() + 36e5 * a);
 return {
  y: r.getUTCFullYear(),
  m: r.getUTCMonth() + 1,
  d: r.getUTCDate(),
  h: r.getUTCHours() + r.getUTCMinutes() / 60 + r.getUTCSeconds() / 3600,
  off: a
 };
}
function pnFri(k, f) {
 return "dhuhr" === k && f ? "الجمعة" : PNAMES[k];
}
const PNAMES = { fajr: "الفجر", sunrise: "الشروق", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" },
 fmtT = t => {
  t = ((t % 24) + 24) % 24;
  let e = Math.floor(t),
   a = Math.round(60 * (t - e));
  60 === a && ((e = (e + 1) % 24), (a = 0));
  const r = e < 12 ? "ص" : "م";
  return `${e % 12 || 12}:${pad(a)} ${r}`;
 };
function prayerWallTime(base, hour, zone) {
 const wall = base + Math.round(hour * 3600000);
 const offsets = new Set([-86400000, 0, 86400000].map(delta => tzOffset(zone, new Date(wall + delta)) * 3600000));
 // For a repeated clock time choose the earlier instant. In a gap move forward by the offset change.
 let exact = Infinity,
  forward = Infinity,
  distance = Infinity;
 for (const offset of offsets) {
  const instant = wall - offset;
  const difference = instant + tzOffset(zone, new Date(instant)) * 3600000 - wall;
  if (difference === 0) exact = Math.min(exact, instant);
  else if (difference > 0 && difference < distance) {
   distance = difference;
   forward = instant;
  }
 }
 return Number.isFinite(exact) ? exact : forward;
}
// Cache only the astronomical result, never the current clock or user progress.
const prayerDays = new Map();
function prayerDay(days = 0, now = Date.now()) {
 const zone = P.tz,
  local = localParts(zone, new Date(now));
 const calendar = new Date(Date.UTC(local.y, local.m - 1, local.d + days));
 const base = calendar.getTime(),
  y = calendar.getUTCFullYear(),
  m = calendar.getUTCMonth() + 1,
  d = calendar.getUTCDate();
 const key = JSON.stringify([base, zone, P.lat, P.lng, P.method, P.asr, P.adj]);
 let day = prayerDays.get(key);
 if (!day) {
  day = calculatePrayerDay(base, y, m, d, zone);
  if (prayerDays.size >= 40) prayerDays.delete(prayerDays.keys().next().value);
  prayerDays.set(key, day);
 }
 const L = { y, m, d, h: local.h, off: days === 0 ? local.off : day.referenceOffset };
 return {
  t: { ...day.t },
  L,
  events: { ...day.events },
  isFri: calendar.getUTCDay() === 5,
  at: hour => prayerWallTime(base, hour, zone)
 };
}
function calculatePrayerDay(base, y, m, d, zone) {
 // A reference offset is needed by the astronomical calculation. The conversion
 // back to a displayed clock time uses the offset at each actual prayer instant.
 const referenceOffset = tzOffset(zone, new Date(base + 12 * 3600000));
 const t = PT(y, m, d, P.lat, P.lng, referenceOffset, METHODS[P.method] || METHODS.mwl, +P.asr || 1);
 const adjustments = P.adj || {},
  events = {};
 for (const key in t) {
  if (!Number.isFinite(t[key])) continue;
  const minutes = (t[key] + (+adjustments[key] || 0) / 60) * 60;
  const rounded =
   key === "sunrise" ? Math.floor(minutes + 1e-6) : key === "dhuhr" ? Math.round(minutes) : Math.ceil(minutes - 1e-6);
  const instant = base + Math.round((rounded / 60 - referenceOffset) * 3600000);
  events[key] = instant;
  t[key] = rounded / 60 + (tzOffset(zone, new Date(instant)) - referenceOffset);
 }
 return { t, events, referenceOffset };
}
let toastT,
 prayerCache = null;
function renderPrayer() {
 const now = Date.now(),
  day = prayerDay(0, now),
  { t: t, L: e, isFri: a, events } = day;
 prayerCache = day;
 const r = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
 let n = r.find(a => "sunrise" !== a && events[a] > now) || "fajr";
 (($("#prayerList").innerHTML = r
  .map(
   r =>
    `<li class="${r} ${events[r] <= now && r !== n ? "past" : ""} ${r === n ? "next" : ""}"><span>${"dhuhr" === r && a ? "الجمعة" : PNAMES[r]}</span><strong>${fmtT(t[r])}</strong></li>`
  )
  .join("")),
  ($("#prayerPlace").textContent = `حسب توقيت ${P.name}، بطريقة ${METHOD_NAMES[P.method] || ""}`),
  tickPrayer());
}
function tickPrayer() {
 if (!prayerCache) return;
 const t = localParts(P.tz, new Date());
 if (t.d !== prayerCache.L.d && !tickPrayer._d) {
  tickPrayer._d = 1;
  try {
   renderPrayer();
  } finally {
   tickPrayer._d = 0;
  }
  return;
 }
 const e = prayerCache.events,
  a = ["fajr", "dhuhr", "asr", "maghrib", "isha"],
  now = Date.now();
 let r,
  n = a.find(a => e[a] > now);
 (n ? (r = e[n]) : ((n = "fajr"), (r = prayerDay(1, now).events.fajr)),
  a.some(a => Math.abs(e[a] - now) < 1000) &&
   !tickPrayer._r &&
   ((tickPrayer._r = 1),
   setTimeout(() => {
    tickPrayer._r = 0;
   }, 2000),
   renderPrayer()));
 let s = Math.max(0, Math.round((r - now) / 1000));
 const i = Math.floor(s / 3600),
  o = Math.floor((s % 3600) / 60),
  c = s % 60;
 (($("#nextName").textContent = pnFri(n, prayerCache.isFri)),
  ($("#countdown").textContent = `${i ? i + ":" : ""}${pad(o)}:${pad(c)}`.replace(/\d/g, __ar)),
  ($("#nextPill").hidden = !1),
  ($("#nextPillText").textContent = (m =>
   `${pnFri(n, prayerCache.isFri)} ${m >= 60 ? Math.floor(m / 60) + "س" : ""}${m % 60 ? (m >= 60 ? " " : "") + (m % 60) + "د" : ""}`)(
   Math.ceil(s / 60)
  ).replace(/\d/g, __ar)));
 {
  const tom = !a.some(k => e[k] > now),
   up = tom ? prayerDay(1, now) : prayerCache,
   mm = Math.ceil(s / 60),
   sh = (
    (mm >= 60 ? Math.floor(mm / 60) + "س" : "") +
    (mm % 60 ? (mm >= 60 ? " " : "") + (mm % 60) + "د" : mm === 0 ? "0د" : "")
   ).replace(/\d/g, __ar);
  window.__prayerClock = {
   k: n,
   n: pnFri(n, up.isFri),
   tomorrow: tom,
   time: fmtT(up.t[n]).replace(/\d/g, __ar),
   seconds: s,
   count: $("#countdown").textContent,
   short: sh
  };
  try {
   window.dispatchEvent(new Event("wird-prayer-tick"));
  } catch (x) {}
 }
}
function savePrayer() {
 const saved = window.__wReaderState ? window.__wReaderState.savePrayer(P) : store.set("wird-prayer", P);
 if (saved === false) toast("تعذّر حفظ إعدادات الصلاة. تحقق من مساحة التخزين وأعد المحاولة");
 renderPrayer();
 try {
  window.dispatchEvent(new Event("wird-prayer"));
 } catch {}
}
async function copyText(t) {
 try {
  (await navigator.clipboard.writeText(t), toast("تم النسخ ✓"));
 } catch {
  const e = document.createElement("textarea");
  ((e.value = t), document.body.appendChild(e), e.select());
  try {
   (document.execCommand("copy"), toast("تم النسخ ✓"));
  } catch {
   toast("تعذّر النسخ");
  }
  e.remove();
 }
}
async function shareText(t) {
 const e = `${t}\n\n— من موقع وِرد`;
 if (navigator.share)
  try {
   await navigator.share({ title: "وِرد", text: e, url: location.origin });
  } catch (t) {
   "AbortError" !== t.name && copyText(e);
  }
 else copyText(e + "\n" + location.origin);
}
function toast(t) {
 const e = $("#toast");
 ((e.textContent = t),
  e.classList.add("show"),
  clearTimeout(toastT),
  (toastT = setTimeout(() => e.classList.remove("show"), 2400)));
}
function renderAll() {
 (renderChips(), renderList(), renderToday(), renderStats(), renderTasbih(), updateFav());
}
(bindCards($("#adhkarList")),
 bindCards($("#favoritesList")),
 $("#categories").addEventListener("click", t => {
  const e = t.target.closest("[data-cat]");
  e && (t.preventDefault(), setCategory(e.dataset.cat));
 }),
 $("#searchInput").addEventListener("input", renderList),
 $("#sortSelect").addEventListener("change", renderList),
 $("#clearSearch").addEventListener("click", () => {
  (($("#searchInput").value = ""), renderList(), $("#searchInput").focus());
 }),
 $("#resetFilters").addEventListener("click", () => {
  (($("#searchInput").value = ""), setCategory("all"));
 }),
 $("#jumpFavorites").addEventListener("click", () => {
  (($("#favoritesSection").hidden = !1),
   ($("#library").hidden = !0),
   renderFavorites(),
   $("#favoritesSection").scrollIntoView({ behavior: "smooth" }));
 }),
 $("#closeFavorites").addEventListener("click", () => {
  (($("#favoritesSection").hidden = !0),
   ($("#library").hidden = !1),
   $("#library").scrollIntoView({ behavior: "smooth" }));
 }),
 $("#copyDaily").addEventListener("click", () => copyText(dailyItem().text)),
 $("#shareDaily").addEventListener("click", () => shareText(dailyItem().text)),
 $("#saveDaily").addEventListener("click", () => {
  void toggleWirdFavorite(dailyItem().id);
 }),
 $$("[data-focus]").forEach(t => t.addEventListener("click", () => openFocus(t.dataset.focus))),
 $("#heroStart").addEventListener(
  "click",
  t => {
   (t.stopImmediatePropagation(), openFocus($("#heroStart").dataset.focus));
  },
  !0
 ),
 $("#focusCatBtn").addEventListener("click", () => openFocus(activeCategory)),
 $("#fStage").addEventListener("click", focusTap),
 $("#fRing").addEventListener("click", focusTap),
 $("#fNext").addEventListener("click", focusNext),
 $("#fPrev").addEventListener("click", focusPrev),
 $("#fClose").addEventListener("click", () => closeFocus()),
 $("#fDoneClose").addEventListener("click", () => closeFocus()),
 $("#fDoneShare").addEventListener("click", () =>
  shareText(`أتممت ${catName(F.cat)} اليوم عبر موقع وِرد 🌿\nشاركني الأجر وابدأ وِردك`)
 ),
 $("#fFont").addEventListener("click", () => $("#fontBtn").click()),
 document.addEventListener("keydown", t => {
  $("#focus").hidden ||
   ("Escape" === t.key
    ? closeFocus()
    : " " === t.key || "Enter" === t.key
      ? (t.preventDefault(), focusTap())
      : "ArrowLeft" === t.key
        ? focusNext()
        : "ArrowRight" === t.key && focusPrev());
 }));
let tx = null;
($("#fStage").addEventListener(
 "touchstart",
 t => {
  tx = t.touches[0].clientX;
 },
 { passive: !0 }
),
 $("#fStage").addEventListener("touchend", t => {
  if (null === tx) return;
  const e = t.changedTouches[0].clientX - tx;
  ((tx = null), Math.abs(e) > 70 && (t.preventDefault(), e < 0 ? focusNext() : focusPrev()));
 }),
 window.addEventListener("popstate", () => {
  if (!$("#focus").hidden) return void closeFocus(!0);
  setCategory(slugFromPath() || "all", !1);
 }),
 $("#phraseChips").addEventListener("click", t => {
  const e = t.target.closest("[data-p]");
  e && ((TS.p = +e.dataset.p), (TS.count = 0), renderTasbih());
 }),
 $("#targetSeg").addEventListener("click", t => {
  const e = t.target.closest("[data-t]");
  e && ((TS.target = +e.dataset.t), renderTasbih());
 }),
 $("#dial").addEventListener("click", () => {
  (TS.count++,
   (day.tasbih = (day.tasbih || 0) + 1),
   saveDay(),
   TS.target && TS.count === TS.target ? (vib([40, 80, 40]), toast(`أتممت ${TS.target} — ${PHRASES[TS.p]}`)) : vib(8),
   renderTasbih(),
   renderStats());
 }),
 $("#minusBtn").addEventListener("click", () => {
  TS.count > 0 && (TS.count--, renderTasbih());
 }),
 $("#resetBtn").addEventListener("click", () => {
  ((TS.count = 0), renderTasbih());
 }),
 $("#fontBtn").addEventListener("click", () => {
  const t = document.documentElement.classList.toggle("large-text");
  (store.set("wird-large-text", t), toast(t ? "تم تكبير الخط" : "حجم الخط الافتراضي"));
 }),
 $("#themeBtn").addEventListener("click", () => {
  const t = document.documentElement.classList.toggle("dark");
  (store.set("wird-dark", t), (document.querySelector('meta[name="theme-color"]').content = t ? "#0a110e" : "#0d2a21"));
 }));
const navLinks = $$(".bottom-nav a"),
 io =
  "IntersectionObserver" in window
   ? new IntersectionObserver(
      t =>
       t.forEach(t => {
        if (t.isIntersecting) {
         const e = t.target.id;
         navLinks.forEach(t =>
          t.classList.toggle("active", t.getAttribute("href") === "#" + e || ("main" === e && "home" === t.dataset.nav))
         );
        }
       }),
      { rootMargin: "-45% 0px -50% 0px" }
     )
   : null;
let installPrompt;
(io && ["library", "tasbih", "prayer"].forEach(t => io.observe($("#" + t))),
 io && io.observe($(".hero")),
 document.addEventListener("visibilitychange", () => {
  document.hidden || (rollDayIfNeeded(), renderPrayer());
 }),
 window.addEventListener("beforeinstallprompt", t => {
  (t.preventDefault(), (installPrompt = t), ($("#installBtn").hidden = !1));
 }),
 $("#installBtn").addEventListener("click", async () => {
  installPrompt &&
   (installPrompt.prompt(), await installPrompt.userChoice, (installPrompt = null), ($("#installBtn").hidden = !0));
 }),
 (store.remove = t => {
  try {
   localStorage.removeItem(t);
  } catch {}
 }),
 store.remove("wird-progress"),
 store.remove("wird-counter"));
const initial = slugFromPath();
((activeCategory = initial || timeCategory()),
 hydrateIcons(),
 ($("#year").textContent = new Date().getFullYear()),
 renderGreeting(),
 renderDaily(),
 renderAll(),
 renderPrayer(),
 setInterval(tickPrayer, 1e3),
 setInterval(rollDayIfNeeded, 6e4),
 ($("#libTitle").textContent = catName(activeCategory)),
 initial && ((document.title = `${catName(initial)} | وِرد`), setTimeout(() => $("#library").scrollIntoView(), 60)),
 "serviceWorker" in navigator &&
  "https:" === location.protocol &&
  (window.__WIRD_NATIVE
   ? navigator.serviceWorker
      .getRegistrations()
      .then(r => {
       r.forEach(x => x.unregister());
       return caches.keys();
      })
      .then(k => k.forEach(c => c !== "wird-mushaf-v1" && caches.delete(c)))
      .catch(() => {})
   : window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}))));
/*time*/
/* مصدر واحد للوقت: ساعة المدينة المختارة، صيغة ١٢ ساعة، والصلاة القادمة */
function __nowH() {
 try {
  return localParts(P.tz, new Date()).h;
 } catch (e) {
  var n = new Date();
  return n.getHours() + n.getMinutes() / 60 + n.getSeconds() / 3600;
 }
}
window.__cityH = window.__nowH;
window.__t12 = function (h) {
 return __ar(fmtT(h));
};
