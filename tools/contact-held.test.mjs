// A contact-check talk that is not confirmed holds the order with the one
// common row; its release reaches the talk and the check goes on. Each run
// goes through the host's own wrapper (run-outcome.mjs).
import { liftingText } from './lib/had-testkit.mjs';
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { tempDir } from './lib/cards-test-kit.mjs';
import { contactStep } from './lib/contact-check.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const PAGE = '<html><body><a href="tel:+97140000000">Call</a></body></html>';
const put = (file, v) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof v === 'string' ? v : JSON.stringify(v));
};
const said = (v) => ({ text: JSON.stringify(v), costUsd: 0 });
const AUDIT = { summary: 'Every page has a way.', findings: [], leads: [] };

/** `seat.answers`: false until the held seat can answer. `mode`: who does
 * not: the confirmation after a ruling, or the ruler. */
function world(mode) {
  const dir = tempDir('contact-held-');
  put(path.join(dir, 'b', 'en', 'index.html'), PAGE);
  const file = path.join(dir, 'order.json');
  put(file, { orderId: 'o1', client: 'Sample', ownSite: true,
    records: [{ artifact: 'website-build', buildDir: 'b' }] });
  const seat = { answers: false };
  const ask = async (q) => {
    const { step } = q;
    if (liftingText(q)) return liftingText(q);
    if (step === 'contact-sign') {
      return said(seat.answers ? { sign: true }
        : { sign: false, why: 'a page was missed' });
    }
    if (step === 'contact-rule') {
      return said(mode === 'ruler' && !seat.answers ? {}
        : { stands: true, words: 'File it as it is.' });
    }
    if (step === 'contact-have') {
      if (mode === 'silent' && !seat.answers) return said({});
      return said({ confirmed: seat.answers, words: 'Say it again.' });
    }
    if (step === 'contact-word') {
      return { text: '1. It still stands.', costUsd: 0 };
    }
    return said(AUDIT);
  };
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const run = () => withOutcome(file, () => contactStep({ file,
    jobNumber: 'J-1', deps: { ask, jobsRoot: path.join(dir, 'jobs') } }),
  'J-1');
  const rebuild = () => {
    const o = read();
    o.records.push({ artifact: 'website-build', buildDir: 'b' });
    put(file, o);
  };
  const release = (matter) => releaseRow(file, 'J-1', { matter,
    words: 'Ask again.', by: 'account-manager' });
  return { file, run, rebuild, release, seat, read };
}

for (const mode of ['confirmation', 'ruler']) {
  test(`held for the ${mode}: one row, released, goes on`, async () => {
    const w = world(mode);
    const first = await w.run();
    assert.equal(first.code, 'held');
    w.rebuild();
    const again = await w.run();
    assert.equal(again.code, 'held');
    assert.equal(w.read().contactTalks.length, 1, 'no second round');
    assert.equal(again.held.length, 1);
    w.seat.answers = true;
    await w.release(again.held[0].matter);
    assert.deepEqual(await w.run(), { ok: true });
    assert.deepEqual((w.read().approvals ?? [])
      .filter((r) => r.kind === 'held'), []);
    assert.deepEqual(w.read().contactTalks.map((t) => t.state),
      ['confirmed']);
  });
}

test('a silent seat: the row comes back by the clock', async () => {
  const w = world('silent');
  const first = await w.run();
  assert.equal(first.held[0].clock, true);
  w.seat.answers = true;
  await releaseRow(w.file, 'J-1', { matter: first.held[0].matter,
    words: 'The clock asks again.', by: 'operations-manager', clock: true });
  assert.deepEqual(await w.run(), { ok: true });
  assert.deepEqual(w.read().contactTalks.map((t) => t.state), ['confirmed']);
});
