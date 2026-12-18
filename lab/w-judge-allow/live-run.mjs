// Live run (LEDGER 4kg): the real entry points under a temporary hold
// file with a made-up order in `allow`. No model call; cost zero.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ensureReferences } from '../../tools/lib/ensure-references.mjs';
import { pictureFit } from '../../tools/lib/picture-fit.mjs';
import { withUsage, writeOrderId } from '../../tools/lib/usage.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'live-'));
const hold = path.join(tmp, 'hold.json');
fs.writeFileSync(hold, JSON.stringify({ held: true, needs: [], allow: [
  { order: 'demo-order-a', lifted_by: 'owner', date: '2026-12-18',
    ledger: 'test' }] }));
process.env.MF_JUDGING_HOLD_FILE = hold;
let asked = 0;
const ask = async () => { asked++; return 'FIT: yes\nREASON: stub'; };

async function as(order) {
  const dir = path.join(tmp, 'internal', `INT-${order ?? 'none'}`);
  fs.mkdirSync(dir, { recursive: true });
  if (order) writeOrderId(dir, order);
  return withUsage({ dir }, async () => {
    const out = {};
    for (const [name, fn] of [
      ['ensureReferences', () => ensureReferences({ pack: [] })],
      ['pictureFit', () => pictureFit({ business: 'b', copy: 'c',
        files: ['x.png'], ask })]]) {
      try { await fn(); out[name] = 'ALLOWED'; }
      catch (e) { out[name] = `REFUSED: ${e.message}`; }
    }
    return out;
  });
}
for (const o of ['demo-order-a', 'demo-order-b', null]) {
  console.log(`order ${o}:`, JSON.stringify(await as(o), null, 1));
}
console.log(`stub ask calls (no model): ${asked}; cost USD 0`);
