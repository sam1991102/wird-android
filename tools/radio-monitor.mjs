// يجرّب كل عناوين الإذاعات من web/site/radio-sources.json: الصوت بيوصل فعلًا، والبث بيتقدّم، ومفيش مسار فاضي بيوقف مشغّل آيفون.
//   node tools/radio-monitor.mjs            تقرير، وبيفشل لو محطة مالهاش ولا عنوان شغال
//   node tools/radio-monitor.mjs --issue    يفتح أو يحدّث أو يقفل بلاغ GitHub واحد بالنتيجة
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SITE = 'https://wird-azkar.pages.dev';
const TITLE = 'مراقبة الإذاعات: روابط محتاجة مراجعة';
const wait = ms => new Promise(done => setTimeout(done, ms));
const get = (url, ms = 15000) => fetch(url, { signal: AbortSignal.timeout(ms), headers: { 'user-agent': 'Mozilla/5.0 (wird radio monitor)' } });
class Blocked extends Error {}
function ok(response) {
  // ممكن يكون منع لسيرفرات GitHub بس، فمانحكمش إن الرابط وقع
  if ([401, 403, 451].includes(response.status)) throw new Blocked(`HTTP ${response.status}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

/** المسارات المعلنة في ملف TS اللي مالهاش ولا حزمة: المشغّل الداخلي بيستناها ومابيبدأش */
export function emptyTracks(bytes) {
  if (bytes[0] !== 0x47) return [];
  const seen = new Set();
  let declared = [];
  for (let i = 0; i + 188 <= bytes.length && bytes[i] === 0x47; i += 188) {
    const pid = ((bytes[i + 1] & 31) << 8) | bytes[i + 2];
    seen.add(pid);
    let p = i + 4;
    if (bytes[i + 3] & 32) p += 1 + bytes[p];
    // بداية جدول PMT: بايت المؤشر وبعده رقم الجدول 2
    if (!(bytes[i + 1] & 64) || !(bytes[i + 3] & 16) || !pid || bytes[p + 1] !== 2 || bytes[p] !== 0) continue;
    const t = p + 1;
    const end = t + 3 + (((bytes[t + 1] & 15) << 8) | bytes[t + 2]) - 4;
    const tracks = [];
    for (let s = t + 12 + (((bytes[t + 10] & 15) << 8) | bytes[t + 11]); s < end; s += 5 + (((bytes[s + 3] & 15) << 8) | bytes[s + 4]))
      tracks.push({ type: bytes[s], pid: ((bytes[s + 1] & 31) << 8) | bytes[s + 2] });
    declared = tracks;
  }
  // الصوت والصورة بس؛ مسارات البيانات (إعلانات، ID3) طبيعي تكون فاضية
  return declared.filter(track => [1, 2, 3, 4, 15, 17, 27, 36].includes(track.type) && !seen.has(track.pid));
}

async function playlist(url) {
  const response = ok(await get(url));
  const lines = (await response.text()).split('\n').map(line => line.trim());
  if (lines[0] !== '#EXTM3U') throw new Error('مش قايمة تشغيل');
  const items = lines.filter(line => line && !line.startsWith('#')).map(line => new URL(line, response.url).href);
  if (!items.length) throw new Error('قايمة فاضية');
  if (lines.some(line => line.startsWith('#EXT-X-STREAM-INF'))) return playlist(items[0]);
  const tag = name => Number((lines.find(line => line.startsWith(name)) || '').split(':')[1] || 0);
  return { url, items, sequence: tag('#EXT-X-MEDIA-SEQUENCE'), target: tag('#EXT-X-TARGETDURATION') || 10 };
}
async function hls(url) {
  const before = await playlist(url);
  const segment = new Uint8Array(await (ok(await get(before.items.at(-2) || before.items[0], 20000))).arrayBuffer());
  if (segment.length < 4000) throw new Error('ملف الصوت فاضي');
  const empty = emptyTracks(segment);
  if (empty.length) throw new Error('مسار معلن ومن غير بيانات (بيوقف الآيفون)');
  await wait(before.target * 2000 + 2000);
  const after = await playlist(url);
  if (after.sequence <= before.sequence && after.items.at(-1) === before.items.at(-1)) throw new Error('البث واقف مكانه');
}
async function direct(url) {
  const response = ok(await get(url, 25000));
  const type = response.headers.get('content-type') || '';
  if (!/^(audio\/|application\/ogg)/i.test(type)) throw new Error('مش صوت: ' + (type || 'من غير نوع'));
  let bytes = 0;
  const reader = response.body.getReader(), started = Date.now();
  while (Date.now() - started < 8000) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length;
  }
  await reader.cancel().catch(() => {});
  if (bytes < 30000) throw new Error(`الصوت بيقطع (${bytes} بايت في ٨ ثواني)`);
}
export async function check(address) {
  const url = new URL(address, SITE).href;
  let last;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await wait(15000);
    const started = Date.now();
    try {
      await (new URL(url).pathname.endsWith('.m3u8') ? hls(url) : direct(url));
      return { state: 'ok', ms: Date.now() - started };
    } catch (error) {
      last = error;
      if (error instanceof Blocked) break;
    }
  }
  return { state: last instanceof Blocked ? 'blocked' : 'down', why: String(last?.cause?.code || last?.message || last) };
}

async function report() {
  const { stations } = JSON.parse(readFileSync(new URL('../web/site/radio-sources.json', import.meta.url), 'utf8'));
  const jobs = Object.entries(stations).flatMap(([id, list]) => list.map((address, index) => ({ id, address, index })));
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let job; (job = queue.shift());) Object.assign(job, await check(job.address));
  }));
  for (const job of jobs) console.log([job.state.padEnd(7), job.id.padEnd(10), job.index ? 'احتياطي' : 'أساسي ', job.address.slice(0, 90), job.why || ''].join(' | '));
  const dead = Object.keys(stations).filter(id => jobs.filter(job => job.id === id).every(job => job.state === 'down'));
  return { bad: jobs.filter(job => job.state !== 'ok'), dead };
}
async function syncIssue({ bad, dead }) {
  const api = async (path, method = 'GET', body) => {
    const response = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/issues${path}`, {
      method, body: body && JSON.stringify(body),
      headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json' },
    });
    if (!response.ok) throw new Error(`GitHub issues: ${response.status}`);
    return response.json();
  };
  const down = bad.filter(job => job.state === 'down');
  const open = (await api('?state=open&creator=github-actions%5Bbot%5D&per_page=100')).find(issue => issue.title === TITLE);
  if (!down.length) {
    if (open) {
      await api(`/${open.number}/comments`, 'POST', { body: 'كل الروابط رجعت تشتغل ✓' });
      await api(`/${open.number}`, 'PATCH', { state: 'closed' });
    }
    return;
  }
  const body = [
    dead.length ? `**واقفة خالص:** ${dead.join('، ')}` : 'كل المحطات لسه شغالة من رابط تاني.',
    '', '| المحطة | الرابط | السبب |', '|---|---|---|',
    ...down.map(job => `| ${job.id} | ${job.index ? 'احتياطي' : 'أساسي'}: \`${job.address}\` | ${job.why} |`),
    '', 'العناوين في `web/site/radio-sources.json`: عدّلها وزوّد `version`، وبعد النشر بتوصل للموقع ولتطبيق أندرويد.',
  ].join('\n');
  if (!open) await api('', 'POST', { title: TITLE, body });
  else if (open.body !== body) await api(`/${open.number}`, 'PATCH', { body });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await report();
  if (process.argv.includes('--issue')) await syncIssue(result);
  console.log(result.dead.length ? 'محطات من غير أي رابط شغال: ' + result.dead.join('، ') : 'كل محطة ليها رابط شغال أو ماقدرناش نحكم عليه');
  process.exit(result.dead.length ? 1 : 0);
}
