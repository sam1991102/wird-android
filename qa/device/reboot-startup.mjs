// Explicitly opt into a framework reboot of ONE test emulator. Never grant
// permissions here: this checks the grant made in Android Settings survives.
import { execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import assert from 'node:assert/strict';

const serial = process.argv[2];
assert.match(serial || '', /^emulator-[0-9]+$/, 'Pass the test emulator serial');
const pkg = 'dev.pages.wird_azkar.app';
function shell(...args) {
  return execFileSync(process.env.ADB || 'adb', ['-s', serial, 'shell', ...args],
    { encoding: 'utf8', timeout: 45000, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
async function until(label, check, limit = 240000) {
  const end = Date.now() + limit;
  while (Date.now() < end) {
    if (check()) return;
    await sleep(1000);
  }
  throw Error('Timed out: ' + label);
}
function exact() {
  // Settings writes a UID mode. A separate package line can still say default.
  const ops = shell('cmd', 'appops', 'get', '--uid', pkg, 'SCHEDULE_EXACT_ALARM');
  assert.match(ops, /Uid mode: SCHEDULE_EXACT_ALARM: allow/, ops);
}
const boot = () => shell('cat', '/proc/sys/kernel/random/boot_id');
assert.equal(shell('getprop', 'ro.kernel.qemu'), '1');
const previous = boot();
exact();
// adb reboot and killing the emulator bypass the normal AppOps shutdown flush.
try { shell('svc', 'power', 'reboot'); } catch { /* transport disconnects */ }
await until('new boot and user unlocked', () => {
  try {
    return boot() !== previous && shell('getprop', 'sys.boot_completed') === '1'
      && shell('am', 'get-started-user-state', '0') === 'RUNNING_UNLOCKED';
  } catch { return false; }
});
console.log('New boot', boot());
exact();
shell('input', 'keyevent', 'KEYCODE_WAKEUP');
shell('wm', 'dismiss-keyguard');
const system = shell('pidof', 'system_server');
const launcher = ['-a', 'android.intent.action.MAIN', '-c', 'android.intent.category.LAUNCHER'];
const component = shell('cmd', 'package', 'resolve-activity', '--brief', ...launcher, '-p', pkg)
  .split('\n').at(-1).trim();
assert.ok(component.startsWith(pkg + '/'), component);
const start = Date.now();
console.log(shell('am', 'start', ...launcher, '-n', component));
function healthy() {
  assert.equal(shell('pidof', 'system_server'), system, 'Android system_server restarted during launch');
  const events = shell('logcat', '-d', '-b', 'events', '-s', 'am_anr', 'am_crash');
  const failures = events.split('\n').filter(line => line.includes(',' + pkg + ',') || line.includes(',system_server,'));
  assert.deepEqual(failures, []);
}
await until('Wird main window', () => {
  healthy();
  const windows = shell('dumpsys', 'window');
  if (windows.includes('mAwake=false')) shell('input', 'keyevent', 'KEYCODE_WAKEUP');
  return windows.split('\n').some(line => line.includes('mCurrentFocus=')
    && line.includes(pkg) && line.includes('MainActivity'));
});
console.log('Main window focused after', Date.now() - start, 'ms');
await sleep(10000);
healthy();
exact();
console.log('Grant retained, no Wird ANR or crash');
