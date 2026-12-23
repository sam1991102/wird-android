// يبني ملفات موقع وِرد من المستودع: web/site + أجزاء ui.js من web/ui + أجزاء styles.css من web/css
// الترتيب والأنواع في web/manifest.json. الناتج: { name: [contentType, body] } بنفس شكل FILES في الـ Worker.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { transformSync } from 'esbuild';
import { check as themeCheck } from './theme-lint.mjs';
import { check as uiCheck } from './ui-lint.mjs';

const W = new URL('.', import.meta.url);
const read = p => fs.readFileSync(new URL(p, W), 'utf8');

export const isBin = t => /^(audio\/mpeg|image\/(png|jpe?g|webp|gif|x-icon|vnd\.microsoft\.icon)|font\/|application\/(octet-stream|font|x-font))/.test(t);

export function build() {
  /* قفل الألوان: أي لون جديد مكتوب بقيمته في css/ بيوقف البناء (النشر وتطبيق أندرويد). التفاصيل: css/README.md */
  const tc = themeCheck();
  if (!tc.ok) throw new Error(tc.msg);
  /* قفل الأداء: مراقب أو مؤقّت مستقل جديد في ui/ بيوقف البناء. التفاصيل: ui-lint.mjs */
  const uc = uiCheck();
  if (!uc.ok) throw new Error(uc.msg);
  const m = JSON.parse(read('manifest.json'));
  const F = {};
  for (const f of m.files) {
    /* ui.js متقسّم لـ٣ ملفات بنفس الترتيب (uiSplit = أول وحدة في كل ملف جديد): كل سكريبت بيتنفّذ في مهمة لوحده،
       فالمتصفح بيقدر يرسم ويستجيب بينهم بدل مهمة واحدة طويلة (TBT) */
    if (/^ui[23]?\.js$/.test(f.name)) { const cut = [0, ...m.uiSplit.map(x => m.ui.indexOf(x)), m.ui.length]; if (cut.includes(-1)) throw new Error('uiSplit: وحدة مش في ui'); const k = f.name === 'ui.js' ? 0 : +f.name[2] - 1; F[f.name] = [f.type, m.ui.slice(cut[k], cut[k + 1]).map(p => read('ui/' + p)).join('')]; }
    else if (f.name === 'styles.css') F[f.name] = [f.type, m.css.map(p => read('css/' + p)).join('')];
    // الصور والخطوط محفوظة base64؛ العنصر التالت (1) بيقول للـ Worker يفكّها لبايتات قبل ما يبعتها
    else F[f.name] = isBin(f.type) ? [f.type, read('site/' + f.name), 1] : [f.type, read('site/' + f.name)];
  }
  // عناوين البث: نفس الملف بيتبني جوه الكود وبيتقدّم من /api/radio/sources
  const radio = JSON.stringify(JSON.stringify(JSON.parse(F['radio-sources.json'][1])));
  const slot = Object.keys(F).filter(k => /^ui[23]?\.js$/.test(k) && F[k][1].includes('"@RADIO_SOURCES@"'));
  if (slot.length !== 1) throw new Error('عناوين الإذاعة: مكانها في 10-radio.js لازم يكون واحد');
  F[slot[0]][1] = F[slot[0]][1].replace('"@RADIO_SOURCES@"', () => radio);
  const footer = F['public-footer.html'][1];
  const footerCss = read('css/public-footer.css');
  F['site.css'][1] += '\n' + footerCss;
  F['landing.html'][1] = F['landing.html'][1].replace('</style>', () => footerCss + '</style>');
  for (const name of ['index','landing','about','privacy','contact','404']) {
    const page = F[name + '.html'];
    if (!page[1].includes('<!-- PUBLIC_FOOTER -->')) throw Error('Missing footer in '+name);
    page[1] = page[1].replace('<!-- PUBLIC_FOOTER -->', () => footer);
  }
  // Keep the download page and the app on the same share payload.
  F['landing.html'][1] = F['landing.html'][1].replace('/* SHARE_WIRD_CARD */', () => read('ui/core/18c-share-wird.js'));
  /* سكريبتات التطبيق وملف الستايل بتتنشر من غير المسافات والتعليقات عشان التحميل يخف. الأسماء والمنطق زي ما هم،
     وكل سطر ~٥٠٠ حرف عشان رقم السطر في سجل الأخطاء يفضل مفيد. */
  const compact = { minifyWhitespace: true, legalComments: 'none', charset: 'utf8' };
  for (const k of ['app.js', 'ui.js', 'ui2.js', 'ui3.js']) F[k][1] = transformSync(F[k][1], { ...compact, lineLimit: 500 }).code;
  F['styles.css'][1] = transformSync(F['styles.css'][1], { ...compact, loader: 'css' }).code;
  /* رقم نسخة في روابط السكريبتات والستايل (index.html وقائمة الكاش في sw.js): المتصفح بيجيب كل الملفات من نفس النسخة،
     فمستحيل الكاش القديم يدّي ملف قديم مع ملفات جديدة في نفس الفتحة */
  const V = ['styles.css', 'data.js', 'app.js', 'ui.js', 'ui2.js', 'ui3.js'];
  const h = createHash('sha256'); for (const k of [...V, 'learn-data.js']) h.update(F[k][1]); const ver = h.digest('hex').slice(0, 10);
  for (const k of V) {
    const a = 'src="/' + k + '"', b = 'href="/' + k + '"', q = '"/' + k + '"';
    const html = F['index.html'][1], sw = F['sw.js'][1];
    const t = html.includes(a) ? a : b;
    if (html.split(t).length !== 2 || sw.split(q).length !== 2) throw new Error('نسخة الملفات: ' + k + ' لازم يكون مذكور مرة واحدة في index.html و sw.js');
    F['index.html'][1] = html.replace(t, t.slice(0, -1) + '?v=' + ver + '"');
    F['sw.js'][1] = sw.replace(q, '"/' + k + '?v=' + ver + '"');
  }
  F['sw.js'][1] = F['sw.js'][1].replace('"/learn-data.js"', '"/learn-data.js?v=' + ver + '"');
  // iOS requests launch stills before the web app runs. Their HTTP cache is immutable.
  F['index.html'][1] = F['index.html'][1].replace(
    /href="\/(ios\/splash-\d+x\d+\.jpg)"/g,
    (_, name) => {
      const version = createHash('sha256').update(F[name][1], 'base64').digest('hex').slice(0, 16);
      return 'href="/' + name + '?v=' + version + '"';
    }
  );
  // Keep a new installation separate from the shell serving existing tabs.
  // The reader requests this frame at a stable URL, including in already installed apps.
  // Refresh its shell cache even when only the artwork changes.
  const revision = createHash('sha256').update(F['sw.js'][1]).update(F['index.html'][1])
    .update(F['art/sura-native.svg'][1]).digest('hex').slice(0,16);
  F['sw.js'][1] = F['sw.js'][1].replace('wird-shell-REVISION', 'wird-shell-' + revision);
  return F;
}
