// Takes of the generated film (parity T20): a shot that fails its
// measures is made again once, by the ladder; both takes are kept; the
// cost of both is counted; a second failure is never retried. Fake
// doors; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { filmRefusal } from './lib/social-genfilm-plan.mjs';
import { shotFlaws, takesFaults, takesText, FIXES }
  from './lib/social-genfilm-takes.mjs';
import { faceGate, faceRef } from './lib/social-genfilm-face.mjs';
import { sceneFaults } from './lib/social-people.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gft-'));
const names = (log) => log.map((l) => l.name);
const ladder = (takes) => ({ step: takes.length === 1
  ? 'rewrite-one-thing' : 'stop-and-ask' });

/** Fake doors whose probe reports the seconds of the last shot made,
 * and whose face measure fails for the takes named in `bad`. */
function ports(log, bad = []) {
  const p = fakePorts(log);
  let secs = 4; let n = 0;
  return { ...p, ladder,
    shot: async (a) => { secs = a.seconds; n += 1; return p.shot(a); },
    probe: async () => ({ lengthMs: secs * 1000, frames: 100,
      width: 1080, height: 1920 }),
    face: async () => ({ verdict: bad.includes(n) ? 'fail' : 'pass' }) };
}
const RETRY = { ...SPOKEN, retry: true };
const make = (film, d, dir = tmp()) => makeGenFilm({ w: { film },
  plate: Buffer.from('plate'), id: 'p2', dir, d }).then((r) => [r, dir]);

