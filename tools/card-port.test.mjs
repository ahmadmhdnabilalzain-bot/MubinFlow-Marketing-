// The website order port and makers on the card path (LEDGER 4yg, 4lc):
// the worker's steps run the card code; `init` marks the path.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { makersFor } from './lib/website-makers.mjs';
import { openedOrder } from './lib/visual-flow-init.mjs';
import { councilOf } from './lib/make-concept-council.mjs';
import { CARDS } from './lib/card-deps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

test('the port runs the card steps and returns the document', async () => {
  const file = cardOrder({ jobNumber: 'job-1' });
  const { deps } = standInDeps(file);
  const makers = makersFor({ cards: deps });
  const flow = { main: async () => { throw new Error('not the flow'); } };
  const port = websiteOrderPort('acme', { 'job-1': file }, flow, false,
    makers);
  assert.equal((await port.state('acme', 'job-1')).step, 'concept-cards');
  const r = await port.run('acme', 'job-1', 'concept-cards');
  assert.equal(r.ok, true, r.message);
  assert.equal(r.doc.artifact, 'concept-cards');
  const p = await port.run('acme', 'job-1', 'card-preview');
  assert.equal(p.ok, true, p.message);
  assert.equal(p.doc.artifact, 'card-preview');
});

test('the live makers join the paid seams to the card steps', () => {
  const { [CARDS]: cards } = makersFor({ live: true, jobsRoot: '/tmp/x',
    brandDir: '/tmp/b' });
  for (const k of ['ask', 'image', 'expand']) {
    assert.equal(typeof cards[k], 'function', k);
  }
  assert.ok(cards.models.cd && cards.readerModel);
  assert.deepEqual([cards.live, cards.jobsRoot, cards.brandDir],
    [true, '/tmp/x', '/tmp/b']);
  assert.equal(makersFor({})[CARDS], undefined);
});

test('init marks a card order, and refuses an unknown path', () => {
  const brief = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'in-')),
    'brief.md');
  fs.writeFileSync(brief, 'A made-up stand-in brief.\n');
  const opts = { 'stand-in': brief, 'stand-in-by': 'owner',
    job: 'agency-only', sector: 'software' };
  const made = openedOrder({ ...opts, 'concept-path': 'cards' });
  assert.equal(made.order?.conceptPath, 'cards', JSON.stringify(made));
  assert.equal(openedOrder(opts).order.conceptPath, undefined);
  assert.match(openedOrder({ ...opts, 'concept-path': 'x' })
    .problems.join(' '), /concept path/);
});

test('a card pick needs no council to be expanded', async () => {
  const c = await councilOf({ signed: ['client-brief'], ownerPick: {
    card: { id: 'card-s-1' } } }, {});
  assert.deepEqual([c.problems, c.signed], [[], ['client-brief']]);
});
