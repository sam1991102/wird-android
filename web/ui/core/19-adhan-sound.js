(function () {
 try {
  const d = new Date().toISOString().slice(0, 10);
  if (localStorage.getItem("wird-ping") === d) return;
  let id = localStorage.getItem("wird-anon");
  if (!id) {
   id = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, "0")).join("");
   localStorage.setItem("wird-anon", id);
  }
  const ua = navigator.userAgent;
  const os = /android/i.test(ua)
   ? "android"
   : /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
     ? "ios"
     : /windows/i.test(ua)
       ? "windows"
       : /mac/i.test(ua)
         ? "mac"
         : /linux/i.test(ua)
           ? "linux"
           : "other";
  const sa = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  setTimeout(
   () =>
    fetch("/api/ping", {
     method: "POST",
     headers: { "content-type": "application/json" },
     body: JSON.stringify({ id, os, sa }),
     keepalive: true
    })
     .then(() => localStorage.setItem("wird-ping", d))
     .catch(() => {}),
   3000
  );
 } catch (e) {}
})();

(function () {
 const T = m => typeof toast === "function" && toast(m);
 const db = () =>
  new Promise((res, rej) => {
   const r = indexedDB.open("wird-files", 1);
   r.onupgradeneeded = () => r.result.createObjectStore("f");
   r.onsuccess = () => res(r.result);
   r.onerror = () => rej(r.error);
  });
 const get = k =>
  db().then(
   d =>
    new Promise(res => {
     const q = d.transaction("f").objectStore("f").get(k);
     q.onsuccess = () => res(q.result || null);
     q.onerror = () => res(null);
    })
  );
 const put = (k, v) =>
  db().then(
   d =>
    new Promise((res, rej) => {
     const t = d.transaction("f", "readwrite");
     v == null ? t.objectStore("f").delete(k) : t.objectStore("f").put(v, k);
     t.oncomplete = res;
     t.onerror = () => rej(t.error);
    })
  );
 let url = null;
 const apply = b => {
  const A = window.__ADHANS;
  if (!A) return;
  if (url) {
   URL.revokeObjectURL(url);
   url = null;
  }
  if (b) {
   url = URL.createObjectURL(b.blob);
   A.custom = { n: "صوتي: " + (b.name || "ملف من جهازي").replace(/\.[a-z0-9]+$/i, "").slice(0, 28), u: url };
  } else delete A.custom;
  window.dispatchEvent(new Event("wird-adhan-sounds"));
 };
 const native = () => window.__WIRD_NATIVE && window.Capacitor?.Plugins?.WirdAdhan;
 const encode = blob =>
  new Promise((resolve, reject) => {
   const reader = new FileReader();
   reader.onload = () => resolve(String(reader.result).split(",")[1]);
   reader.onerror = reject;
   reader.readAsDataURL(blob);
  });
 async function upload(b) {
  const plugin = native();
  if (!plugin) return;
  const before = await plugin.customAdhanStatus();
  if (before.id === b.nativeId) {
   window.__wirdCustomAdhanReady = true;
   return;
  }
  const size = 256 * 1024;
  for (let offset = 0; offset < b.blob.size; offset += size) {
   const end = Math.min(offset + size, b.blob.size);
   await plugin.saveCustomAdhanChunk({
    id: b.nativeId,
    offset,
    data: await encode(b.blob.slice(offset, end)),
    complete: end === b.blob.size
   });
  }
  window.__wirdCustomAdhanReady = true;
 }
 const soundId = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
 const rearm = () => {
  if (native()) window.__wirdPush?.sync(true).catch(function () {});
 };
 let busy = false;
 get("adhan")
  .then(async b => {
   if (b && native()) {
    if (!b.nativeId) {
     b.nativeId = soundId();
     await put("adhan", b);
    }
    try {
     await upload(b);
     rearm();
    } catch (error) {
     window.__wirdCustomAdhanReady = false;
    }
   }
   apply(b);
   try {
    const S = JSON.parse(localStorage.getItem("wird-push") || "{}");
    if (S.sound === "custom" && !b) {
     S.sound = "none";
     var live = window.__wirdPush?.state();
     if (live) live.sound = "none";
     localStorage.setItem("wird-push", JSON.stringify(S));
    }
   } catch (e) {}
  })
  .catch(() => {});
 const row = () => {
  const ad = document.querySelector("#st-adhan");
  if (!ad || ad.querySelector(".cu-row")) return;
  const sel = ad.querySelector("#azSound");
  if (!sel) return;
  const has = () => !!(window.__ADHANS && __ADHANS.custom);
  const syncOpt = () => {
   let o = sel.querySelector('option[value="custom"]');
   if (has()) {
    if (!o) {
     o = document.createElement("option");
     o.value = "custom";
     sel.appendChild(o);
    }
    o.textContent = __ADHANS.custom.n;
   } else if (o) o.remove();
  };
  syncOpt();
  try {
   const S = JSON.parse(localStorage.getItem("wird-push") || "{}");
   if (S.sound === "custom" && has()) sel.value = "custom";
  } catch (e) {}
  const r = document.createElement("div");
  r.className = "st-row cu-row";
  r.innerHTML =
   '<div class="st-l"><strong>صوت أذان من جهازك</strong><small class="cu-s">' +
   (has()
    ? "تم إضافة: " + esc(__ADHANS.custom.n.replace(/^صوتي: /, ""))
    : "اختر ملفًا صوتيًا من هاتفك (حتى ١٥ ميجا) ليُستخدم عند الأذان") +
   '</small></div><div class="st-c"><button type="button" class="btn btn-ghost btn-sm" data-cu="pick">' +
   (has() ? "تغيير" : "اختيار ملف") +
   "</button>" +
   (has() ? '<button type="button" class="btn btn-ghost btn-sm" data-cu="del">حذف</button>' : "") +
   '<input type="file" hidden></div>';
  const host = sel.closest(".st-row") || sel.parentElement;
  host.after(r);
  const inp = r.querySelector("input");
  r.addEventListener("click", async e => {
   const b = e.target.closest("[data-cu]");
   if (!b || busy) return;
   if (b.dataset.cu === "pick") {
    inp.click();
    return;
   }
   busy = true;
   b.disabled = true;
   try {
    if (native()) {
     await native().removeCustomAdhan();
     window.__wirdCustomAdhanReady = false;
    }
    const wc = sel.value === "custom";
    await put("adhan", null);
    apply(null);
    syncOpt();
    const live = window.__wirdPush?.state();
    if (live) {
     Object.values(live.cfg || {}).forEach(config => {
      if (config.sound === "custom") delete config.sound;
     });
     try {
      localStorage.setItem("wird-push", JSON.stringify(live));
     } catch (error) {}
    }
    if (wc) {
     sel.value = "none";
     sel.dispatchEvent(new Event("change", { bubbles: true }));
    } else rearm();
    r.remove();
    row();
    T("تم حذف الصوت");
   } catch (error) {
    T("تعذّر حذف الصوت");
   } finally {
    busy = false;
    b.disabled = false;
   }
  });
  inp.addEventListener("change", async () => {
   const f = inp.files && inp.files[0];
   if (!f || busy) return;
   if (f.size > 15 * 1024 * 1024) {
    T("الملف أكبر من ١٥ ميجا");
    return;
   }
   if (!/\.(mp3|m4a|aac|wav|ogg|oga|opus|mp4)$/i.test(f.name) && !/^audio\//.test(f.type || "")) {
    T("اختر ملفًا صوتيًا (MP3 أو M4A)");
    inp.value = "";
    return;
   }
   const ok = await new Promise(res => {
    const a = new Audio();
    const u2 = URL.createObjectURL(f);
    a.preload = "metadata";
    a.onloadedmetadata = () => {
     URL.revokeObjectURL(u2);
     res(true);
    };
    a.onerror = () => {
     URL.revokeObjectURL(u2);
     res(false);
    };
    a.src = u2;
   });
   if (!ok) {
    T("تعذّر تشغيل هذا الملف، جرّب ملف MP3");
    return;
   }
   busy = true;
   r.querySelectorAll("button").forEach(button => (button.disabled = true));
   let previous;
   try {
    previous = await get("adhan");
    const b = { blob: f, name: f.name, nativeId: soundId() };
    await put("adhan", b);
    try {
     await upload(b);
    } catch (error) {
     await put("adhan", previous || null);
     throw error;
    }
    apply(b);
    syncOpt();
    sel.value = "custom";
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    r.remove();
    row();
    T("تم حفظ الصوت واختياره للأذان");
   } catch (error) {
    T("تعذّر حفظ الصوت للأذان");
   } finally {
    busy = false;
    r.querySelectorAll("button").forEach(button => (button.disabled = false));
   }
  });
 };
 const esc = t => String(t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
 row();
 __wOnDom(() => {
  clearTimeout(row.t);
  row.t = setTimeout(row, 150);
 });
})();

/* قائمة الأذانات من الخادم. بنحفظ آخر نسخة على الجهاز ونشغّل منها فورًا، لكي أول جدولة للأذان (بعد فتح التطبيق بثواني، أو من غير نت)
   ما تتعملش قبل ما الأصوات تتعرف وتنزل كلها تنبيهات صامتة — ده اللي كان موقّف الأذان */
(function () {
 var K = "wird-adhl",
  init = function (l) {
   const A = window.__ADHANS;
   if (!A || !Array.isArray(l) || !l.length) return false;
   window.__ADHL = l;
   window.__adhanFor = function (p, snd) {
    var L = window.__ADHL || [],
     m = /^([mk])(\d+)$/.exec(snd || "");
    if (!m) return null;
    var a = L.find(function (x) {
     return x.id == +m[2];
    });
    if (!a) return null;
    var U = function (x) {
      return "/media/a/" + x.id + ".mp3?v=" + (x.size || 0);
     },
     same = L.filter(function (x) {
      return x.name === a.name;
     });
    if (m[1] === "k") return a.tk ? U(a) + "#t=0," + a.tk : U(a);
    if (p === "fajr") {
     var f = same.find(function (x) {
      return x.fajr;
     });
     return U(f || a);
    }
    var g = same.find(function (x) {
     return !x.fajr;
    });
    if (g) return U(g);
    return a.tk ? U(a) + "#t=0," + a.tk : U(a);
   };
   var seen = {};
   l = l
    .filter(function (a) {
     var k = a.name;
     if (seen[k]) return false;
     seen[k] = 1;
     return true;
    })
    .map(function (a) {
     var r = window.__ADHL.filter(function (x) {
      return x.name === a.name && !x.fajr;
     })[0];
     return r || a;
    });
   const ar = n => String(n);
   l.forEach(a => {
    const u = "/media/a/" + a.id + ".mp3?v=" + (a.size || 0);
    var hasF = window.__ADHL.some(function (x) {
      return x.name === a.name && x.fajr;
     }),
     hasR = window.__ADHL.some(function (x) {
      return x.name === a.name && !x.fajr;
     });
    A["m" + a.id] = {
     n: a.name + (hasF && hasR ? " (عادي + فجر)" : hasF ? " (أذان الفجر — تكبير فقط لباقي الصلوات)" : ""),
     u
    };
    if (a.tk) A["k" + a.id] = { n: "تكبير فقط — " + a.name, u: u + "#t=0," + a.tk };
   });
   try {
    const S = JSON.parse(localStorage.getItem("wird-push") || "{}");
    const W =
     l.find(function (x) {
      return /وديع/.test(x.name);
     }) || l[0];
    const first = W ? (W.tk ? "k" : "m") + W.id : "none";
    if (W && localStorage.getItem("wird-def-v") !== "1") {
     S.sound = first;
     localStorage.setItem("wird-push", JSON.stringify(S));
     localStorage.setItem("wird-def-v", "1");
     try {
      var M = window.__wirdPush && __wirdPush.state();
      if (M) M.sound = first;
      var sl = document.getElementById("azSound");
      if (sl) sl.value = first;
     } catch (e) {}
    }
    if (
     (/^[mk]\d+$/.test(S.sound || "") && !A[S.sound]) ||
     !S.sound ||
     /^(a\d|t\d|e\d|u\d)$/.test(S.sound) ||
     (S.sound === "none" && !localStorage.getItem("wird-snd-none"))
    ) {
     S.sound = first;
     localStorage.setItem("wird-push", JSON.stringify(S));
    }
   } catch (e) {}
   const sel = document.getElementById("azSound");
   if (sel) {
    Object.entries(A).forEach(([k, v]) => {
     if (/^[mk]\d+$/.test(k) && !sel.querySelector('option[value="' + k + '"]')) {
      const o = document.createElement("option");
      o.value = k;
      o.textContent = v.n;
      sel.appendChild(o);
     }
    });
   }
   window.dispatchEvent(new Event("wird-adhan-sounds"));
   return true;
  };
 var had = "";
 try {
  had = localStorage.getItem(K) || "";
  if (had) init(JSON.parse(had));
 } catch (e) {}
 /* قايمة الأصوات بتتحدّث مرة في اليوم بس (مش كل فتحة) */
 var day = new Date().toISOString().slice(0, 10),
  got = null;
 try {
  got = localStorage.getItem("wird-adhl-at");
 } catch (e) {}
 if (!(had && got === day))
  fetch("/api/adhans")
   .then(function (r) {
    return r.ok ? r.json() : null;
   })
   .then(function (l) {
    if (!Array.isArray(l) || !l.length) return;
    try {
     localStorage.setItem("wird-adhl-at", day);
    } catch (e) {}
    var j = JSON.stringify(l);
    if (j === had) return;
    try {
     localStorage.setItem(K, j);
    } catch (e) {}
    if (init(l))
     try {
      window.__wirdPush && __wirdPush.sync(true);
     } catch (e) {}
   })
   .catch(function () {});
})();

document.addEventListener("change", e => {
 if (e.target && e.target.id === "azSound") {
  try {
   e.target.value === "none" ? localStorage.setItem("wird-snd-none", "1") : localStorage.removeItem("wird-snd-none");
  } catch (x) {}
 }
});

(function () {
 const sa =
  matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true ||
  document.documentElement.classList.contains("is-app") ||
  !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
 if (sa) return;
 /* الأندرويد: «ثبّت الآن» بينزّل تطبيق وِرد (APK) لأنه أكمل من نسخة المتصفح (الأذان والإشعارات). الآيفون: خطوات الإضافة للشاشة الرئيسية */
 const android = /Android/.test(navigator.userAgent),
  APK = "https://github.com/sam1991102/wird-android/releases/latest/download/wird.apk";
 const touch = matchMedia("(pointer:coarse)").matches || navigator.maxTouchPoints > 0;
 const ls = (k, v) => {
  try {
   if (v === undefined) return localStorage.getItem(k);
   localStorage.setItem(k, v);
  } catch (e) {}
 };
 const fromShare = /[?&]i=1/.test(location.search);
 if (fromShare) {
  try {
   const u = new URL(location.href);
   u.searchParams.delete("i");
   history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  } catch (e) {}
 }
 const last = +(ls("wird-welcome") || 0);
 if (!touch || (!fromShare && Date.now() - last < 3 * 864e5)) return;
 const I = p =>
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  p +
  "</svg>";
 const show = () => {
  /* متطلعش فوق صفحة المستخدم فاتحها (إعدادات، مصحف، قارئ) */ if (
   (document.documentElement.dataset.view || "home") !== "home" ||
   document.querySelector(
    ".st:not([hidden]),.wl-sheet,.wd-sheet:not([hidden]),#focus:not([hidden]),.su-ov,.rd-bar:not([hidden])"
   ) ||
   [...document.querySelectorAll(".wp-page,.mp")].some(e => e.offsetWidth)
  )
   return;
  ls("wird-welcome", String(Date.now()));
  document.querySelectorAll(".inst-bar").forEach(b => b.remove());
  const s = document.createElement("dialog");
  s.className = "wd-sheet wl-sheet";
  s.setAttribute("aria-labelledby", "wl-title");
  s.setAttribute("role", "dialog");
  s.setAttribute("aria-modal", "true");
  s.innerHTML =
   '<div class="wd-card wl-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button><img src="/icon-192.png" width="72" height="72" alt="" class="wl-ic"><h2 class="wl-h" id="wl-title">ثبّت وِرد في ثوانٍ</h2><p class="wl-p">ليعمل كتطبيق على هاتفك — مجاني وبدون إعلانات أو حسابات.</p><ul class="wl-l"><li><span>' +
   I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>') +
   "</span><div><b>تنبيه الأذان في وقته</b><small>حسب مدينتك، مع أذكار الصباح والمساء</small></div></li><li><span>" +
   I('<path d="M12 7v14M12 7c-2-2-5-3-9-3v14c4 0 7 1 9 3M12 7c2-2 5-3 9-3v14c-4 0-7 1-9 3"/>') +
   "</span><div><b>المصحف والأذكار بلمسة</b><small>من أيقونة على شاشتك الرئيسية مباشرة</small></div></li><li><span>" +
   I('<path d="M5 12.5 10 17l9-10"/>') +
   '</span><div><b>أسرع ويعمل دون إنترنت تقريبًا</b><small>ويتحدّث تلقائيًا بكل جديد</small></div></li></ul><button type="button" class="btn btn-primary wl-go">' +
   (android ? "نزّل التطبيق" : "ثبّت الآن") +
   '</button><button type="button" class="btn btn-ghost wl-later" data-x>لاحقًا</button></div>';
  s.addEventListener("click", e => {
   if (e.target === s || e.target.closest("[data-x]")) {
    dismiss();
    return;
   }
   if (e.target.closest(".wl-go")) {
    dismiss();
    if (android) location.href = APK;
    else window.__wirdInstall && __wirdInstall();
   }
  });
  const dismiss = window.__wShowSheet(s, ".wd-x");
 };
 setTimeout(show, fromShare ? 2500 : 4000);
})();
