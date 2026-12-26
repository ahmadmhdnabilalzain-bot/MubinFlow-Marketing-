// What is filed as made and passed is the picture the judge was shown:
// its bytes are taken before the ask, so a file rewritten while the judge
// is asked changes nothing. Real preview runs, stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { previewCard } from './lib/card-preview-run.mjs';
import { previewOne } from './lib/preview-run.mjs';
import { standInWriter } from './lib/card-prompt-write.mjs';
import { concept, facts, PNG, seams, verdict }
  from './lib/preview-testkit.mjs';
import { card } from './fixtures/preview-kill-card.mjs';

const OTHER = Buffer.concat([PNG, Buffer.from('not-what-was-seen')]);
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

test('concept: the judged picture is the one filed', async () => {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const i = facts({ orderId: 'o1' }, { m, ledger: { cost: 0 } });
  i.jobsRoot = path.join(i.docs, 'jobs');
  process.env.MF_JOBS_ROOT = i.jobsRoot;
  const s = seams({ verdicts: [verdict('pass')] });
  const d = { ...s.d, floor: async (a) => {
    const got = await s.d.floor(a);
    fs.writeFileSync(a.ours[0], OTHER);
    return got;
  } };
  const dir = path.join(i.docs, 'concept-preview', 'council-1');
  for (let run = 0; run < 2; run += 1) {
    const row = await previewOne(concept(), i, d);
    assert.equal(row.outcome, 'passed', JSON.stringify(row));
    const shown = fs.readFileSync(path.join(dir, 'preview.png'));
    assert.ok(shown.equals(PNG), 'the picture shown is the one judged');
    const loop = JSON.parse(fs.readFileSync(path.join(dir, 'loop.json')));
    assert.equal(loop.finalHash, sha(PNG));
  }
  assert.equal(s.calls.floor, 1);
});

test('card: the judged picture is the one shown', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bytes-'));
  const out = path.join(dir, 'out');
  fs.mkdirSync(out);
  for (const f of ['client-home.png', 'company-fleet.png',
    'mubinflow-wordmark-paper.svg']) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  const reading = { faults: [], logo: { differences: [] },
    lines: [card.headline, card.lead], screens: ['client-home',
      'company-fleet'].map((id) => ({ id, differences: [] })) };
  const d = { model: 'm',
    image: async () => ({ png: PNG, costUsd: 0 }),
    ask: async (q) => {
      if (q.prompting) return standInWriter(q);
      fs.writeFileSync(path.join(out, `${card.id}-picture-1.png`), OTHER);
      return { text: JSON.stringify(reading) };
    } };
  const i = { out, opts: { 'screens-dir': dir, 'brand-dir': dir },
    order: { orderId: 'o1', brand: { logo: {
      file: 'mubinflow-wordmark-paper.svg' } } },
    facts: { products: [], marks: [], actions: [], rivals: [],
      footer: [] } };
  const row = await previewCard(card, i, d);
  assert.equal(row.outcome, 'passed', JSON.stringify(row));
  assert.ok(fs.readFileSync(path.join(out, card.id, 'preview.png'))
    .equals(PNG), 'the picture shown is the one judged');
});

test('card: a picture changed between runs is read anew', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'between-'));
  const out = path.join(dir, 'out');
  fs.mkdirSync(out);
  for (const f of ['client-home.png', 'company-fleet.png',
    'mubinflow-wordmark-paper.svg']) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  let reads = 0;
  const reading = (lines) => ({ text: JSON.stringify({ faults: [],
    logo: { differences: [] }, lines, screens: ['client-home',
      'company-fleet'].map((id) => ({ id, differences: [] })) }) });
  const d = { model: 'm',
    image: async () => ({ png: PNG, costUsd: 0 }),
    ask: async (q) => {
      if (q.prompting) return standInWriter(q);
      if (q.channel !== 'picture-judge') return { text: '' };
      reads += 1;
      // the changed picture lacks the headline
      return reading(reads === 1 ? [card.headline, card.lead]
        : [card.lead]);
    } };
  const i = { out, opts: { 'screens-dir': dir, 'brand-dir': dir },
    order: { orderId: 'o1', brand: { logo: {
      file: 'mubinflow-wordmark-paper.svg' } } },
    facts: { products: [], marks: [], actions: [], rivals: [],
      footer: [] } };
  assert.equal((await previewCard(card, i, d)).outcome, 'passed');
  fs.writeFileSync(path.join(out, `${card.id}-picture-1.png`), OTHER);
  const row = await previewCard(card, i, d);
  assert.ok(reads > 1, 'the new bytes are read');
  assert.equal(row.outcome, 'held', JSON.stringify(row));
});

test('each picture ask names its place in words', async () => {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const i = facts({ orderId: 'o1' }, { m, ledger: { cost: 0 } });
  i.jobsRoot = path.join(i.docs, 'jobs');
  process.env.MF_JOBS_ROOT = i.jobsRoot;
  const s = seams({ verdicts: [verdict('back'), verdict('pass', 2)] });
  const places = [];
  await previewOne(concept(), i, { ...s.d, image: async (a) => {
    places.push(a.place);
    return s.d.image(a);
  } });
  assert.deepEqual(places, [1, 2].map((n) =>
    `website preview, concept council-1, take ${n}`));
});
