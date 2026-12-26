// A sector bar point left unsaid after the re-ask holds the order with one
// row and a way back; a point whose words only say nothing was seen is
// unsaid, never a fault. Real gateway and door, a scripted seat.
import './lib/gate-testkit.mjs';
import { barAnswer } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judged, takeBar, withOrderFile } from './lib/sector-bar-door.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-held-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');

function orderAt(name) {
  const file = path.join(root, name, 'order.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ orderId: name,
    sector: 'software', signed: [] }));
  return file;
}
const rows = (file) => JSON.parse(fs.readFileSync(path.join(
  path.dirname(file), 'people/held.json'), 'utf8'));

/** One step of an order run as the port runs it. */
function run(file, step, job, answer, seen) {
  return withOutcome(file, () => withOrderFile(file, () => withUsage({
    job, step, root, role: 'creative-director', service: 'website' },
  () => gatedCommand({ provider: 'anthropic', model: 'claude-sonnet-5-6',
    estimateUsd: 0.1, query: 'x', ...(step.endsWith('review')
      ? { stepKind: 'review' } : {}) }, async (k) => {
    seen.push(k);
    return { costUsd: 0.01, text: answer(k) };
  }))).then(() => ({ ok: true })), job, step);
}

const EXTRA = (k) => `the work${barAnswer(k)
  .replace('</bar>', 'fix-9: an id nobody asked for\n</bar>')}`;

test('a maker step refused after the re-ask is one row, never a crash',
  async () => {
    const file = orderAt('INT-held-maker');
    const seen = [];
    const r = await run(file, 'website-concept', 'INT-held-maker', EXTRA,
      seen);
    assert.equal(r.code, 'held');
    assert.equal(seen.length, 2);
    assert.equal(r.held.length, 1);
    assert.equal(r.held[0].clock, undefined);
    assert.match(r.held[0].why, /Nothing more is bought.*Answer this row/s);
    const again = await run(file, 'website-concept', 'INT-held-maker',
      EXTRA, []);
    assert.equal(again.code, 'held');
    assert.equal(rows(file).length, 1);
    assert.equal(rows(file)[0].history, undefined);
    // the way back: the answer to the row's alarm releases it, and the
    // step runs again
    await releaseRow(file, 'INT-held-maker', { matter: r.held[0].matter,
      words: 'run it again', by: 'account-manager' });
    assert.deepEqual(rows(file), []);
    const back = await run(file, 'website-concept', 'INT-held-maker',
      (k) => `the work${barAnswer(k)}`, []);
    assert.equal(back.ok, true);
    assert.deepEqual(rows(file), []);
  });

test('a judge who saw nothing is asked once more, then one row',
  async () => {
    const file = orderAt('INT-held-judge');
    const seen = [];
    const blind = (k) => `VERDICT: changes-asked${barAnswer(k)
      .replace(/: yes - [^\n]*/g, ': no - I could not see it.')}`;
    const r = await run(file, 'website-concept-review', 'INT-held-judge',
      blind, seen);
    assert.equal(r.code, 'held');
    assert.equal(seen.length, 2);
    assert.equal(rows(file).length, 1);
  });

const door = (words) => judged(takeBar({ text:
  `<bar>\nany-1: ${words}\n</bar>` }, ['any-1']));

test('words that only say nothing was seen are no verdict', () => {
  for (const words of ['no - I could not see it.', 'yes - I could not see it.',
    'no (design) - I could not see it', 'no - I judged nothing.',
    'no - I did not look.', 'no - nothing loaded.',
    'no - I could not open the page.', 'no - لم أتمكن من رؤيتها.',
    'no - لم أنظر.', 'no - لم أر القطعة.', 'no - تعذر فتح الملف.',
    'yes - No file was attached.',
    'no - I was not able to see it.',
    'no - I can not see it.',
    'no - The file would not open.']) assert.deepEqual(door(words), {}, words);
});

test('a fault that names what is missing stays a fault', () => {
  for (const words of ['no - I could not see a price on the page',
    'no - the page did not load the booking form',
    'no - I could not open the menu on a phone',
    'no - the file would not open from the download button',
    'no - لم أر السعر',
    'no - no image is shown', 'no - no picture is shown',
    'no - the image did not load', 'no - the picture did not open',
    'no - تعذر فتح الصورة',
    'no - السعر غير ظاهر في الصفحة']) {
    assert.equal(door(words)['any-1']?.yes, false, words);
  }
});
