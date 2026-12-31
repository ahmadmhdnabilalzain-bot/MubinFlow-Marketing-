// LEDGER 5bf: the writer writes the chosen languages only. An English-only
// order makes no Arabic call and its copy holds no Arabic.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { copyDocFaults } from './lib/site-page-checks.mjs';
import { websiteBrief } from './lib/site-brief-doc.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { FACTS, ORDER, ctxOf, valid } from './lib/site-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'one-lang-'));

test('5bf: an English-only copy asks no Arabic seat', async () => {
  const ctx = ctxOf(tmp());
  const gated = [];
  ctx.pageGate = async (lines) => { gated.push(...lines);
    return { approved: true, lines }; };
  const facts = { ...FACTS, languages: ['en'] };
  const { document } = await websiteCopy(ORDER, facts, ctx);
  assert.deepEqual(ctx.calls.filter((c) => /-ar\b|gloss/.test(c)), []);
  assert.deepEqual(gated, []);
  assert.doesNotMatch(JSON.stringify(document.body), /[\u0600-\u06FF]/);
  assert.deepEqual(Object.keys(document.body.pages[0].text), ['en']);
  assert.equal(document.body.brief.arabic, undefined);
  assert.doesNotMatch(document.envelope.handOff[0].next, /Arabic|both/);
  assert.deepEqual(copyDocFaults(facts, document.body), []);
  valid('website-copy', document);
});

test('5bf: English-only asks nothing about the Arabic legal text',
  async () => {
    const ctx = ctxOf(tmp());
    const facts = { ...FACTS, languages: ['en'], pages: ['Home', 'Privacy'],
      legal: { privacy: { en: 'We keep what you send.',
        ar: 'نحفظ ما ترسله.' } } };
    const { document } = await websiteCopy(ORDER, facts, ctx);
    assert.deepEqual(ctx.calls.filter((c) => /legal-language|-ar\b/.test(c)),
      []);
    assert.doesNotMatch(JSON.stringify(document), /[\u0600-\u06FF]/);
    assert.equal(document.body.pages[1].englishOnly, undefined);
    valid('website-copy', document);
  });

test('5bf: the facts and the brief name the chosen language', async () => {
  const order = { ...JSON.parse(fs.readFileSync(
    `${FROZEN}/order.json`, 'utf8')), languages: ['en'] };
  const facts = factsOf(order);
  assert.deepEqual(facts.languages, ['en']);
  const { document } = await websiteBrief(order, facts);
  assert.deepEqual(document.body.languages.languages, ['English']);
  assert.equal(document.body.languages.bothOn, undefined);
  const written = [document.body.goals[0], ...document.body.pages
    .filter((p) => /^(Privacy|Terms)$/.test(p.name)).map((p) => p.purpose)];
  assert.doesNotMatch(JSON.stringify(written), /both languages|Arabic/);
});

test('5bf: an Arabic-only copy is written in Arabic from the brief',
  async () => {
    const ctx = ctxOf(tmp());
    const tasks = [];
    const inner = ctx.seat;
    ctx.seat = async (s) => { tasks.push(s.task); return inner(s); };
    const gated = [];
    ctx.pageGate = async (lines) => { gated.push(...lines);
      return { approved: true, lines }; };
    const facts = { ...FACTS, languages: ['ar'] };
    const { document } = await websiteCopy(ORDER, facts, ctx);
    assert.deepEqual(ctx.calls.filter((c) => /-en\b|gloss-/.test(c)), []);
    assert.ok(!tasks.some((t) => t.includes('[ENGLISH]')));
    assert.ok(gated.length > 0, 'the Arabic goes to its second check');
    assert.deepEqual(gated.filter((l) => l.en && !/^contact|^first/
      .test(l.id) && l.id.startsWith('arabic-')), []);
    for (const p of document.body.pages) {
      assert.deepEqual(Object.keys(p.text), ['ar']);
      assert.ok(p.gloss);
    }
    assert.deepEqual(Object.keys(document.body.languageSwitch), ['ar']);
    // the stand-in's Arabic speaks to one reader; nothing else is wrong
    assert.deepEqual(copyDocFaults(facts, document.body)
      .filter((x) => !/singular address/.test(x)), []);
    assert.equal(document.envelope.handOff[0].next.includes('in Arabic'),
      true);
    valid('website-copy', document);
  });
