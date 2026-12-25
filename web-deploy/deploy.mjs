// ينشر موقع وِرد من المستودع (web/) على Worker «azkar» ومشروع Pages «wird-azkar».
// كود التوجيه في الـ Worker (ما بعد FILES) يُقرأ من النسخة المنشورة كما هو، والملفات تُبنى من web/.
// يحتاج CLOUDFLARE_API_TOKEN. مع --dry: يبني ويقارن ويحفظ النسخة بدون نشر.
import fs from 'node:fs';
import { build } from '../web/build.mjs';
import { prayerDifferences } from '../tools/prayer-parity.mjs';

const ACCT = '449a8fdc919c21ae6200bd06af5ab541';
const API = `https://api.cloudflare.com/client/v4/accounts/${ACCT}`;
const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
if (!TOKEN) { console.error('::error::CLOUDFLARE_API_TOKEN secret is missing'); process.exit(1); }
const H = { Authorization: `Bearer ${TOKEN}` };
const DRY = process.argv.includes('--dry');
const here = new URL('.', import.meta.url).pathname;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function cf(path, init = {}) {
  const r = await fetch(API + path, { ...init, headers: { ...H, ...(init.headers || {}) } });
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { throw new Error(`${path} → ${r.status}: ${t.slice(0, 300)}`); }
  if (!j.success) throw new Error(`${path} → ${JSON.stringify(j.errors)}`);
  return j.result;
}
async function retry(what, fn, ok = /10013|5\d\d|upstream/) {
  for (let a = 1; ; a++) {
    try { return await fn(); }
    catch (e) { if (a >= 5 || !ok.test(String(e.message))) throw e; console.log(`${what} failed (try ${a}): ${e.message.slice(0, 120)} — retrying in ${a * 20}s`); await sleep(a * 20000); }
  }
}

// 1) الـ Worker المنشور: ربط قاعدة البيانات + الملفات الحالية (للمقارنة فقط)
const settings = await cf('/workers/scripts/azkar/settings');
const d1 = (settings.bindings || []).find(b => b.type === 'd1');
if (!d1) throw new Error('D1 binding not found on worker azkar');
const res = await fetch(API + '/workers/scripts/azkar/content/v2', { headers: H });
if (!res.ok) throw new Error('content fetch ' + res.status + ' ' + (await res.text()).slice(0, 200));
let code;
if ((res.headers.get('content-type') || '').includes('multipart')) {
  for (const [k, v] of await res.formData()) if (typeof v !== 'string' && /\.m?js$/.test(v.name || k)) { code = await v.text(); break; }
} else code = await res.text();
if (!code || !code.startsWith('const FILES=')) throw new Error('unexpected worker content: ' + String(code).slice(0, 80));
// JSON مفيهوش سطر جديد حقيقي، فأول «;» بعدها سطر جديد هي نهاية FILES
const cut = code.indexOf(';\n');
if (cut < 0) throw new Error('end of FILES not found in worker');
const LIVE = JSON.parse(code.slice('const FILES='.length, cut));
// منطق السيرفر من المستودع (worker/routes.js) — مش من النسخة المنشورة
const tail = ';\n' + fs.readFileSync(new URL('../worker/routes.js', import.meta.url), 'utf8');
// تعديل في كود السيرفر لوحده (من غير ملفات) لازم يتنشر برضه
const routesChanged = code.slice(cut) !== tail;
if (routesChanged) console.log('worker/routes.js changed');

// صفحات المواقيت في السيرفر بتحسب بنفس كود التطبيق: لو حد غيّر الحساب في واحد ونسي التاني، النشر يقف
const different = prayerDifferences(fs.readFileSync(new URL('../web/site/app.js', import.meta.url), 'utf8'), fs.readFileSync(new URL('../worker/routes.js', import.meta.url), 'utf8'));
if (different.length) throw new Error('prayer-time calculation in worker/routes.js differs from web/site/app.js (' + different.join(', ') + ') — copy PT/METHODS again');
// 2) البناء من المستودع
const F = build();
// ملفات اتشالت من web/ عن قصد: لازم تتكتب هنا، وإلا الحماية بتوقف النشر عشان ما نمسحش حاجة بالغلط
const RETIRED = JSON.parse(fs.readFileSync(new URL('./retired.json', import.meta.url), 'utf8'));
const missing = Object.keys(LIVE).filter(k => !(k in F) && !RETIRED.includes(k));
if (missing.length) throw new Error('files on the live site are missing from web/: ' + missing.join(', '));

// حماية: أي صورة أو خط لازم يتعلّم إنه بايتات، وإلا هيوصل للمستخدم نص مكسور
const badBin = Object.keys(F).filter(k => /^(image\/(png|jpe?g|webp|gif)|font\/)/.test(F[k][0]) && F[k][2] !== 1);
if (badBin.length) throw new Error('binary files without the binary flag: ' + badBin.join(', '));

