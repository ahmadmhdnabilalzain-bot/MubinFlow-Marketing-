// A piece whose prompt the gate refused twice is held with one row, and no
// rerun writes it again until a person releases it. Real preview runs,
// stand-ins only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { previewCard } from './lib/card-preview-run.mjs';
import { previewOne } from './lib/preview-run.mjs';
import { concept, facts, PNG, prompt, seams }
  from './lib/preview-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { card } from './fixtures/preview-kill-card.mjs';

/** Three runs, a release, two runs: the writer is asked again only for
 * the release, no picture is bought, one row stands throughout. */
async function held({ run, n, file, job }) {
  await run();
  const first = n.writes;
  assert.ok(first > 0);
  await run();
  await run();
  assert.equal(n.writes, first, 'a rerun writes nothing');
  assert.equal(openRows(file, job).length, 1);
  await releaseRow(file, job, { matter: openRows(file, job)[0].matter,
    words: 'Write it again.', by: 'account-manager' });
  await run();
  assert.equal(n.writes, 2 * first, 'a release writes once more');
  await run();
  assert.equal(n.writes, 2 * first);
  assert.equal(n.images, 0);
  assert.equal(openRows(file, job).length, 1);
}

test('concept: refused twice at the prompt gate', async () => {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const i = facts({ orderId: 'o1' }, { m, ledger: { cost: 0 } });
  i.jobsRoot = path.join(i.docs, 'jobs');
  process.env.MF_JOBS_ROOT = i.jobsRoot;
  const s = seams({ prompts: [prompt('\u0645\u0631\u062d\u0628\u0627')] });
  const n = { writes: 0, images: 0 };
  const d = { ...s.d,
    ask: async (q) => {
      n.writes += 1;
      return s.d.ask(q);
    },
    image: async () => {
      n.images += 1;
      return { png: PNG, costUsd: 0 };
    } };
  await held({ n, run: () => previewOne(concept(), i, d),
    file: path.join(i.docs, 'order.json'), job: 'INT-test' });
});

test('card: refused twice at the prompt gate', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const out = path.join(dir, 'out');
  fs.mkdirSync(out);
  for (const f of ['client-home.png', 'company-fleet.png',
    'mubinflow-wordmark-paper.svg']) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  const n = { writes: 0, images: 0 };
  const d = { model: 'm',
    image: async () => {
      n.images += 1;
      return { png: PNG, costUsd: 0 };
    },
    ask: async () => {
      n.writes += 1;
      return { text: '{"prompt":"x","crops":[],"followed":[]}',
        callId: `w${n.writes}` };
    } };
  const i = { out, opts: { 'screens-dir': dir, 'brand-dir': dir },
    order: { orderId: 'o1', brand: { logo: {
      file: 'mubinflow-wordmark-paper.svg' } } },
    facts: { products: [], marks: [], actions: [], rivals: [],
      footer: [] } };
  await held({ n, run: () => previewCard(card, i, d),
    file: path.join(out, 'order.json'), job: 'preview' });
});
