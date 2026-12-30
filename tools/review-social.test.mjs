// Faults found by the independent review of the designed social order.
import { LIVE } from './lib/website-order.mjs';
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claimGeneration, inPiece, inStep, makingNow, orderIdOf, stepLifted }
  from './lib/generation-lift.mjs';
import { arabicLines } from './lib/social-arabic.mjs';
import { leftToDesigner } from './lib/social-layout-seam.mjs';
import { unplaced } from './lib/social-layout.mjs';
import { ofItsPiece } from './lib/social-order-next.mjs';

const lifted = (over) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rv-'));
  fs.writeFileSync(path.join(dir, 'LEDGER.md'),
    '- **4yq** Owner: "allow all"\n');
  const cfg = { reviewHold: { lifts: [{ order: 'our-site',
    artifacts: ['website-build'], lifted_by: 'owner', ledger: '4yq',
    date: '2026-12-21', words: 'allow all', ...over }] } };
  return { dir, cfg };
};

test('a site step is lifted when its runs sit in its own job', () => {
  const { dir, cfg } = lifted();
  const got = inStep({ order: 'our-site', artifact: 'website-build',
    runsDir: path.join(dir, 'jobs', 'our-site', 'lifts') },
  () => claimGeneration(cfg, { kind: 'website' }, dir));
  assert.deepEqual(got, { ledger: '4yq', words: 'allow all' });
});

test('an order file with no id is named by its job folder', () => {
  const real = `${LIVE}/order.json`;
  const order = JSON.parse(fs.readFileSync(new URL(`../${real}`,
    import.meta.url), 'utf8'));
  assert.equal(orderIdOf(order, real), 'mubinflow-ae-site');
  assert.equal(orderIdOf({ orderId: 'a' }, real), 'a');
});

test('a lift that names no order opens nothing', () => {
  const { dir, cfg } = lifted({ order: undefined });
  assert.equal(stepLifted(cfg, undefined, 'website-build', dir), false);
});

test('what the client asked of the designer is not gated', () => {
  const ids = arabicLines({ caption: { en: 'a', ar: 'نص' },
    design: { notes: 'خلّوها أكبر شوي' } }).map((l) => l.id);
  assert.deepEqual(ids, ['caption.ar']);
});

test('no old layout option sends a piece past the designer', () => {
  const design = { copy: {}, family: 'x', trend: {}, variants: {} };
  assert.deepEqual(leftToDesigner({ kind: 'post', design }).design,
    { copy: {} });
  assert.equal(leftToDesigner({ kind: 'reel', design }).design,
    undefined);
});

test('a line of copy left out of the layout is a fault', () => {
  const doc = { frames: [{ text: { stack: [{ slot: 'headline' }] } }] };
  const copy = { en: { headline: 'H', body: 'B' },
    ar: { headline: 'ع', body: 'نص' } };
  assert.match(unplaced(doc, [copy], ['en', 'ar'])[0], /leaves out the body/);
  doc.frames[0].text.stack.push({ slot: 'support' });
  assert.deepEqual(unplaced(doc, [copy], ['en', 'ar']), []);
});

test('review, repair and change run as the making of the piece', async () => {
  const where = async () => makingNow()?.piece;
  const seams = ofItsPiece({ senior: where, repair: where,
    revise: where, deliver: where },
  (order, piece, fn) => inPiece({ order, piece, runsDir: 'x' }, fn));
  for (const k of ['senior', 'repair', 'revise']) {
    assert.equal(await seams[k]('c', 'o', { id: 'p2' }), 'p2', k);
  }
  assert.equal(await seams.deliver('c', 'o', []), undefined);
});
