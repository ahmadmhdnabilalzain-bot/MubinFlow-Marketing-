// A reviewer's exact words go straight into a returned copy (22
// December: seven small corrections had cost a whole new round, and the
// parts code makes could not be corrected at all).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { returnedCopy } from './lib/site-copy-return.mjs';
import { answerFaults, reapplied } from './lib/site-return-edits.mjs';
import { editable, edited } from './lib/site-edit-table.mjs';
import { ARABIC_SETTLED, FACTS, ORDER, ctxOf, valid }
  from './lib/site-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'edits-'));
const F = { ...FACTS, pages: ['Home', 'Contact', 'Privacy'],
  legal: { privacy: { en: '# Privacy\n\nYour rights',
    ar: '# الخصوصية\n\nحقوقك' } } };
const point = (id, text) => ({ id, by: 'creative-director',
  kind: 'blocking', state: 'open', text });
const POINTS = [point('s1', 'Contact title: "Write to us".'),
  point('s2', 'Privacy heading in the plural: «حقوقكم».'),
  point('s3', 'Ask the client for a phone number.')];
const v1 = async () => (await websiteCopy(ORDER, F, ctxOf(tmp()))).document;
const back = (doc) => ({ body: doc.body,
  envelope: { ...doc.envelope, ledger: POINTS } });
const contactAt = (body) => `pages/${body.pages.findIndex((p) =>
  p.path === '/contact')}`;

const PLURAL = { point: 's2', page: 'privacy', language: 'arabic',
  from: 'حقوقك', to: 'حقوقكم' };
const seats = (answer) => {
  const calls = [];
  const gated = [];
  return { calls, gated, cacheDir: tmp(), seat: async ({ step, task }) => {
    calls.push(step);
    if (step === 'arabic-talk-confirm') return ARABIC_SETTLED;
    if (step.startsWith('gloss')) return JSON.stringify({ glosses: [
      { key: 'contact', gloss: 'New.' }] });
    return JSON.stringify(answer(task));
  }, pageGate: async (lines) => {
    gated.push(...lines);
    return { approved: true, lines };
  } };
};

test('exact words are put in by one call, and nothing else moves',
  async () => {
    const doc = await v1();
    const at = contactAt(doc.body);
    const s = seats(() => ({ edits: [{ point: 's1',
      at: `${at}/text/en/seoTitle`, from: 'Demo', to: 'Write to us' },
    { point: 's1', at: `${at}/text/ar/seoTitle`,
      from: doc.body.pages.find((p) => p.path === '/contact').text.ar.seoTitle,
      to: 'راسلونا' }], proposals: [PLURAL], ask: [{ point: 's3',
      why: 'Only the client knows it.' }] }));
    const v2 = (await returnedCopy(ORDER, F, back(doc), s)).document;
    assert.deepEqual(s.calls, ['edits-v2', 'arabic-talk-confirm']);
    assert.deepEqual(s.gated.map((l) => l.ar), ['راسلونا']);
    const page = v2.body.pages.find((p) => p.path === '/contact');
    assert.equal(page.text.en.seoTitle, 'Write to us');
    assert.equal(page.text.ar.seoTitle, 'راسلونا');
    assert.deepEqual(v2.body.pages[0], doc.body.pages[0]);
    assert.ok(v2.body.legalChanges.some((c) => c.to === 'حقوقكم'));
    assert.ok(v2.envelope.openItems.some((o) => /s3/.test(o.item)));
    valid('website-copy', v2);
  });

test('the client\'s legal text has no address; only a plural is proposed',
  async () => {
    const { body } = await v1();
    const row = body.pages.findIndex((p) => p.path === '/privacy');
    const open = editable(body).map((t) => t.at);
    assert.ok(!open.includes(`pages/${row}/text/ar/body`));
    assert.ok(!open.includes(`pages/${row}/text/en/body`));
    assert.ok(open.includes(`pages/${row}/text/en/seoTitle`));
    const check = answerFaults(F, body, []);
    assert.deepEqual(check({ proposals: [PLURAL] }), []);
    assert.match(check({ proposals: [{ ...PLURAL, to: 'واجباتكم' }] })[0]
      .fault, /only the client may/);
  });

test('a wrong address, lost words and a broken rule are faults',
  async () => {
    const { body } = await v1();
    const at = `${contactAt(body)}/text/en/seoTitle`;
    const check = answerFaults(F, body, POINTS.slice(0, 1));
    const said = (e) => check({ edits: [{ point: 's1', ...e }] })
      .map((x) => x.fault).join(' | ');
    assert.match(said({ at: 'pages/9/x', from: 'a', to: 'b' }),
      /no address/);
    assert.match(said({ at, from: 'Not there', to: 'b' }), /0 times/);
    assert.match(said({ at, from: 'Demo', to: 'Only AED 5' }), /price/);
    // a length is an aim, not a fault (4za)
    assert.equal(said({ at, from: 'Demo', to: 'x'.repeat(70) }), '');
    assert.match(check({})[0].fault, /s1: is in no list/);
  });

test('an edit outlives the parts code makes again', async () => {
  const { body } = await v1();
  const at = `${contactAt(body)}/text/en/seoTitle`;
  const cacheDir = tmp();
  fs.writeFileSync(path.join(cacheDir, 'exact-edits-v2.json'),
    JSON.stringify({ edits: [{ at, from: 'Demo', to: 'Write to us' }],
      proposals: [PLURAL] }));
  const again = reapplied({ cacheDir }, body);
  assert.equal(edited(again, []).pages.find((p) => p.path === '/contact')
    .text.en.seoTitle, 'Write to us');
  assert.equal(reapplied({ cacheDir }, again).legalChanges.length, 1);
});

test('an older note is not asked for ever; words a rule refuses are told',
  async () => {
    const doc = await v1();
    const before = back(doc);
    before.envelope.ledger = [
      { ...point('old', 'A note.'), kind: 'note', version: 0 },
      { ...point('s4', 'Title: "MubinFlow by Demo".'), version: 1 }];
    const s = seats((task) => {
      assert.doesNotMatch(task, /old: A note/);
      return { keep: [{ point: 's4', why: 'The brand is never alone.' }] };
    });
    const v2 = (await returnedCopy(ORDER, F, before, s)).document;
    assert.deepEqual(v2.body.pages, doc.body.pages);
    assert.ok(v2.envelope.openItems.some((o) =>
      /s4: The brand is never alone/.test(o.item)));
  });

test('a source named by our amendment numbers is refused before the gate',
  async () => {
    const { body } = await v1();
    const from = body.claimsList[0].evidence;
    const edit = (to) => ({ edits: [{ point: 's1',
      at: 'claimsList/0/evidence', from, to }] });
    const check = answerFaults(F, body, POINTS.slice(0, 1));
    assert.match(JSON.stringify(check(edit('Amendments 5 and 12'))),
      /names our amendment numbers/);
    assert.deepEqual(check(edit('the signed answer on the products')), []);
  });
