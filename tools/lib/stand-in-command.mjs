// `stand-in <order.json> --brief <file> --by <who>` (LEDGER 4lm): our own
// site's test case skips sign-up, the intake chat and payment; the
// lead's written brief stands in for the chat. This records
// `order.standIn` on an open own-site order, through the host's event
// log as `spend` does, keeping every record and the intake history. It
// refuses a client order, an order already paid or read back, and a
// brief that is not a file with content. The holds themselves lift in
// their own code (pay-first exempt, readBackHolds), never here.
import fs from 'node:fs';
import path from 'node:path';
import { orderIsPaid } from './order-wiring.mjs';
import { logEvent, openMakeHost, refuse } from './make-util.mjs';

const word = (v) => typeof v === 'string' && v.trim().length > 0;

/** Every reason the stand-in is refused; [] when it may be recorded. */
export function standInProblems(order, opts) {
  const out = [];
  if (order?.ownSite !== true) out.push('a stand-in brief is for our own '
    + 'site only; a client order runs the chat and pays');
  if (orderIsPaid(order)) out.push('the order is paid by a verified '
    + 'payment: it needs no stand-in');
  if (order?.readBack?.status === 'confirmed') out.push('the read-back is '
    + 'confirmed: it needs no stand-in');
  if (order?.standIn?.file) out.push('a stand-in is already recorded');
  if (!word(opts.by)) out.push('stand-in needs --by "<who wrote it>"');
  const f = typeof opts.brief === 'string' ? path.resolve(opts.brief) : '';
  const ok = f !== '' && fs.existsSync(f) && fs.statSync(f).isFile()
    && fs.statSync(f).size > 0;
  if (!ok) out.push('stand-in needs --brief <file>: the written brief, a '
    + 'file with content');
  return out;
}

/** `stand-in <order.json> --brief <file> --by <who>`. */
export async function standInCommand(file, opts, deps) {
  const order = deps.read(file);
  const bad = standInProblems(order, opts);
  if (bad.length > 0) return refuse(bad);
  const standIn = { file: opts.brief, by: opts.by.trim().slice(0, 80) };
  const w = await openMakeHost(file, order);
  try {
    await logEvent(w, { kind: 'client', id: standIn.by }, 'order-file',
      undefined, 'stand-in', `${standIn.by} recorded the written brief `
      + `${standIn.file} as the stand-in for the intake chat (4lm)`);
    deps.write(file, { ...order, standIn });
  } finally { await w.close(); }
  console.log(`STAND-IN ${file}: ${standIn.file} by ${standIn.by}`);
}
