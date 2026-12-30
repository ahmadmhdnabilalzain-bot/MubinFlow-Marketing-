// Review of the card expansion (LEDGER 4yg): faults that would waste
// the paid run or open a review the owner's lift does not cover.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { barLines } from './lib/sector-bar-testkit.mjs';
import { reviewFile } from './media-review.mjs';
import { MODEL } from './lib/concept-bench.mjs';
import { cardPickRecord } from './lib/card-pick.mjs';
import { cardExpandFaults, expandShared }
  from './lib/concept-expand.mjs';
import { reviewBlock, spendLift } from './lib/expand-hold.mjs';
import { brandHeader, reviewContext, reviewTask }
  from './lib/make-concept.mjs';
import { docOf } from './lib/make-host.mjs';
import { RuleBreach } from './lib/model-door.mjs';
import { openMakeHost } from './lib/make-util.mjs';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { beforeConcept, ROOT, tempDir } from './lib/cards-test-kit.mjs';
import { beforeProjects } from './lib/before-projects.mjs';
import { plantBrief } from './lib/brief-fixture.mjs';
import { pickedCard, cardConcept, sealCardLines }
  from './lib/concept-expand.mjs';
import { refiled, sealedVersion } from './lib/seal-version.mjs';
import { standInReview, standInSession, submission }
  from './lib/cards-expand-standin.mjs';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf, refusals } from './visual-flow.mjs';
import { plantScreens } from './lib/planted-screens.mjs';

const JOB = path.join(ROOT, 'jobs/fixtures-own-site');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const M = 'MubinFlow - Marketing';

function picked() {
  const top = tempDir('review-expand-');
  const dir = path.join(top, 'order');
  fs.cpSync(JOB, dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  // the stored concept and its review are of the two-product order
  const order = plantScreens(beforeProjects(beforeConcept(read(file))));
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
  const runs = path.join(dir, 'no-review-yet');
  assert.equal(reviewBlock(order, runs, liftsOf(31), 31), null);
  assert.match(reviewBlock(order, runs, liftsOf(31), 32), /4ua/);
});

/** The hold with one lift of the owner for each version named. */
const liftsOf = (...versions) => ({ reviewHold: { held: true, lifts:
  versions.map((version) => ({ order: 'mubinflow-ae-site',
    artifact: 'website-concept', version, agent: 'creative-director',
    lifted_by: 'owner', date: '2026-12-21', ledger: '4yq',
    words: 'allow all' })) } });

/** The real `make` on a copy with stand-ins; `verdicts`: what each review
 * answers. Returns the maker's runs and the reviews asked for. */
async function made(p, cfg, verdicts, fresh) {
  const jobs = path.join(p.top, 'jobs');
  fs.mkdirSync(path.join(jobs, 'internal/INT-t'), { recursive: true });
  plantBrief(jobs, p.order.orderId);
  process.env.MF_JOBS_ROOT = jobs;
  process.env.MF_SPEND_ROOT = path.join(jobs, 'spend');
  const rule = await import('../packages/contract/src/index.ts');
  const brand = brandHeader(p.order);
  const concept = cardConcept(p.order, pickedCard(p.order), brand, rule);
  const fine = standInReview(concept.id);
  const seen = { reviews: [], makers: [] };
  const ask = async (q) => {
    const r = await fine(q);
    if (fresh && !r.text.startsWith('VERDICT')) return { ...r, text: fresh };
    if (!r.text.startsWith('VERDICT')) return r;
    seen.reviews.push(q);
    if (verdicts[seen.reviews.length - 1] === 'breach') {
      // as the door does: the refused answer travels with the breach
      throw new RuleBreach('creative-director', ['a word of the notes'],
        'VERDICT: approved\nSCORE: 95/100\nStand-in point.');
    }
    if (verdicts[seen.reviews.length - 1] === 'stop') throw new Error('x');
    return { ...r, text: `VERDICT: ${verdicts[seen.reviews.length - 1]}`
      + '\nSCORE: 95/100\nStand-in point.' };
  };
  const first = (await versionIn(p)) + 1;
  const session = { run: (q) => standInSession(submission(p.order, concept,
    brand, first + seen.makers.push(q) - 1)).run(q) };
  const code = process.exitCode;
  await makeDispatch('make', p.file, 'website-concept', {
    'job-number': 'INT-t', 'jobs-root': jobs }, { needsOf, refusals,
    root: ROOT, ask, read, write: (f, v) => fs.writeFileSync(f,
      JSON.stringify(v)), agents: read(path.join(ROOT, 'org/org.json'))
      .agents.map((a) => a.id), captureProbe: async () => [],
    ensure: async () => {}, loopCfg: cfg, session });
  process.exitCode = code;
  return seen;
}

