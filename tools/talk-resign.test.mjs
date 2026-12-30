// A ruled document filed again as a new round (LEDGER 5dp) is signed by its
// seat through the real signing step, once; then nothing holds the order.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { signConcept } from './lib/concept-sign.mjs';
import { handOverProblems } from './lib/hand-over.mjs';
import { judgeStep } from './lib/picture-judge.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';
import { withBasis } from './lib/judge-basis-testkit.mjs';

const { filed } = await import('./visual-flow.mjs');
const { doneProblems } = await import('./lib/step-loop.mjs');
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
// the step's own record gate and filing; the chain of earlier signatures,
// which this order does not hold, is not asked
const flow = { main: async ([, file, recFile]) => {
  const rec = read(recFile);
  const bad = doneProblems(rec);
  if (bad.length) return void console.log(`REFUSED ${bad.join('; ')}`);
  fs.writeFileSync(file, JSON.stringify(filed(read(file), rec)));
} };
const put = (name, value) => {
  const at = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'resign-')),
    name);
  fs.writeFileSync(at, value);
  return at;
};
process.env.MF_JUDGING_HOLD_FILE = put('hold.json',
  JSON.stringify({ held: false, needs: [] }));
delete process.env.MF_JUDGED_RUNS_FILE;

/** An order whose `step` round 1 is signed and round 2 reworked. */
function reworked(step) {
  const png = put('a.png', 'one');
  const made = { artifact: step, role: 'graphic-designer', kind: 'make',
    round: 1, files: [png], findings: 0, points: [], returns: 0,
    decidedBy: null, done: true, orderFileVersion: 1 };
  const signed = directorSignOff({}, { ...made, role: 'creative-director' },
    { version: 1, model: 'stand-in' });
  const second = { ...made, round: 2, files: [put('a.r2.png', 'two')],
    reworked: 'hand-over/x' };
  const intake = { kind: 'stand-in', file: put('brief.md', '# Brief') };
  const order = { client: 'c', intake, orderVersion: 1,
    records: [made, signed, second], signed: ['website-concept', step] };
  // a picture step is judged by the signed concept and the brief
  const file = put('order.json', JSON.stringify(step === 'website-concept'
    ? order : withBasis(path.dirname(png), order)));
  fs.mkdirSync(path.join(path.dirname(file), 'docs'));
  return { file, order: () => JSON.parse(fs.readFileSync(file, 'utf8')) };
}

for (const step of ['website-design', 'website-visuals']) {
  test(`${step}: round 2 is read and signed once, then it goes on`,
    async () => {
      const { file, order } = reworked(step);
      let reads = 0;
      const ask = async () => {
        reads += 1;
        return { text: 'VERDICT: approved', model: 'claude-opus-5-6' };
      };
      const run = () => judgeStep({ file, step, flow, jobNumber: 'J1',
        deps: { ask, loopCfg: { reviewHold: { held: false } } } });
      assert.match(handOverProblems(order()).join(' '), /v2 awaits sign-off/);
      const first = await run();
      assert.equal(first.ok, true, first.message);
      assert.equal(reads, 1);
      const signs = () => order().records.filter((r) => r.kind === 'sign-off'
        && r.artifact === step);
      assert.deepEqual(signs().map((r) => r.round), [1, 2]);
      assert.doesNotMatch(handOverProblems(order()).join(' '),
        /awaits sign-off/);
      assert.deepEqual(await run(), { ok: true });
      assert.equal(reads, 1);
      assert.equal(signs().length, 2);
      assert.equal(order().signed.filter((a) => a === step).length, 1);
    });
}

test('website-concept: a reworked round nobody read is never called signed',
  async () => {
    const { file } = reworked('website-concept');
    const got = await signConcept({ file, flow });
    assert.equal(got.ok, false);
    assert.match(got.message, /creative director's approved review/);
  });
