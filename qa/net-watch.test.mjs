import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { watchNetwork, safeUrl } from './net-watch.mjs';

const SITE = 'https://wird-azkar.pages.dev';
function setup() {
  const page = new EventEmitter(), main = {};
  page.mainFrame = () => main;
  let t = 1000;
  const clock = { now: () => t, tick: ms => { t += ms; } };
  const errs = [], notes = [];
  watchNetwork(page, { errs, notes, siteOrigin: SITE, now: clock.now });
  const req = (url, type = 'fetch', method = 'GET') => ({ url: () => url, method: () => method, resourceType: () => type, failure: () => null, isNavigationRequest: () => type === 'document', frame: () => main });
  const fail = (r, text) => { r.failure = () => ({ errorText: text }); page.emit('requestfailed', r); };
  const reply = (r, status) => page.emit('response', { status: () => status, request: () => r });
  return { page, main, clock, errs, notes, req, fail, reply };
}

test('ping aborted by a navigation is expected, recorded with its reason', () => {
  const s = setup(), r = s.req(SITE + '/api/ping', 'ping', 'POST');
  s.page.emit('request', r); s.clock.tick(50); s.page.emit('request', s.req(SITE + '/next', 'document')); s.clock.tick(5);
  s.fail(r, 'net::ERR_ABORTED');
  assert.deepEqual(s.errs, []);
  assert.match(s.notes[0], /تنقّل رئيسي.*ping/);
});

test('ping aborted with no navigation or close is still a failure', () => {
  const s = setup(), r = s.req(SITE + '/api/ping', 'ping', 'POST');
  s.page.emit('request', r); s.clock.tick(300); s.fail(r, 'net::ERR_ABORTED');
  assert.equal(s.errs.length, 1); assert.equal(s.notes.length, 0);
});

test('a core script aborted without navigation fails', () => {
  const s = setup(), r = s.req(SITE + '/app.js?v=abc', 'script');
  s.page.emit('request', r); s.clock.tick(40); s.fail(r, 'net::ERR_ABORTED');
  assert.equal(s.errs.length, 1); assert.match(s.errs[0], /app\.js/); assert.doesNotMatch(s.errs[0], /v=abc/);
});

test('a navigation that happened before the request does not excuse a later abort', () => {
  const s = setup();
  s.page.emit('request', s.req(SITE + '/next', 'document')); s.clock.tick(500);
  const r = s.req(SITE + '/ui.js', 'script'); s.page.emit('request', r); s.clock.tick(10); s.fail(r, 'net::ERR_ABORTED');
  assert.equal(s.errs.length, 1);
});

test('weather timeout abort is expected and says why; other failures of the weather host still fail', () => {
  const s = setup(), r = s.req('https://api.open-meteo.com/v1/forecast?latitude=24.71&longitude=46.67', 'fetch');
  s.page.emit('request', r); s.clock.tick(8010); s.fail(r, 'net::ERR_ABORTED');
  assert.deepEqual(s.errs, []); assert.match(s.notes[0], /مهلة الطقس/);
  assert.doesNotMatch(s.notes[0], /24\.71|latitude/);
  const r2 = s.req('https://api.open-meteo.com/v1/forecast?latitude=1', 'fetch'); s.page.emit('request', r2); s.clock.tick(100); s.fail(r2, 'net::ERR_CONNECTION_RESET');
  assert.equal(s.errs.length, 1);
});

test('duration is measured from each request start, not from page start', () => {
  const s = setup(); s.clock.tick(20000);
  const r = s.req(SITE + '/x.json', 'fetch'); s.page.emit('request', r); s.clock.tick(120); s.reply(r, 500);
  assert.match(s.errs[0], /استغرق 120ms/);
});

test('HTTP error counted once even if the console repeats it', () => {
  const s = setup(), r = s.req(SITE + '/missing.png', 'image');
  s.page.emit('request', r); s.clock.tick(5); s.reply(r, 404);
  s.page.emit('console', { type: () => 'error', text: () => 'Failed to load resource: the server responded with a status of 404 ()' });
  assert.equal(s.errs.length, 1); assert.match(s.errs[0], /ردّ 404/);
});

