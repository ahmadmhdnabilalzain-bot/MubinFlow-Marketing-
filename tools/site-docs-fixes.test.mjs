// The reviewer's open points on the website documents (W-SITE-DOCS),
// one test each, a to f.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seatRepaired } from './lib/site-seat.mjs';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { websiteBrief } from './lib/site-brief-doc.mjs';
import { staleShown } from './lib/site-approval.mjs';
import { legalOf } from './lib/site-legal.mjs';
import { makePre } from './lib/website-order-port.mjs';
import { AR, FACTS, ORDER, ctxOf, valid } from './lib/site-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'site-fix-'));

test('a: an answer refused after its repairs is asked again', async () => {
  const dir = tmp();
  const tasks = [];
  const ctx = (value) => ({ cacheDir: dir, seat: async ({ task }) => {
    tasks.push(task);
    return JSON.stringify({ x: value });
  } });
  const spec = { step: 'p-en', system: 's', task: 'write' };
  const check = (a) => (a.x === 'good' ? []
    : [{ field: 'x', fault: 'is bad' }]);
  await assert.rejects(seatRepaired(ctx('bad'), spec, check), /still wrong/);
  tasks.length = 0;
  assert.equal((await seatRepaired(ctx('good'), spec, check)).x, 'good');
  assert.equal(tasks.length, 1);
  assert.match(tasks[0], /x: is bad/);
  tasks.length = 0;
  await seatRepaired(ctx('good'), spec, check);
  assert.deepEqual(tasks, [], 'the good answer is kept');
});

const LEGAL_FACTS = { ...FACTS, pages: ['Home', 'Privacy'] };

test('b: a legal page with no client text is not written', async () => {
  const ctx = ctxOf(tmp());
  const { document } = await websiteCopy(ORDER, LEGAL_FACTS, ctx);
  assert.deepEqual(document.body.pages.map((p) => p.path), ['/']);
  assert.match(document.envelope.openItems.map((o) => o.item).join(),
    /Privacy.*your own text/);
  assert.ok(!ctx.calls.some((c) => c.includes('privacy')));
  const brief = websiteBrief(ORDER, LEGAL_FACTS).document;
  assert.equal(brief.body.pages[1].priority, 'later');
});

test('b: the client\'s own legal text is carried word for word',
  async () => {
    const en = `# Privacy\n\n${'We keep what you send us. '.repeat(100)}`;
    const ar = `# الخصوصية\n\n${AR}`;
    const facts = { ...LEGAL_FACTS, legal: { privacy: { en, ar } } };
    const ctx = ctxOf(tmp());
    const { document } = await websiteCopy(ORDER, facts, ctx);
    const page = document.body.pages[1];
    assert.equal(page.english, en.trim());
    assert.equal(page.arabic, ar);
    assert.ok(!ctx.calls.some((c) => c.includes('privacy')));
    valid('website-copy', document);
    const long = structuredClone(document);
    long.body.pages[0].english = 'word '.repeat(600);
    assert.throws(() => valid('website-copy', long), /at most 2000/);
    assert.equal(websiteBrief(ORDER, facts).document.body.pages[1]
      .priority, 'must');
  });

test('b: legal text counts only when both languages are filed', () => {
  const dir = tmp();
  const file = (name, text) => {
    fs.writeFileSync(path.join(dir, name), text);
    return path.join(dir, name);
  };
  const en = file('en.txt', 'Our terms.\n');
  const got = legalOf({ legalTexts: { terms: { en,
    ar: file('ar.txt', AR) }, privacy: { en } } });
  assert.deepEqual(got, { terms: { en: 'Our terms.', ar: AR.trim() } });
  assert.deepEqual(legalOf({}), {});
});

test('c: the port\'s approval command names the versions', async () => {
  const file = path.join(tmp(), 'order.json');
  fs.writeFileSync(file, JSON.stringify({ signed: ['measurement-plan'],
    awaiting: ['website-brief', 'arabic-brand-sheet', 'website-copy']
      .map((artifact) => ({ artifact, version: 2 })) }));
  const out = await makePre({ main: async () => {} }, file,
    'website-design', 'INT-demo');
  assert.match(out.message, new RegExp('--versions website-brief=2,'
    + 'arabic-brand-sheet=2,website-copy=2'));
  assert.match(staleShown({ due: [{ artifact: 'website-copy',
    version: 2 }] }, 'website-copy=1').join(), /signoff-stale/);
});

test('d: a title over its limit is repaired, never cut', async () => {
  const long = 'A title that runs on '.repeat(5);
  const ctx = ctxOf(tmp());
  const plain = ctx.seat;
  ctx.seat = async (spec) => {
    if (spec.step === 'website-copy-contact-en') {
      return JSON.stringify({ ...JSON.parse(await plain(spec)),
        titleEn: long });
    }
    if (spec.step.includes('-repair-')) {
      return JSON.stringify({ titleEn: 'Contact' });
    }
    return plain(spec);
  };
  const { document } = await websiteCopy(ORDER, FACTS, ctx);
  assert.equal(document.body.pages[1].seo.titleEn, 'Contact');
  assert.doesNotMatch(JSON.stringify(document.body.pages), /…/);
});

test('e: the audience is today\'s brief, amendments applied', async () => {
  const { currentWords } = await import('./lib/site-current.mjs');
  const brief = { customers: { idealCustomerWho:
    'UAE businesses of every size (Amendments 3, 12). Owners decide.' },
  offerAndSalesProcess: { competitivePosition:
    'Stated: one complete system per sector (Amendments 9).' } };
  const intake = 'Systems (CRM and ERP); six coming soon. For small firms.';
  const now = currentWords(brief, intake, FACTS);
  assert.equal(now.audience,
    'UAE businesses of every size. Owners decide.');
  assert.equal(now.need, 'one complete system per sector.');
  const old = currentWords(null, intake, FACTS);
  assert.equal(old.need, 'For small firms.');
});

test('f: a launch date only when given as the date', () => {
  const dateOf = (launch) => websiteBrief(ORDER, { ...FACTS, launch })
    .document.body.launchAndApproval.launchDate;
  assert.equal(dateOf('2027-02-01'), '2027-02-01');
  assert.equal(dateOf('Launch on 2027-02-01.'), '2027-02-01');
  assert.match(dateOf('Not before 2027-02-01').notGiven,
    /Not before 2027-02-01/);
  assert.match(dateOf('No fixed date').notGiven, /No fixed date/);
});
