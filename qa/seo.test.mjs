// كل رابط في خريطة الموقع لازم يفتح، بعنوان ووصف مش مكررين، وcanonical على نفسه، وعنوان رئيسي واحد.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { compileFunction } from "node:vm";
import { build } from "../web/build.mjs";

const ORIGIN = "https://wird-azkar.pages.dev";
const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const worker = compileFunction(read("worker/routes.js").replace(/^export default\b/m, "return"), ["FILES"])(build());
const env = {
 ASSETS: {
  async fetch(request) {
   try {
    return new Response(readFileSync(new URL("../web/site" + new URL(request.url).pathname, import.meta.url)));
   } catch {
    return new Response(null, { status: 404 });
   }
  }
 }
};
const page = async path => {
 const response = await worker.fetch(new Request(ORIGIN + path), env, { waitUntil() {} });
 return { status: response.status, html: await response.text() };
};

test("كل صفحات خريطة الموقع جاهزة لجوجل", async () => {
 const urls = [...(await page("/sitemap.xml")).html.matchAll(/<loc>([^<]*)/g)].map(
  m => m[1].slice(ORIGIN.length) || "/"
 );
 const titles = new Map(),
  descriptions = new Map(),
  links = new Set();
 for (const url of urls) {
  const name = decodeURI(url),
   { status, html } = await page(url);
  assert.equal(status, 200, name);
  assert.equal(html.match(/rel="canonical" href="([^"]*)/)?.[1], ORIGIN + url, "canonical " + name);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, "h1 " + name);
  for (const m of html.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  const title = html.match(/<title>([^<]*)/)[1],
   description = html.match(/name="description" content="([^"]*)/)[1];
  assert.ok(!titles.has(title), `العنوان مكرر: ${name} و${titles.get(title)}`);
  assert.ok(!descriptions.has(description), `الوصف مكرر: ${name} و${descriptions.get(description)}`);
  titles.set(title, name);
  descriptions.set(description, name);
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) if (decodeURI(m[1]) !== name) links.add(decodeURI(m[1]));
 }
 assert.deepEqual(
  urls.map(decodeURI).filter(url => !links.has(url)),
  [],
  "صفحات مفيش رابط بيوصّل ليها"
 );
});

test("كل قصص ركن الطفل في الخريطة، والقصة الغلط بره الفهرسة", async () => {
 const sitemap = (await page("/sitemap.xml")).html;
 const { stories } = JSON.parse(read("web/site/kids/lib/index.json"));
 for (const story of stories) {
  assert.ok(sitemap.includes(`/kids/story/${story.slug}<`), story.title);
  const { html } = await page("/kids/story/" + story.slug),
   first = JSON.parse(read(`web/site/kids/lib/${story.slug}.json`)).scenes[0];
  assert.ok(html.includes([].concat(first.text)[0].replace(/"/g, "&quot;")), "نص القصة " + story.title);
 }
 assert.match((await page("/kids/story/missing")).html, /name="robots" content="noindex"/);
});
