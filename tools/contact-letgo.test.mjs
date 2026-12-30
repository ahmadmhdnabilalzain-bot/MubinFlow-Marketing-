// A ruling lifts only the finding it was given on: that page whole by name,
// those words and that fault, and the bytes it was ruled on. USD 0.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { letGo } from './lib/contact-talk.mjs';
import { FAULT, read, site } from './lib/contact-testkit.mjs';
import { printOf } from './lib/contact-ways.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'letgo-'));
const PAGE = 'pricing-home';
for (const p of [PAGE, 'home']) fs.writeFileSync(path.join(dir, p), p);
const finding = { page: PAGE, owner: 'copywriter', evidence: 'Go',
  problem: 'Button text is long' };
const talk = { id: 'contact-check:copywriter@1', state: 'confirmed',
  stands: true, lifted: true,
  asker: 'cro-specialist', to: 'copywriter', turns: [],
  question: `[build 1] ${PAGE}: Button text is long. Shorten it.`,
  judged: [{ page: PAGE, words: 'go', fault: 'button text is long',
    print: printOf(dir, PAGE) }] };

test('the finding ruled on is let go', () => {
  assert.equal(letGo([talk], finding, dir), true);
});

test('another fault on the same page is not', () => {
  assert.equal(letGo([talk], { ...finding,
    problem: 'Phone number is wrong' }, dir), false);
});

test('a page whose name is inside the ruled one is not', () => {
  assert.equal(letGo([talk], { ...finding, page: 'home' }, dir), false);
});

test('the same words on other built bytes are not', () => {
  fs.writeFileSync(path.join(dir, PAGE), 'built again, other bytes');
  assert.equal(letGo([talk], finding, dir), false);
});

test('a fact is never let go by a ruling on a matter of taste', async () => {
  const w = site({ said: { 'contact-rule': { stands: true,
    words: 'It may stay.' } } });
  const taste = () => w.talks().some((t) => t.stands === true
    && t.state === 'confirmed');
  for (let n = 0; n < 6 && !taste(); n += 1) {
    await w.run();
    w.next();
  }
  assert.ok(taste(), 'no ruling that it stands');
  w.said['contact-check'] = { summary: 'Read.', leads: [],
    findings: [{ ...FAULT, kind: 'fact' }] };
  for (let n = 0; n < 9; n += 1) {
    w.next();
    const out = await w.run();
    assert.notDeepEqual(out, { ok: true }, `run ${n}: a fact passed`);
    const passed = read(w.file).contactChecks.filter((c) =>
      c.outcome === 'pass').flatMap((c) => c.lifted ?? []);
    assert.equal(passed.length, 0, `run ${n}: lifted ${passed}`);
  }
});
