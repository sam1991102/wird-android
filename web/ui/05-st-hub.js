/*st-hub*/ (function () {
 var icon = function (d) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>";
 };
 var G = [
  [
   "الصلاة والأذان",
   [
    [
     "st-prayer",
     "الموقع والمواقيت",
     "المدينة وطريقة حساب المواقيت",
     "#3fb27f",
     '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M12 2.5A7 7 0 0 0 5 9.6c0 4.4 4.3 9.1 6.4 11.4a.8.8 0 0 0 1.2 0C14.7 18.7 19 14 19 9.6a7 7 0 0 0-7-7.1Zm0 3.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path opacity=".7" d="M11.3 7h1.4v2.2l1.8.8-.6 1.2-2.6-1.3Z"/></g>'
    ],
    [
     "st-adhan",
     "الأذان",
     "الصوت الافتراضي والأذونات واختبار الإشعار",
     "#f0a03c",
     '<g fill="currentColor" stroke="none"><path d="M10 6.6l.7-4.5c2.9-.8 6.2.1 8 1.9l-.9 3.8-2-.6z"/><path d="M10.5 7.7l6.9 1.1-.2 1.3-.6.7-.7-.5a1.6 1.6 0 0 0-2.1.3l-2.7 3.1a5.7 5.7 0 0 1-1.3-3.4zM8.9 9.3l-.2 1.8c0 1.4.5 2.6 1.2 3.6l-1 1.2-1.5-.6c.1-1.6.7-3.8 1.5-6z" opacity=".7"/><path d="M16.2 11.5c.5-.7 1.4-.5 1.6.2l.2 1.4-1.1 1.8-1.5 1.4a2.2 2.2 0 0 1-3.1-3l1.9-2.2c.5-.6 1.1-.8 1.4-.3.1.2 0 .5-.2.8l-.8 1z"/><path d="M11.2 16.4a3.1 3.1 0 0 0 4.8 1l2.4-2.3 2.1.9c1.6.7 2 1.8 1.7 3.1l-.8 3.1H7.5l1.4-4.5z" opacity=".8"/><path d="M5.3 14.8a1.9 1.9 0 0 1 2.6 2.8l-1.2 1.1-2.6-2.8zm-.7 3-.6.6-2.3 2.3a.7.7 0 0 1-1-1l2.8-2.9z"/></g>'
    ],
    [
     "notif",
     "تنبيهات كل صلاة",
     "تخصيص الفجر والظهر وباقي الصلوات",
     "#d8b86c",
     '<g fill="currentColor" stroke="none"><path d="M6 15.6c1.3-1.4 1.5-3.4 1.5-5.6a4.5 4.5 0 0 1 9 0c0 2.2.3 4.2 1.5 5.6l.8 1a.8.8 0 0 1-.6 1.3H5.8a.8.8 0 0 1-.6-1.3Zm4 4h4a2 2 0 0 1-4 0Z"/><path opacity=".7" d="M3 10c0-2.1 1-4 2.5-5.2l1 1.2A5.2 5.2 0 0 0 4.6 10Zm16.4 0a5.2 5.2 0 0 0-1.9-4l1-1.2A6.8 6.8 0 0 1 21 10Z"/></g>'
    ]
   ]
  ],
  [
   "التذكيرات",
   [
    [
     "st-alarm",
     "منبّه الفجر",
     "تنبيه مستمر مع غفوة حتى تستيقظ",
     "#ff9f0a",
     '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M12 5.3a7.4 7.4 0 1 0 0 14.8 7.4 7.4 0 0 0 0-14.8ZM11.2 8v5.2l3.4 2 .8-1.3-2.6-1.5V8Z"/><path opacity=".72" d="M4 3h4l-5 4V5a2 2 0 0 1 1-2Zm12 0h4a2 2 0 0 1 1 2v2ZM6 18l1.3 1-1.7 2.3-1.4-1Zm12 0 1.8 2.3-1.4 1-1.7-2.3Z"/></g>'
    ],
    [
     "st-dr",
     "ذكر الساعة",
     "ذكر قصير كل ساعة يُعدّ من الإشعار",
     "#5cc0e8",
     '<g fill="currentColor" stroke="none"><circle cx="12" cy="4.5" r="1.65"/><circle cx="17.2" cy="6.9" r="1.65"/><circle cx="19" cy="12" r="1.65"/><circle cx="16.8" cy="16.8" r="1.65"/><circle cx="12" cy="18.7" r="1.65"/><circle cx="7.2" cy="16.8" r="1.65"/><circle cx="5" cy="12" r="1.65"/><circle cx="6.8" cy="6.9" r="1.65"/><path opacity=".7" d="M11 9h1.6v2.5l2.2 1-.6 1.4-3.2-1.4zm.2 11h1.6v2.4h-1.6z"/></g>'
    ],
    [
     "st-fast",
     "تذكير الصيام",
     "الإثنين والخميس والأيام البيض والمواسم",
     "#41c3b0",
     '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M4 9h16l-2 9a2 2 0 0 1-2 1.6H8A2 2 0 0 1 6 18Zm3 3 1 4h8l1-4Z"/><path opacity=".7" d="M3 9h18V7H3Zm13-6a3.3 3.3 0 0 0 3.6 2.2A3.2 3.2 0 1 1 16 3ZM9 5a1 1 0 1 0-2 0v2h2Z"/></g>'
    ],
    [
     "st-remind",
     "إضافة إلى التقويم",
     "تصدير التذكيرات إلى تطبيق التقويم",
     "#8a8cf5",
     '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M4 9h16v9.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5Zm7.2 2v3.2H8v1.6h3.2V19h1.6v-3.2H16v-1.6h-3.2V11Z"/><path opacity=".7" d="M4 7a2 2 0 0 1 2-2h1V3h2v2h6V3h2v2h1a2 2 0 0 1 2 2v.5H4Z"/></g>'
    ]
   ]
  ],
  [
   "القراءة والمظهر",
   [
    [
     "st-look",
     "المظهر",
     "الألوان والخطوط والشكل والوضع الليلي",
     "#c058c9",
     '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M9 3.4a9 9 0 0 1 12 8.4c0 2-1.4 3.4-3.2 3.4h-1.6c-1.7 0-2.5 1.3-1.7 2.6.9 1.6-.1 3.1-2.2 3.1A9 9 0 0 1 9 3.4ZM7.5 9a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm3.9-3.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm4.5 1.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/></g>'
    ],
    [
     "st-qari",
     "المصحف والقارئ",
     "التلاوة والوضع الليلي والقراءة بلا إنترنت",
     "#4aa3df",
     '<g fill="currentColor" stroke="none"><path d="M3 5.5a9 9 0 0 1 8 1.6v11.3a9 9 0 0 0-8-1.4Zm10 1.6a9 9 0 0 1 8-1.6v5.1h-3.5l-1.3 2.1H13Z"/><path opacity=".7" d="M14 14h2v3h-2Zm3.3-1.5h1.6v6h-1.6Zm3-1h1.6v8h-1.6Z"/></g>'
    ]
   ]
  ],
  [
   "البيانات والتطبيق",
   [
    [
     "st-store",
     "التخزين وبدون إنترنت",
     "المساحة المستخدمة وتحميل المصحف كاملًا",
     "#5b8def",
     '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/></g>'
    ],
    [
     "st-data",
     "النسخ الاحتياطي والبيانات",
     "حفظ وِردك واستعادته ومسح التقدّم",
     "#7d7ff0",
     '<g fill="currentColor" stroke="none"><ellipse cx="11" cy="5.7" rx="7.2" ry="3.2"/><path opacity=".7" d="M3.8 8.5a16.3 16.3 0 0 0 14.4 0v3.1c0 1.6-3.2 3.1-7.2 3.1s-7.2-1.5-7.2-3.1Zm0 5.8c1.4.9 3.6 1.4 5.7 1.5v3.4c-3.2-.3-5.7-1.6-5.7-3Z"/><path d="M16 13h1.7v4.1l1.4-1.4 1.2 1.2-3.4 3.4-3.5-3.4 1.2-1.2 1.4 1.4Z"/></g>'
    ],
    [
     "x-setup",
     "معالج الإعداد",
     "المواقيت والأذان والتذكيرات خطوة بخطوة",
     "#2f8a64",
     '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M6 5h2.5a3.5 3.5 0 0 1 7 0H18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm4.5 0h3a1.5 1.5 0 0 0-3 0ZM7 12l2 2 3.4-3.5-1.1-1.1L9 11.7l-.9-.9Zm6.7-.4h3.5V10h-3.5ZM7 17l2 2 3.4-3.5-1.1-1.1L9 16.7l-.9-.9Zm6.7-.4h3.5V15h-3.5Z"/></g>'
    ],
    [
     "st-about",
     "عن وِرد",
     "المبادئ والمصادر والتواصل",
     "#9aa3ad",
     '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M12 2.7a9.3 9.3 0 1 1 0 18.6 9.3 9.3 0 0 1 0-18.6ZM12 6.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm-1 4v6.8h2v-6.8Z"/></g>'
    ]
   ]
  ]
 ];
 /* أي صفحة إعدادات تتقفل بأي طريقة (رجوع، الشريط السفلي، إغلاق الكل) لازم قسمها يرجع مكانه، وإلا يضيع ومتفتحش مرة أخرى */
 var layers = [],
  serial = 0;
 function settingsTop() {
  var item = layers[layers.length - 1];
  return item && item.el;
 }
 function closeLayer(el) {
  var i = layers.findIndex(function (x) {
   return x.el === el;
  });
  if (i < 0) return;
  var item = layers[i];
  layers.splice(i).forEach(function (x) {
   x.el.inert = false;
   x.el.removeAttribute("data-settings-layer");
  });
  var top = settingsTop();
  if (top) top.inert = false;
  if (item.trigger?.isConnected && !item.trigger.closest("[hidden],[inert]"))
   item.trigger.focus({ preventScroll: true });
 }
 function focusLayer(el, trigger) {
  if (!el || settingsTop() === el) return;
  var parent = settingsTop(),
   title = el.querySelector("h1,#stT");
  layers.push({ el: el, trigger: trigger || document.activeElement });
  el.dataset.settingsLayer = "true";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  if (title) {
   if (!title.id) title.id = "wird-settings-title-" + ++serial;
   el.setAttribute("aria-labelledby", title.id);
  }
  if (parent) parent.inert = true;
  el.tabIndex = -1;
  const back = Array.from(el.querySelectorAll(".wp-back,[data-x]")).find(
   b => b.getClientRects().length && getComputedStyle(b).visibility === "visible"
  );
  (back || el).focus({ preventScroll: true });
 }
 window.__wSettingsFocus = focusLayer;
 window.__wSettingsClose = closeLayer;
 __wOnDom(function () {
  var lost = layers.find(function (x) {
   return !x.el.isConnected || x.el.hidden;
  });
  if (lost) closeLayer(lost.el);
 });
 document.addEventListener(
  "keydown",
  function (e) {
   if (document.querySelector("dialog[open],.su-ov:not([hidden])")) return;
   var top = settingsTop();
   if (!top) return;
   if (e.key === "Escape") {
    var close = top.querySelector(".wp-back,[data-x]");
    if (close) {
     e.preventDefault();
     e.stopImmediatePropagation();
     close.click();
    }
    return;
   }
   var row = e.target.closest?.(".sh-row[data-id]");
   if (row && top.contains(row) && !e.repeat && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    row.click();
    return;
   }
   if (e.key !== "Tab") return;
   var stops = Array.from(top.querySelectorAll("button,a[href],input,select,textarea,[tabindex]")).filter(function (x) {
    return (
     x.tabIndex >= 0 &&
     !x.disabled &&
     x.getClientRects().length > 0 &&
     getComputedStyle(x).visibility !== "hidden" &&
     !x.closest("[hidden],[inert]")
    );
   });
   if (!stops.length) {
    e.preventDefault();
    top.focus();
    return;
   }
   var first = stops[0],
    last = stops[stops.length - 1],
    active = document.activeElement;
   if (
    !top.contains(active) ||
    active === top ||
    (e.shiftKey && active === first) ||
    (!e.shiftKey && active === last)
   ) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
   }
  },
  true
 );
 const rows = new Map(G.flatMap(group => group[1]).map(row => [row[0], row]));
 const switches = { "st-alarm": "#alOn", "st-dr": "#drOn", "st-fast": "[data-hf=on]" };
 let pending = null,
  hub;
 function refresh() {
  if (!hub) return;
  const state = window.__wirdPush?.state() || {};
  const count = Object.values(state.pr || {}).filter(Boolean).length;
  const digits = document.documentElement.lang === "en" ? "en" : "ar-EG";
  const values = {
   "st-prayer": typeof P !== "undefined" && P.name,
   "st-adhan": window.__ADHANS?.[state.sound]?.n,
   notif: state.pr ? count.toLocaleString(digits) + " من " + (5).toLocaleString(digits) : "",
   "st-look": document.documentElement.classList.contains("dark")
    ? "ليلي"
    : document.documentElement.classList.contains("sepia")
      ? "ورقي"
      : "نهاري",
   "st-qari": document.querySelector("#qariSel")?.selectedOptions[0]?.textContent
  };
  for (const [id, value] of Object.entries(values)) {
   const label = hub.querySelector('[data-id="' + id + '"] small');
   const text = value || rows.get(id)[2];
   if (label && label.textContent !== text) label.textContent = text;
  }
  for (const [id, selector] of Object.entries(switches)) {
   const control = document.querySelector(selector),
    btn = hub.querySelector('[data-toggle="' + id + '"]');
   if (btn.disabled !== (!control || control.disabled)) btn.disabled = !control || control.disabled;
   if (btn.ariaChecked !== String(!!control?.checked)) btn.setAttribute("aria-checked", String(!!control?.checked));
  }
 }
 function open(row, trigger) {
  const [id, title, sub] = row;
  if (id === "notif") return window.__openNotif?.();
  if (id === "st-prayer") {
   const page = window.__openPrayerSettings?.();
   if (page) focusLayer(page.el, trigger);
   return page;
  }
  if (id === "st-store") return window.__openStorage?.();
  if (id === "x-setup") return window.__openSetup?.(true);
  const sec = document.getElementById(id);
  if (!sec) {
   pending = { row, trigger };
   return;
  }
  if (sec.closest(".wp-page")) return;
  const marker = document.createComment("settings:" + id);
  sec.before(marker);
  const page = window.__wPage({ title, sub, cls: "nt-page sh-page" });
  page.body.classList.add("nt-body");
  sec.hidden = false;
  page.body.append(sec);
  for (const input of sec.querySelectorAll("input,select")) {
   const label = input.closest(".st-row")?.querySelector("strong")?.textContent;
   if (label && !input.matches("[aria-label],[aria-labelledby]") && !input.labels?.[0]?.textContent.trim())
    input.setAttribute("aria-label", (input.type === "time" ? "وقت " : "") + label);
  }
  // Restore the same controls synchronously even on bottom navigation.
  page.el.remove = function () {
   if (marker.parentNode) marker.replaceWith(sec);
   Element.prototype.remove.call(this);
   closeLayer(this);
   refresh();
  };
  focusLayer(page.el, trigger);
  return page.el;
 }
 function navigate(id) {
  pending = null;
  if (!rows.has(id)) return;
  if (!hub || hub.closest(".st").hidden) window.__openSettings();
  return open(rows.get(id), hub.querySelector('[data-id="' + id + '"]'));
 }
 window.__openSettingsPage = navigate;
 __wOnDom(function () {
  if (!hub || hub.closest(".st").hidden) {
   pending = null;
   return;
  }
  if (pending && document.getElementById(pending.row[0])) {
   const { row, trigger } = pending;
   pending = null;
   open(row, trigger);
  }
  if (hub.querySelector("[data-toggle]:disabled")) refresh();
 });
 function entry([id, title, desc, color, svg]) {
  if (id === "x-setup") return "";
  const toggle = switches[id]
   ? '<button type="button" role="switch" aria-checked="false" disabled data-toggle="' +
     id +
     '" aria-label="' +
     title +
     '"></button>'
   : "";
  return (
   '<div class="sh-entry"><button type="button" class="sh-row" data-id="' +
   id +
   '"><span class="nt-ic" style="--c:' +
   color +
   '">' +
   icon(svg) +
   '</span><span class="sh-tx"><b>' +
   title +
   "</b>" +
   "<small>" +
   desc +
   "</small></span>" +
   (toggle ? "" : '<span class="sh-ch" aria-hidden="true">‹</span>') +
   "</button>" +
   toggle +
   "</div>"
  );
 }
 function build(st) {
  const body = st.querySelector(".st-body");
  st.classList.add("hub");
  const h = (hub = document.createElement("div"));
  h.className = "sh-hub";
  h.innerHTML =
   '<div class="sh-hero"><h1>الإعدادات</h1><button type="button" data-id="x-setup">معالج الإعداد ←</button></div>' +
   '<label class="sh-search"><input type="search" aria-label="بحث في الإعدادات" autocomplete="off" placeholder="ابحث في الإعدادات"></label>' +
   '<p class="sh-no-results" role="status" hidden>لا توجد إعدادات مطابقة.</p>' +
   G.map(
    ([title, items]) =>
     '<div class="sh-g"><h2>' + title + '</h2><div class="sh-list">' + items.map(entry).join("") + "</div></div>"
   ).join("") +
   '<p class="sh-ver"></p>';
  h.querySelector(".sh-ver").textContent = st.querySelector(".st-ver")?.textContent || "";
  body.prepend(h);
  const ready = document.createElement("div");
  h.querySelector(".sh-search").after(ready);
  window.__wirdReady?.card(ready, { hideOk: true });
  h.addEventListener("click", function (e) {
   const btn = e.target.closest("[data-toggle],button[data-id]");
   if (!btn) return;
   if (btn.dataset.id) {
    navigate(btn.dataset.id);
    return;
   }
   if (!btn.dataset.toggle) return;
   const control = document.querySelector(switches[btn.dataset.toggle]);
   if (control && !control.disabled) {
    control.click();
    refresh();
   }
  });
  var extra = {
   "st-prayer": "المدينة القبلة الموقع المذهب الحساب الدقائق الإقامة",
   notif: "الفجر الظهر العصر المغرب العشاء وقت التنبيه الإقامة",
   "st-adhan": "الموذن صامت صوت من الجهاز الاشعار الصلاحيات",
   "st-look": "الحجم التباين الالوان الثيم الخط الزوايا الايقونات الحركة الظلال الرسومات",
   "st-qari": "تنزيل اوفلاين تفسير القارئ المصحف خط القراءة صفحة",
   "st-store": "تخزين مساحة كاش ذاكرة اوفلاين تحميل مسح",
   "st-data": "استرجاع تصدير نقل المحفوظات الملاحظات",
   "st-about": "الخصوصية التواصل المصادر الاصدار"
  };
  var normalize = function (s) {
   return s
    .replace(/[ً-ٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase();
  };
  h.querySelector("input").addEventListener("input", function (e) {
   var query = normalize(e.target.value.trim()).split(/\s+/).filter(Boolean),
    any = false;
   for (const group of h.querySelectorAll(".sh-g")) {
    let found = false;
    for (const row of group.querySelectorAll(".sh-row")) {
     const id = row.dataset.id;
     const words = normalize([row.textContent, rows.get(id)?.[2], extra[id]].join(" "));
     const match = query.every(word => words.includes(word));
     (row.closest(".sh-entry") || row).hidden = !match;
     if (match) found = true;
    }
    group.hidden = !found;
    if (found) any = true;
   }
   ready.style.display = query.length ? "none" : "";
   h.querySelector(".sh-no-results").hidden = any;
  });
 }
 window.__wSettingsMount = function (st) {
  if (!hub) build(st);
  const search = hub.querySelector("input");
  search.value = "";
  refresh();
  search.dispatchEvent(new Event("input"));
 };
 document.addEventListener("change", function (e) {
  if (e.target.closest(".st-sec,.nt-page")) queueMicrotask(refresh);
 });
 for (const event of ["wird-prayer", "wird-theme", "wird-adhan-sounds"]) window.addEventListener(event, refresh);
})();
