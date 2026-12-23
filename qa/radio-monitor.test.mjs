import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { emptyTracks } from '../tools/radio-monitor.mjs';

const packet = (pid, payload, start = false) => {
  const bytes = new Uint8Array(188).fill(0xff);
  bytes.set([0x47, (start ? 0x40 : 0) | (pid >> 8), pid & 255, 0x10, ...payload]);
  return bytes;
};
// PMT فيه فيديو H.264 على 256 وصوت AAC على 257
const pmt = packet(4097, [0, 2, 0xb0, 23, 0, 1, 0xc1, 0, 0, 0xe1, 0x01, 0xf0, 0, 27, 0xe1, 0, 0xf0, 0, 15, 0xe1, 1, 0xf0, 0, 0, 0, 0, 0], true);
const join = (...packets) => Uint8Array.from(packets.flatMap(p => [...p]));

test('a declared video track without packets is reported', () => {
  assert.deepEqual(emptyTracks(join(pmt, packet(257, []))), [{ type: 27, pid: 256 }]);
});
test('a stream with every declared track is fine', () => {
  assert.deepEqual(emptyTracks(join(pmt, packet(256, []), packet(257, []))), []);
  assert.deepEqual(emptyTracks(new Uint8Array(readFileSync(new URL('../tools/fixtures/hls/seg0.ts', import.meta.url)))), []);
});
test('every station has safe addresses and a version', () => {
  const { version, stations } = JSON.parse(readFileSync(new URL('../web/site/radio-sources.json', import.meta.url), 'utf8'));
  const ids = [...readFileSync(new URL('../web/ui/10-radio.js', import.meta.url), 'utf8').matchAll(/\bid: "(\w+)"/g)].map(m => m[1]);
  assert.ok(Number.isInteger(version));
  assert.deepEqual(Object.keys(stations).sort(), ids.sort());
  for (const list of Object.values(stations)) {
    assert.ok(list.length);
    for (const url of list) assert.match(url, /^(https:\/\/|\/api\/radio\/)/);
  }
});