test('retry is true or false', () => {
  assert.deepEqual(filmRefusal(RETRY), []);
  assert.match(filmRefusal({ ...SPOKEN, retry: 'yes' }).join(), /retry is/);
  assert.deepEqual(takesFaults({ retry: false }), []);
});
test('the words added by a retake pass the scene bans', () => {
  for (const w of Object.values(FIXES)) {
    assert.deepEqual(sceneFaults(w), [], w);
  }
});
test('the flaws come from the measures; a measure not run is none', () => {
  const ok = { lengthMs: 4000, frames: 90 };
  assert.deepEqual(shotFlaws({ seconds: 4, probe: ok }), []);
  assert.deepEqual(shotFlaws({ seconds: 4, probe: { ...ok,
    lengthMs: 9000 } }), ['length']);
  assert.deepEqual(shotFlaws({ seconds: 4, probe: { ...ok, frames: 0 },
    face: { verdict: 'fail' }, sync: { verdict: 'fail' } }),
  ['empty', 'face', 'mouth']);
  assert.deepEqual(shotFlaws({ seconds: 4, probe: ok, face: { verdict:
    'not run' }, sync: { verdict: 'not run' } }), []);
  assert.deepEqual(shotFlaws({ seconds: 4, probe: { verdict:
    'not run' } }), []);
});
test('a shot that passes is made once', async () => {
  const log = [];
  const [r] = await make(RETRY, ports(log));
  assert.equal(log.filter((l) => l.name === 'shot').length, 2);
  assert.equal(r.shots[0].takes.length, 1);
  assert.equal(r.more, undefined);
});
test('a failing shot is made again once with one thing changed, both '
  + 'takes are kept and the cost of both is counted', async () => {
  const log = []; const d = ports(log, [1]);
  const [r, dir] = await make(RETRY, d);
  const shots = log.filter((l) => l.name === 'shot').map((l) => l.arg);
  assert.equal(shots.length, 3);
  assert.equal(shots[1].fn, shots[0].fn);
  assert.ok(shots[1].prompt.includes(FIXES.face));
  assert.ok(!shots[0].prompt.includes(FIXES.face));
  assert.deepEqual(r.shots[0].takes.map((t) => [t.attempt, t.kept,
    t.flaws]), [[1, false, ['face']], [2, true, []]]);
  assert.ok(r.shots[0].costUsd > 2 * 0.05 * 4 - 1e-9);
  assert.deepEqual(r.more, ['p2-s1-take1.mp4', 'p2-s1-take2.mp4']);
  for (const f of r.more) assert.ok(fs.existsSync(path.join(dir, f)));
  assert.ok(r.spendUsd > 0.4 + 0.15);
  assert.match(takesText(r.shots), /s1 made twice \(face\), take 2 kept/);
});
test('5as replaces "recorded only": a face that fails twice holds the '
  + 'film, with the reason and no third take', async () => {
  const log = [];
  const [r] = await make(RETRY, ports(log, [1, 2, 3]));
  assert.match(r.error, /film held: shot s1: the face does not match/);
  assert.equal(log.filter((l) => l.name === 'shot').length, 2);
  assert.equal(log.filter((l) => l.name === 'join').length, 0);
});
test('5as replaces "no retry, no measure": a face that fails is taken '
  + 'again before the next shot is paid', async () => {
  const log = [];
  const [r, dir] = await make(SPOKEN, ports(log, [1]));
  assert.equal(r.error, undefined, r.error);
  const shots = log.filter((l) => l.name === 'shot').map((l) => l.arg);
  assert.equal(shots.length, 3);
  assert.equal(shots[1].shot, 's1');
  assert.ok(shots[1].prompt.includes(FIXES.face));
  assert.deepEqual(r.shots[0].takes.map((t) => [t.attempt, t.kept]),
    [[1, false], [2, true]]);
  assert.ok(r.shots[0].costUsd > 0.3);
  assert.ok(fs.existsSync(path.join(dir, 'p2-s1-take1.mp4')));
});
test('5as: a face that fails twice without `retry` holds the film before '
  + 'the next shot is paid', async () => {
  const log = [];
  const [r] = await make(SPOKEN, ports(log, [1, 2]));
  assert.match(r.error, /on the second take too \(LEDGER 5as\)/);
  assert.deepEqual(log.filter((l) => l.name === 'shot').map((l) =>
    l.arg.shot), ['s1', 's1']);
  assert.equal(r.shots, undefined);
});
test('5as: no second take past the film\'s approved cost', async () => {
  const log = [];
  const p = ports(log, [1]);
  const [r] = await make(SPOKEN, { ...p, shot: async (a) => ({
    ...await p.shot(a), costUsd: 100 }) });
  assert.match(r.error, /would pass the film's approved cost/);
  assert.equal(log.filter((l) => l.name === 'shot').length, 1);
});
test('5as: a face that cannot be measured never passes', async () => {
  const log = [];
  const [r] = await make(SPOKEN, { ...ports(log), face: async () => {
    throw new Error('no measure library');
  } });
  assert.match(r.error, /could not be measured: no measure library/);
});
test('when the ladder says stop, the shot is not made again, and a '
  + 'failed face holds the film (5as)', async () => {
  const log = [];
  const d = { ...ports(log, [1]), ladder: () => ({ step:
    'stop-and-ask' }) };
  const [r] = await make(RETRY, d);
  assert.equal(log.filter((l) => l.name === 'shot').length, 1);
  assert.match(r.error, /after 1 take/);
});
test('a shot with a take that fails and the order of calls: the retake '
  + 'comes before the next shot starts from the last frame', async () => {
  const log = [];
  await make(RETRY, ports(log, [1]));
  const n = names(log);
  assert.ok(n.lastIndexOf('shot', n.indexOf('lastFrame')) > 0);
  assert.equal(n.slice(n.indexOf('shot'), n.indexOf('lastFrame'))
    .filter((x) => x === 'shot').length, 2);
});
// 5as for shots with no speech: the person against the cast sheet
test('5as: a silent shot with one person is compared with the cast sheet',
  () => {
    const dir = tmp();
    fs.writeFileSync(path.join(dir, 'baker.png'), 'sheet');
    const one = { spoken: false, bound: { sheets: ['baker.png'] } };
    assert.equal(String(faceRef({ s: one, dir })), 'sheet');
    assert.equal(faceRef({ s: { bound: { sheets: [] } }, dir }), undefined);
  });
test('5as: a silent shot showing another face is taken again, then held; '
  + 'a hidden face is not called another person', async () => {
  const dir = tmp();
  const file = path.join(dir, 'p2-s2.mp4');
  fs.writeFileSync(file, 'one');
  const call = (verdict) => faceGate({ s: { id: 's2', scene: 'x' }, file,
    got: { costUsd: 1 }, ref: Buffer.from('sheet'), spent: 0, approved: 9,
    make: async () => ({ bytes: Buffer.from('two'), costUsd: 1 }),
    d: { face: async () => ({ verdict }) } });
  await assert.rejects(call('fail'), /shot s2: the face does not match/);
  const hidden = await call('held for machine check');
  assert.equal(hidden.took, undefined);
});

test('5as: a silent shot with two people is compared face by face, and a '
  + 'wrong or unjudged face holds it', async () => {
  const dir = tmp();
  const two = { spoken: false, bound: { sheets: ['a.png', 'b.png'] } };
  const ref = faceRef({ s: two, dir });
  assert.deepEqual(ref, ['a.png', 'b.png'].map((f) => path.join(dir, f)));
  const file = path.join(dir, 'p2-s2.mp4');
  const gate = (faceCast) => {
    fs.writeFileSync(file, 'one');
    return faceGate({ s: { id: 's2', scene: 'x' }, file, ref,
      got: { costUsd: 1 }, spent: 0, approved: 9, d: { faceCast },
      make: async () => ({ bytes: Buffer.from('two'), costUsd: 1 }) });
  };
  assert.equal((await gate(async () => ({ verdict: 'pass' }))).took,
    undefined);
  await assert.rejects(gate(async () => ({ verdict: 'fail',
    reason: 'b.png' })), /does not match its cast sheet: b.png/);
  await assert.rejects(gate(async () => ({
    verdict: 'held for machine check', reason: 'b.png seen once' })),
  /could not be judged: b.png seen once/);
  await assert.rejects(gate(undefined), /cannot compare several faces/);
});
