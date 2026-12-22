// The creative director's judge of a picture step (LEDGER 4ld, 4kp):
// refused under the owner's judging hold (4oj), signed only after an
// approved review of that same version, never by the client. The hold
// is the real one, untouched; verdicts are stand-ins at function level.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgingHeld } from './lib/judging-hold.mjs';
import {
  approvedFor, judgeStep, signRecord, versionOf, withApproval,
} from './lib/picture-judge.mjs';
import { approvalProblems, selfSignProblems } from './lib/step-loop.mjs';
import { needsOf, refusals } from './visual-flow.mjs';

const STEP = 'website-visuals';
function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-'));
  const png = path.join(dir, 'a.png');
  fs.writeFileSync(png, 'one');
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', round: 1, files: [png], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, orderFileVersion: 1 };
  const o = { client: 'c', orderVersion: 1, records: [made],
    signed: ['website-concept', 'website-concept-pictures'] };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(o));
  return { file, o, made, png };
}

test('under the hold: it waits, asks no model and signs nothing',
  async () => {
    assert.equal(judgingHeld(), true);
    const { file } = order();
    let asked = 0;
    const flow = { main: async () => { throw new Error('not reached'); } };
    const r = await judgeStep({ file, step: STEP, flow,
      deps: { ask: async () => { asked++; } } });
    assert.equal(r.ok, false);
    assert.equal(r.code, 'not-connected');
    assert.match(r.message, /website-visuals: waits .*held by the owner/);
    assert.equal(asked, 0);
    assert.equal(JSON.parse(fs.readFileSync(file)).signed.includes(STEP),
      false);
  });

test('a signed step is left as it is', async () => {
  const { file, o } = order();
  fs.writeFileSync(file, JSON.stringify({ ...o,
    signed: [...o.signed, STEP] }));
  assert.deepEqual(await judgeStep({ file, step: STEP }), { ok: true });
});

test('only an approved review of the same version counts', () => {
  const { made, png } = order();
  const v = versionOf(made);
  const review = `VERDICT: approved\nVersion: ${v}\n`;
  assert.equal(approvedFor(review, v), true);
  assert.equal(approvedFor(`VERDICT: changes-asked\nVersion: ${v}\n`, v),
    false);
  assert.equal(approvedFor('VERDICT: approved\n', v), false);
  fs.writeFileSync(png, 'two');
  assert.equal(approvedFor(review, versionOf(made)), false);
});

test('the signature is the director\'s: never the maker or the client',
  () => {
    const { o, made } = order();
    const rec = signRecord(o, made, { model: 'claude-opus-4-1',
      reviewFile: '/nowhere' });
    assert.equal(rec.role, 'creative-director');
    assert.equal(rec.kind, 'sign-off');
    assert.equal(rec.typed, undefined);
    assert.equal(rec.reviewFile, '/nowhere');
    assert.deepEqual(approvalProblems(rec), []);
    assert.deepEqual(selfSignProblems(rec, 'generation-specialist'), []);
    const { needs, producer, row } = needsOf(STEP, o);
    // the flow refuses a signature with no approval filed, and takes
    // the judge's: the trail is filed with it
    const by = (x) => refusals(x, rec, undefined, needs, producer, row)
      .filter((w) => /approv|does not sign/.test(w));
    assert.match(by(o).join(), /no approval by creative-director/);
    assert.deepEqual(by(withApproval(o, STEP, '2026-12-22')), []);
  });
