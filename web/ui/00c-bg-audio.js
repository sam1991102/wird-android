/* تشغيل في الخلفية داخل تطبيق أندرويد: كائن بنفس واجهة Audio يشغّل الصوت من خدمة أندرويد (WirdMedia)
   فيستمر مع قفل الشاشة والخروج من التطبيق، وله إشعار تحكم. على الويب لا يُعرَّف ويُستخدم Audio العادي. */
(function () {
 "use strict";
 // Web and native playback share focus, including a word preview over a recitation.
 let focus = null,
  bar,
  panel;
 function waveform(node, count) {
  node.setAttribute("aria-hidden", "true");
  for (let i = 0; i < count; i++) {
   const line = document.createElement("i");
   line.style.height = 16 + 80 * Math.abs(Math.sin(i * 5) * Math.sin(i * 0.34)) + "%";
   node.append(line);
  }
 }
 // Physical swipe left advances; keep taps and multi-touch gestures independent.
 function swipe(node, mini = false) {
  let start,
   blockUntil = 0;
  node.addEventListener("pointerdown", e => {
   start = null;
   blockUntil = 0;
   if (!e.isPrimary || e.button || e.target.closest("input,button:not(.rd-bt,.rd-bo)")) return;
   start = { x: e.clientX, y: e.clientY, id: e.pointerId, session: focus };
   e.target.setPointerCapture(e.pointerId);
  });
  node.addEventListener("pointercancel", () => {
   start = null;
  });
  node.addEventListener("pointerup", e => {
   const a = start;
   start = null;
   if (!a || a.id !== e.pointerId || !focus || a.session !== focus) return;
   const dx = e.clientX - a.x,
    dy = e.clientY - a.y;
   const actions = mini
    ? focus.radio || focus.options
    : node.classList.contains("rd-hero")
      ? focus.radio
      : focus.options;
   if (Math.max(Math.abs(dx), Math.abs(dy)) < 42) return;
   blockUntil = performance.now() + 450;
   if (mini && dy > Math.abs(dx) * 1.35) focus.stop();
   else if (Math.abs(dx) > Math.abs(dy) * 1.35) actions?.[dx < 0 ? "next" : "prev"]?.();
  });
  node.addEventListener(
   "click",
   e => {
    if (e.detail && performance.now() < blockUntil) {
     e.preventDefault();
     e.stopImmediatePropagation();
    }
   },
   true
  );
 }
 function controls() {
  if (!focus) return;
  const a = focus.player;
  if (bar && focus.options) {
   const value = Number.isFinite(a.duration) && a.duration > 0 ? a.currentTime / a.duration : 0;
   bar.style.setProperty("--played", Math.min(100, Math.max(0, value * 100)) + "%");
  }
  if (!panel || !panel.open) return;
  const { player, options } = focus;
  const toggle = panel.querySelector("[data-toggle]");
  toggle.hidden = !options;
  toggle.setAttribute("aria-label", player.paused ? "استئناف" : "إيقاف مؤقت");
  toggle.firstElementChild.hidden = player.paused;
  toggle.lastElementChild.hidden = !player.paused;
  const seek = panel.querySelector("[data-seek]");
  seek.hidden = !options || !Number.isFinite(player.duration) || player.duration <= 0;
  const timing = panel.querySelector(".rd-time");
  timing.hidden = seek.hidden;
  const wave = seek.parentElement;
  wave.classList.toggle("rp-static", seek.hidden);
  const elapsed = seek.hidden ? 0 : Math.min(1, Math.max(0, player.currentTime / player.duration));
  const bars = wave.firstElementChild.children;
  const progress = Math.round(elapsed * bars.length);
  if (wave.dataset.progress !== String(progress)) {
   wave.dataset.progress = String(progress);
   for (let i = 0; i < bars.length; i++) bars[i].classList.toggle("rp-elapsed", i < progress);
  }
  for (const b of panel.querySelectorAll("[data-jump]")) b.hidden = seek.hidden;
  const speed = panel.querySelector("[data-speed]");
  speed.hidden = !options || !("playbackRate" in player);
  if (!speed.hidden) speed.value = String(player.playbackRate);
  if (!seek.hidden) {
   const stamp = t => __ar(Math.floor(t / 60)) + ":" + __ar(String(Math.floor(t % 60)).padStart(2, "0"));
   timing.firstElementChild.textContent = stamp(player.currentTime);
   timing.lastElementChild.textContent = stamp(player.duration);
   seek.max = player.duration;
   seek.value = player.currentTime;
   seek.setAttribute("aria-valuetext", __ar(Math.floor(player.currentTime)) + " ثانية");
  }
 }
 function selectPane(key) {
  const o = focus?.options;
  const pane = o?.voices ? key : "controls";
  panel.dataset.pane = pane;
  for (const b of panel.querySelectorAll("[data-pane]"))
   b.setAttribute("aria-pressed", String(b.dataset.pane === pane));
  panel.querySelector(".rp-library").hidden = !o?.voices || pane !== "controls";
  panel.querySelector(".rp-settings").hidden = pane !== "settings";
  const list = panel.querySelector(".rp-chapters");
  list.hidden = pane !== "chapters";
  if (list.hidden) return;
  if (!list.childElementCount)
   for (let n = 1; n <= 114; n++) {
    const b = document.createElement("button");
    b.textContent = __ar(n) + " · " + o.chapterName(n);
    b.onclick = () => {
     focus.options.selectChapter(n);
     selectPane("controls");
     panel.scrollTop = 0;
     panel.querySelector("[data-toggle]").focus();
    };
    list.append(b);
   }
  Array.from(list.children).forEach((b, i) => b.setAttribute("aria-pressed", String(i + 1 === o.number)));
 }
 function expand() {
  if (focus?.radio) return focus.radio.expand();
  if (!focus?.open) return;
  if (!panel) {
   panel = document.createElement("dialog");
   panel.className = "rd-player";
   panel.setAttribute("aria-label", "المشغّل الصوتي");
   const icon = (path, flip = false) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path ' +
    (flip ? 'transform="translate(24 0) scale(-1 1)"' : "") +
    ' d="' +
    path +
    '"/></svg>';
   const skip = "M5 5v14l11-7ZM19 5v14",
    jump = "M4 8a9 9 0 1 1 0 8M4 3v5h5";
   panel.innerHTML = `<header><button data-down aria-label="تصغير المشغّل">${icon("M5 9l7 7 7-7")}</button><strong></strong><button data-stop aria-label="إنهاء التشغيل">${icon("M6 6h12v12H6Z")}</button></header>
  <div class="rp-tabs" hidden>
   <button data-pane="controls">التحكم</button><button data-pane="chapters">السور</button>
   <button data-downloads>التنزيلات</button><button data-pane="settings">الإعدادات</button>
  </div>
  <section class="rp-card">
   <div class="rp-info"><img alt="" hidden><div><h2></h2><p></p></div><button data-source aria-label="فتح مصدر الصوت">${icon("M3 6h18M3 12h10M3 18h10m4-6 5 3-5 3Z")}</button></div>
   <div class="rp-wave" dir="ltr"><div aria-hidden="true"></div><input type="range" data-seek aria-label="موضع الاستماع" min="0" step="any" dir="ltr" hidden></div>
   <div class="rd-time" dir="ltr" hidden><span></span><span></span></div>
   <div class="rp-controls" dir="ltr">
    <button data-prev aria-label="السورة السابقة">${icon(skip, true)}</button>
    <button data-jump="-10" aria-label="رجوع عشر ثوان">${icon(jump)}<small>١٠</small></button>
    <button data-toggle><span>${icon("M8 5v14M16 5v14")}</span><span>${icon("M6 4v16l13-8Z")}</span></button>
    <button data-jump="10" aria-label="تقديم عشر ثوان">${icon(jump, true)}<small>١٠</small></button>
    <button data-next aria-label="السورة التالية">${icon(skip)}</button>
   </div>
  </section>
   <div class="rp-tools">
    <button data-repeat aria-label="تكرار السورة">${icon("M3 10V8q0-3 3-3h14l-3-3m3 3-3 3M21 14v2q0 3-3 3H4l3 3m-3-3 3-3")}</button>
    <select dir="ltr" data-speed aria-label="سرعة التشغيل" hidden><option value="0.75">٠٫٧٥×</option><option value="1">١×</option><option value="1.25">١٫٢٥×</option><option value="1.5">١٫٥×</option><option value="2">٢×</option></select>
    <button data-storage>التنزيلات</button>
   </div>
  <section class="rp-chapters" hidden></section>
  <section class="rp-settings" hidden>
   <h3>إعدادات الاستماع</h3>
   <button data-cycle>تكرار السورة</button><button data-auto>التشغيل المتواصل</button>
   <p>تكرار السورة له الأولوية على التشغيل المتواصل.</p>
  </section>
  <section class="rp-library">
   <div class="rp-heading"><h3>التالي في الاستماع</h3><button data-follow>تشغيل متواصل</button></div>
   <div class="rp-queue"></div>
   <h3>اختيار القارئ</h3><div class="rp-voices"></div>
   <small>تغيير القارئ يعيد السورة من البداية</small>
   <details><summary>مصادر صور القرّاء</summary>
   العفاسي · quranic.ru، الحصري · <a href="https://commons.wikimedia.org/wiki/File:بطاقة_شخصية_لمحمود_خليل_الحصري_(cropped).png" target="_blank" rel="noopener">صورة أرشيفية، ١٩٧٣</a>، المنشاوي · ملكية عامة، المعيقلي · وليد أيوب
   <a href="https://commons.wikimedia.org/wiki/File:Maher_Al_Mueaqly.png" target="_blank" rel="noopener">الصورة الأصلية</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>
   <p>صور من ويكيميديا كومنز بصيغ JPEG وPNG وWebP، صُغّرت عند الحاجة.</p>
   <ul>
    <li>عبد الباسط عبد الصمد · صورة مقدّمة من صاحب التطبيق</li>
    <li>أحمد بن طالب بن حميد · صورة مقدّمة من صاحب التطبيق تحمل علامة wmngovsa</li>
    <li><a href="https://commons.wikimedia.org/wiki/File:صورة_شخصية_الشيخ_ناصر_القطامي.jpg" target="_blank" rel="noopener">ناصر القطامي</a> · أيمن ذو الغنى · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Saad_al_Ghamdi.jpg" target="_blank" rel="noopener">سعد الغامدي</a> · الشيخ هيثم الدخين · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Abdullah_Awad_Al-Juhany.png" target="_blank" rel="noopener">عبدالله الجهني</a> · Sazwanmisuari · CC0</li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Yasser_Al-Dosari.png" target="_blank" rel="noopener">ياسر الدوسري</a> · أحمد زين · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Ahmad_bin_Ali_Al-Ajmi.png" target="_blank" rel="noopener">أحمد العجمي</a> · أحمد زين · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Ali_al-Hudhayfi.jpg" target="_blank" rel="noopener">علي الحذيفي</a> · آيات · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a></li>
    <li><a href="https://commons.wikimedia.org/wiki/File:Abdul-Rahman_Al-Sudais_(Cropped,_2011).jpg" target="_blank" rel="noopener">عبدالرحمن السديس</a> · Prime Minister’s Office, Government of India (2011) · GODL India</li>
   </ul>
   </details>
  </section>`;
   panel.querySelector("[data-downloads]").onclick = panel.querySelector("[data-storage]").onclick = () => {
    panel.close();
    window.__openStorage();
   };
   for (const b of panel.querySelectorAll("[data-jump]"))
    b.onclick = () => {
     const a = focus?.player;
     if (a && Number.isFinite(a.duration))
      a.currentTime = Math.min(a.duration, Math.max(0, a.currentTime + Number(b.dataset.jump)));
    };
   for (const b of panel.querySelectorAll("[data-pane]")) b.onclick = () => selectPane(b.dataset.pane);
   panel.querySelector("[data-cycle]").onclick = () => focus.options.cycle();
   panel.querySelector("[data-auto]").onclick = () => focus.options.follow();
   // Decorative waveform. Only the elapsed portion represents playback data.
   waveform(panel.querySelector(".rp-wave div"), 52);
   swipe(panel.querySelector(".rp-info"));
   document.body.append(panel);
   panel.querySelector("[data-down]").onclick = () => panel.close();
   panel.querySelector("[data-stop]").onclick = () => focus?.stop();
   panel.querySelector("[data-source]").onclick = () => {
    panel.close();
    focus?.open?.();
   };
   panel.querySelector("[data-toggle]").onclick = () => {
    const session = focus;
    if (!session?.options) return;
    if (!session.player.paused) session.player.pause();
    else
     session.player.play().catch(() => {
      if (focus === session) window.toast?.("تعذّر استئناف التشغيل");
     });
    controls();
   };
   panel.querySelector("[data-speed]").onchange = e => {
    if (focus?.options) focus.player.playbackRate = Number(e.target.value);
   };
   panel.querySelector("[data-seek]").oninput = e => {
    if (focus?.options) focus.player.currentTime = Number(e.target.value);
    controls();
   };
  }
  const { metadata, options } = focus;
  const heading = panel.querySelector("h2");
  heading.textContent = metadata.title;
  __wName.surah(heading, options?.voices ? options.number : 0);
  panel.querySelector("p").textContent = metadata.artist;
  panel.querySelector("strong").textContent = options?.voices ? "القرآن الكريم" : options ? "الأذكار" : "الإذاعة";
  panel.querySelector(".rp-tabs").hidden = !options?.voices;
  panel.querySelector("[data-cycle]").setAttribute("aria-pressed", String(!!options?.repeat));
  panel.querySelector("[data-auto]").setAttribute("aria-pressed", String(!!options?.continuous));
  selectPane(panel.open ? panel.dataset.pane : "controls");
  panel.querySelector("[data-repeat]").hidden = !options?.voices;
  panel.querySelector(".rp-tools").hidden = !options;
  panel.querySelector(".rp-controls").hidden = !options;
  panel.querySelector("[data-storage]").hidden = !!options?.voices || !window.__openStorage;
  if (options?.voices) {
   for (const [key, pressed, action] of [
    ["repeat", options.repeat, options.cycle],
    ["follow", options.continuous, options.follow]
   ]) {
    const b = panel.querySelector("[data-" + key + "]");
    b.setAttribute("aria-pressed", String(pressed));
    b.onclick = action;
   }
   const voices = panel.querySelector(".rp-voices");
   if (!voices.childElementCount)
    for (const [index, item] of options.voices.entries()) {
     const b = document.createElement("button");
     const image = document.createElement("img");
     image.alt = "";
     image.src = item.portrait;
     b.append(image, item.name);
     b.onclick = () => focus.options.choose(focus.options.voices[index]);
     voices.append(b);
    }
   options.voices.forEach((item, i) => voices.children[i].setAttribute("aria-pressed", String(item === options.voice)));
   const queue = panel.querySelector(".rp-queue");
   queue.replaceChildren();
   for (const item of options.queue) {
    const b = document.createElement("button");
    const num = document.createElement("small"),
     title = document.createElement("span");
    num.textContent = __ar(item.number);
    title.textContent = "سورة " + item.name;
    b.append(num, title);
    b.onclick = () => {
     item.play();
     panel.scrollTop = 0;
     panel.querySelector("[data-toggle]").focus();
    };
    queue.append(b);
   }
   if (!options.queue.length) queue.textContent = "آخر سورة في المصحف";
  }
  const img = panel.querySelector(".rp-info img");
  const art = options?.portrait;
  img.hidden = !art;
  if (art) img.src = art;
  for (const key of ["prev", "next"]) {
   const button = panel.querySelector("[data-" + key + "]");
   button.hidden = !options;
   button.setAttribute(
    "aria-label",
    options?.voices
     ? key === "next"
       ? "السورة التالية"
       : "السورة السابقة"
     : key === "next"
       ? "الذكر التالي"
       : "الذكر السابق"
   );
   button.disabled = !options?.[key];
   button.onclick = options?.[key] || null;
  }
  if (!panel.open) {
   panel.showModal();
   panel.scrollTop = 0;
  }
  controls();
 }
 const events = ["playing", "pause", "timeupdate", "durationchange"];
 function detach() {
  if (focus?.options) for (const event of events) focus.player.removeEventListener(event, controls);
 }
 function clear() {
  if (panel?.open) panel.close();
  if (bar) bar.hidden = true;
  try {
   const m = navigator.mediaSession;
   if (m) {
    m.metadata = null;
    for (const action of ["play", "pause", "stop"]) m.setActionHandler(action, null);
   }
  } catch (e) {}
 }
 window.__wAudioFocus = {
  waveform,
  swipe,
  claim(player, stop) {
   if (focus?.player === player) return;
   const prior = focus;
   detach();
   focus = { player, stop };
   prior?.stop();
   clear();
  },
  release(player) {
   if (focus?.player === player) {
    detach();
    focus = null;
    clear();
   }
  },
  present(player, title, detail, open, live = true, options = null, radio = null) {
   if (focus?.player !== player) return;
   if (options && !focus.options) for (const event of events) player.addEventListener(event, controls);
   focus.options = options;
   focus.radio = radio;
   focus.open = open;
   focus.metadata = { title, artist: detail };
   if (panel?.open) {
    if (open) expand();
    else panel.close();
   }
   if (!bar) {
    bar = document.createElement("div");
    bar.className = "rd-bar sb-push";
    bar.innerHTML =
     '<button type="button" class="rd-bp" aria-label="إيقاف"></button><img class="rd-thumb" alt="" hidden><button class="rd-bt" type="button" aria-label="توسيع المشغّل"><b></b><small></small></button><button type="button" class="rd-bo" aria-label="فتح مصدر الصوت"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>';
    bar.querySelector(".rd-bp").onclick = () => focus?.stop();
    bar.querySelector(".rd-bt").onclick = expand;
    const wave = document.createElement("span");
    wave.className = "mini-wave";
    waveform(wave, 42);
    bar.querySelector(".rd-bt").append(wave);
    swipe(bar, true);
    document.body.appendChild(bar);
   }
   bar.hidden = !open;
   bar.classList.toggle("rd-station-bar", !!radio);
   const thumb = bar.querySelector(".rd-thumb");
   const cover = radio?.portrait || options?.portrait;
   thumb.hidden = !cover;
   if (cover && thumb.getAttribute("src") !== cover) thumb.src = cover;
   bar.querySelector(".rd-bo").onclick = open;
   bar.querySelector("b").textContent = title;
   bar.querySelector("small").textContent = detail.split(" · ")[0];
   bar.classList.toggle("live", live);
   controls();
   try {
    const m = navigator.mediaSession;
    if (m) {
     m.metadata = new MediaMetadata({ title, artist: detail, artwork: radio ? [{ src: radio.portrait }] : [] });
     m.setActionHandler("stop", () => focus?.stop());
    }
   } catch (e) {}
  }
 };
 var P = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.WirdMedia;
 if (!window.__WIRD_NATIVE || !P) return;
 // Native media has a single controller. Each source owns a unique session.
 let seq = 0,
  current = null,
  hooked = false;
 function hook() {
  if (hooked) return;
  hooked = true;
  P.addListener("media", event => {
   if (!current || !event || current._id !== event.owner) return;
   current._on(event.type);
  });
 }
 function release(player) {
  player._dog(false);
  player._played = "";
  player._live = false;
  player._id = "";
  if (current === player) current = null;
  player._on("pause");
 }
 function meta() {
  if (focus?.player === current && focus.metadata) return focus.metadata;
  var m = navigator.mediaSession && navigator.mediaSession.metadata;
  return { title: (m && m.title) || document.title.split("|")[0].trim() || "وِرد", artist: (m && m.artist) || "وِرد" };
 }
 function BgAudio(src) {
  this._id = "";
  this._src = src || "";
  this._played = "";
  this._t = 0;
  this._ended = false;
  this._ls = {};
  this.paused = true;
  this.preload = "auto";
  this.dataset = {};
  this.volume = 1;
  this.duration = NaN;
  hook();
 }
 var B = BgAudio.prototype;
 Object.defineProperty(B, "src", {
  get: function () {
   return this._src;
  },
  set: function (v) {
   const src = String(v || "");
   if (this._src !== src) this._t = 0;
   this._src = src;
   if (!src && current === this) {
    release(this);
    window.__wTry("audio stop", () => P.stop());
   }
  }
 });
 Object.defineProperty(B, "currentTime", {
  get: function () {
   return this._t;
  },
  set: function (v) {
   this._t = +v || 0;
   if (current === this && this._played === this._src && this._played)
    window.__wTry("audio seek", () => P.seek({ t: this._t }));
  }
 });
 Object.defineProperty(B, "ended", {
  get: function () {
   return this._ended;
  }
 });
 ["playing", "pause", "waiting", "ended", "error", "play"].forEach(function (n) {
  var k = "_h" + n;
  Object.defineProperty(B, "on" + n, {
   get: function () {
    return this[k] || null;
   },
   set: function (f) {
    this[k] = f;
   }
  });
 });
 B.addEventListener = function (n, f) {
  (this._ls[n] = this._ls[n] || []).push(f);
 };
 B.removeEventListener = function (n, f) {
  var l = this._ls[n];
  if (l) {
   var i = l.indexOf(f);
   if (i >= 0) l.splice(i, 1);
  }
 };
 B._fire = function (n) {
  var ev = { type: n, target: this, currentTarget: this },
   self = this;
  (this._ls[n] || []).slice().forEach(function (f) {
   try {
    f.call(self, ev);
   } catch (x) {
    setTimeout(function () {
     throw x;
    });
   }
  });
  var h = this["_h" + n];
  if (h)
   try {
    h.call(this, ev);
   } catch (x) {
    setTimeout(function () {
     throw x;
    });
   }
 };
 B._dog = function (on) {
  var self = this;
  clearTimeout(this._startupTimer);
  if (on)
   this._startupTimer = setTimeout(function () {
    if (current === self && !self.paused && !self._live) {
     console.warn("[WirdMedia] timeout");
     self._on("error");
    }
   }, 25000);
 };
 B._on = function (t) {
  if (t !== "waiting") this._dog(false);
  if (t === "playing") {
   this._live = true;
   this.paused = false;
   this._ended = false;
   this._fire("playing");
  } else if (t === "pause") {
   if (this.paused) return;
   this.paused = true;
   this._fire("pause");
  } else if (t === "waiting") this._fire("waiting");
  else if (t === "ended") {
   this.paused = true;
   this._ended = true;
   this._fire("ended");
  } else if (t === "error") {
   this.paused = true;
   this._played = "";
   this._live = false;
   if (current === this) {
    current = null;
    window.__wTry("audio stop", () => P.stop());
   }
   this._fire("error");
  }
 };
 B.setSleepDeadline = function (at) {
  this.sleepDeadline = at;
  if (this === current && this._id && P.sleepTimer)
   window.__wTry("radio timer", () => P.sleepTimer({owner:this._id,sleepMs:this._sleepMs()}));
 };
 B._sleepMs = function () {
  return this.sleepDeadline ? Math.max(1,this.sleepDeadline-Date.now()) : 0;
 };
 B.play = async function () {
  const src = this._src;
  if (!src) throw Error("no src");
  const resume = current === this && this._played === src;
  if (current && current !== this) {
   const old = current;
   release(old);
   old._fire("superseded");
  }
  current = this;
  if (!resume) this._id = "a" + ++seq;
  const owner = this._id;
  if (!resume) this._played = "";
  this._ended = false;
  this.paused = false;
  this._live = false;
  this._dog(true);
  this._fire("play");
  try {
   // Allow synchronous MediaSession metadata updates before invoking the bridge.
   await Promise.resolve();
   if (current !== this || owner !== this._id || this.paused || src !== this._src) return;
   if (resume) await P.resume();
   else {
    this._played = src;
    await P.play({ ...meta(), src, owner, sleepMs:this._sleepMs() });
    if (current === this && this._id === owner && this._t > 0) await P.seek({ t: this._t });
   }
  } catch (error) {
   if (current !== this || owner !== this._id) return;
   release(this);
   throw error;
  }
 };
 B.pause = function () {
  this._dog(false);
  if (current !== this || this.paused) return;
  this.paused = true;
  window.__wTry("audio pause", () => P.pause());
  this._fire("pause");
 };
 B.load = function () {};
 B.removeAttribute = function (n) {
  if (n === "src") this.src = "";
 };
 B.setAttribute = function (n, v) {
  if (n === "src") this.src = v;
 };
 B.getAttribute = function (n) {
  return n === "src" ? this._src || null : null;
 };
 B.canPlayType = function () {
  return "maybe";
 };
 window.__BgAudio = BgAudio;
 /* إيقاف من خارج المشغلات (زر الإيقاف العام) */
 window.__bgAudioStop = function () {
  window.__wTry("audio stop", () => P.stop());
  if (current) {
   const old = current;
   release(old);
   old._fire("superseded");
  }
 };
})();
