// A returned website copy must be one a good writer can finish: every
// limit it is held to can be met and is told, and what code owns (legal
// rows, glosses) is made again from the final words.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SOURCE } from '../docs/briefs/site-v3-client/source.js';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { returnedCopy } from './lib/site-copy-return.mjs';
import { copyFaults } from './lib/site-copy-gates.mjs';
import { arabicFaults, pageGroup, stepOf } from './lib/site-copy-page.mjs';
import { gateGroups } from './lib/site-gate-lines.mjs';
import { languageChanges } from './lib/site-legal-language.mjs';
import { productTask } from './lib/site-product-page.mjs';
import { revisedLines } from './lib/site-return-lines.mjs';
import { FACTS, ORDER, ctxOf } from './lib/site-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ret-rev-'));
const words = (w, n) => Array(n).fill(w).join(' ');
const FOOT = ['made', 'licence', 'copyright']
  .map((k) => SOURCE.en.footer[k]);
const OURS = { ...FACTS, footer: { lines: FOOT }, pages: ['Home'],
  products: [{ name: 'MubinFlow - Marketing', short: 'Marketing',
    about: 'marketing' }] };

test('a client who sells quotes may name a price quote', () => {
  const said = 'كيف يتحول عرض السعر إلى وثيقة؟ عرض سعر التأمين';
  assert.deepEqual(copyFaults({ arabic: said }, { quotes: true }), []);
  assert.notDeepEqual(copyFaults({ arabic: said }, {}), []);
});

test('how often AI is named is no fault; it is never a heading (4to)', () => {
  const twice = words('الذكاء الاصطناعي', 2);
  const out = arabicFaults(FACTS, 'About', { english: '# A' })(
    { arabic: twice, gloss: 'x' });
  assert.equal(out.some((x) => x.fault.startsWith('AI is named')), false);
});

test('a product page is told its filed line and one approval', () => {
  // the filed line of 22 December reads as people: nothing carries it
  assert.equal(productTask(OURS, 'Marketing'), '');
  const kept = { ...OURS, products: [{ name: 'MubinFlow - Insurance '
    + 'Brokers', short: 'Insurance Brokers', about: 'insurance' }] };
  assert.match(productTask(kept, 'Insurance Brokers'),
    /word for word.*approval line once only/);
});

const legal = { privacy: { en: 'We keep what you send.',
  ar: 'نحفظ ما ترسلونه.' } };
const returned = (doc, edit) => ({ envelope: { ...doc.envelope,
  ledger: [] }, body: edit(structuredClone(doc.body)) });

test('a returned copy makes its legal rows again', async () => {
  const f = { ...FACTS, pages: ['Home', 'Contact', 'Privacy'], legal };
  const v1 = (await websiteCopy(ORDER, f, ctxOf(tmp()))).document;
  const old = returned(v1, (body) => {
    const row = body.pages.find((p) => p.path === '/privacy');
    row.text.en.seoDescription = 'The Privacy page.';
    return body;
  });
  const v2 = (await returnedCopy(ORDER, f, old, ctxOf(tmp()))).document;
  const row = v2.body.pages.find((p) => p.path === '/privacy');
  assert.match(row.text.en.seoDescription, /^What we collect/);
  assert.equal(row.text.ar.body, legal.privacy.ar);
});

test('the gloss is of the Arabic with the filed footer', async () => {
  const plain = { ...OURS, footer: undefined };
  const v1 = (await websiteCopy(ORDER, plain, ctxOf(tmp()))).document;
  const old = returned(v1, (body) => {
    body.pages[0].text.ar.body = body.pages[0].text.ar.body
      .split('\n---\n')[0]
      + '\n---\nالمنتجان من إنتاج الشركة 1633275 ©';
    return body;
  });
  const ctx = ctxOf(tmp());
  const seen = [];
  const inner = ctx.seat;
  ctx.seat = async (s) => {
    if (!s.step.startsWith('gloss')) return inner(s);
    seen.push(s.task);
    return JSON.stringify({ glosses: [{ key: 'home', gloss: 'New.' }] });
  };
  const v2 = (await returnedCopy(ORDER, OURS, old, ctx)).document;
  assert.equal(v2.body.pages[0].gloss, 'New.');
  assert.ok(seen.join().includes(SOURCE.ar.footer.made));
});

test('a paragraph the gate shortens is kept: length is an aim', async () => {
  const block = words('كعك', 45);
  const text = `# عنوان\n\n${block}\n\n## قسم\n\n${block}`;
  const en = { english: `# A\n\n${words('a', 45)}\n\n## B\n\n${
    words('b', 45)}` };
  const g = { key: 'about', step: stepOf('About'),
    ...pageGroup(FACTS, stepOf('About'), en, { arabic: text }) };
  const sent = [];
  const pageGate = async (lines) => {
    sent.push(lines.length);
    return { approved: true, lines: lines.map((l, i) => (i === 1
      ? { ...l, ar: words('كعك', 30) } : l)) };
  };
  await gateGroups({ cacheDir: tmp(), pageGate }, 'pages', [g]);
  assert.deepEqual(sent, [4]);
});

test('a returned line the gate drops is faulted, not a crash', async () => {
  const seat = async () => JSON.stringify({ lines: [] });
  const turns = [{ product: 'Demo', line: { en: 'One.', ar: 'واحد.' } }];
  const { group } = await revisedLines({ cacheDir: tmp(), seat }, FACTS,
    'turns', turns, [{ id: 'p', text: 'x' }], 2);
  assert.match(group.check([]).join(), /turn-1: .*missing|no Arabic/);
});

test('a revised answer is told its aim, and no length is refused',
  async () => {
    let told = '';
    const seat = async ({ system }) => {
      told = system;
      return JSON.stringify({ lines: [] });
    };
    const faq = [{ question: { en: 'Q?', ar: 'سؤال؟' },
      answer: { en: words('a', 45), ar: words('كعك', 45) } }];
    const { group } = await revisedLines({ cacheDir: tmp(), seat }, FACTS,
      'faq', faq, [{ id: 'p', text: 'x' }], 3);
    assert.match(told, /Aim for 40 to 60 words/);
    const short = group.lines.map((l) => ({ ...l, ar: 'كعك.' }));
    assert.deepEqual(group.check(short), []);
  });

test('the language seat is told the only letters it may add', async () => {
  let told = '';
  const seat = async ({ system }) => {
    told = system;
    return '{"changes":[]}';
  };
  await languageChanges({ cacheDir: tmp(), seat }, { legal });
  assert.match(told, /waw, nun, alef and mim/);
});
