// Runs the real build-match step for the build-compare channel: the seat
// compares the builder's page, a repair answers, the next look confirms.
import 'tsx';
import assert from 'node:assert/strict';
import { counted } from './calls.mjs';
import '../lib/open-hold-for-tests.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildMatchStep } from '../lib/build-match-step.mjs';
import { fileSha } from '../lib/build-folder.mjs';
import { buildMatchProblems } from '../lib/build-match.mjs';
import { config } from '../lib/gen-loop-testkit.mjs';
import { modelOfAgent } from '../lib/seat-model.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { onFile, shown } from '../lib/words-testkit.mjs';
import { SAME, step as told, walking } from './plant.mjs';
import walked from './build-compare-walk.mjs';

const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-match-'));
  const picture = put(path.join(dir, 'preview.png'), 'approved');
  put(path.join(dir, 'build', 'index.html'), '<h1>build 1</h1>');
  const file = put(path.join(dir, 'order.json'), JSON.stringify({
    orderId: 'o-1', client: 'demo', records: [{ artifact: 'website-build',
      buildDir: 'build', finished: 'a' }, onFile(dir)],
    keptPreviews: [{ concept: 'c-1',
      image: picture, sha256: fileSha(picture) }] }));
  return { dir, file };
}

const said = (q, verdict) => {
  if (q.step !== 'talk') {
    return JSON.stringify({ verdict, note: 'the headline differs' });
  }
  // nothing said of a ruled build: silence buys no second
  if (q.task.includes('Having seen the changed build')) return '';
  if (q.task.includes('"stands"')) {
    return ruled('The page stays held.', false);
  }
  return q.task.includes('this ruling') ? had('I have the ruling.')
    : 'Understood: the page stays held.';
};
const seat = (verdict) => async (q) => ({
  model: modelOfAgent('creative-director'),
  costUsd: 0, text: said(q, verdict) });

function step(w, verdict, maker) {
  let n = 1;
  const built = async () => {
    n += 1;
    put(path.join(w.dir, 'build', 'index.html'), `<h1>build ${n}</h1>`);
    return { records: [{ artifact: 'website-build', buildDir: 'build',
      finished: `r${n}` }], doc: { envelope: { version: 1 }, body: {} } };
  };
  const flow = { main: async ([, file, rec]) => {
    const o = read(file);
    fs.writeFileSync(file, JSON.stringify({ ...o,
      records: [...o.records, read(rec)] }));
  } };
  return buildMatchStep({ file: w.file, jobNumber: 'J1', flow,
    maker: counted(maker ?? built),
    deps: { ask: counted(seat(verdict)), jobsRoot: w.dir,
      loop: config(false), seen: shown, capture: (from, to) => {
        put(to, `shot of ${fs.readFileSync(path.join(from,
          'index.html'))}`);
      } } });
}

export default async function probe() {
  if (walking()) return walked(told, SAME);
  const held = world();
  await step(held, 'differs', async () => ({ ok: false,
    code: 'not-connected', message: 'no key' }));
  const good = world();
  await step(good, 'match');
  const never = world();
  // the next step refuses, buys no build and files no second row
  const none = () => assert.fail('no build is left to buy');
  assert.equal((await told(() => step(never, 'differs'), (r) => (r.ok ? ''
    : buildMatchProblems(read(never.file), 1, never.file).join('; ')),
  () => step(never, 'differs', none))).ok, false);
  assert.deepEqual(read(never.file).approvals.filter((r) => r.kind === 'held')
    .map((r) => r.to), ['account-manager']);
  return { block: buildMatchProblems(read(held.file), 1, held.file),
    confirmed: read(good.file).talks[0], third: read(never.file).talks[0] };
}
