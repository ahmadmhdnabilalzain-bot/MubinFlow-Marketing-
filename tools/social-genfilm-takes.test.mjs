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
test('never twice: a second failure is kept and recorded, not retried',
  async () => {
    const log = [];
    const [r] = await make(RETRY, ports(log, [1, 2]));
    assert.equal(log.filter((l) => l.name === 'shot').length, 3);
    assert.deepEqual(r.shots[0].takes.map((t) => t.flaws.length), [1, 1]);
    assert.equal(r.shots[0].takes[0].kept, true);
  });
test('without `retry` nothing is measured per shot and nothing is '
  + 'made again', async () => {
  const log = [];
  const [r] = await make(SPOKEN, ports(log, [1]));
  assert.equal(log.filter((l) => l.name === 'shot').length, 2);
  assert.equal(r.shots[0].takes, undefined);
});
test('when the ladder says stop, the shot is not made again', async () => {
  const log = [];
  const d = { ...ports(log, [1]), ladder: () => ({ step:
    'stop-and-ask' }) };
  const [r] = await make(RETRY, d);
  assert.equal(log.filter((l) => l.name === 'shot').length, 2);
  assert.equal(r.shots[0].takes[0].stopped, 'stop-and-ask');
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
