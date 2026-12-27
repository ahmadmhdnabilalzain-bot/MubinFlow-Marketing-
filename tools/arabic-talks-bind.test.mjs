// Closed loops in the Arabic talks (LEDGER 5df, 5dg): an unconfirmed
// talk stops the work, and a ruling never lifts what the gate refused.
import { atHome } from './lib/talk-home.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { writerGate } from './lib/arabic-talk.mjs';
import { confirmBrief } from './lib/brief-arabic-talk.mjs';
import { confirmArabic } from './lib/site-arabic-confirm.mjs';
import { confirmEdits } from './lib/site-legal-talk.mjs';
import { reopen } from './lib/talk-ruling.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ar-bind-'));
const no = (id) => JSON.stringify({ settled: false, words: 'Not meant.',
  open: [{ id, why: 'says another thing' }] });
const ruled = (stands) => JSON.stringify({ stands,
  words: 'Say the offer, nothing more.' });
const yes = JSON.stringify({ settled: true, words: 'It is fine.', open: [] });
const had = (confirmed) => JSON.stringify({ confirmed,
  words: confirmed ? 'I have it.' : 'I do not take it.' });

/** A writer never content; `o.stands` and `o.confirmed` as given. */
const gateRun = (o) => {
  let mends = 0;
  const mended = () => JSON.stringify({ lines: [{ id: 'h1',
    ar: `نص ${'ا'.repeat(mends += 1)}` }] });
  const say = async (role, move) => ({ read: o.content ? yes : no('h1'),
    mend: move === 'mend' ? mended() : '',
    rule: ruled(o.stands), have: had(o.confirmed) })[move];
  const gate = async (lines) => ({ approved: o.approved,
    heldBecause: o.approved ? undefined : 'licence line',
    lines: lines.map((l) => ({ ...l, ar: `${l.ar} .` })) });
  const dir = o.dir ?? tmp();
  return writerGate(gate, () => ({ writer: 'copywriter', dir, say,
    piece: 'p' }))(
    [{ id: 'h1', en: 'Offer', ar: o.ar ?? 'عرض' }]);
};

test('gate: a ruling a side does not confirm stops the work', async () => {
  await assert.rejects(gateRun({ stands: true, confirmed: false,
    approved: true }), /not confirmed/);
});

test('gate: a ruling that stands lifts no hold of the gate', async () => {
  const dir = tmp();
  await assert.rejects(gateRun({ stands: true, confirmed: true,
    approved: false, dir }), /is ruled "stands", not lifted/);
  const rows = openRows(path.join(dir, 'order.json'));
  assert.equal(rows.length, 1, JSON.stringify(rows));
  assert.equal(rows[0].talk, rows[0].matter);
  assert.match(rows[0].why, /new wording that passes/);
  // the road out: new wording passes, and the row is closed
  await gateRun({ stands: true, confirmed: true, approved: true, dir,
    ar: 'عرض اليوم', content: true });
  assert.deepEqual(openRows(path.join(dir, 'order.json')), []);
});

test('gate: the ruling "change it" mends, passes and leaves no row',
  async () => {
    const dir = tmp();
    await gateRun({ stands: false, confirmed: true, approved: true, dir });
    assert.deepEqual(openRows(path.join(dir, 'order.json')), []);
  });

const briefRun = (confirmed) => {
  let n = 0;
  const kept = { talks: [], open: [] };
  const ask = async ({ system }) => ({ text: system.includes('Rule on')
    ? ruled(true) : system.includes('you have this ruling') ? had(confirmed)
      : no('line-1') });
  atHome(kept.talks, { on: {}, job: 'J1' });
  return confirmBrief({ id: 'x', lines: ['Offer'], ar: ['عرض'], kept, ask,
    // a new text each round: the same one twice holds the talk
    translate: async () => ({ ar: [`نص${'ا'.repeat(n += 1)}`] }),
    save: () => {},
    seat: 'arabic-editor' });
};

test('brief: a ruling a side does not confirm stops the draft', async () => {
  await assert.rejects(briefRun(false), /not confirmed/);
  // confirmed: still no filing of the Arabic the writer refused
  await assert.rejects(briefRun(true), /a new Arabic text/);
});

const siteRun = (confirmed) => {
  const seat = async ({ step }) => {
    if (step.startsWith('arabic-talk-confirm')) return no('pages.0.ar');
    if (step.startsWith('arabic-talk-rule')) return ruled(true);
    if (step.startsWith('arabic-talk-have')) return had(confirmed);
    if (step.startsWith('arabic-talk-mend')) {
      return JSON.stringify({ lines: [{ id: 'pages.0.ar', ar: 'نص' }] });
    }
    return '{}';
  };
  const ctx = { order: {}, seat, cacheDir: tmp() };
  return confirmArabic(ctx, { languages: ['en', 'ar'] },
    { pages: [{ en: 'Offer', ar: 'عرض' }] });
};

test('site copy: an unconfirmed ruling is not passed on', async () => {
  await assert.rejects(siteRun(false), /not confirmed/);
});

const change = { page: 'terms', language: 'ar', why: 'language',
  from: 'يحفظ بياناتك', to: 'يحفظ بياناتكم' };

/** The writer is never content; the manager rules `o.stands`. */
const legalRun = (o, ctx = { order: {}, cacheDir: tmp() }) => {
  // the editor writes anew only once ruled: the same words are no act
  let decided = false;
  ctx.seat = async ({ step, task }) => {
    o.steps?.push(step);
    if (step === 'talk-legal-read') {
      return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) =>
        ({ id, settled: false, words: 'Not yet.' })) });
    }
    if (step === 'talk-rule') {
      decided = true;
      return ruled(o.stands);
    }
    if (step.startsWith('talk-have')) return had(o.confirmed);
    if (step === 'talk-legal-check') {
      return JSON.stringify({ settled: true, words: 'Taken.' });
    }
    return JSON.stringify({ to: (decided && o.to) || change.to });
  };
  return confirmEdits(ctx, {}, [change], (c, to) => to.startsWith('يحفظ'));
};

test('legal: a refused ruling proposes nothing and holds the talk until '
  + 'it is reopened', async () => {
  const ctx = { order: {}, cacheDir: tmp() };
  await assert.rejects(legalRun({ stands: true, confirmed: false }, ctx),
    /not confirmed/);
  const steps = [];
  await assert.rejects(legalRun({ stands: true, confirmed: true, steps },
    ctx), /not confirmed/);
  assert.ok(!steps.some((s) => s.startsWith('talk-')), 'a held talk asks');
  ctx.order.talks[0] = reopen(ctx.order.talks[0], 'Ask them again.');
  await assert.rejects(legalRun({ stands: true, confirmed: true }, ctx),
    /is ruled "stands", not lifted/);
  assert.equal(ctx.order.talks.length, 1);
  assert.deepEqual(ctx.order.approvals?.map((r) => r.talk),
    [ctx.order.talks[0].id]);
});

test('legal: a ruling that does not stand is done, and the rule of the '
  + 'sentence still holds', async () => {
  const to = 'يحفظ بياناتكم دائما';
  const steps = [];
  const out = await legalRun({ stands: false, confirmed: true, to, steps });
  assert.equal(out[0].to, to);
  assert.ok(steps.lastIndexOf('talk-legal') > steps.indexOf('talk-rule'));
  // the writer who asked takes the ruled sentence before the talk closes
  assert.ok(steps.includes('talk-legal-check'));
  await assert.rejects(legalRun({ stands: false, confirmed: true,
    to: 'غير ذلك' }), /breaks the rule/);
});
