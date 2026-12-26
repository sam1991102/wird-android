// يكتب بيانات الإصدار اللي التطبيق بيقراها عشان يحدّث نفسه: node tools/update-info.mjs <apk> <json>
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const [apk, out] = process.argv.slice(2), { REL, VNAME, SERIES, GITHUB_RUN_NUMBER } = process.env;
if (!REL || REL === '0' || !SERIES) throw Error('Official release variables are required');
const raw = readFileSync(apk), code = Number(GITHUB_RUN_NUMBER);
const min = readFileSync(`.github/release-notes/r${REL}.md`, 'utf8').match(/^\s*wird-min-app-code\s*:\s*(\d+)\s*$/im);
writeFileSync(out, JSON.stringify({ tag: `v${SERIES}-b${code}`, code, rel: VNAME, size: raw.length, sha256: createHash('sha256').update(raw).digest('hex'), minCode: min ? +min[1] : 0 }) + '\n');