/** The version of the concept document the copy's store holds. */
async function versionIn(p) {
  const w = await openMakeHost(p.file, p.order);
  try {
    return (await docOf(w, 'website-concept')).record.envelope.version;
  } finally { await w.close(); }
}

/** The stored concept predates 5af and 5bk: the copy's store gets a next
 * version that states its scenes and points and marks no product live,
 * as a maker now would. */
async function withBarLines(p) {
  const w = await openMakeHost(p.file, p.order);
  try {
    const { record } = await docOf(w, 'website-concept');
    const lines = barLines(p.order);
    const made = await w.store.create(w.client, 'document', { ...record,
      envelope: { ...record.envelope,
        version: record.envelope.version + 1 },
      body: { ...record.body, landingConcepts: record.body.landingConcepts
        .map((c) => ({ ...c, ...lines, suite: { ...c.suite,
          how: 'Both products, each with its action.' } })) } });
    assert.equal(made.ok, true, JSON.stringify(made));
  } finally { await w.close(); }
}

/** A known start, whatever the live order went through: review 1 asked
 * for changes on the stored version, which is returned. */
async function sentBack(p) {
  await withBarLines(p);
  const v = await versionIn(p);
  fs.writeFileSync(path.join(p.dir, 'docs/website-concept-review-1.md'),
    reviewFile({ text: 'VERDICT: changes-asked\nStand-in point one.',
      inputTokens: 1, outputTokens: 1, thoughtTokens: 0 }, MODEL,
    '0.0001', []));
  fs.writeFileSync(path.join(p.dir, 'runs/website-concept-creative-'
    + 'director-sign-off.loop.json'), JSON.stringify({ docVersion: v }));
  return v;
}

test('one lift: one review, then the run stops and keeps the draft',
  async () => {
    const p = picked();
    const v = await sentBack(p);
    fs.rmSync(path.join(p.dir, 'runs/website-concept-creative-director-'
      + 'sign-off.loop.json'), { force: true });
    const seen = await made(p, liftsOf(v), ['changes-asked', 'approved']);
    assert.equal(seen.reviews.length, 1);
    assert.equal(seen.makers.length, 0);
    assert.match(reviewBlock(p.order, path.join(p.dir, 'runs'),
      liftsOf(v), v), /4ua/);
  });

test('a stopped run carries on: the maker corrects, no review twice',
  async () => {
    const p = picked();
    const v = await sentBack(p);
    const seen = await made(p, liftsOf(v, v + 1), ['approved']);
    assert.equal(seen.makers.length, 1);
    assert.equal(seen.reviews.length, 1);
    assert.match(JSON.stringify(seen.makers[0]), /changes-asked/);
    assert.match(JSON.stringify(seen.reviews[0]), /This is a later review/);
  });

test('with every review lifted, a run corrects and is reviewed again',
  async () => {
    const p = picked();
    const v = await sentBack(p);
    const seen = await made(p, liftsOf(v, v + 1, v + 2),
      ['changes-asked', 'approved']);
    assert.equal(seen.makers.length, 2);
    assert.equal(seen.reviews.length, 2);
  });

test('the maker starts from a whole page, the review knows the limits',
  () => {
    const { order } = picked();
    const c = cardConcept(order, pickedCard(order));
    const l = c.layout.join('\n');
    for (const p of suiteRecordOf(order).live) {
      assert.match(l, new RegExp(`${p}: a tour`));
    }
    assert.match(l, /What we are[^]*Closing[^]*Footer[^]*Arabic[^]*Phone/);
    assert.ok(c.layout.every((x) => x.length <= 80));
    assert.match(expandShared(order, c, {}, {}), /whole page in order/);
    const task = reviewTask({ cardPick: { id: 'card-s-3' } }, null, null);
    assert.match(task, /a longer field is never a fault/);
    assert.match(reviewContext(order, ''), /marketing-concepts: MubinFlow/);
  });

const reviewFileOf = (p, n) => path.join(p.dir,
  `docs/website-concept-review-${n}.md`);

test('stopped after the maker: the next review is a later one', async () => {
  const p = picked();
  const v = await sentBack(p);
  const cfg = liftsOf(v, v + 1, v + 2);
  const paid = fs.readFileSync(reviewFileOf(p, 1), 'utf8');
  await made(p, cfg, ['stop']).catch(() => {});
  assert.equal(await versionIn(p), v + 1);
  const seen = await made(p, cfg, ['approved']);
  assert.equal(seen.makers.length, 0);
  assert.equal(seen.reviews.length, 1);
  assert.match(JSON.stringify(seen.reviews[0]), /This is a later review/);
  assert.equal(fs.readFileSync(reviewFileOf(p, 1), 'utf8'), paid);
});

