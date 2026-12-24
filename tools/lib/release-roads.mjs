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
  'api/v1/[...path]/route.ts': 'data, no file bytes of its own',
  'invoices/[client]/[number]/route.ts': 'the invoice',
  'owner/reports/file/route.ts': 'the owner\'s reports',
  'owner/reports/schedule/route.ts': 'the owner\'s reports',
  'client/model/[job]/route.ts': 'the client\'s own uploaded model',
  'client/upload/[token]/route.ts': 'receives a file, sends none',
};
// NOT YET BLOCKED: they send work without asking release(). Each needs the
// approval and payment facts of the file it sends. This list only shrinks.
const OPEN = [
  'api/file/[client]/[...ref]/route.ts',
  'api/shared/[token]/route.ts',
  'client/messages/download/[job]/[version]/route.ts',
  'client/messages/piece/[order]/[piece]/route.ts',
  'client/tune/[job]/route.ts',
  'site/[client]/[...path]/route.ts',
];

const routes = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? routes(path.join(dir, e.name))
    : e.name === 'route.ts' ? [path.join(dir, e.name)] : []));
const SENDS = /new (Next)?Response\(|commerceDoor/;
const GATED = /\brelease\(|\bconceptImage\(/;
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
