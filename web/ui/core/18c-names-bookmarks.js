(function (NAMES, RUM) {
 const T = m => typeof toast === "function" && toast(m);
 const ar = __ar;
 const esc = t => String(t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
 const PG = {
  "hj-sheet": "تقويم أم القرى وأيامه المميزة",
  "nm-sheet": "تسعة وتسعون اسمًا ومعانيها",
  "bm-sheet": "الآيات التي حفظتها من المصحف"
 };
 /* المحتوى اللي بيتقري بيفتح صفحة كاملة بنفس شكل باقي الصفحات؛ البحث يفضل لوحة سريعة */
 const open = (cls, html) => {
  if (PG[cls] && window.__wPage) {
   document.querySelectorAll(".wp-page." + cls).forEach(x => x.remove());
   const m = html.match(/^<div class="tl-h">([^<]*)<\/div>/);
   const title = m ? m[1] : "";
   const body = m ? html.slice(m[0].length) : html;
   let s = null;
   const pg = __wPage({
    title: title,
    sub: PG[cls],
    cls: "tl-pg " + cls,
    html: '<div class="tl-pg-b">' + body + "</div>",
    onClose: () => {
     s && s.dispatchEvent(new Event("tlclose"));
    }
   });
   s = pg.el;
   return s;
  }
  document.querySelectorAll(".wd-sheet." + cls).forEach(x => x.remove());
  const s = document.createElement("div");
  s.className = "wd-sheet tl-sheet " + cls;
  s.setAttribute("role", "dialog");
  s.setAttribute("aria-modal", "true");
  s.innerHTML =
   '<div class="wd-card tl-card"><button type="button" class="wd-x" data-x aria-label="إغلاق">×</button>' +
   html +
   "</div>";
  s.addEventListener("click", e => {
   if (e.target === s || e.target.closest("[data-x]")) {
    s.hidden = true;
    s.dispatchEvent(new Event("tlclose"));
    setTimeout(() => s.remove(), 50);
   }
  });
  document.body.appendChild(s);
  return s;
 };
 /* ===== تحليلات Cloudflare (بلا كوكيز) ===== */
 try {
  if (!window.__WIRD_NATIVE && RUM && !document.querySelector("script[data-cf-beacon]")) {
   const sc = document.createElement("script");
   sc.defer = true;
   sc.src = "https://static.cloudflareinsights.com/beacon.min.js";
   sc.setAttribute("data-cf-beacon", JSON.stringify({ token: RUM, spa: true }));
   document.head.appendChild(sc);
  }
 } catch (e) {}
 /* ===== أسماء الله الحسنى ===== */
 const N = NAMES.split(";").map(x => x.split("|"));
 const namesSheet = () => {
  const s = open(
   "nm-sheet",
   '<div class="tl-h">أسماء الله الحسنى</div><input type="search" class="se-in" placeholder="ابحث عن اسم…" aria-label="ابحث عن اسم"><div class="nm-grid"></div><p class="wd-meta" style="font-size:.8rem;margin-top:.8rem">قال ﷺ: «إِنَّ لِلَّهِ تِسْعَةً وَتِسْعِينَ اسْمًا، مِائَةً إِلَّا وَاحِدًا، مَنْ أَحْصَاهَا دَخَلَ الْجَنَّةَ» متفق عليه. وهذا التعداد على رواية الترمذي المشهورة، وتعيين الأسماء فيها مُختلَف في ثبوته، وأسماء الله غير محصورة في هذا العدد.</p>'
  );
  const g = s.querySelector(".nm-grid"),
   draw = q => {
    g.innerHTML = N.map((x, i) => [x, i])
     .filter(([x]) => !q || x[0].includes(q))
     .map(
      ([x, i]) =>
       '<div class="nm-c"><span class="nm-i">' +
       ar(i + 1) +
       "</span><b>" +
       esc(x[0]) +
       "</b><small>" +
       esc(x[1]) +
       "</small></div>"
     )
     .join("");
   };
  draw("");
  s.querySelector(".se-in").addEventListener("input", e => draw(e.target.value.trim().replace(/^ال/, "")));
 };
 window.__openNames = namesSheet;
 /* ===== الآيات المحفوظة + الملاحظات ===== */
 const BM = () => window.__wReaderState.getBookmarks();
 const saveBM = l => {
  const ok = window.__wReaderState.saveBookmarks(l);
  if (!ok) T("تعذّر حفظ المحفوظات، حاول مرة أخرى");
  return ok;
 };
 const sname = s => {
  try {
   const x = window.__MUSHAF_IDX[s - 1];
   return String(x[0] || "").replace(/^سُ?و?رَ?ةُ?\s*/, "");
  } catch (e) {
   return String(s);
  }
 };
 const bmSheet = () => {
  const s = open("bm-sheet", '<div class="tl-h">آياتي المحفوظة</div><div class="bm-list"></div>');
  const L = s.querySelector(".bm-list");
  const draw = () => {
   const l = BM();
   L.innerHTML = l.length
    ? l
       .map(
        (b, i) =>
         '<div class="du-item" data-i="' +
         i +
         '"><button type="button" class="du-t bm-go" data-b="go">﴿' +
         esc(b.t) +
         '﴾</button><div class="du-f"><span class="wd-meta">' +
         esc(sname(b.s)) +
         " — " +
         ar(b.a) +
         '</span><span><button type="button" class="btn btn-ghost btn-sm" data-b="go">افتح</button><button type="button" class="btn btn-danger btn-sm" data-b="del">حذف</button></span></div><details><summary>' +
         (b.n ? '<span class="bm-note-preview">' + esc(b.n.split(/\r?\n/)[0]) + "</span>" : "أضف ملاحظة") +
         '</summary><textarea class="bm-n" aria-label="ملاحظة الآية" placeholder="أضف ملاحظة أو تدبّرًا…" rows="2">' +
         esc(b.n || "") +
         "</textarea></details></div>"
       )
       .join("")
    : '<p class="wd-meta" style="text-align:center;padding:1.5rem 0">لا توجد آيات محفوظة بعد.<br>اضغط على أي كلمة في المصحف، ثم «حفظ الآية».</p>';
  };
  draw();
  if (window.__wReaderState.bookmarksPartial()) {
   if (!L.querySelector(".du-item")) L.replaceChildren();
   const warning = document.createElement("p");
   warning.className = "wd-meta";
   warning.setAttribute("role", "alert");
   warning.textContent = "تعذّرت قراءة بعض المحفوظات. احتفظنا بالبيانات الأصلية وأوقفنا التعديل لحمايتها.";
   L.prepend(warning);
   L.querySelectorAll(".bm-n").forEach(input => (input.readOnly = true));
   L.querySelectorAll('[data-b="del"]').forEach(button => (button.disabled = true));
  }
  L.addEventListener("click", async e => {
   const b = e.target.closest("[data-b]");
   if (!b) return;
   const i = +b.closest("[data-i]").dataset.i,
    l = BM(),
    x = l[i];
   if (!x) return;
   if (b.dataset.b === "del") {
    l.splice(i, 1);
    if (saveBM(l)) {
     draw();
     T("تم الحذف");
    }
    return;
   }
   b.disabled = true;
   const opened = window.__openAyah && (await window.__openAyah(x.s, x.a, b));
   if (opened) {
    const close = s.querySelector(".wp-back,.wd-x");
    if (close) close.click();
    else s.remove();
   } else {
    b.disabled = false;
    T("تعذّر فتح الآية المحفوظة، حاول مرة أخرى");
   }
  });
  L.addEventListener("input", e => {
   if (!e.target.classList.contains("bm-n")) return;
   const i = +e.target.closest("[data-i]").dataset.i,
    l = BM();
   if (!l[i]) return;
   l[i].n = e.target.value;
   if (saveBM(l)) {
    const summary = e.target.closest("details")?.querySelector("summary");
    if (summary) summary.textContent = l[i].n.split(/\r?\n/)[0] || "أضف ملاحظة";
   }
  });
 };
 window.__openBookmarks = bmSheet;
 /* ===== تكرار الآية للحفظ + حفظ الآية في نافذة الكلمة ===== */
 let rp = null;
 const stopRep = () => {
  if (rp) {
   rp.a.pause();
   rp = null;
  }
  document.querySelectorAll(".wd-rep").forEach(b => (b.textContent = "تكرار للحفظ"));
 };
 const addWd = () => {
  const card = document.querySelector(".wd-sheet:not([hidden]) .wd-card"),
   act = card && card.querySelector(".wd-act");
  if (!act || act.querySelector(".wd-bm")) return;
  const ay = card.querySelector(".wd-ayah"),
   aud = act.querySelector('[data-wd="a"]');
  if (!ay || !aud) return;
  const m = aud.dataset.u.match(/\/(\d+)\.mp3/);
  const gid = m && +m[1];
  const sheet = card.closest(".wd-sheet");
  const s = +sheet.dataset.s,
   a = +sheet.dataset.a;
  const txt = ay.textContent.replace(/[﴿﴾]/g, "").trim();
  const has = () => BM().some(b => b.s === s && b.a === a);
  const b1 = document.createElement("button");
  b1.type = "button";
  b1.className = "btn btn-ghost btn-sm wd-bm";
  const mark = on => {
   b1.textContent = on ? "✓ محفوظة" : "حفظ الآية";
   b1.setAttribute("aria-pressed", String(on));
  };
  mark(has());
  b1.onclick = () => {
   const l = BM(),
    k = l.findIndex(b => b.s === s && b.a === a),
    on = k < 0;
   if (on) l.unshift({ s, a, t: txt.slice(0, 400), n: "", at: Date.now() });
   else l.splice(k, 1);
   if (saveBM(l)) {
    mark(on);
    T(on ? "تم حفظ الآية" : "أُزيلت من المحفوظات");
   }
  };
  const b2 = document.createElement("button");
  b2.type = "button";
  b2.className = "btn btn-ghost btn-sm wd-rep";
  b2.textContent = "تكرار للحفظ";
  const startRep = n => {
   const au = new Audio(window.__qariUrl ? __qariUrl(gid) : aud.dataset.u);
   rp = { a: au, left: Math.min(n, 100) };
   b2.textContent = "إيقاف (" + ar(rp.left) + ")";
   au.onended = () => {
    if (!rp) return;
    rp.left--;
    if (rp.left <= 0) {
     stopRep();
     T("انتهى التكرار");
     return;
    }
    b2.textContent = "إيقاف (" + ar(rp.left) + ")";
    setTimeout(() => {
     if (rp) {
      au.currentTime = 0;
      au.play().catch(stopRep);
     }
    }, 600);
   };
   au.play().catch(() => {
    stopRep();
    T("تعذّر التشغيل");
   });
  };
  b2.onclick = () => {
   if (rp) {
    stopRep();
    return;
   }
   let ch = act.querySelector(".rep-ch");
   if (ch) {
    ch.remove();
    return;
   }
   ch = document.createElement("div");
   ch.className = "rep-ch";
   ch.innerHTML =
    "<span>عدد مرات التكرار:</span>" +
    [3, 5, 7, 10, 20].map(n => '<button type="button" data-n="' + n + '">' + ar(n) + "</button>").join("");
   ch.onclick = e => {
    const x = e.target.closest("[data-n]");
    if (!x) return;
    ch.remove();
    startRep(+x.dataset.n);
   };
   act.after(ch);
  };
  if (s && a) {
   act.appendChild(b1);
   const note = document.createElement("button");
   note.type = "button";
   note.className = "btn btn-ghost btn-sm";
   note.textContent = "ملاحظة";
   note.onclick = () => {
    const existing = card.querySelector(".bm-n");
    if (existing) {
     existing.focus();
     return;
    }
    const input = document.createElement("textarea");
    input.className = "bm-n";
    input.rows = 2;
    input.placeholder = "اكتب ملاحظتك…";
    input.setAttribute("aria-label", "ملاحظة الآية");
    input.value = BM().find(b => b.s === s && b.a === a)?.n || "";
    input.addEventListener("input", () => {
     const l = BM(),
      saved = l.find(b => b.s === s && b.a === a);
     if (saved) saved.n = input.value;
     else if (input.value) l.unshift({ s, a, t: txt.slice(0, 400), n: input.value, at: Date.now() });
     else return;
     if (saveBM(l)) mark(true);
    });
    act.after(input);
    input.focus();
   };
   act.appendChild(note);
  }
  if (gid) act.appendChild(b2);
 };
 document.addEventListener(
  "click",
  e => {
   if (e.target.closest(".wd-sheet") && (e.target.classList.contains("wd-sheet") || e.target.closest("[data-x]")))
    stopRep();
  },
  true
 );
 /* ===== ربط بالقائمة والأدوات ===== */
 const addUI = () => {
  const g = document.querySelector(".tools-day .tl-grid");
  if (g && !g.querySelector('[data-t="n"]')) {
   g.insertAdjacentHTML(
    "beforeend",
    '<button type="button" class="tl-tile" data-t="n"><span class="tl-ic">✨</span><b>أسماء الله الحسنى</b><small>مع المعاني</small></button><button type="button" class="tl-tile" data-t="b"><span class="tl-ic">🔖</span><b>آياتي المحفوظة</b><small>وملاحظاتي</small></button>'
   );
   g.querySelector('[data-t="n"]').addEventListener("click", e => {
    e.stopPropagation();
    namesSheet();
   });
   g.querySelector('[data-t="b"]').addEventListener("click", e => {
    e.stopPropagation();
    bmSheet();
   });
  }
  addWd();
 };
 addUI();
 __wOnDom(() => {
  clearTimeout(addUI.t);
  addUI.t = setTimeout(addUI, 120);
 });
})(
 "الله|الاسم الجامع لكل صفات الكمال، المعبود بحق;الرحمن|ذو الرحمة الواسعة لجميع الخلق;الرحيم|ذو الرحمة الخاصة بالمؤمنين;الملك|المالك لكل شيء المتصرف فيه;القدوس|المنزّه عن كل نقص وعيب;السلام|السالم من كل نقص، ومنه السلامة;المؤمن|المصدِّق رسله، والذي يؤمّن عباده;المهيمن|الرقيب الحافظ لكل شيء;العزيز|الغالب الذي لا يُغلب;الجبار|القاهر، الذي يجبر الكسير;المتكبر|المتعالي عن صفات الخلق;الخالق|الموجِد للأشياء من العدم;البارئ|المميِّز بين المخلوقات;المصور|المعطي كل مخلوق صورته;الغفار|كثير المغفرة للذنوب;القهار|الغالب لكل شيء;الوهاب|كثير العطاء بلا عوض;الرزاق|المتكفل بأرزاق الخلق;الفتاح|الذي يفتح أبواب الرحمة ويحكم بالحق;العليم|المحيط علمه بكل شيء;القابض|الذي يقبض الرزق والأرواح بحكمته;الباسط|الذي يوسّع الرزق لمن يشاء;الخافض|الذي يخفض من يشاء;الرافع|الذي يرفع من يشاء;المعز|الذي يهب العزة لمن يشاء;المذل|الذي يذل من يشاء;السميع|الذي يسمع كل شيء;البصير|الذي يرى كل شيء;الحكم|الحاكم بين عباده بالعدل;العدل|البالغ في العدل;اللطيف|العالم بدقائق الأمور، الرفيق بعباده;الخبير|العالم بحقائق الأشياء وبواطنها;الحليم|الذي لا يعجل بالعقوبة;العظيم|ذو العظمة في ذاته وصفاته;الغفور|الذي يستر الذنوب ويغفرها;الشكور|الذي يثيب على القليل بالكثير;العلي|العالي فوق خلقه;الكبير|العظيم الذي كل شيء دونه;الحفيظ|الحافظ لكل شيء;المقيت|المتكفل بالأقوات، المقتدر;الحسيب|الكافي، والمحاسب لعباده;الجليل|ذو الجلال والعظمة;الكريم|كثير الخير والعطاء;الرقيب|المطلع على كل شيء;المجيب|الذي يجيب دعاء من دعاه;الواسع|الواسع في علمه ورحمته وعطائه;الحكيم|ذو الحكمة في خلقه وأمره;الودود|المحب لأوليائه والمحبوب لهم;المجيد|ذو المجد والشرف;الباعث|الذي يبعث الخلق بعد الموت;الشهيد|الحاضر المطلع على كل شيء;الحق|الثابت الوجود، وكل ما منه حق;الوكيل|الكفيل بأمور عباده;القوي|التام القوة;المتين|الشديد القوة;الولي|الناصر المتولي لأمور عباده;الحميد|المحمود في ذاته وصفاته وأفعاله;المحصي|الذي أحصى كل شيء عددًا;المبدئ|الذي بدأ الخلق;المعيد|الذي يعيد الخلق بعد الفناء;المحيي|الذي يحيي الموتى;المميت|الذي يميت الأحياء;الحي|الدائم الحياة;القيوم|القائم بنفسه، المقيم لغيره;الواجد|الغني الذي لا يعوزه شيء;الماجد|الواسع الكرم والمجد;الواحد|المتفرد في ذاته وصفاته;الصمد|الذي تقصده الخلائق في حوائجها;القادر|ذو القدرة على كل شيء;المقتدر|التام القدرة;المقدم|الذي يقدّم من يشاء;المؤخر|الذي يؤخّر من يشاء;الأول|الذي ليس قبله شيء;الآخر|الذي ليس بعده شيء;الظاهر|الذي ليس فوقه شيء;الباطن|الذي ليس دونه شيء;الوالي|المالك المتصرف في الأمور;المتعالي|المنزّه المتعالي عن كل نقص;البر|المحسن إلى عباده;التواب|الذي يقبل التوبة ويوفق لها;المنتقم|الذي ينتقم من المجرمين بعدله;العفو|الذي يمحو الذنوب ويتجاوز عنها;الرؤوف|شديد الرحمة;مالك الملك|المتصرف في ملكه كيف يشاء;ذو الجلال والإكرام|صاحب العظمة والفضل;المقسط|العادل في حكمه;الجامع|الذي يجمع الخلق ليوم القيامة;الغني|المستغني عن كل أحد;المغني|الذي يغني من يشاء;المانع|الذي يمنع ما يشاء بحكمته;الضار|الذي يقدّر الضر بحكمته;النافع|الذي يقدّر النفع لمن يشاء;النور|منوّر السماوات والأرض;الهادي|الذي يهدي من يشاء;البديع|الخالق على غير مثال سابق;الباقي|الدائم الذي لا يفنى;الوارث|الباقي بعد فناء الخلق;الرشيد|الذي يرشد خلقه، الحكيم في تدبيره;الصبور|الذي لا يعاجل العصاة بالعقوبة",
 "9122b70b9a074b8dac447ec03008049d"
);
