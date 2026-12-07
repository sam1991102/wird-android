// فحص القائمة الرئيسية: كل قسم في التطبيق لازم يكون في قايمة واحدة (ui/core/18d-drawer.js) ليها أيقونة وأمر،
// عشان الشريط الجانبي على الكمبيوتر وقايمة ☰ على الموبايل (الاتنين بيرسموا منها) ما يفضلش فيهم قسم ناقص.
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../web/ui/core/18d-drawer.js', import.meta.url), 'utf8');
const G = src.match(/const G=(\[\[.*?\]\]\]);/s)?.[1];
if (!G) { console.error('✗ مش لاقي قايمة G في 18d-drawer.js'); process.exit(1); }
const groups = JSON.parse(G);
const keys = groups.flatMap(g => g[1].map(x => x[1]));
const REQUIRED = ['home','library','mushaf','tasbih','prayer','qibla','hijri','alarm','khatma','bm','radio','ruqya','hajj','names','hadith','tools','kids','learn','adhan','set','update','install','share'];
const fails = [];
for (const k of REQUIRED) if (!keys.includes(k)) fails.push(`قسم ناقص من القايمة: ${k}`);
for (const k of keys) {
  if (!new RegExp(`[ ,{]${k}:'<`).test(src)) fails.push(`مفيش أيقونة للبند: ${k}`);
  if (!new RegExp(`[ ,{]${k}:\\(\\)=>`).test(src)) fails.push(`مفيش أمر للبند: ${k}`);
}
if (new Set(keys).size !== keys.length) fails.push('بند مكرر في القايمة');
if (fails.length) { console.error('✗ القايمة الرئيسية:'); fails.forEach(f => console.error('  - ' + f)); process.exit(1); }
console.log(`✓ القايمة الرئيسية كاملة: ${keys.length} بند، كلهم ليهم أيقونة وأمر`);
