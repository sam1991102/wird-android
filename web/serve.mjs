// معاينة محلية بنفس مسارات الويب، مع الأصول المجهزة محليًا في www.
import http from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { compileFunction } from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const PORT = +process.env.PORT || 8787;
const www = fileURLToPath(new URL('../www/', import.meta.url));
const routes = await readFile(new URL('../worker/routes.js', import.meta.url), 'utf8');
const createWorker = compileFunction(routes.replace(/^export default\b/m, 'return'), ['FILES'], {
  filename: 'worker/routes.js'
});
let worker = createWorker(build());
const mime = {
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4'
};

const env = { ASSETS: { async fetch(request) {
  try {
    const relative = decodeURIComponent(new URL(request.url).pathname).replace(/^\/+/, '');
    // KIDS_VIDEOS: مجلد فيديوهات ركن الأطفال للتجربة المحلية (مش محفوظة في المستودع)
    if (relative.startsWith('kids/video/') && process.env.KIDS_VIDEOS) {
      return new Response(await readFile(path.join(process.env.KIDS_VIDEOS, path.basename(relative))), { headers: { 'content-type': 'video/mp4' } });
    }
    const file = await realpath(path.resolve(www, relative));
    const fromRoot = path.relative(www, file);
    if (path.isAbsolute(fromRoot) || fromRoot === '..' || fromRoot.startsWith('..' + path.sep)) {
      return new Response(null, { status: 404 });
    }
    return new Response(await readFile(file), {
      headers: { 'content-type': mime[path.extname(file)] || 'application/octet-stream' }
    });
  } catch {
    return new Response(null, { status: 404 });
  }
} } };

const server = http.createServer(async (incoming, outgoing) => {
  try {
    const url = new URL(incoming.url, 'http://' + incoming.headers.host);
    if (url.pathname === '/api/ping' && incoming.method === 'POST') {
      incoming.resume();
      outgoing.writeHead(204).end();
      return;
    }
    if (!['GET', 'HEAD'].includes(incoming.method)) {
      outgoing.writeHead(405, { allow: 'GET, HEAD' }).end();
      return;
    }
    if (!path.extname(url.pathname) || url.pathname.endsWith('.html')) worker = createWorker(build());
    const request = new Request(url, { method: incoming.method, headers: incoming.headers });
    const response = await worker.fetch(request, env);
    const headers = Object.fromEntries(response.headers);
    headers['cache-control'] = 'no-store';
    delete headers['strict-transport-security'];
    if (headers['content-security-policy']) {
      headers['content-security-policy'] = headers['content-security-policy'].replace(/; upgrade-insecure-requests/g, '');
    }
    outgoing.writeHead(response.status, headers);
    if (incoming.method === 'HEAD' || !response.body) outgoing.end();
    else Readable.fromWeb(response.body).on('error', error => outgoing.destroy(error)).pipe(outgoing);
  } catch (error) {
    console.error(error.message);
    if (!outgoing.headersSent) outgoing.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    outgoing.end('Preview could not load this page.');
  }
});
// الافتراضي ٥ ثواني بيقفل اتصالًا خاملًا والمتصفح لسه بيبعت عليه طلب، فالفحوصات تفشل عشوائيًا بـ ECONNRESET
server.keepAliveTimeout = 120_000;
server.listen(PORT, () => console.log('wird local on http://localhost:' + PORT));
