// رسم كل الويدجت على المحاكي بالكود الحقيقي، وحفظ صورها في نتائج التشغيل.
// الاستخدام: node qa/device/widgets.mjs new.apk widget-test.apk
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const [APP, TEST] = process.argv.slice(2);
const PKG = "dev.pages.wird_azkar.app",
 OUT = "qa/device/out/widgets";
const adb = (...a) => execFileSync("adb", a, { maxBuffer: 64 << 20, timeout: 300000 });
fs.mkdirSync(OUT, { recursive: true });
adb("install", "-r", "-d", APP);
adb("install", "-r", "-t", TEST);
const log = adb(
 "shell",
 "am",
 "instrument",
 "-w",
 "-e",
 "class",
 `${PKG}.WidgetRenderTest`,
 `${PKG}.test/androidx.test.runner.AndroidJUnitRunner`
).toString();
console.log(log);
fs.writeFileSync(`${OUT}/result.txt`, log);
const shots = adb("shell", "run-as", PKG, "ls", "files/widgets")
 .toString()
 .split(/\s+/)
 .filter(f => f.endsWith(".png"));
for (const f of shots) fs.writeFileSync(`${OUT}/${f}`, adb("exec-out", "run-as", PKG, "cat", `files/widgets/${f}`));
if (!/OK \(2 tests\)/.test(log) || shots.length < 26) {
 console.error(`✗ الويدجت: ${shots.length} صورة`);
 process.exit(1);
}
console.log(`✓ الويدجت: ${shots.length} صورة`);
