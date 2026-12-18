import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { build } from "../web/build.mjs";

const files = build();
const {base, items} = JSON.parse(files["dhikr-audio.json"][1]);
assert.equal(base, "/dhikr/");
const names = [...new Set(Object.values(items))].sort();
assert.deepEqual(names, readdirSync("web/site/dhikr").sort());
for (const name of names) {
  const path = "dhikr/" + name;
  const [mime, data, binary] = files[path];
  assert.equal(mime, "audio/mpeg", name);
  assert.ok(binary, name);
  const bytes = Buffer.from(data, "base64");
  assert.ok(bytes.length > 0, name);
  assert.equal(data.trim(), bytes.toString("base64"), name);
  assert.ok(bytes.equals(readFileSync("www/" + path)), name);
}
console.log(names.length, "recordings verified for", Object.keys(items).length, "entries");
