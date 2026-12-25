// Arabic written on a return ends on the same confirmation as first-time
// Arabic: the copywriter reads the changed lines, on both return roads.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteCopy } from './lib/site-copy-doc.mjs';
import { returnedCopy } from './lib/site-copy-return.mjs';
import { AR, FACTS, ORDER, ctxOf } from './lib/site-testkit.mjs';
import { returnSeats, returnedOf } from './lib/site-return-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ret-ar-'));
const first = async () => (await websiteCopy(ORDER, FACTS,
  ctxOf(tmp()))).document;
const run = (doc, seats) => returnedCopy(ORDER, FACTS, returnedOf(doc),
  seats);
const contactOf = (doc) => doc.body.pages
  .find((p) => p.path === '/contact').text.ar.body;

test('a revised line is read by the writer, and only it', async () => {
  const v1 = await first();
  const s = returnSeats(tmp());
  await run(v1, s);
  assert.equal(s.seen.calls.filter((c) => c === 'arabic-talk-confirm')
    .length, 1);
  const read = JSON.parse(s.seen.tasks['arabic-talk-confirm']);
  assert.deepEqual(read.map((l) => l.id), ['pages.1.text.ar.body']);
  assert.match(read[0].ar, new RegExp(AR));
});

test('no version goes back while the writer finds it wrong', async () => {
  const v1 = await first();
  let down = true;
  const s = returnSeats(tmp(), (n) => {
    if (n === 1) return false;
    if (down) throw new Error('the writer run failed');
    return true;
  });
  await assert.rejects(run(v1, s), /writer run failed; talk arabic-pass/);
  down = false;
  const { document } = await run(v1, s);
  assert.match(contactOf(document), new RegExp(`${AR} ${AR}`));
});

test('an exact correction of Arabic is read too', async () => {
  const v1 = await first();
  const s = returnSeats(tmp(), () => true, 'exact');
  const { document } = await run(v1, s);
  assert.equal(document.body.contactForm.send.ar, AR);
  assert.match(s.seen.tasks['arabic-talk-confirm'], /contactForm\.send\.ar/);
});
