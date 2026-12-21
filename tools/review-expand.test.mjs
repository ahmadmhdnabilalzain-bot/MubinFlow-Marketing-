// Review of the card expansion (LEDGER 4yg): faults that would waste
// the paid run or open a review the owner's lift does not cover.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { cardPickRecord } from './lib/card-pick.mjs';
import { cardExpandFaults, expandShared }
  from './lib/concept-expand.mjs';
import { reviewBlock } from './lib/expand-hold.mjs';
import { brandHeader, reviewTask } from './lib/make-concept.mjs';
import { ROOT } from './lib/cards-test-kit.mjs';
import { plantBrief } from './lib/brief-fixture.mjs';
import { pickedCard, cardConcept } from './lib/concept-expand.mjs';
import { standInReview, standInSession, submission }
  from './lib/cards-expand-standin.mjs';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf, refusals } from './visual-flow.mjs';

const JOB = path.join(ROOT, 'jobs/mubinflow-ae-site');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const M = 'MubinFlow - Marketing';

function picked() {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'review-expand-'));
  const dir = path.join(top, 'order');
  fs.cpSync(JOB, dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  const order = read(file);
  delete order.ownerPick;
  order.ownerPick = cardPickRecord(file, read(path.join(JOB,
    'docs/card-pick.json')), 'owner', '2026-12-21T00:00:00Z');
  fs.writeFileSync(file, JSON.stringify(order));
  return { top, dir, file, order };
}

const faultsOf = (order, sentence) => cardExpandFaults(order, {
  cardPick: { id: 'card-s-3' }, landingConcepts: [{ id: 'card-s-3',
    status: 'approved', screenIds: [], pagePicture: {
      target: 'full landing page', prompt: `Header.\n${sentence}` } }] });

test('sizes, 3D, ratios and type values are not invented figures', () => {
  const { order } = picked();
  for (const s of [`A photoreal 3D installation carries ${M}.`,
    `${M} sits beside a 0.5 px hairline, text at 4.5:1, 1440x900.`,
    `${M} turns 360° with line height 1.4 and a 200ms fade.`]) {
    assert.deepEqual(faultsOf(order, s), [], s);
  }
  for (const s of [`${M} shows 48 leads.`, `${M} lifts reach by 40%.`,
    `${M} handles ٤٨ campaigns.`, `${M} saves 3.5 hours a day.`]) {
    assert.match(faultsOf(order, s).join(' '), /invented figures/, s);
  }
});

test('the card review is not asked to judge five concepts', () => {
  const card = reviewTask({ cardPick: { id: 'card-s-3' } }, null, null);
  assert.doesNotMatch(card, /five|council|coming-soon product/i);
  assert.match(card, /one concept.*card/i);
  assert.match(card, /VERDICT: changes-asked/);
  assert.match(reviewTask({}, null, null), /five approved concepts/);
});

test('the maker is told to show only the screens the concept names',
  () => {
    const { order } = picked();
    const concept = cardConcept(order, pickedCard(order));
    const text = expandShared(order, concept, {}, {});
    const rule = text.split('\n').find((l) => l.startsWith(`- ${M}:`));
    const named = order.screenAssets.map((a) => a.id)
      .filter((id) => rule.includes(id));
    assert.ok(named.length > 0);
    assert.deepEqual(named.filter((id) => !concept.screenIds.includes(id)),
      []);
  });

test('a lift of another version does not open this one', () => {
  const { dir, order } = picked();
  const runs = path.join(dir, 'runs');
  assert.equal(reviewBlock(order, runs, undefined, 31), null);
  assert.match(reviewBlock(order, runs, undefined, 32), /4ua/);
});

test('the lift covers one review: no second one, and it is spent',
  async () => {
    const { top, dir, file, order } = picked();
    const jobs = path.join(top, 'jobs');
    fs.mkdirSync(path.join(jobs, 'internal/INT-t'), { recursive: true });
    plantBrief(jobs, order.orderId);
    process.env.MF_JOBS_ROOT = jobs;
    process.env.MF_SPEND_ROOT = path.join(jobs, 'spend');
    const rule = await import('../packages/contract/src/index.ts');
    const brand = brandHeader(order);
    const concept = cardConcept(order, pickedCard(order), brand, rule);
    const fine = standInReview(concept.id);
    let reviews = 0;
    const ask = async (q) => {
      const r = await fine(q);
      if (!r.text.startsWith('VERDICT')) return r;
      reviews += 1;
      return { ...r, text: 'VERDICT: changes-asked\nStand-in.' };
    };
    const code = process.exitCode;
    await makeDispatch('make', file, 'website-concept', {
      'job-number': 'INT-t', 'jobs-root': jobs }, { needsOf, refusals,
      root: ROOT, ask, read, write: (f, v) => fs.writeFileSync(f,
        JSON.stringify(v)), agents: read(path.join(ROOT, 'org/org.json'))
        .agents.map((a) => a.id), captureProbe: async () => [],
      ensure: async () => {},
      session: standInSession(submission(order, concept, brand, 31)) });
    process.exitCode = code;
    assert.equal(reviews, 1);
    assert.match(reviewBlock(order, path.join(dir, 'runs')), /4ua/);
  });
