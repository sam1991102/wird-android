// مكتبة القصص المصوّرة (ركن الأطفال): بيانات القصص المنشورة تحت web/site/kids/lib/
//   node tools/kids-lib.mjs build <مجلد المصدر>   يبني الفهرس + ملف لكل قصة + غلاف WebP + يسجّلهم في web/manifest.json
//   node tools/kids-lib.mjs videos <مجلد>          يسجّل فيديوهات القصص (<قصة>.mp4): البصمة والحجم في web-deploy/videos.json، والمدة والحجم في الفهرس
//   node tools/kids-lib.mjs check                 يتحقق من الاتساق (بيشتغل في الـCI من غير ملفات المصدر)
// المصدر = مجلد فيه manifest.json (التصدير) وكل قصة مفكوكة في story-NN-slug/NN-slug/ (story.json + images/s00.jpg).
// نص القصة بيتنسخ زي ما هو من story.json بدون أي تعديل.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const W = root + 'web/';
const LIB = W + 'site/kids/lib/';
const cfg = JSON.parse(fs.readFileSync(root + 'tools/kids-lib.config.json', 'utf8'));
const die = m => { console.error('✗ ' + m); process.exit(1); };
const VID = root + 'web-deploy/videos.json';
const clips = fs.existsSync(VID) ? JSON.parse(fs.readFileSync(VID, 'utf8')) : {};
const clip = slug => clips[slug] ? { v: clips[slug].seconds, vb: clips[slug].bytes } : {};
const [cmd, srcArg] = process.argv.slice(2);

function sectionOf(id) { const s = cfg.sections.find(x => x.ids.includes(id)); if (!s) die('قصة ' + id + ' مش في أي قسم'); return s.id; }
function checkConfig(all) {
  const seen = new Map();
  for (const s of cfg.sections) for (const i of s.ids) { if (seen.has(i)) die('القصة ' + i + ' في قسمين: ' + seen.get(i) + ' و' + s.id); seen.set(i, s.id); }
  for (const s of all) if (!seen.has(s.story_id)) die('القصة ' + s.story_id + ' (' + s.slug + ') مش في أي قسم');
}
function updateManifest(files) {
  const p = W + 'manifest.json', m = JSON.parse(fs.readFileSync(p, 'utf8'));
  const keep = m.files.filter(f => !f.name.startsWith('kids/lib/'));
  let at = keep.map(f => f.name.startsWith('kids/')).lastIndexOf(true) + 1;
  const add = files.map(n => ({ name: n, type: n.endsWith('.webp') ? 'image/webp' : 'application/json; charset=utf-8' }));
  m.files = [...keep.slice(0, at), ...add, ...keep.slice(at)];
  fs.writeFileSync(p, JSON.stringify(m, null, 1));
}

