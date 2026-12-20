// 4sr: a signed-intake order waits for the client's read-back before
// any maker spends (the one list of holds, order-holds). A maker is a
// stand-in: no money. The order is made by the flow's own init.
import './lib/gate-testkit.mjs';
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { signedIntake, EXISTING_BRAND } from './lib/intake-testkit.mjs';
import { confirmedReadBack } from './lib/readback-testkit.mjs';
import { allowance } from './lib/website-steps.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wrb-'));
const put = (n, v) => { const f = path.join(tmp, n);
  fs.writeFileSync(f, JSON.stringify(v)); return f; };

/** An order the flow's init makes on a signed intake, at the picture
 * step, paid. */
function orderFile() {
  const o = path.join(tmp, 'order.json');
  const src = put('src.json', EXISTING_BRAND);
  const r = spawnSync('node', ['tools/visual-flow.mjs', 'init', o,
    '--brand', 'existing', '--brand-file', src, '--intake',
    put('in.json', signedIntake({ brandSource: EXISTING_BRAND }))],
  { cwd: root, encoding: 'utf8' });
  assert.ok(fs.existsSync(o), r.stdout + r.stderr);
  const order = JSON.parse(fs.readFileSync(o, 'utf8'));
  fs.writeFileSync(o, JSON.stringify({ ...order, spend: { cap: 3 },
    orderId: 'o1', payments: [{ order: 'o1', paid: true }] }));
  return o;
}

test('an unconfirmed read-back holds a paid order: no maker spends',
  () => {
    const f = orderFile();
    const order = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const step of ['website-concept', 'website-concept-pictures']) {
      const held = allowance(order, step);
      assert.equal(held.ok, false, step);
      assert.match(held.reason, /held-by-read-back/);
    }
  });

test('the confirmed read-back releases the hold', () => {
  const f = orderFile();
  const raw = JSON.parse(fs.readFileSync(f, 'utf8'));
  assert.equal(allowance(raw, 'website-concept').ok, false);
  const done = confirmedReadBack(f);
  assert.equal(allowance(done, 'website-concept').ok, true,
    JSON.stringify(allowance(done, 'website-concept')));
});
