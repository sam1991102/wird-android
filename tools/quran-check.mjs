// فحص سلامة النص القرآني: بيقارن نص كل آية في /mushaf/<سورة>.json (اللي بيظهر في آية اليوم والقارئ)
// بنص نفس الآية في app-data/qdata (صفحات مصحف المدينة من quran.com). المصدرين مستقلين، فأي حرف
// ناقص أو زيادة (زي البسملة اللي كانت لازقة في أول آية التين والقدر) بيوقف البناء.
// المقارنة على الحروف والكلمات بعد شيل التشكيل وعلامات الوقف والتطويل، لأن المصدرين بيكتبوا
// الهمزة والمدّ بترميز Unicode مختلف وده مش اختلاف في النص.
// الاستخدام: node tools/quran-check.mjs <مجلد فيه mushaf/1.json…114.json>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* اختلافات رسم معروفة بين المصدرين (كلمة موصولة أو مفصولة، ياء صغيرة)، اتراجعت آية آية ومفيهاش زيادة ولا نقص */
const KNOWN = new Set(['2:181', '8:6', '13:37', '12:39', '12:41']);

const norm = t => t
  .replace(/[ـٔء]/g, '')
  .replace(/[ً-ٰٟۖ-ۭؐ-ؚ࣓-ࣿ]/g, '')
  .replace(/\s+/g, ' ').trim();

export function checkQuran(dir) {
  const ref = new Map();
  for (let p = 1; p <= 604; p++) {
    const { verses } = JSON.parse(fs.readFileSync(path.join(ROOT, 'app-data/qdata/p', p + '.json'), 'utf8'));
    for (const v of verses) ref.set(v.verse_key, v.text_uthmani);
  }
  const errors = [];
  let total = 0;
  for (let s = 1; s <= 114; s++) {
    const file = path.join(dir, 'mushaf', s + '.json');
    const verses = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(verses)) { errors.push(`${s}: الملف مش قائمة آيات`); continue; }
    verses.forEach((text, i) => {
      const key = `${s}:${i + 1}`; total++;
      const r = ref.get(key);
      if (r === undefined) errors.push(`${key}: آية زيادة مش موجودة في المرجع`);
      else if (typeof text !== 'string' || (!KNOWN.has(key) && norm(text) !== norm(r))) errors.push(`${key}: النص مختلف عن المرجع`);
    });
  }
  if (total !== 6236 || ref.size !== 6236) errors.push(`عدد الآيات ${total} والمرجع ${ref.size} (المفروض 6236)`);
  return { total, errors };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  const { total, errors } = checkQuran(path.resolve(process.argv[2] || 'www'));
  if (errors.length) { console.error('quran check failed:\n' + errors.slice(0, 50).join('\n')); process.exit(1); }
  console.log('quran check: ' + total + ' verses match the reference');
}
