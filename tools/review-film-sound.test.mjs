// The film sound proof: the plan's effects are in the film at the cuts
// as fitted, and the loudness is claimed only when it is met.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { effectsOf, mixEffects } from './lib/social-genfilm-effects.mjs';
import { finishText, loudened, matchLook }
  from './lib/social-genfilm-finish.mjs';
import { tmpdir } from './lib/genfilm-proof-doors.mjs';

const made = [
  { id: 's1', seconds: 6, scene: 'The baker greets the camera' },
  { id: 's2', seconds: 6, scene: 'A slow push in on the loaves' },
  { id: 's3', seconds: 4, scene: 'The price card is revealed' }];
// the first cut was moved half a second later, onto a beat
const cut = { rows: [{ seconds: 6.5 }, { seconds: 6 }, { seconds: 4 }] };
const film = { shots: made, score: { prompt: 'x, 96 BPM' } };

test('the cues sit on the cuts as fitted, not as planned', () => {
  const got = effectsOf({ film, made, cut });
  const at = Object.fromEntries(got.map((c) => [c.kind, c.at]));
  assert.equal(at.whoosh, 6.5);
  assert.equal(at.impact, 12.5);
  assert.equal(at.sting, 15.5);
});

const level = (file, from, seconds) => Number(/max_volume: (\S+)/.exec(
  spawnSync('ffmpeg', ['-hide_banner', '-ss', String(from), '-t',
    String(seconds), '-i', file, '-af', 'volumedetect', '-vn', '-f',
    'null', '-'], { encoding: 'utf8' }).stderr)[1]);

test('the effects are heard where the cues say', async () => {
  const file = path.join(tmpdir('fx-'), 'f.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    'color=black:s=64x64:d=16.5:r=24', '-f', 'lavfi', '-i',
    'anullsrc=r=48000:cl=mono', '-shortest', '-c:v', 'libx264', '-c:a',
    'aac', file]);
  await mixEffects(file, effectsOf({ film, made, cut }));
  assert.ok(level(file, 1, 1) < -80, 'silent before the first cue');
  for (const at of [6.5, 12.5, 15.5]) {
    assert.ok(level(file, at, 0.4) > -40, `nothing at ${at} s`);
  }
});

const doors = (after) => {
  let n = 0;
  return { loudness: async () => (n++ ? after
    : { integratedLufs: -24, truePeakDb: -5 }), normalise: async () => ({}) };
};

test('a film outside its loudness is told as not met', async () => {
  const got = await loudened({ out: 'x', d: doors({ integratedLufs: -18,
    truePeakDb: -2 }) });
  assert.match(finishText({ loudness: got }), /Loudness not met.*-18 LUFS/);
});

test('a step asked for and not run is told, not left out', () => {
  const no = { verdict: 'not run', reason: 'no engine' };
  const said = finishText({ captions: no, effects: no, beat: no });
  for (const w of ['Captions', 'Effects', 'Cuts']) {
    assert.match(said, new RegExp(`${w} not .*no engine`));
  }
});

test('a colour match that takes a shot further off is not applied',
  async () => {
    const dir = tmpdir('grade-');
    const file = path.join(dir, 'p1-s2.mp4');
    fs.writeFileSync(file, 'as made');
    const d = { shotLook: async (f) => f,
      distance: (look) => ({ mean: look.endsWith('graded.mp4') ? 15 : 4,
        spread: 40 }), matchGrade: () => ({}),
      applyGrade: async (_f, _g, out) => fs.writeFileSync(out, 'graded') };
    const [row] = await matchLook({ made: [{ file: 'a' }, { id: 's2',
      file }], id: 'p1', dir, d });
    assert.equal(row.applied, false);
    assert.equal(fs.readFileSync(file, 'utf8'), 'as made');
  });
