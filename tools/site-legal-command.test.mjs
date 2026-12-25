// `legal`: the client's own Privacy and Terms text filed on the order,
// word for word, with its source, date and fingerprint.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { plainText, urlFault } from './lib/legal-text.mjs';
import { legalEntry } from './lib/visual-flow-legal.mjs';
import { legalOf } from './lib/site-legal.mjs';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { websiteBrief } from './lib/site-brief-doc.mjs';
import { AR, FACTS, ORDER, ctxOf, valid } from './lib/site-testkit.mjs';

const dir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'legal-'));
const BODY = `## Who we are\n\n${'We keep what you send us. '.repeat(12)}`;
const page = (over = {}) => async () => ({ status: 200, notes: [],
  finalUrl: 'https://demo.ae/privacy/', markdown: BODY, ...over });
const opts = (o = {}) => ({ page: 'privacy', lang: 'en',
  'from-url': 'https://demo.ae/privacy', ...o });
const entry = (o, over, order = { domain: 'demo.ae' }) =>
  legalEntry(order, opts(o), { dir: dir(), fetchPage: page(over) });

test('only the order\'s own domain is read', async () => {
  assert.equal(urlFault('https://www.demo.ae/terms', 'demo.ae'), '');
  for (const u of ['https://other.ae/privacy', 'http://demo.ae/privacy',
    'https://demo.ae.evil.com/x']) {
    assert.match(urlFault(u, 'demo.ae'), /own domain/);
  }
  const away = await entry({}, { finalUrl: 'https://other.ae/p' });
  assert.match(away.why.join(), /own domain/);
  assert.match((await entry({}, {}, {})).why.join(), /no domain/);
});

test('marks go, words stay; markup is plain text', async () => {
  assert.equal(plainText('## A\n\n**Bold** [a link](https://x.y) 1\\. z'),
    '## A\n\nBold a link 1. z');
});

test('an empty, cut or wrong-language text is refused', async () => {
  for (const [over, re] of [[{ markdown: '' }, /empty or too short/],
    [{ markdown: BODY, notes: ['text cut at 100 characters'] }, /cut/],
    [{ markdown: `${BODY} and then we` }, /cut/],
    [{ status: 404 }, /status 404/]]) {
    assert.match((await entry({}, over)).why.join(), re);
  }
  assert.match((await entry({ lang: 'ar' })).why.join(), /not Arabic/);
  assert.match((await entry({ page: 'about' })).why.join(), /--page/);
});

test('the text is filed with source, date and fingerprint', async () => {
  const got = await entry({});
  assert.equal(got.why, undefined);
  assert.equal(got.text, BODY.trim());
  assert.equal(got.entry.source, 'https://demo.ae/privacy/');
  assert.match(got.entry.date, /^\d{4}-\d\d-\d\d$/);
  fs.mkdirSync(path.dirname(got.entry.file), { recursive: true });
  fs.writeFileSync(got.entry.file, got.text);
  const order = { legalTexts: { privacy: { en: got.entry } } };
  assert.equal(legalOf(order).privacy.en, got.text);
  fs.writeFileSync(got.entry.file, 'changed');
  assert.throws(() => legalOf(order), /changed since it was filed/);
});

test('English only: no translation; the Arabic site links the English',
  async () => {
    const facts = { ...FACTS, pages: ['Home', 'Privacy'],
      legal: { privacy: { en: BODY } } };
    const ctx = ctxOf(dir());
    const { document } = await websiteCopy(ORDER, facts, ctx);
    const got = document.body.pages[1];
    assert.equal(got.englishOnly, true);
    assert.equal(got.text.en.body, BODY.trim());
    assert.doesNotMatch(got.text.ar.body, /##/);
    assert.match(got.text.ar.seoTitle, /بالإنجليزية/);
    assert.match(document.envelope.openItems.map((o) => o.item).join(),
      /no Arabic original/);
    assert.ok(!ctx.calls.some((c) => c.includes('privacy')));
    valid('website-copy', document);
    assert.equal((await websiteBrief(ORDER, facts)).document.body.pages[1]
      .priority, 'must');
  });

test('the writers are not sent the legal text', async () => {
  const { factSheet } = await import('./lib/site-shared.mjs');
  assert.doesNotMatch(factSheet({ client: 'x',
    legal: { privacy: { en: BODY, ar: AR } } }), /We keep what/);
});

test('invisible direction marks go; the document takes the text', async () => {
  assert.equal(plainText('آخر تحديث: \u20683\u2069 ديسمبر\u200f.'),
    'آخر تحديث: 3 ديسمبر\u200f.');
});

test('our Arabic beside a legal text passes the gate; the text does not go',
  async () => {
    const facts = { ...FACTS, pages: ['Home', 'Privacy'],
      legal: { privacy: { en: BODY, ar: AR } } };
    const sent = [];
    const legal = (l) => l.id.startsWith('privacy.');
    const gate = (approved) => async (lines) => {
      if (!lines.some(legal)) return { approved: true, lines };
      sent.push(...lines.filter(legal).map((l) => l.ar));
      return { approved, heldBecause: 'a planted hold', lines: lines
        .map((l) => (legal(l) ? { ...l, ar: `${l.ar} ${l.ar}` } : l)) };
    };
    const { document } = await websiteCopy(ORDER, facts,
      { ...ctxOf(dir()), pageGate: gate(true) });
    const page = document.body.pages[1];
    assert.equal(sent.length, 3);
    assert.ok(!sent.some((t) => AR.includes(t) || t.includes(AR)));
    assert.equal(page.text.ar.seoTitle, `${sent[0]} ${sent[0]}`);
    assert.equal(page.callsToAction[0].label.ar, `${sent[1]} ${sent[1]}`);
    assert.equal(page.text.ar.body, AR.trim());
    await assert.rejects(websiteCopy(ORDER, facts,
      { ...ctxOf(dir()), pageGate: gate(false) }), /held by the Arabic/);
  });
