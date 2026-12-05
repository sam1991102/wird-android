// يجهّز نسخة الموقع اللي بتتحط جوه تطبيق الأندرويد (مجلد www/) عشان يفتح من غير إنترنت.
// - ملفات الموقع من build()، مع استبعاد صور بدء تشغيل Safari من أندرويد.
// - صفحات المصحف وصور og والأيقونات من ملفات Cloudflare Pages الثابتة (web-deploy/assets.json)،
//   بتتنزّل من الموقع الحي، وكل ملف بيتأكد إنه سليم (JSON أو صورة).
// - www/app-files.json: قائمة كل اللي جوه التطبيق، كود الأندرويد بيستخدمها عشان يعرف إيه يتخدم من الجهاز.
// الاستخدام: node web/app-bundle.mjs   (من جذر المستودع، محتاج إنترنت للملفات الثابتة)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = path.join(ROOT, 'www');
const SITE = 'https://wird-azkar.pages.dev';

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const put = (rel, buf) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf) };
const files = new Set();

// ١) ملفات الموقع
const site = build();
// صور بدء تشغيل Safari مش مطلوبة في WebView أندرويد.
const iosSplash = /^ios\/splash-\d+x\d+\.jpg$/;
for (const [name, [, body, bin]] of Object.entries(site)) {
  if (iosSplash.test(name)) continue;
  const content = name === 'index.html' ? body.replace(/<link\b[^>]*\brel="apple-touch-startup-image"[^>]*>/g, '') : body;
  put(name, bin ? Buffer.from(content, 'base64') : Buffer.from(content, 'utf8'));
  files.add('/' + name);
}

// ١أ) رقم نسخة التطبيق: نفس رقم البناء اللي بيتحط في versionCode واسم الإصدار v1.0.N، عشان «تحقق من التحديث» جوه التطبيق يقارنه بآخر إصدار على GitHub
put('app-version.json', Buffer.from(JSON.stringify({ code: +(process.env.GITHUB_RUN_NUMBER || 0), rel: +(process.env.REL || 0) })));
files.add('/app-version.json');

// ١ب) المصحف المدني (صفحات + خطوط) والتفسير الميسر من المستودع نفسه: app-data/qdata (tools/fetch-quran-data.mjs)
const QD = path.join(ROOT, 'app-data/qdata');
if (!process.env.SKIP_STATIC) {
  const pages = Array.from({ length: 604 }, (_, i) => i + 1);
  const surahs = Array.from({ length: 114 }, (_, i) => i + 1);
  const verseKeys = new Set();
  const tafsirKeys = new Set();
  const qFiles = [...pages.flatMap(n => [`p/${n}.json`, `f/p${n}.woff2`]), ...surahs.map(n => `t/${n}.json`)];
  for (const f of qFiles) {
    const data = fs.readFileSync(path.join(QD, f));
    if (f.startsWith('p/')) {
      const { verses } = JSON.parse(data);
      if (!Array.isArray(verses) || !verses.length) throw new Error(`صفحة مصحف فارغة: qdata/${f}`);
      for (const { verse_key } of verses) {
        if (!verse_key || verseKeys.has(verse_key)) throw new Error(`آية ناقصة أو مكررة في qdata/${f}: ${verse_key}`);
        verseKeys.add(verse_key);
      }
    } else if (f.startsWith('t/')) {
      const surah = path.basename(f, '.json');
      for (const [ayah, text] of Object.entries(JSON.parse(data))) {
        if (typeof text !== 'string' || !text.trim()) throw new Error(`تفسير ناقص للآية ${surah}:${ayah}`);
        tafsirKeys.add(`${surah}:${ayah}`);
      }
    } else if (data.toString('ascii', 0, 4) !== 'wOF2') {
      throw new Error(`خط مصحف غير صالح: qdata/${f}`);
    }
    const rel = 'qdata/' + f;
    put(rel, data);
    files.add('/' + rel);
  }
  if (verseKeys.size !== 6236 || tafsirKeys.size !== 6236 || [...verseKeys].some(key => !tafsirKeys.has(key))) {
    throw new Error(`بيانات المصحف أو التفسير ناقصة: ${verseKeys.size} آية و${tafsirKeys.size} تفسير من 6236`);
  }
  console.log('qdata:', qFiles.length, 'files,', verseKeys.size, 'verses and tafsir entries');
}

// ٢) الملفات الثابتة (المصحف وغيره) — بنحاول كل ملف ٣ مرات، ونتأكد إنه سليم
const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'web-deploy/assets.json'), 'utf8'));
// SKIP_STATIC=1 للتجربة المحلية من غير إنترنت (ملفات الموقع بس)
// الملف اللي موجود في المستودع (web/site) هو المرجع، ومش بننزّل نسخته القديمة من الموقع فوقه (زي تصحيح /mushaf/95.json)
const want = process.env.SKIP_STATIC ? [] : Object.entries(assets).filter(([p]) => !files.has(p));
let ok = 0; const failed = [];
// الأرقام في assets.json بصمات Cloudflare (مش md5)، فبنتأكد من الملف نفسه: JSON سليم، أو صورة بترويسة صحيحة
function check(p, b) {
  if (b.length < 16) throw new Error('empty');
  if (p.endsWith('.json')) JSON.parse(b.toString('utf8'));
  else if (p.endsWith('.png') && b.readUInt32BE(0) !== 0x89504e47) throw new Error('not png');
  else if (/\.jpe?g$/.test(p) && b.readUInt16BE(0) !== 0xffd8) throw new Error('not jpeg');
  else if (p.endsWith('.ico') && b.readUInt32BE(0) !== 0x00000100 && b.readUInt32BE(0) !== 0x89504e47) throw new Error('not ico'); // ico أو png بامتداد ico
}
async function get(p) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(SITE + p, { headers: { 'cache-control': 'no-cache' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const b = Buffer.from(await r.arrayBuffer());
      check(p, b);
      return b;
    } catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 800 * (i + 1))) }
  }
}
const queue = want.slice();
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let it; (it = queue.shift());) {
    const [p] = it;
    try { put(p.slice(1), await get(p)); files.add(p); ok++ } catch (e) { failed.push(p + ' (' + e.message + ')') }
  }
}));

// المصحف لازم يكون كامل؛ غير كده التطبيق هيقول إنه شغال من غير إنترنت وهو مش كده
const missingMushaf = failed.filter(f => f.startsWith('/mushaf/'));
if (missingMushaf.length) { console.error('mushaf files missing:\n' + missingMushaf.join('\n')); process.exit(1) }
if (failed.length) console.warn('static files skipped (served from the network at runtime):\n' + failed.join('\n'));

// النص القرآني لازم يطابق المرجع آية آية قبل ما يدخل التطبيق (tools/quran-check.mjs)
if (!process.env.SKIP_STATIC) {
  const { checkQuran } = await import('../tools/quran-check.mjs');
  const q = checkQuran(OUT);
  if (q.errors.length) { console.error('quran check failed:\n' + q.errors.slice(0, 50).join('\n')); process.exit(1); }
  console.log('quran check:', q.total, 'verses match the reference');
}

put('app-files.json', Buffer.from(JSON.stringify([...files].sort())));
let bytes = 0; for (const p of files) bytes += fs.statSync(path.join(OUT, p.slice(1))).size;
console.log(`www ready: ${Object.keys(site).filter(name => !iosSplash.test(name)).length} site files + ${ok}/${want.length} static files, ${(bytes / 1048576).toFixed(1)} MiB`);
