// Review of the build rehearsal (LEDGER 4qg, 4mn): the Arabic gate
// must be given the order's job number, must read the picked concept
// and no other, and must fail closed. Recorded stand-ins only: no seat.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runBound } from './lib/website-steps.mjs';
import { ARABIC_GATE, arabicHeadlineProblems, liveGate }
  from './lib/arabic-headlines.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-rehearsal-'));
const FIVE = ['i1', 'i2', 'i3', 'i4', 'i5'];
const doc = (ids) => {
  const f = path.join(fs.mkdtempSync(path.join(dir, 'c-')), 'c.json');
  fs.writeFileSync(f, JSON.stringify({ body: { landingConcepts: ids.map(
    (id) => ({ id, headline: `Head ${id} / عنوان ${id}` })) } }));
  return f;
};
const order = (pick, ids) => {
  const f = path.join(fs.mkdtempSync(path.join(dir, 'o-')), 'order.json');
  const sign = (a) => ({ artifact: a, kind: 'sign-off' });
  fs.writeFileSync(f, JSON.stringify({ client: 'c', brand: { kind:
    'existing' }, orderVersion: 1, job: 'agency-only', orderId: 'o1',
  pictures: 5, shortlist: FIVE, ownSite: true, judgeBy: 'owner',
  payments: [{ order: 'o1', paid: true }], picks: [{ pick, order: FIVE,
    by: { role: 'owner' } }], signed: ['council-record',
    'website-concept', 'website-concept-pictures'],
  records: [...['council-record', 'concept-preview',
    'website-concept-pictures'].map(sign), { artifact: 'website-concept',
    kind: 'sign-off', files: [doc(ids)] }] }));
  return f;
};
const flow = (file) => ({ main: async () => ({ refused: false }) });
const run = (f, makers) => runBound('website-visuals', { file: f,
  flow: flow(f), jobNumber: 'C-0001-J001', makers });

test('the gate is given the job number of the order it judges',
  async () => {
    const seen = [];
    const gate = async (lines, concept, ctx) => {
      seen.push(ctx?.jobNumber);
      return { approved: true, models: ['claude-opus-5-5'] };
    };
    await run(order('i3', FIVE), { [ARABIC_GATE]: gate,
      'website-visuals': async () => ({ ok: false, code: 'failed',
        message: 'stop' }) });
    assert.deepEqual(seen, ['C-0001-J001']);
  });

test('the live gate with no job number calls no seat and approves nothing',
  async () => {
    const g = liveGate({ root: '/nonexistent', jobsRoot: dir });
    const r = await g([{ id: 'i3.headline', ar: 'عنوان', en: 'Head' }], {},
      {});
    assert.equal(r.approved, false);
    assert.match(r.heldBecause, /no job number/);
  });

test('a pick that is not among the filed concepts is not approved '
  + 'on the first concept\'s headline', async () => {
  let asked = 0;
  const gate = async () => {
    asked++;
    return { approved: true, models: ['claude-opus-5-5'] };
  };
  let ran = 0;
  const r = await run(order('i9', FIVE), { [ARABIC_GATE]: gate,
    'website-visuals': async () => { ran++; return { ok: true }; } });
  assert.equal(r.ok, false);
  assert.equal(asked, 0);
  assert.equal(ran, 0);
});

test('a pick with no readable concept is refused, not passed', () => {
  const o = { picks: [{ pick: 'i3' }] };
  assert.ok(arabicHeadlineProblems('website-build', o, undefined).length
    > 0);
  assert.deepEqual(arabicHeadlineProblems('website-build', { picks: [] },
    undefined), []);
});

test('a headline written "English | Arabic" (the app\'s form) is read',
  async () => {
    const { arabicPart, headlineLines } = await import(
      './lib/arabic-headlines.mjs');
    assert.equal(arabicPart('Roasted fresh | محمّصة طازجة'), 'محمّصة طازجة');
    assert.equal(arabicPart('Roasted fresh / محمّصة طازجة'),
      'محمّصة طازجة');
    assert.equal(headlineLines({ id: 'c1', headline: 'A | ب' })[0].en, 'A');
    assert.equal(arabicPart('English only'), '');
  });
