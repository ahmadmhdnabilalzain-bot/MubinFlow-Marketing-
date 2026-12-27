// The records that say what was already bought or used: unreadable, the
// step stops before it asks or claims anything.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claimRelease, releasesOf } from './lib/picture-identity.mjs';
import { ruledRefusals } from './lib/people-takes.mjs';
import { castFor } from './lib/cast-of.mjs';
import { castOf } from './lib/social-genfilm.mjs';
import { script } from './lib/website-motion-film.mjs';
import { studiesFor, TAKEN_DOC } from './lib/studies-choice.mjs';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'kpr-'));
const loop = (file) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.rmSync(file, { force: true });
  fs.symlinkSync(file, file);
  return file;
};
const named = /unreadable: the /;

test('the used releases unreadable: none is claimed again', () => {
  const dir = tmp();
  loop(path.join(dir, 'people', 'spent.json'));
  assert.throws(() => claimRelease(dir, 't', 's'), named);
  loop(path.join(dir, 'people', 'releases.json'));
  assert.throws(() => releasesOf(dir, 't'), named);
});

test('the refused takes unreadable: never read as none', () => {
  const dir = tmp();
  loop(path.join(dir, 'people', 'ruled.json'));
  assert.throws(() => ruledRefusals(dir, 't'), named);
});

/** `run(dir, bought)` once; then each file it kept is made unreadable. */
async function once(run) {
  const dir = tmp();
  let buys = 0;
  const go = async () => run(dir, () => { buys += 1; });
  await go();
  assert.equal(buys, 1);
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    const file = path.join(dir, String(f));
    if (fs.statSync(file).isFile()) loop(file);
  }
  await assert.rejects(go, named);
  assert.equal(buys, 1);
}

test('the cast asked about unreadable: not asked again', () => once(
  (dir, bought) => castFor({ character: 'a baker', scene: 'a shop',
    fields: {}, context: '', dir, ask: async () => { bought();
      return { text: '{"sex":"man","age":30,"dress":"apron"}' }; } })));

test('the cast voice unreadable: not cast again', () => once(
  (dir, bought) => castOf({ film: {}, list: {}, id: 'p1', dir,
    d: { castVoice: async () => { bought(); return { voiceId: 'v' }; } } })));

test('the film script unreadable: not written again', () => once(
  (dir, bought) => script({ dir, id: 'f', concept: {},
    ask: async () => { bought(); return { text: '{"a":1}' }; } })));

test('the studies taken unreadable: no study is chosen', async () => {
  const dir = tmp();
  loop(path.join(dir, TAKEN_DOC));
  await assert.rejects(studiesFor({ file: path.join(dir, 'order.json'),
    order: {} }, { live: true }, 'design'), named);
});

test('the card set on file unreadable: no seat is asked', async () => {
  const file = cardOrder({ jobNumber: 'job-1' });
  const { deps, calls } = standInDeps(file);
  loop(path.join(path.dirname(file), 'docs', 'concept-cards.json'));
  await assert.rejects(runCardStep('concept-cards', { file, deps,
    jobNumber: 'job-1' }), named);
  assert.deepEqual(calls, []);
});
