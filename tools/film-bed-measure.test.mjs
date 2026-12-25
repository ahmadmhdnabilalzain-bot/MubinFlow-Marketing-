// Each library track is measured in code, so the seat chooses on facts.
import './lib/ts-load.mjs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { measureTrack } from './lib/bed-measure.mjs';
import { tmpdir } from './lib/genfilm-proof-doors.mjs';

test('loudness, energy over time and silence at both ends', async () => {
  const file = path.join(tmpdir('measure-'), 't.wav');
  // 1 s silent, 4 s quiet, 4 s loud, 1 s silent
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    'aevalsrc=\'if(between(t,1,5),0.05,if(between(t,5,9),0.5,0))'
    + '*sin(2*PI*440*t)\':d=10', file]);
  assert.equal(r.status, 0, String(r.stderr));
  const m = await measureTrack(file);
  assert.equal(m.seconds, 10);
  assert.equal(m.silentStart, 1);
  assert.equal(m.silentEnd, 1);
  assert.equal(m.energy.length, 10);
  assert.equal(m.energy[0], null);
  assert.ok(m.energy[7] - m.energy[2] > 15, String(m.energy));
  assert.ok(m.lufs < -5 && m.lufs > -30, String(m.lufs));
  assert.equal(m.bpm, null);
});
