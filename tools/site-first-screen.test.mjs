// The first screen's words of website-copy: English word for word from
// the signed concept, Arabic through the seat and the gate, none missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { conceptOf } from './lib/website-makers.mjs';
import { madeSiteOrder } from './lib/made-site.mjs';
import { englishOfScreen, firstScreen } from './lib/site-first-screen.mjs';
import { MarketingWebsiteCopyBody } from
  '../packages/contract/src/marketing-art-website-copy.ts';

const { order } = await madeSiteOrder();
const concept = () => conceptOf(order);
const facts = { live: [], notLive: [] };
const AR = 'نرحب بكم';

/** A seat and a gate that answer every line, keeping the names. */
function ctxOf(change = (l) => l) {
  const seat = async ({ task }) => JSON.stringify({ lines: JSON.parse(
    task.split('\n')[0]).map(({ id, en }) => ({ id, ar:
    [AR, ...(/UAE/.test(en) ? ['الإمارات'] : []),
      ...(en.match(/Nakhla - [A-Z][a-z]+/g) ?? [])]
      .join(' ') })) });
  return { cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'screen-')), seat,
    pageGate: async (lines) => ({ approved: true, lines: change(lines) }) };
}

test('the English is the signed concept, word for word', () => {
  const en = englishOfScreen(concept());
  assert.equal(en.headline, concept().headline.split(' / ')[0]);
  assert.equal(en.lead, concept().message);
  assert.deepEqual(en.actions, ['Book a Nakhla - Stock demo',
    'Start Nakhla - Bookings']);
  assert.deepEqual(en.menu, ['Home']);
  assert.equal(en.liveMark, undefined);
  assert.equal(en.demoLabel, 'Example: demo with fictional data');
});

test('a line the concept does not give is refused', () => {
  for (const gone of [{ message: '' }, { layout: [] }]) {
    assert.throws(() => englishOfScreen({ ...concept(), ...gone }),
      /gives no/);
  }
  assert.equal(englishOfScreen({ id: 'plain' }), null);
});

test('both languages fill the contract field', async () => {
  const got = await firstScreen(ctxOf(), facts, concept());
  MarketingWebsiteCopyBody.shape.firstScreen.parse(got);
  assert.equal(got.menu.length, 1);
  assert.match(got.headline.ar, /[\u0600-\u06FF]/);
  assert.equal(got.actions[1].product, 'Nakhla - Bookings');
});

test('an Arabic line the gate drops is refused and not kept', async () => {
  const ctx = ctxOf((l) => l.filter((x) => x.id !== 'demo'));
  await assert.rejects(firstScreen(ctx, facts, concept()), /demo/);
  assert.equal(fs.readdirSync(ctx.cacheDir)
    .filter((n) => n.startsWith('gate-')).length, 0);
});
