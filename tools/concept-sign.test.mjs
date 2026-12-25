// The director's sign-off files itself after an approved review, and
// never on a missing, held or changes-asked one (LEDGER 4ld, 4ua, 4yg).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { signConcept } from './lib/concept-sign.mjs';
import { cardExpandStep } from './lib/card-expand-step.mjs';
import { markOf } from './lib/make-util.mjs';

function order(verdict, extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sign-'));
  fs.mkdirSync(path.join(dir, 'docs'));
  const at = (n) => path.join(dir, 'docs', n);
  const concept = JSON.stringify({ envelope: { version: 2 }, body: {} });
  fs.writeFileSync(at('website-concept.json'), concept);
  if (verdict) {
    fs.writeFileSync(at('review.md'), `VERDICT: ${verdict}\n`
      + 'SCORE: 95/100\nLooked at it.'
      + '\n\n---\n\nFiles sent\nModel: m-1\nCost: USD 0\n');
  }
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderVersion: 1, signed: [],
    records: [{ artifact: 'website-concept', role: 'creative-director',
      kind: 'make', round: 1, files: [at('website-concept.json')],
      docMark: markOf(concept),
      reviewFile: at('review.md'), reviewFiles: [at('review.md')] }],
    ...extra }));
  return file;
}

/** A flow whose `step` keeps what it was given and signs. */
function flow(seen) {
  return { main: async (argv) => {
    seen.push(argv);
    const o = JSON.parse(fs.readFileSync(argv[1], 'utf8'));
    o.signed.push('website-concept');
    fs.writeFileSync(argv[1], JSON.stringify(o));
  } };
}

test('an approved review is signed through the flow step', async () => {
  const file = order('approved'); const seen = [];
  assert.deepEqual(await signConcept({ file, flow: flow(seen) }),
    { ok: true });
  assert.equal(seen[0][0], 'step');
  const rec = JSON.parse(fs.readFileSync(seen[0][2], 'utf8'));
  assert.deepEqual([rec.kind, rec.verdict, rec.role, rec.version,
    rec.model], ['sign-off', 'approved', 'creative-director', 2, 'm-1']);
  assert.deepEqual(await signConcept({ file, flow: flow(seen) }),
    { ok: true });
  assert.equal(seen.length, 1, 'signed once');
});

for (const verdict of [null, 'changes-asked', 'held']) {
  test(`never signed on a review that is ${verdict}`, async () => {
    const seen = [];
    const got = await signConcept({ file: order(verdict),
      flow: flow(seen) });
    assert.equal(got.ok, false);
    assert.equal(got.code, 'not-connected');
    assert.equal(seen.length, 0);
  });
}

test('a flow refusal is reported, not passed over', async () => {
  const got = await signConcept({ file: order('approved'),
    flow: { main: async () => {} } });
  assert.equal(got.code, 'failed');
});

test('a made, unsigned concept is signed, never made again', async () => {
  const file = order('approved', { conceptPath: 'cards',
    ownerPick: { card: { id: 'card-s-1' } } });
  fs.writeFileSync(path.join(path.dirname(file), 'docs',
    'concept-cards.json'),
  JSON.stringify({ kept: [{ id: 'card-s-1', filled: {} }] }));
  const got = await cardExpandStep({ file, flow: flow([]),
    deps: { expand: () => assert.fail('made again') } });
  assert.deepEqual(got, { ok: true });
});

test('an owner hold on judging is a wait with its reason', async () => {
  const got = await signConcept({ file: order('approved'), flow: {
    main: async () => console.log('REFUSED held: step: judging is held '
      + 'by the owner (4oj)') } });
  assert.equal(got.code, 'not-connected');
  assert.match(got.message, /held by the owner \(4oj\)/);
});

test('a concept changed after its review is never signed', async () => {
  const file = order('approved'); const seen = [];
  fs.writeFileSync(path.join(path.dirname(file), 'docs',
    'website-concept.json'),
  JSON.stringify({ envelope: { version: 3 }, body: {} }));
  const got = await signConcept({ file, flow: flow(seen) });
  assert.equal(got.code, 'not-connected');
  assert.match(got.message, /changed since its review/);
  assert.equal(seen.length, 0);
});
