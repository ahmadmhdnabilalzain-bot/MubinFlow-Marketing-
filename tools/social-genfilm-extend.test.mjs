// f-extend (LEDGER 4vy, row T08): a shot may continue the shot before
// through the model's extend-video instead of starting from its last
// frame. The call differs, the source is priced, the film stays within
// its cap, and what the model returns is measured before the join.
// Fake doors; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { filmRefusal, planShots, priceOf, LIMITS }
  from './lib/social-genfilm-plan.mjs';
import { ANCHOR, sourceSeconds } from './lib/social-genfilm-extend.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfe-'));
const mk = (extra = {}) => ({ shots: [{ scene: 'A tray of loaves slides '
  + 'onto the marble in window light', seconds: 4 }, { scene: 'The tray '
  + 'settles and steam rises', seconds: 3, ...extra }] });
const bad = (f) => filmRefusal(f).join(' | ');
const doors = (log) => log.filter((l) => l.name === 'shot')
  .map((l) => l.arg);
/** A length door: the extended shot is `ext` seconds, the rest `own`. */
const lengths = (ext, own = (f) => (f.endsWith('s1.mp4') ? 4 : 3)) =>
  async (f) => (f.endsWith('s2.mp4') ? ext : own(f));

test('an extending shot is planned as extend-video, not as a shot from '
  + 'the last frame', () => {
  const a = planShots(mk({ extends: true })).shots[1];
  const b = planShots(mk()).shots[1];
  assert.deepEqual([a.fn, a.start, a.extends], ['extend-video', 'extend',
    true]);
  assert.deepEqual([b.fn, b.start, b.extends], ['image-to-video',
    'last-frame', undefined]);
  assert.deepEqual(filmRefusal(mk({ extends: true })), []);
});
test('the model bills the source too: the price counts it', () => {
  const plain = priceOf(planShots(mk()));
  const ext = priceOf(planShots(mk({ extends: true })));
  assert.equal(ext - plain, 4 * 100_000);
  assert.equal(sourceSeconds(planShots(mk())), 0);
  assert.equal(sourceSeconds(planShots({ shots: [{ scene: 'a', seconds: 3 },
    { scene: 'b', seconds: 2, extends: true }, { scene: 'c', seconds: 2,
      extends: true }] })), 3 + 5);
});
test('what an extension cannot do is refused in words, free', () => {
  assert.match(bad(mk({ extends: 'yes' })), /extends is true or left out/);
  assert.match(bad({ shots: [{ scene: 'a tray', seconds: 3,
    extends: true }] }), /first shot has no shot before it/);
  assert.match(bad({ ...SPOKEN, shots: [SPOKEN.shots[0], { ...SPOKEN
    .shots[0], scene: 'b', extends: true }] }), /one spoken line/);
  assert.match(bad({ ...SPOKEN, shots: [{ scene: 'a', seconds: 3 },
    { scene: 'b', seconds: 3, line: 'ok', extends: true }] }),
  /a spoken shot .* cannot extend/);
  assert.match(bad(mk({ extends: true, endsOn: 'plate' })),
    /no tagged pictures and no end frame/);
  assert.match(bad({ ...SPOKEN, place: 'the counter', shots: [SPOKEN
    .shots[1], { scene: 'b', seconds: 3, extends: true, with: ['place'] }] }),
  /no tagged pictures and no end frame/);
});
test('the new seconds count against the cap: an extension buys no '
  + 'extra length', () => {
  const run = (n, secs) => ({ shots: Array.from({ length: n }, (_x, i) =>
    ({ scene: `s${i}`, seconds: secs, ...(i ? { extends: true } : {}) })) });
  const over = run(8, 8);
  assert.match(bad(over), /64 s at the longest; 60 s is the limit/);
  assert.equal(LIMITS.totalSeconds, 60);
  assert.deepEqual(filmRefusal(run(7, 8)), []);
});

