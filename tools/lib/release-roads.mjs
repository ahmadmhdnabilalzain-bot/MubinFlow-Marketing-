// The roads that hand out a file, and which of them ask release() first
// (LEDGER 4kv). A route that sends and does neither is unblocked.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const APP = 'apps/web/src/app';

// Routes that send no agency work.
const NOT_WORK = {
  'api/pay/callback/route.ts': 'a payment answer',
  'client/messages/report/[order]/route.ts':
    'a redirect to the client\'s own report, with no body',
  'away/route.ts': 'a line saying the service is away, no file',
  'api/v1/[...path]/route.ts': 'data, no file bytes of its own',
  'invoices/[client]/[number]/route.ts': 'the invoice',
  // shown before release so the team can judge it: a client's session
  // gets 404, no session 401 (team-order-film.test.ts)
  'api/team-film/route.ts': 'the team\'s own watch of a film',
  'owner/reports/file/route.ts': 'the owner\'s reports',
  'owner/reports/schedule/route.ts': 'the owner\'s reports',
  // the client's own instructions, of a delivered job only: before that
  // it answers 404 (job-guide.test.ts)
  'client/job/[job]/guide/route.ts': 'the set-up guide after delivery',
  'client/model/[job]/route.ts': 'the client\'s own uploaded model',
  'client/upload/[token]/route.ts': 'receives a file, sends none',
  'sign-back/route.ts': 'a redirect to sign-in, with no body',
  'site/[client]/[...path]/route.ts': 'the client\'s live booking and shop',
};
// Nothing is left open: a road is gated or named above with its reason.
const OPEN = [];

const routes = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? routes(path.join(dir, e.name))
    : e.name === 'route.ts' ? [path.join(dir, e.name)] : []));
const SENDS = /new (Next)?Response\(|commerceDoor/;
const GATED = new RegExp(
  "\\b(release|conceptImage|handOut|zipOf|mayGoClean)\\(");
// read for a road that gates below its route file
export const conceptsGated = () => /await release\(/.test(fs.readFileSync(
  path.join(ROOT, 'apps/web/src/server/data/mine-concepts.ts'), 'utf8'));

/** Route files that send bytes and neither call release nor are named. */
export const unblocked = (files) => files
  .filter(([name, text]) => SENDS.test(text) && !GATED.test(text)
    && !NOT_WORK[name] && !OPEN.includes(name))
  .map(([name]) => name);

export const routeFiles = () => routes(path.join(ROOT, APP)).map((f) =>
  [path.relative(path.join(ROOT, APP), f), fs.readFileSync(f, 'utf8')]);

/** The two message channels. They carry words and links only; the day
 * one carries a file it is a delivery and must use release(). */
export const CHANNELS = [
  'packages/host-prod/src/mail-transport.ts',
  'packages/marketing/src/marketing/services/client-send.ts'];

export function channelsCarryingFiles(sources) {
  return sources.filter(([, text]) =>
    /\battachments?\??\s*:/i.test(text) && !/\brelease\(/.test(text))
    .map(([file]) => file);
}