if (cmd === 'build') {
  if (!srcArg) die('مسار مجلد المصدر مطلوب');
  const src = path.resolve(srcArg);
  const exp = JSON.parse(fs.readFileSync(src + '/s372yo.json', 'utf8')), all = exp.stories;
  if (all.length !== exp.count) die('عدد القصص في التصدير مش مطابق');
  checkConfig(all);
  fs.rmSync(LIB, { recursive: true, force: true }); fs.mkdirSync(LIB, { recursive: true });
  const stories = [], files = [];
  for (const e of all) {
    const slug = e.slug;
    const nn = String(e.story_id).padStart(2, '0'), dir = `${src}/story-${nn}-${slug}/${nn}-${slug}/`;
    if (!fs.existsSync(dir + 'story.json')) die('مفيش ' + dir + 'story.json');
    const j = JSON.parse(fs.readFileSync(dir + 'story.json', 'utf8'));
    if (j.scenes.length !== e.scene_count) die(slug + ': عدد المشاهد مش مطابق للـmanifest');
    fs.copyFileSync(dir + 'story.json', LIB + slug + '.json');
    const tmp = '/tmp/kids-lib-' + slug + '.webp';
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', dir + 'images/s00.jpg', '-vf', 'scale=960:540:force_original_aspect_ratio=increase,crop=960:540', '-quality', '62', tmp]);
    /* الصور في web/site محفوظة base64 كنص (build.mjs بيقرا الملفات utf8) */
    fs.writeFileSync(LIB + slug + '.webp', fs.readFileSync(tmp).toString('base64')); fs.unlinkSync(tmp);
    files.push('kids/lib/' + slug + '.json', 'kids/lib/' + slug + '.webp');
    /* صور باقي المشاهد (المشهد ٠ = الغلاف): <قصة>-NN.webp بعرض ٨٠٠ */
    j.scenes.forEach((sc, k) => {
      if (k === 0) return;
      const src1 = dir + sc.image; if (!fs.existsSync(src1)) die(slug + ': مفيش صورة ' + sc.image);
      const nm = slug + '-' + String(k).padStart(2, '0') + '.webp';
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src1, '-vf', 'scale=800:450:force_original_aspect_ratio=increase,crop=800:450', '-quality', '55', tmp]);
      fs.writeFileSync(LIB + nm, fs.readFileSync(tmp).toString('base64')); fs.unlinkSync(tmp);
      files.push('kids/lib/' + nm);
    });
    stories.push({ id: e.story_id, slug, title: j.title, section: sectionOf(e.story_id), scenes: j.scenes.length, ...clip(slug) });
  }
  stories.sort((a, b) => a.id - b.id);
  const used = new Set(stories.map(s => s.section));
  const index = { sections: cfg.sections.filter(s => used.has(s.id)).map(s => ({ id: s.id, title: s.title, sub: s.sub })), stories };
  fs.writeFileSync(LIB + 'index.json', JSON.stringify(index));
  files.unshift('kids/lib/index.json'); updateManifest(files);
  console.log('✓ اتبنت ' + stories.length + ' قصة (' + files.length + ' ملف)');
} else if (cmd === 'videos') {
  if (!srcArg) die('مسار مجلد الفيديوهات مطلوب');
  const { hash } = await import(root + 'web-deploy/node_modules/blake3-wasm/dist/node/index.js').catch(() => die('شغّل الأول: npm i --no-save --prefix web-deploy blake3-wasm@2.1.5'));
  const ix = JSON.parse(fs.readFileSync(LIB + 'index.json', 'utf8')), out = {};
  for (const s of ix.stories) {
    delete s.yt; delete s.v; delete s.vb;
    const f = path.resolve(srcArg, s.slug + '.mp4');
    if (!fs.existsSync(f)) { console.log('مفيش فيديو لـ ' + s.slug); continue; }
    const raw = fs.readFileSync(f), seconds = Math.round(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }));
    /* نفس بصمة wrangler: blake3(base64 + الامتداد) */
    out[s.slug] = { hash: hash(raw.toString('base64') + 'mp4').toString('hex').slice(0, 32), bytes: raw.length, seconds };
    s.v = seconds; s.vb = raw.length;
  }
  fs.writeFileSync(VID, JSON.stringify(out, null, 1) + '\n');
  fs.writeFileSync(LIB + 'index.json', JSON.stringify(ix));
  console.log('✓ اتسجّل ' + Object.keys(out).length + ' فيديو');
} else if (cmd === 'check') {
  const ix = JSON.parse(fs.readFileSync(LIB + 'index.json', 'utf8'));
  const slugs = ix.stories.map(s => s.slug), ids = ix.stories.map(s => s.id);
  if (new Set(slugs).size !== slugs.length || new Set(ids).size !== ids.length) die('فيه قصة مكررة في الفهرس');
  if (slugs.length !== cfg.count) die('عدد القصص ' + slugs.length + ' مش مطابق للمعتمد ' + cfg.count);
  const man = new Set(JSON.parse(fs.readFileSync(W + 'manifest.json', 'utf8')).files.map(f => f.name));
  const secs = new Set(ix.sections.map(s => s.id));
  for (const s of ix.stories) {
    if (!secs.has(s.section)) die(s.slug + ': قسمه مش في الفهرس');
    for (const n of ['kids/lib/' + s.slug + '.json', 'kids/lib/' + s.slug + '.webp', ...Array.from({ length: s.scenes - 1 }, (_, k) => 'kids/lib/' + s.slug + '-' + String(k + 1).padStart(2, '0') + '.webp')]) { if (!fs.existsSync(W + 'site/' + n)) die('ملف ناقص: ' + n); if (!man.has(n)) die('مش مسجّل في manifest.json: ' + n); }
    for (const f of [s.slug + '.webp', ...Array.from({ length: s.scenes - 1 }, (_, k) => s.slug + '-' + String(k + 1).padStart(2, '0') + '.webp')]) {
      const raw = Buffer.from(fs.readFileSync(LIB + f, 'utf8'), 'base64');
      if (raw.length < 1000 || raw.subarray(0, 4).toString() !== 'RIFF' || raw.subarray(8, 12).toString() !== 'WEBP') die(f + ': مش WebP صالح بصيغة base64');
    }
    const j = JSON.parse(fs.readFileSync(LIB + s.slug + '.json', 'utf8'));
    if (j.scenes.length !== s.scenes) die(s.slug + ': عدد المشاهد مش مطابق');
    const c = clip(s.slug); if (s.v !== c.v || s.vb !== c.vb) die(s.slug + ': بيانات الفيديو في الفهرس مش مطابقة لـ web-deploy/videos.json');
    if (s.vb > 25 * 1024 * 1024) die(s.slug + ': الفيديو أكبر من حد Cloudflare Pages (٢٥ ميجا)');
  }
  const onDisk = fs.readdirSync(LIB).filter(f => f !== 'index.json'), expect = new Set(ix.stories.flatMap(s => [s.slug + '.json', s.slug + '.webp', ...Array.from({ length: s.scenes - 1 }, (_, k) => s.slug + '-' + String(k + 1).padStart(2, '0') + '.webp')]));
  for (const f of onDisk) if (!expect.has(f)) die('ملف زيادة مش في الفهرس: ' + f);
  console.log('✓ مكتبة القصص: ' + slugs.length + ' قصة، بدون تكرار والملفات متسجّلة');
} else die('الاستخدام: build <مصدر> | check');
