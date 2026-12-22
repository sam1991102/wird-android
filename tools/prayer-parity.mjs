// صفحات المواقيت في الخادم بتحسب بنفس كود التطبيق. المقارنة على المنطق نفسه مش على شكل الكتابة.
import { fingerprint } from './source-decl.mjs';

const value = (source, name) => fingerprint(source, [name]).replace(JSON.stringify(name), '"value"');

/** أسماء التعريفات المختلفة بين web/site/app.js و worker/routes.js. فاضية = متطابقين. */
export function prayerDifferences(app, worker) {
  return [['PT', 'PT'], ['METHODS', 'P_METHODS']]
    .filter(([client, server]) => value(app, client) !== value(worker, server))
    .map(([client]) => client);
}