test('no maker is paid for a gate repair whose review is held', async () => {
  const p = picked();
  const v = await sentBack(p);
  const wrong = JSON.stringify({ 'card-s-3': { sector: 'bakery',
    offer: 'bread' } });
  const seen = await made(p, liftsOf(v, v + 1), ['approved'], wrong);
  assert.equal(seen.makers.length, 1);
  assert.equal(seen.reviews.length, 0);
});

test('stopped after an approval: filed with no second review', async () => {
  const p = picked();
  const v = await sentBack(p);
  fs.writeFileSync(reviewFileOf(p, 1), reviewFile({ text:
    'VERDICT: approved\nSCORE: 95/100\n'
      + 'Stand-in.', inputTokens: 1, outputTokens: 1,
  thoughtTokens: 0 }, MODEL, '0.0001', []));
  const seen = await made(p, liftsOf(v), ['changes-asked']);
  assert.deepEqual([seen.makers.length, seen.reviews.length], [0, 0]);
  assert.ok(read(p.file).records.some((r) => r.artifact
    === 'website-concept'));
});

test('an approval never carries over to a corrected document', async () => {
  const p = picked();
  // the stored document now fails a gate; the maker's next one passes
  p.order.ownerPick.card.fixes.banned.push('composited');
  fs.writeFileSync(p.file, JSON.stringify(p.order));
  const v = await sentBack(p);
  fs.writeFileSync(reviewFileOf(p, 1), reviewFile({ text:
    'VERDICT: approved\nSCORE: 95/100\n'
      + 'Stand-in.', inputTokens: 1, outputTokens: 1,
  thoughtTokens: 0 }, MODEL, '0.0001', []));
  const seen = await made(p, liftsOf(v, v + 1), ['approved']);
  assert.deepEqual([seen.makers.length, seen.reviews.length], [1, 1]);
});

test('a phrase of the review never kills the run: asked once more',
  async () => {
    const p = picked();
    const v = await sentBack(p);
    const seen = await made(p, liftsOf(v, v + 1), ['breach', 'approved']);
    assert.equal(seen.makers.length, 1);
    assert.equal(seen.reviews.length, 2);
    assert.ok(seen.reviews.every((q) => q.step === 'review'));
    assert.match(JSON.stringify(seen.reviews[1]), /a word of the notes/);
    assert.match(seen.reviews[1].task, /Stand-in point\./);
  });

test('a filed text that would change is a new version first', async () => {
  const p = picked();
  const v = await sentBack(p);
  const w = await openMakeHost(p.file, p.order);
  try {
    const doc = await docOf(w, 'website-concept');
    const seal = (body) => sealCardLines(p.order, body);
    const file = path.join(p.dir, 'filed.json');
    // filed with a cut line: the full text must not keep its number
    const cut = structuredClone(doc.record);
    seal(cut.body);
    cut.body.landingConcepts[0].heroTreatment = 'Cut';
    fs.writeFileSync(file, JSON.stringify(cut));
    const next = await sealedVersion(w, doc, seal, file);
    assert.equal(next.record.envelope.version, v + 1);
    // the file holds another version now: nothing more to store
    assert.equal(refiled(seal, next, file), null);
    assert.equal(await sealedVersion(w, next, seal, file), next);
  } finally { await w.close(); }
});

/** The owner's "Allow all site reviews" (5bl), as the lead filed it. */
const blanket = (over = {}) => ({ reviewHold: { held: true, lifts: [{
  order: 'mubinflow-ae-site', artifacts: ['website-concept'],
  lifted_by: 'owner', date: '2026-12-24', ledger: '5bl',
  words: 'Allow all site reviews', ...over }] } });

test('the owner\'s all-reviews word opens this order\'s reviews', () => {
  const { dir, order } = picked();
  const runs = path.join(dir, 'no-review-yet');
  for (const v of [35, 36]) {
    assert.equal(reviewBlock(order, runs, blanket(), v), null);
  }
  for (const shut of [{ order: 'another-order' },
    { artifacts: ['website-copy'] }, { ledger: '4ua' },
    { words: 'open everything' }]) {
    assert.match(reviewBlock(order, runs, blanket(shut), 36), /4ua/);
  }
});

test('each review under the all-reviews word is filed as used', () => {
  const { dir, order } = picked();
  const runs = path.join(dir, 'used');
  spendLift(order, runs, 36, blanket(), ['r.md']);
  assert.match(reviewBlock(order, runs, blanket(), 36), /4ua/);
  assert.equal(reviewBlock(order, runs, blanket(), 37), null);
});
