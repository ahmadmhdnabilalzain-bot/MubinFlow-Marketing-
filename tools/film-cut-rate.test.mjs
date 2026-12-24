// A made film is measured by the frame-rate check with the holds its
// shot list names, timed from the cut (the joined files), not the plan.
// Real small files, real ffmpeg; no paid call.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { cutHolds, keptFrames, rated } from './lib/film-cut-rate.mjs';
import { restyleFilm } from './lib/social-genfilm-restyle.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { standInPng } from './lib/social-pictures.mjs';
import { genFilmPorts } from './lib/social-genfilm-ports.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cut-rate-'));
const ff = (args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args]);
const write = (d, name, text) => {
  const f = path.join(d, name);
  fs.writeFileSync(f, text);
  return f;
};
/** `moving` seconds of movement, then `still` seconds of its last frame. */
function shot(name, moving, still = 0) {
  const out = path.join(dir, `${name}.mp4`);
  ff(['-f', 'lavfi', '-i', `testsrc2=size=320x240:rate=24:duration=${moving}`,
    '-vf', `tpad=stop_mode=clone:stop_duration=${still}`, '-pix_fmt',
    'yuv420p', out]);
  return out;
}
function joined(files) {
  const out = path.join(dir, 'joined.mp4');
  ff([...files.flatMap((f) => ['-i', f]), '-filter_complex',
    `concat=n=${files.length}:v=1:a=0`, '-pix_fmt', 'yuv420p', out]);
  return out;
}

const ports = await genFilmPorts({ job: 'INT-cut', dir, brief: {},
  jobsRoot: dir });
// planned at 4 s each; the cut is 2 s and 3 s
const files = [shot('s1', 2), shot('s2', 1, 2)];
const made = [{ id: 's1', seconds: 4 }, { id: 's2', seconds: 4 }];
const film = (hold) => ({ shots: [{ seconds: 4 },
  { seconds: 4, ...(hold ? { hold } : {}) }] });
const card = { name: 'end card', seconds: 2 };
const run = (f) => rated({ film: f, made, files, out: joined(files),
  d: ports });

test('the hold is timed from the cut, not from the plan', async () => {
  assert.deepEqual(await cutHolds({ film: film(card), made, files,
    d: ports }), [{ from: 3, to: 5, name: 'end card' }]);
});

test('a planned end card passes', async () => {
  const r = await run(film(card));
  assert.equal(r.frameRate.ok, true, r.frameRate.faults?.join('; '));
});

test('a freeze the shot list does not name is refused', async () => {
  await assert.rejects(run(film()), /freeze from/);
});

test('a shot taken into its extension keeps its place in the cut',
  async () => {
    const holds = await cutHolds({ film: { shots: [{ seconds: 1,
      hold: { name: 'a', seconds: 1 } }, { seconds: 1 }] }, made: [
      { id: 's1', seconds: 1, absorbed: true }, { id: 's2', seconds: 1 }],
    files: [files[0]], d: ports });
    assert.deepEqual(holds, [{ from: 0, to: 1, name: 'a' }]);
  });

test('the film road refuses a film the check refuses', async () => {
  const at = fs.mkdtempSync(path.join(dir, 'road-'));
  const seen = [];
  const d = { ...fakePorts(), rate: async (f, holds) => {
    seen.push(holds);
    return { ok: false, faults: ['freeze from 1 s to 3 s'] };
  } };
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: standInPng(),
    id: 'INT-road', dir: at, d, files: {} });
  assert.match(r.error, /outside the frame rate: freeze from 1 s/);
  assert.equal(seen.length, 1);
});

test('a restyled clip keeps every distinct frame of the source', async () => {
  const source = shot('src30', 2);
  ff(['-f', 'lavfi', '-i', 'testsrc2=size=320x240:rate=30:duration=2',
    '-pix_fmt', 'yuv420p', source]);
  const fewer = shot('made24', 2);
  await assert.rejects(keptFrames({ source, out: fewer, d: ports }),
    /48 distinct frames, the client's clip has 60/);
  assert.deepEqual(await keptFrames({ source, out: source, d: ports }),
    { frameRate: { sourceFrames: 60, madeFrames: 60 } });
});

test('the restyle road refuses a result that lost frames', async () => {
  const at = fs.mkdtempSync(path.join(dir, 'restyle-'));
  const clip = write(at, 'clip.mp4', 'clip');
  const d = { restyle: async () => ({ bytes: Buffer.from('mp4'),
    costUsd: 0 }), probe: async () => ({ lengthMs: 4000 }),
  distinct: async (f) => (f === clip ? 120 : 96) };
  const files = { v1: { id: 'v1', kind: 'clip', name: 'clip.mp4',
    path: clip, sha256: 'x', rights: 'ours', facts: { seconds: 4 } } };
  const r = await restyleFilm({ film: { from: 'v1', mode: 'restyle',
    scene: 'warm evening light' }, files, id: 'INT-r', dir: at, d });
  assert.match(r.error, /96 distinct frames, the client's clip has 120/);
});
