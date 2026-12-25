// `visual-flow.mjs send <order.json> <picture> --job <id> --concept <id>`:
// a client gets only the watermarked preview until the order is paid and
// approved (LEDGER 4kv), and no picture before its concept passed the
// floor gate (4mg).
import path from 'node:path';
import { floorSendProblems } from './floor-gate.mjs';
import { orderIsPaid } from './order-wiring.mjs';
import { sendProblems } from './step-loop.mjs';
import { clientSignedOff } from './release.mjs';
import { readMark } from './watermark.mjs';

export async function send(file, picture, opts, { read, write }) {
  const order = read(file);
  const to = opts.to ?? 'client';
  const marked = (await readMark(picture)) === opts.job;
  const own = opts['own-site'] === 'yes';
  const bad = [...floorSendProblems(order, { to, ownSite: own,
    concept: opts.concept, picture }),
    ...sendProblems({ to, marked, ownSite: own,
    paid: orderIsPaid(order),
    approved: clientSignedOff(order, 'website-concept-pictures') })];
  if (bad.length > 0) {
    for (const b of bad) console.log(`REFUSED ${b}`);
    process.exitCode = 1;
    return;
  }
  order.sent = [...(order.sent ?? []), { picture: path.basename(picture),
    to, preview: marked, job: opts.job,
    ...(opts.concept ? { concept: opts.concept } : {}) }];
  write(file, order);
  console.log(`SENT ${path.basename(picture)} to ${to} ` +
    `(${marked ? 'preview' : 'original'})`);
}
