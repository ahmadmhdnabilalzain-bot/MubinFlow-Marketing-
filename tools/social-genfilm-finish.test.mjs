// The finish of the generated film (parity T22 T23 T24): shots brought
// to the look of the first by a measured match, the loudness of the join
// measured and set to the reel's range, an optional music bed. The real
// edit-package doors run on real lavfi shots under tsx; the logic is
// also run with fake doors. No fal call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { filmRefusal } from './lib/social-genfilm-plan.mjs';
import { finishText, scoreFaults, MATCH_WITHIN, LOUD }
  from './lib/social-genfilm-finish.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-genfilm-finish-cases.mjs'], { cwd: root,
  encoding: 'utf8', maxBuffer: 1 << 24 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gff-'));
const SILENT = { shots: [{ scene: 'a tray', seconds: 3 },
  { scene: 'loaves', seconds: 3 }] };

test('the real cases ran', () => { assert.equal(r.status, 0, r.stderr); });
test('two shots of different grade end within the named distance, on '
  + 'real clips', () => {
  assert.equal(got.error, undefined);
  const g = got.grade[0];
  assert.equal(g.id, 's2');
  assert.equal(g.applied, true);
  assert.ok(g.before.mean > 20, `before ${g.before.mean}`);
  assert.ok(g.after.mean <= MATCH_WITHIN.mean, `after ${g.after.mean}`);
  assert.ok(g.after.spread <= MATCH_WITHIN.spread);
  assert.ok(got.files.includes('p1-s2-raw.mp4'));
});
test('the loudness of the join lands in the reel range, measured '
  + 'before and after', () => {
  const l = got.loudness;
  assert.equal(l.normalised, true);
  assert.ok(Math.abs(l.before.lufs - LOUD.targetLufs) > LOUD.toleranceLu);
  assert.ok(Math.abs(l.after.lufs - LOUD.targetLufs) <= LOUD.toleranceLu,
    `after ${l.after.lufs}`);
  assert.ok(l.after.truePeakDb <= LOUD.maxTruePeakDb);
  assert.equal(got.probe.width, 1080);
});
test('a music bed is made, laid and its cost counted', () => {
  assert.equal(got.scoreError, undefined);
  assert.equal(got.score.verdict, 'laid');
  assert.ok(got.spend > 0.3 && got.score.costUsd === 0.0025);
});

test('score is { prompt } with the scene bans', () => {
  assert.deepEqual(filmRefusal({ ...SILENT, score: { prompt: 'Calm oud' } }),
    []);
  assert.match(scoreFaults({ score: 'oud' }).join(), /score is \{ prompt/);
  assert.deepEqual(scoreFaults({ score: { prompt: 'Calm oud, soft. '
    .repeat(30) } }), []);
  assert.match(scoreFaults({ score: { prompt: ' ' } }).join(), /score is/);
  assert.match(scoreFaults({ score: { prompt: 'a song by Sheikh '
    + 'Hamdan' } }).join(), /real person/);
  assert.match(filmRefusal({ ...SILENT, score: {} }).join(), /score is/);
});
function finishDoors(log) {
  return { ...fakePorts(log), distance: (a, b) => ({ mean: Math.abs(
    a.m - b.m), spread: 0 }),
  shotLook: async (f) => { log.push({ name: 'look' }); return {
    m: f.includes('-s2') ? 80 : 10 }; },
  matchGrade: () => ({ g: 1 }),
  applyGrade: async (_f, _g, out) => { log.push({ name: 'applyGrade' });
    fs.writeFileSync(out, 'graded'); },
  loudness: async () => { log.push({ name: 'loudness' }); return {
    integratedLufs: -25, truePeakDb: -3 }; },
  normalise: async () => { log.push({ name: 'normalise' }); } };
}
test('the match is made before the join and the loudness after it',
  async () => {
    const log = []; const dir = tmp();
    const x = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
      'p'), id: 'p3', dir, d: finishDoors(log) });
    const n = log.map((l) => l.name);
    assert.ok(n.indexOf('applyGrade') < n.indexOf('join'));
    assert.ok(n.indexOf('normalise') > n.indexOf('join'));
    assert.equal(x.finish.grade[0].applied, true);
    assert.equal(x.finish.loudness.normalised, true);
    assert.equal(fs.readFileSync(path.join(dir, 'p3-s2.mp4'), 'utf8'),
      'graded');
    assert.match(finishText(x.finish), /s2 brought to the first shot/);
  });
test('a film left over the true-peak limit is not called normalised',
  async () => {
    const log = [];
    let measured = 0;
    const d = { ...finishDoors(log), loudness: async () => {
      measured += 1; return measured === 1 ? { integratedLufs: -25,
        truePeakDb: -3 } : { integratedLufs: -14, truePeakDb: -0.4 }; } };
    const x = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
      'p'), id: 'p3', dir: tmp(), d });
    assert.equal(x.finish.loudness.normalised, false);
    assert.match(x.finish.loudness.reason, /over the -1 limit/);
    assert.equal(finishText(x.finish).includes('Loudness set'), false);
  });
test('a film at or under the limit is normalised',
  async () => {
    let measured = 0;
    const d = { ...finishDoors([]), loudness: async () => {
      measured += 1; return measured === 1 ? { integratedLufs: -25,
        truePeakDb: -3 } : { integratedLufs: -14, truePeakDb: -1 }; } };
    const x = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
      'p'), id: 'p3', dir: tmp(), d });
    assert.equal(x.finish.loudness.normalised, true);
  });
test('shots already near are left; a film in range is not touched',
  async () => {
    const log = [];
    const d = { ...finishDoors(log), shotLook: async () => ({ m: 10 }),
      loudness: async () => ({ integratedLufs: -14.5, truePeakDb: -2 }) };
    const x = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
      'p'), id: 'p3', dir: tmp(), d });
    assert.equal(x.finish.grade[0].applied, false);
    assert.equal(x.finish.loudness.normalised, false);
    assert.ok(!log.some((l) => /applyGrade|normalise/.test(l.name)));
  });
test('a measure that cannot run says so and the film is kept',
  async () => {
    const d = { ...finishDoors([]), shotLook: async () => {
      throw new Error('no frames'); } };
    const x = await makeGenFilm({ w: { film: SILENT }, plate: Buffer.from(
      'p'), id: 'p3', dir: tmp(), d });
    assert.equal(x.error, undefined);
    assert.equal(x.finish.grade[0].verdict, 'not run');
  });
test('a host with no finish doors makes the film as before', async () => {
  const x = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'p'), id: 'p3', dir: tmp(), d: fakePorts([]) });
  assert.equal(x.finish, undefined);
});