// 2b) الصور والخطوط (الملفات الثنائية) بتترفع كملفات Pages عادية، مش جوه كود السيرفر:
//     كود السيرفر حده 3MB، وملفات Pages ببلاش لحد 20 ألف ملف (25MB للملف). السيرفر بيجيبها من env.ASSETS.
//     تطبيق أندرويد مش متأثر: app-bundle.mjs بياخد البناء كامل بالصور.
const BINS = Object.keys(F).filter(k => F[k][2] === 1);
const { hash: blake3 } = await import('blake3-wasm');
const ext = k => (k.match(/\.([^./]+)$/) || [, ''])[1];
const BH = Object.fromEntries(BINS.map(k => [k, blake3(F[k][1] + ext(k)).toString('hex').slice(0, 32)]));
const PJ = '/pages/projects/wird-azkar';
async function pagesAsset(path, jwt, body) {
  const r = await fetch('https://api.cloudflare.com/client/v4/pages/assets/' + path, { method: 'POST', headers: { Authorization: 'Bearer ' + jwt, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!j.success) throw new Error('pages/assets/' + path + ' → ' + r.status + ' ' + JSON.stringify(j.errors || j).slice(0, 200));
  return j.result;
}
const upToken = async () => (await cf(PJ + '/upload-token')).jwt;
const jwt = await upToken();
const missingBins = await pagesAsset('check-missing', jwt, { hashes: Object.values(BH) });
console.log('static files: ' + BINS.length + ', new or changed: ' + missingBins.length);
// فيديوهات ركن الأطفال (web-deploy/videos.json): الملفات نفسها في فرع kids-media (ما يتمسحش)، وبتترفع مرة واحدة بس.
// الرابط مثبّت على commit بعينه، والبصمة بتتراجع قبل الرفع
const VIDEOS = JSON.parse(fs.readFileSync(here + 'videos.json', 'utf8'));
const VIDEO_SRC = 'https://raw.githubusercontent.com/sam1991102/wird-android/301071a7823322dd4bd418c7895e63f088ecac10/';
const lostVideos = await pagesAsset('check-missing', jwt, { hashes: Object.values(VIDEOS).map(v => v.hash) });
const newVideos = Object.keys(VIDEOS).filter(k => lostVideos.includes(VIDEOS[k].hash));
console.log('kids videos: ' + Object.keys(VIDEOS).length + ', to upload: ' + newVideos.length);
const W = Object.fromEntries(Object.entries(F).filter(([k]) => !(k in BH)));

// 3) المقارنة مع المنشور: أي ملف اتغيّر؟ (sw.js بنقارنه من غير رقم الإصدار)
const strip = s => s.replace(/wird-v\d+/g, 'wird-v');
const changed = Object.keys(W).filter(k => !LIVE[k] || LIVE[k][0] !== W[k][0] || strip(LIVE[k][1]) !== strip(W[k][1]) || !!LIVE[k][2] !== !!W[k][2]);
// صورة جديدة أو متغيّرة لازم تزوّد إصدار الكاش برضه، عشان المستخدمين ياخدوها
for (const k of BINS) if (missingBins.includes(BH[k])) changed.push(k);
const added = Object.keys(F).filter(k => !LIVE[k] && !(k in BH));
console.log(changed.length ? 'changed: ' + changed.map(k => `${k} (${LIVE[k] ? LIVE[k][1].length : 0} → ${F[k][1].length})`).join(', ') : 'identical to the live site');
if (added.length) console.log('new files: ' + added.join(', '));

// 4) إصدار الكاش: يزيد فقط لو فيه تغيير، عشان المستخدمين ياخدوا النسخة الجديدة
const liveVer = +((LIVE['sw.js'][1].match(/wird-v(\d+)/) || [])[1] || 0);
const ver = changed.length ? liveVer + 1 : liveVer;
F['sw.js'][1] = F['sw.js'][1].replace(/wird-v\d+/g, 'wird-v' + ver);
console.log('sw.js: wird-v' + ver);

W['sw.js'] = F['sw.js'];
const out = 'const FILES=' + JSON.stringify(W) + tail;
await import('data:text/javascript;base64,' + Buffer.from(out).toString('base64')).catch(e => { if (e instanceof SyntaxError) throw new Error('built code does not parse: ' + e.message); console.log('note:', e.message); });
console.log('built', out.length, 'bytes');

// 5) نسخة من الملفات (المنشورة قبل + الجديدة) في site-source — ملفات الواجهة فقط
{
  const root = here + '../site-source/';
  const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk_(live|test)_|\bghp_[A-Za-z0-9]{20,}|CLOUDFLARE_API_TOKEN|"privateKey"\s*:|\bVAPID_PRIVATE/;
  const skipped = [];
  const dump = (dir, files) => {
    const index = {};
    for (const [name, [type, text]] of Object.entries(files)) {
      if (SECRET.test(text)) { skipped.push(dir + name); continue; }
      const path = root + dir + name.replace(/^\/+/, '').replace(/\.\.+/g, '_');
      fs.mkdirSync(path.slice(0, path.lastIndexOf('/') + 1), { recursive: true });
      fs.writeFileSync(path, text);
      index[name] = { type, bytes: text.length };
    }
    fs.writeFileSync(root + dir + '_index.json', JSON.stringify(index, null, 1));
  };
  fs.rmSync(root, { recursive: true, force: true });
  dump('original/', LIVE);
  dump('live/', F);
  console.log('snapshot: site-source written', skipped.length ? '(skipped for safety: ' + skipped.join(', ') + ')' : '');
}
if (DRY) { console.log('dry run: nothing deployed'); process.exit(0); }
if (!changed.length && !routesChanged && !newVideos.length) { console.log('nothing changed: skipping upload'); process.exit(0); }

// 5b) رفع الصور الجديدة أو المتغيّرة على Pages (الباقي موجود هناك من قبل)
if (missingBins.length) {
  const todo = BINS.filter(k => missingBins.includes(BH[k]));
  for (let i = 0; i < todo.length; i += 20) {
    const part = todo.slice(i, i + 20);
    await retry('static upload', () => pagesAsset('upload', jwt, part.map(k => ({ key: BH[k], value: F[k][1], metadata: { contentType: F[k][0] }, base64: true }))));
  }
  console.log('static files uploaded: ' + todo.length);
}
// الفيديوهات قبل نشر الكود: لو واحد ناقص أو بصمته غلط النشر يقف والموقع يفضل زي ما هو
for (const k of newVideos) {
  await retry('video ' + k, async () => {
    const r = await fetch(VIDEO_SRC + k + '.mp4');
    if (!r.ok) throw new Error('video ' + k + ' → ' + r.status);
    const value = Buffer.from(await r.arrayBuffer()).toString('base64');
    if (blake3(value + 'mp4').toString('hex').slice(0, 32) !== VIDEOS[k].hash) throw new Error('video ' + k + ' does not match videos.json');
    await pagesAsset('upload', await upToken(), [{ key: VIDEOS[k].hash, value, metadata: { contentType: 'video/mp4' }, base64: true }]);
  });
  console.log('video uploaded: ' + k);
}
await pagesAsset('upsert-hashes', await upToken(), { hashes: [...Object.values(BH), ...Object.values(VIDEOS).map(v => v.hash)] });

// 6) Worker azkar
await retry('worker upload', async () => {
  const fd = new FormData();
  fd.append('metadata', new Blob([JSON.stringify({
    main_module: 'worker.js', compatibility_date: '2024-09-23', compatibility_flags: ['nodejs_compat'],
    bindings: [{ type: 'd1', name: d1.name, id: d1.id || d1.database_id }, { type: 'service', name: 'SELF', service: 'azkar' }],
    keep_bindings: ['secret_text'],
  })], { type: 'application/json' }));
  fd.append('worker.js', new Blob([out], { type: 'application/javascript+module' }), 'worker.js');
  return cf('/workers/scripts/azkar', { method: 'PUT', body: fd });
});
console.log('worker azkar: deployed');

// 7) Pages wird-azkar
const r = await retry('pages upload', () => {
  const fd = new FormData();
  const manifest = JSON.parse(fs.readFileSync(here + 'assets.json', 'utf8'));
  for (const k of BINS) manifest['/' + k] = BH[k];
  for (const k in VIDEOS) manifest['/kids/video/' + k + '.mp4'] = VIDEOS[k].hash;
  fd.append('manifest', JSON.stringify(manifest));
  fd.append('branch', 'main');
  fd.append('_worker.js', new Blob([out], { type: 'application/javascript+module' }), '_worker.js');
  return cf('/pages/projects/wird-azkar/deployments', { method: 'POST', body: fd });
});
console.log('pages: deployed', r.url || r.id);

// 8) IndexNow: نبلّغ Bing وYandex (ومن بياخد منهم) بكل صفحات خريطة الموقع عشان يزحفوا عليها فورًا.
//    المفتاح عام بطبيعته وملفه بيتقدّم من worker/routes.js. فشل الإبلاغ مش بيفشّل النشر.
{
  const SITE = 'https://wird-azkar.pages.dev', KEY = '697fdf0010e539a98af74280271d7069';
  // خريطة الموقع بيبنيها السيرفر من بيانات الأذكار (worker/routes.js → sitemap)، فبناخدها من الموقع بعد النشر
  const sm = await fetch(SITE + '/sitemap.xml?' + Date.now()).then(r => r.ok ? r.text() : '').catch(() => '');
  const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(/^https?:\/\/[^/]+/, SITE));
  if (urls.length) {
    try {
      const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: 'wird-azkar.pages.dev', key: KEY, keyLocation: SITE + '/' + KEY + '.txt', urlList: urls.slice(0, 10000) }) });
      console.log('indexnow:', res.status, urls.length, 'urls');
    } catch (e) { console.log('::warning::indexnow failed: ' + e.message); }
  }
}
