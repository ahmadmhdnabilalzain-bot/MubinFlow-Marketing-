// W-REVIEW film (reframe): each crop carries the master's sound.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { reframeFilm } from './lib/reframe.mjs';
import { missingNeeds, needText } from './lib/py-need.mjs';

const miss = missingNeeds(process.env.REFRAME_PYTHON ?? 'python3',
  ['opencv']);
const sh = (c, a) => spawnSync(c, a, { encoding: 'utf8' });

test('a 4:5 or 1:1 crop of a master with sound keeps the sound',
  { skip: miss.length ? needText(miss) : false }, async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rvr-'));
    const film = path.join(dir, 'master.mp4');
    sh('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
      'testsrc2=s=1080x1920:r=30:d=3', '-f', 'lavfi', '-i',
      'sine=f=440:d=3', '-pix_fmt', 'yuv420p', '-shortest', film]);
    const r = await reframeFilm({ film, id: 'm', dir, spec: {
      subject: { x: 0.35, y: 0.4, w: 0.3, h: 0.15 },
      ratios: ['4:5', '1:1'] } });
    assert.equal(r.error, undefined, r.error);
    for (const c of r.record.crops) {
      const a = sh('ffprobe', ['-v', 'error', '-select_streams', 'a:0',
        '-show_entries', 'stream=codec_type', '-of', 'csv=p=0',
        path.join(dir, c.file)]).stdout.trim();
      assert.equal(a, 'audio', `${c.ratio} has no sound`);
    }
  });
