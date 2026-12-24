// A filed page that passed review is not paid for again (lead's ruling on
// our copy cost): the whole copy step takes it, and calls no writer.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteCopy, writePage, copyFacts } from './lib/site-copy-doc.mjs';
import { FACTS, ORDER, ctxOf } from './lib/site-testkit.mjs';

const facts = { ...FACTS, languages: ['en'] };
const dir = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'had-')),
  'site-cache');

/** A page as the writer files it, then filed with a review score. */
async function filed(score, change = (en) => en) {
  const cache = dir();
  const first = ctxOf(cache);
  const { f } = await copyFacts(first, ORDER, facts);
  const name = f.pages.find((p) => !/^(Home|Privacy|Terms)$/.test(p));
  const { en } = await writePage(first, f, name, true);
  const docs = path.dirname(cache);
  fs.writeFileSync(path.join(docs, 'website-copy-pages.json'),
    JSON.stringify({ pages: [{ name, en: change(en) }] }));
  fs.writeFileSync(path.join(docs, 'website-copy-pages-review.json'),
    JSON.stringify({ scores: { [name]: score } }));
  // the writer's kept answers are gone: only the filed page is left
  fs.rmSync(cache, { recursive: true, force: true });
  const ctx = ctxOf(cache);
  const { document } = await websiteCopy(ORDER, facts, ctx);
  const step = first.calls.find((c) => c.endsWith('-en'));
  return { asked: ctx.calls.includes(step), document };
}

test('a passed page is taken as it stands, no writer called', async () => {
  const got = await filed(94, (en) => ({ ...en,
    descriptionEn: 'Filed earlier, and passed.' }));
  assert.equal(got.asked, false);
  assert.match(JSON.stringify(got.document), /Filed earlier, and passed/);
});

test('a page below the floor is written again', async () => {
  assert.equal((await filed(89)).asked, true);
});

test('a passed page today’s checks refuse is written again', async () => {
  assert.equal((await filed(94, (en) => ({ ...en, titleEn: '' }))).asked,
    true);
});
