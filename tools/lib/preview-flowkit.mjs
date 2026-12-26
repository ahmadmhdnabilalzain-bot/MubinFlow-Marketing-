// Kit for the tests that need a concept preview on the order (LEDGER
// 4qf): `make concept-preview` run through the real command, with the
// one-concept writer, image and judge replaced by a fake that answers
// from a table. Nothing is paid and no image is made.
import fs from 'node:fs';
import path from 'node:path';
import { recordMade } from './picture-record.mjs';
import os from 'node:os';
import {
  good, keptOf, make, prepare, run, versioned,
} from './concept-flow-kit.mjs';
import { makerSession, scriptedAsk } from './concept-testkit.mjs';
import { inOrder } from './make-testkit.mjs';
import { PNG } from './preview-testkit.mjs';
import assert from 'node:assert/strict';
import { SONNET }
  from './claude-pair.mjs';

/** A previewOne that answers `outcomes[concept id]` ('passed' by
 * default), with the paths a real run records. */
export const fakeOne = (outcomes = {}) => async (c, i) => {
  const outcome = outcomes[c.id] ?? 'passed';
  const at = `docs/concept-preview/${c.id}`;
  const passed = outcome === 'passed';
  const dir = path.join(i.docs, 'concept-preview', c.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'prompt.txt'), '=== round 1, attempt 1 '
    + `===\nThe page of ${c.id}.\n`);
  if (passed) {
    fs.writeFileSync(path.join(dir, 'preview.png'), `stand-in ${c.id}`);
    recordMade(path.join(dir, 'preview.png'), { model: 'stand-in seat' });
  }
  return { concept: c.id, headline: c.headline,
    ...(passed ? { image: `${at}/preview.png` } : {}),
    prompt: `${at}/prompt.txt`, verdict: `${at}/verdict.json`,
    outcome: passed ? 'passed' : 'held',
    reasons: passed ? [] : ['it fell short of the reference list on type '
      + '(ours 3, the floor 5)'], rounds: 1, costUsd: 0.1 };
};

/** `make concept-preview` on a prepared order, through the real command. */
export const previewed = (w, outcomes, deps = {}) => run('make', w.file,
  'concept-preview', { ...w.o, model: SONNET },
  { previewOne: fakeOne(outcomes), wordmark: '/x/wordmark.png', ...deps });

/** An order with the concepts filed, the screens and the wordmark on
 * disk: { w, ids, shots, wordmark }. */
export async function filed(name) {
  const w = await prepare(name);
  const kept = await keptOf();
  const ids = kept.filter((c) => c.status === 'approved').map((c) => c.id);
  const made = await make(w, {}, inOrder(makerSession(versioned(good(w,
    kept)))), scriptedAsk().ask);
  assert.equal(made.code, 0, made.out);
  const shots = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
  for (const n of [1, 2, 3, 4, 5]) {
    fs.writeFileSync(path.join(shots, `screen-${n}.png`), PNG);
  }
  const wordmark = path.join(shots, 'wordmark.png');
  fs.writeFileSync(wordmark, PNG);
  return { w, ids, shots, wordmark, kept };
}
