// 5ax: a film's shape is its platform's, never a fixed 9:16. Fake doors;
// the one real tool is a local ffmpeg join.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { shapeOf, SHAPES } from './lib/social-genfilm-shape.mjs';
import { shapeFaults } from './lib/social-genfilm-rules.mjs';
import { joinShots } from './lib/social-genfilm-ports.mjs';
import { header } from './lib/genfilm-prepared-kit.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gfs-'));

test('each platform and kind has its own shape; none unknown', () => {
  const of = (platform, kind) => shapeOf({ platform, kind }).aspect;
  assert.equal(of('instagram', 'reel'), '9:16');
  assert.equal(of('linkedin', 'story'), '9:16');
  assert.equal(of('tiktok', 'post'), '9:16');
  assert.equal(of('instagram', 'post'), '4:5');
  assert.equal(of('youtube', 'post'), '16:9');
  assert.equal(of('linkedin', 'post'), '16:9');
  assert.equal(of('website'), '16:9');
  assert.equal(of(), '9:16');
  assert.throws(() => of('pager', 'post'), /no film shape/);
  // 4:5 is made at a shape the makers offer, then cropped
  assert.equal(SHAPES.feed.made, '3:4');
});

test('5ax: every shot, the join and the prompt take the platform\'s shape',
  async () => {
    for (const [platform, aspect, word] of [['youtube', '16:9', 'Wide'],
      ['instagram', '3:4', 'Vertical']]) {
      const log = []; const joined = [];
      const p = fakePorts(log);
      const d = { ...p, join: async (files, out, s) => {
        joined.push(s); return p.join(files, out); } };
      const r = await makeGenFilm({ w: { film: SPOKEN, platform,
        kind: 'post' }, plate: Buffer.from('p'), id: 'p2', dir: tmp(), d });
      assert.equal(r.error, undefined, r.error);
      const shots = log.filter((l) => l.name === 'shot').map((l) => l.arg);
      assert.deepEqual(shots.map((s) => s.ratio), [aspect, aspect]);
      assert.ok(shots.every((s) => s.prompt.includes(`${word} film`)));
      assert.equal(joined[0].aspect, shapeOf({ platform }).aspect);
    }
  });

test('5ax: an unknown platform makes nothing', async () => {
  const log = [];
  const r = await makeGenFilm({ w: { film: SPOKEN, platform: 'pager' },
    plate: Buffer.from('p'), id: 'p2', dir: tmp(), d: fakePorts(log) });
  assert.match(r.error, /no film shape/);
  assert.equal(log.length, 0);
});

test('5ax: reference pictures must have the film\'s own shape', () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'a.png'), header(1080, 1920));
  const list = { aspect: '16:9', cast: [{ sheet: 'a.png' }] };
  assert.match(shapeFaults(list, dir, SHAPES.wide).join(), /not a 16:9/);
  fs.writeFileSync(path.join(dir, 'a.png'), header(1920, 1080));
  assert.deepEqual(shapeFaults(list, dir, SHAPES.wide), []);
  assert.match(shapeFaults(list, dir, SHAPES.upright).join(), /shape is/);
});

test('5ax: the real join writes the shape it is given', () => {
  const dir = tmp(); const a = path.join(dir, 'a.mp4');
  const made = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    'testsrc=s=640x480:r=24:d=1', '-f', 'lavfi', '-i', 'sine=d=1',
    '-shortest', '-pix_fmt', 'yuv420p', a]);
  assert.equal(made.status, 0, String(made.stderr));
  const out = path.join(dir, 'o.mp4');
  joinShots([a], out, SHAPES.feed);
  const got = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height', '-of', 'csv=p=0', out],
  { encoding: 'utf8' }).stdout.trim();
  assert.equal(got, '1080,1350');
});
