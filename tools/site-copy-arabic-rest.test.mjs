// LEDGER 5bf: an Arabic-only site asks no translation: its first screen,
// form and legal labels carry no English, legal text filed only in
// English stops the order, and the concept names only chosen languages.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { factsOf, factsProblems } from './lib/site-facts.mjs';
import { conceptOf } from './lib/website-makers.mjs';
import { firstScreenDraft } from './lib/site-first-screen.mjs';
import { contactFormDraft } from './lib/site-contact-form.mjs';
import { legalLines } from './lib/site-legal.mjs';
import { cardConcept, pickedCard } from './lib/concept-expand.mjs';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { standInSeat } from './lib/site-standins-testkit.mjs';
import { plantScreens } from './lib/planted-screens.mjs';
import { MarketingWebsiteCopyBody } from
  '../packages/contract/src/marketing-art-website-copy.ts';

const order = (codes) => ({ ...plantScreens(JSON.parse(fs.readFileSync(
  `${FROZEN}/order.json`, 'utf8'))),
...(codes ? { languages: codes } : {}) });
const seats = (o) => {
  const log = [];
  const tasks = [];
  const inner = standInSeat(log);
  const gated = [];
  return { log, tasks, gated, order: o,
    seat: async (s) => { tasks.push(s.task); return inner(s); },
    cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'rest-')),
    screenAssets: o.screenAssets,
    pageGate: async (l) => { gated.push(...l);
      return { approved: true, lines: l }; } };
};

for (const [name, draft] of [['first screen', (ctx, f) =>
  firstScreenDraft(ctx, f, conceptOf(order(['ar'])))],
['contact form', contactFormDraft]]) {
  test(`5bf: an Arabic-only ${name} is written, not translated`,
    async () => {
      const o = order(['ar']);
      const ctx = seats(o);
      const got = await draft(ctx, factsOf(o));
      assert.deepEqual(ctx.log.filter((s) => !/-first-ar$/.test(s)), []);
      assert.ok(!ctx.tasks.some((t) => /"en":/.test(t)));
      assert.deepEqual(got.group.lines.filter((l) => l.en), []);
      assert.deepEqual(got.group.check(got.group.lines), []);
    });
}

test('5bf: Arabic-only legal labels carry no English', () => {
  const f = { languages: ['ar'], legal: { privacy: { ar: '# الخصوصية' } } };
  assert.deepEqual(legalLines(f, 'Privacy').filter((l) => l.en), []);
});

test('5bf: legal text only in English stops an Arabic-only order', () => {
  const o = order(['ar']);
  const f = factsOf(o);
  const bare = { ...f, legal: { ...f.legal,
    privacy: { en: 'We keep what you send.' } } };
  assert.match(factsProblems(bare).join(' '),
    /send the Arabic text of the Privacy page/);
  assert.doesNotMatch(factsProblems(f).join(' '), /Arabic text/);
});

test('5bf: the concept layout names only the chosen languages', () => {
  const layout = (codes) => {
    const o = order(codes);
    return cardConcept(o, pickedCard(o)).layout.join(' | ');
  };
  assert.doesNotMatch(layout(['en']), /Arabic|language switch/);
  assert.doesNotMatch(layout(['ar']), /English|language switch/);
  assert.match(layout(), /language switch.*Arabic/);
});

for (const codes of [undefined, ['en'], ['ar']]) {
  test(`5bf: our own order's copy passes the contract (${codes ?? 'both'})`,
    async () => {
      const o = order(codes);
      const { document } = await websiteCopy(o, factsOf(o), seats(o));
      const r = MarketingWebsiteCopyBody.safeParse(document.body);
      assert.deepEqual(r.error?.issues ?? [], []);
      assert.ok(document.body.contactForm.walkthrough);
    });
}
