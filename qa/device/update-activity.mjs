/** Android 14, display 0. Missing or transitioning state proves neither entry nor exit. */
export function updateActivity(dump, pkg) {
  const screen = dump.split(/^\s*Display #(?=\d+)/m).find(s => /^0\b/.test(s));
  if (!screen || /\b(?:isKeyguardShowing|mKeyguardShowing)=true/.test(dump)) return 'unknown';
  const component = key => screen.match(new RegExp('^\\s*' + key + '=ActivityRecord\\{\\S+ u\\d+ (\\S+)', 'm'))?.[1];
  const top = component('topResumedActivity');
  if (!top || !top.includes('/') || component('mFocusedApp') !== top) return 'unknown';
  if (!top.startsWith(pkg + '/')) return 'away';
  return top === pkg + '/.MainActivity' || top === pkg + '/' + pkg + '.MainActivity' ? 'main' : 'unknown';
}