test('a real console error is kept', () => {
  const s = setup();
  s.page.emit('console', { type: () => 'error', text: () => 'Uncaught TypeError: boom' });
  assert.equal(s.errs.length, 1);
});

test('two independent failing requests to the same URL are both reported', () => {
  const s = setup(), a = s.req(SITE + '/img/a.png', 'image'), b = s.req(SITE + '/img/a.png', 'image');
  s.page.emit('request', a); s.page.emit('request', b); s.clock.tick(5); s.reply(a, 404); s.clock.tick(5); s.reply(b, 404);
  assert.equal(s.errs.length, 2); assert.equal(new Set(s.errs).size, 2);
});

test('the same request is not reported twice (failed + response)', () => {
  const s = setup(), r = s.req(SITE + '/a.js', 'script');
  s.page.emit('request', r); s.reply(r, 503); s.fail(r, 'net::ERR_FAILED');
  assert.equal(s.errs.length, 1);
});

test('URLs drop query and hash', () => {
  assert.equal(safeUrl('https://api.open-meteo.com/v1/forecast?latitude=24.7&longitude=46.6#x'), 'https://api.open-meteo.com/v1/forecast');
});

test('navigation never hides script, foreign ping or early forecast failures',()=>{
 const s=setup();
 const requests=[s.req(SITE+'/core.js','script'),s.req('https://example.org/api/ping','fetch','POST'),s.req('https://api.open-meteo.com/v1/forecast')];
 for(const r of requests)s.page.emit('request',r);
 s.page.emit('request',s.req(SITE+'/next','document'));
 for(const r of requests)s.fail(r,'net::ERR_ABORTED');
 assert.equal(s.errs.length,3);assert.deepEqual(s.notes,[]);
});

test('same timestamp and history changes are not proof of navigation',()=>{
 const s=setup();
 s.page.emit('request',s.req(SITE+'/home','document'));
 const r=s.req(SITE+'/api/ping','fetch','POST');
 s.page.emit('request',r);s.page.emit('framenavigated',s.page.mainFrame());
 s.fail(r,'net::ERR_ABORTED');assert.equal(s.errs.length,1);
});

test('a navigation already in flight when the ping starts excuses it once the page commits',()=>{
 const s=setup(),nav=s.req(SITE+'/','document'),r=s.req(SITE+'/api/ping','fetch','POST');
 s.page.emit('request',nav);s.clock.tick(100);s.page.emit('request',r);s.clock.tick(50);
 s.page.emit('response',{status:()=>200,request:()=>nav});s.clock.tick(5);s.fail(r,'net::ERR_ABORTED');
 assert.deepEqual(s.errs,[]);assert.match(s.notes[0],/تنقّل رئيسي.*ping/);
});

test('a navigation that finished before the ping started excuses nothing',()=>{
 const s=setup(),nav=s.req(SITE+'/','document'),r=s.req(SITE+'/api/ping','fetch','POST');
 s.page.emit('request',nav);s.page.emit('response',{status:()=>200,request:()=>nav});s.page.emit('requestfinished',nav);
 s.clock.tick(3000);s.page.emit('request',r);s.clock.tick(170);s.fail(r,'net::ERR_ABORTED');
 assert.equal(s.errs.length,1);assert.deepEqual(s.notes,[]);
});

test('only a confirmed 204 for the same local POST ping explains a late browser abort', () => {
  for (const [url, method, status, expected] of [
    [SITE + '/api/ping', 'POST', 204, true],
    [SITE + '/api/ping', 'POST', 200, false],
    [SITE + '/api/ping', 'GET', 204, false],
    [SITE + '/api/push/sync', 'POST', 204, false],
    ['https://example.org/api/ping', 'POST', 204, false]
  ]) {
    const s = setup(), request = s.req(url, 'fetch', method);
    s.page.emit('request', request);
    s.reply(request, status);
    s.fail(request, 'net::ERR_ABORTED');
    assert.equal(s.errs.length, expected ? 0 : 1);
    if (expected) assert.match(s.notes[0], /204/);
  }
});
