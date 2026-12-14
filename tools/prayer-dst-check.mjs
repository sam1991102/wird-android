import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const dayMs = 86400000;
const source = readFileSync(new URL('../web/site/app.js', import.meta.url), 'utf8');

function section(code, start, end) {
  const from = code.indexOf(start);
  const to = code.indexOf(end, from);
  assert(from >= 0 && to > from, start);
  return code.slice(from, to);
}

function engine(code, settings, now, baseline = false) {
  const clock = class extends Date { static now() { return now.value; } };
  const helpers = section(code, 'function tzOffset(', 'const PNAMES=');
  const astronomy = section(code, 'const PT=', ',METHOD_NAMES=') + ';';
  const day = section(code, baseline ? 'function prayerDay(' : 'function prayerWallTime(', 'let toastT');
  return runInNewContext(helpers + astronomy + day + '\nprayerDay', { Date: clock, P: settings, __tzF: {} });
}

const cases = [
  ['New York spring', 'America/New_York', 40.7128, -74.006, '2026-03-07T04:30:00Z', '2026-03-06', '2026-03-08', 2.5, '2026-03-08T07:30:00Z'],
  ['New York autumn', 'America/New_York', 40.7128, -74.006, '2026-11-01T04:30:00Z', '2026-11-01', '2026-11-01', 1.5, '2026-11-01T05:30:00Z'],
  ['London spring', 'Europe/London', 51.5074, -0.1278, '2026-03-28T23:30:00Z', '2026-03-28', '2026-03-29', 1.5, '2026-03-29T01:30:00Z'],
  ['London autumn', 'Europe/London', 51.5074, -0.1278, '2026-10-24T23:30:00Z', '2026-10-25', '2026-10-25', 1.5, '2026-10-25T00:30:00Z'],
  ['Cairo spring', 'Africa/Cairo', 30.0444, 31.2357, '2026-04-23T21:30:00Z', '2026-04-23', '2026-04-24', 0.5, '2026-04-23T22:30:00Z'],
  ['Cairo autumn', 'Africa/Cairo', 30.0444, 31.2357, '2026-10-29T20:30:00Z', '2026-10-29', '2026-10-29', 23.5, '2026-10-29T20:30:00Z']
];

for (const [label, tz, lat, lng, now, start, transition, hour, expected] of cases) {
  const day = engine(source, { tz, lat, lng, method: 'mwl', asr: 1 }, { value: Date.parse(now) });
  const civilFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', hour: 'numeric', minute: 'numeric', day: 'numeric', month: 'numeric', year: 'numeric' });
  const index = (Date.parse(transition) - Date.parse(start)) / dayMs;
  assert.equal(day(index).at(hour), Date.parse(expected), label);
  for (let i = 0; i < 5; i++) {
    const { L, t, events } = day(i);
    const date = Date.parse(start) + i * dayMs;
    assert.equal(Date.UTC(L.y, L.m - 1, L.d), date, label);
    let last = -Infinity;
    for (const key of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      const at = events[key];
      assert(at > last, label + ': ' + key);
      last = at;
      const parts = Object.fromEntries(civilFormatter.formatToParts(at).map(({ type, value }) => [type, Number(value)]));
      const wall = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
      assert.equal(wall - date, Math.round(t[key] * 3600000), label + ': ' + key);
    }
  }
  console.log(label + ': consecutive dates and prayer instants verified');
}

const baselineRef = process.argv[2];
if (baselineRef) {
  const baseline = execFileSync('git', ['show', baselineRef + ':web/site/app.js'], { encoding: 'utf8' });
  for (const [city, tz, lat, lng, method] of [
    ['Riyadh', 'Asia/Riyadh', 24.7136, 46.6753, 'uq'],
    ['Cairo', 'Africa/Cairo', 30.0444, 31.2357, 'egypt'],
    ['Makkah', 'Asia/Riyadh', 21.3891, 39.8579, 'uq']
  ]) {
    const now = { value: 0 }, settings = { tz, lat, lng, method, asr: 1 };
    const before = engine(baseline, settings, now, true), after = engine(source, settings, now);
    let count = 0;
    for (let date = Date.UTC(2026, 0, 1); date < Date.UTC(2027, 0, 1); date += dayMs) {
      // Noon and midnight avoid comparing unrelated dates. Cairo's two boundary
      // dates are included: the six events all precede the autumn switch.
      now.value = date + 12 * 3600000;
      const old = before(0), fresh = after(0);
      assert.equal(JSON.stringify(fresh.t), JSON.stringify(old.t), city + ' ' + new Date(date).toISOString());
      for (const key of Object.keys(old.t)) {
        assert.equal(fresh.events[key], date + Math.round((old.t[key] - old.L.off) * 3600000));
        count++;
      }
    }
    console.log(city + ': 365 dates, ' + count + ' unchanged prayer times and instants at the noon sampling point');
  }
}

// A cached schedule must never share writable data or freeze the current clock.
{
  const now = { value: Date.UTC(2026, 11, 14, 8) };
  const settings = { tz:'Asia/Riyadh', lat:24.71, lng:46.67, method:'uq', asr:1, adj:{fajr:0} };
  const day = engine(source,settings,now);
  const first = day(), fajr = first.events.fajr, hour = first.t.fajr;
  first.events.fajr = 0;
  first.t.fajr = 0;
  now.value += 3600000;
  const next = day();
  assert.equal(next.events.fajr,fajr);
  assert.equal(next.t.fajr,hour);
  assert.notEqual(first.L.h,next.L.h);
  settings.adj.fajr = 7;
  assert.equal(day().events.fajr,fajr+420000);
  for(const changes of [{asr:2},{method:'mwl'},{lat:30.04,lng:31.23,tz:'Africa/Cairo'}]){
    Object.assign(settings,changes);
    const fresh = engine(source,settings,now);
    assert.equal(JSON.stringify(day()),JSON.stringify(fresh()));
  }
  console.log('Prayer cache follows the live clock, manual offsets, juristic method and location');
}
