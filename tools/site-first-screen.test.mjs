// The first screen's words of website-copy: English word for word from
// the signed concept, Arabic through the seat and the gate, none missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { conceptOf } from './lib/website-makers.mjs';
import { englishOfScreen, firstScreen } from './lib/site-first-screen.mjs';
import { MarketingWebsiteCopyBody } from
  '../packages/contract/src/marketing-art-website-copy.ts';

const ORDER = 'jobs/mubinflow-ae-site/order.json';
const concept = () => conceptOf(JSON.parse(fs.readFileSync(ORDER, 'utf8')));
const facts = { live: [], notLive: [] };
const AR = 'نرحب بكم';

/** A seat and a gate that answer every line, keeping the names. */
function ctxOf(change = (l) => l) {
  const seat = async ({ task }) => JSON.stringify({ lines: JSON.parse(
    task.slice(task.indexOf('['))).map(({ id, en }) => ({ id, ar:
    [AR, ...(en.match(/MubinFlow - [A-Z][a-z]+( [A-Z][a-z]+)?/g) ?? [])]
      .join(' ') })) });
  return { cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'screen-')), seat,
    pageGate: async (lines) => ({ approved: true, lines: change(lines) }) };
}

test('the English is the signed concept, word for word', () => {
  const en = englishOfScreen(concept());
  assert.equal(en.headline,
    'See complete business systems built for the work you do.');
  assert.equal(en.lead, concept().message);
  assert.deepEqual(en.actions, [
    'Book a MubinFlow - Insurance Brokers demo',
    'Start MubinFlow - Marketing',
    'Book a walkthrough: MubinFlow - Projects']);
  assert.deepEqual(en.menu, ['Home', 'Products', 'Marketing', 'About',
    'Contact']);
  assert.equal(en.liveMark, undefined); // 5bk
  assert.equal(en.demoLabel, 'Example: demo with fictional data');
});

test('a line the concept does not give is refused', () => {
  // the hero treatment gave only the mark, which is gone (5bk)
  assert.equal(englishOfScreen({ ...concept(),
    heroTreatment: 'Nothing.' }).demoLabel, null);
  for (const gone of [{ message: '' }, { layout: [] }]) {
    assert.throws(() => englishOfScreen({ ...concept(), ...gone }),
      /gives no/);
  }
  assert.equal(englishOfScreen({ id: 'plain' }), null);
});

test('both languages fill the contract field', async () => {
  const got = await firstScreen(ctxOf(), facts, concept());
  MarketingWebsiteCopyBody.shape.firstScreen.parse(got);
  assert.equal(got.menu.length, 5);
  assert.match(got.headline.ar, /[\u0600-\u06FF]/);
  assert.equal(got.actions[1].product, 'MubinFlow - Marketing');
});

test('an Arabic line the gate drops is refused and not kept', async () => {
  const ctx = ctxOf((l) => l.filter((x) => x.id !== 'demo'));
  await assert.rejects(firstScreen(ctx, facts, concept()), /demo/);
  assert.equal(fs.readdirSync(ctx.cacheDir)
    .filter((n) => n.startsWith('gate-')).length, 0);
});