test('the door is called differently: the film before as the source, no '
  + 'start frame, and the shot before ends moving', async () => {
  const run = async (extra) => {
    const log = [];
    const r = await makeGenFilm({ w: { film: mk(extra) }, plate:
      Buffer.from('plate'), id: 'p1', dir: tmp(), d: { ...fakePorts(log),
        seconds: lengths(3) } });
    return { log, r };
  };
  const [plain] = [await run({})];
  const ext = await run({ extends: true });
  const [s1, s2] = doors(ext.log);
  const [, q2] = doors(plain.log);
  assert.equal(q2.fn, 'image-to-video');
  assert.ok(q2.start && !q2.source);
  assert.equal(s2.fn, 'extend-video');
  assert.equal(s2.start, undefined);
  assert.equal(String(s2.source), 'mp4:image-to-video');
  assert.equal(s2.sourceSeconds, 4);
  assert.equal(s2.seconds, 3);
  assert.ok(s1.prompt.includes(ANCHOR));
  assert.ok(!q2.prompt.includes('do not come to rest'));
  assert.match(s2.prompt, /Camera: the move of the shot before carries on/);
  assert.ok(!s2.prompt.includes(ANCHOR));
  assert.equal(ext.r.error, undefined);
  assert.deepEqual(ext.r.shots.map((s) => [s.fn, s.start, s.extends]), [
    ['image-to-video', 'plate', undefined],
    ['extend-video', 'extend', true]]);
});
test('a file that holds its source leaves the source out of the join, '
  + 'and the film stays within its cap', async () => {
  const log = []; const dir = tmp();
  const r = await makeGenFilm({ w: { film: mk({ extends: true }) },
    plate: Buffer.from('plate'), id: 'p2', dir, d: { ...fakePorts(log),
      seconds: lengths(7) } });
  const join = log.find((l) => l.name === 'join').files;
  assert.deepEqual(join.map((f) => path.basename(f)), ['p2-s2.mp4']);
  assert.equal(r.shots[1].holdsSource, true);
  assert.deepEqual(r.extension, { shots: ['s2'], capSeconds: 60,
    lengthMs: 7000, withinCap: true, absorbed: ['s1'] });
});
test('a file that is the new seconds only is joined after its source',
  async () => {
    const log = [];
    const r = await makeGenFilm({ w: { film: mk({ extends: true }) },
      plate: Buffer.from('plate'), id: 'p3', dir: tmp(), d: {
        ...fakePorts(log), seconds: lengths(3) } });
    const join = log.find((l) => l.name === 'join').files;
    assert.deepEqual(join.map((f) => path.basename(f)), ['p3-s1.mp4',
      'p3-s2.mp4']);
    assert.equal(r.shots[1].holdsSource, false);
    assert.deepEqual(r.extension.absorbed, []);
  });
test('a film measured over the cap says so; it is never hidden',
  async () => {
    const d = { ...fakePorts([]), seconds: lengths(3), probe: async () => ({
      lengthMs: 61_000, frames: 1830, width: 1080, height: 1920 }) };
    const r = await makeGenFilm({ w: { film: mk({ extends: true }) },
      plate: Buffer.from('plate'), id: 'p4', dir: tmp(), d });
    assert.equal(r.extension.withinCap, false);
    assert.equal(r.extension.lengthMs, 61_000);
  });
test('a film with no extension is made as it was, and has no extension '
  + 'record', async () => {
  const log = [];
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'plate'), id: 'p5', dir: tmp(), d: fakePorts(log) });
  assert.equal(r.extension, undefined);
  assert.deepEqual(log.map((l) => l.name), ['animatic', 'portrait',
    'faces', 'speech', 'seconds', 'shot', 'face', 'lastFrame', 'shot',
    'lastFrame',
    'join', 'probe', 'sync', 'face']);
  assert.ok(!doors(log)[0].prompt.includes(ANCHOR));
});
