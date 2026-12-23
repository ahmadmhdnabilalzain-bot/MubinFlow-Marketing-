// Every ffmpeg and ffprobe call of the media packages has a time limit
// that suits the length of what it works on (tools/lib/ff-limit.mjs).
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ffLimit, limitFor } from './lib/ff-limit.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-limit-'));
const clip = (name, seconds) => {
  const f = path.join(dir, name);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    `color=c=red:s=64x64:r=5:d=${seconds}`, f]);
  return f;
};

test('the limit grows with the film', () => {
  const short = ffLimit('ffmpeg', ['-i', clip('s.mp4', 2), 'o.mp4']);
  const long = ffLimit('ffmpeg', ['-i', clip('l.mp4', 60), 'o.mp4']);
  assert.equal(short.killSignal, 'SIGKILL');
  assert.ok(long.timeout > short.timeout);
  assert.equal(short.timeout, limitFor(2));
});

test('clips joined into one film add up', () => {
  const a = clip('a.mp4', 3);
  assert.equal(ffLimit('ffmpeg', ['-i', a, '-i', a, 'o.mp4']).timeout,
    limitFor(6));
});

test('a stated span and a generated source count', () => {
  assert.equal(ffLimit('ffmpeg', ['-stream_loop', '-1', '-i', 'x', '-t',
    '90', 'o.mp4']).timeout, limitFor(90));
  assert.equal(ffLimit('ffmpeg', ['-f', 'lavfi', '-i',
    'anullsrc=d=45', 'o.wav']).timeout, limitFor(45));
});

test('a length that cannot be read gets the wide limit', () => {
  const wide = limitFor(0);
  for (const input of ['pipe:0', '-', 'frames/%05d.png', 'none.mp4']) {
    assert.equal(ffLimit('ffmpeg', ['-i', input, 'o.mp4']).timeout, wide);
  }
  assert.equal(ffLimit('ffmpeg', ['-f', 'concat', '-i',
    clip('c.mp4', 1), 'o.mp4']).timeout, wide);
});

test('a length the caller knows is used', () => {
  assert.equal(ffLimit('ffmpeg', ['-i', '-'], 3600).timeout,
    limitFor(3600));
});

test('a probe reads only and is held short', () => {
  assert.ok(ffLimit('/usr/bin/ffprobe', ['x']).timeout <= 120_000);
});

test('a program that hangs is ended at its limit', async () => {
  const p = spawn('ffmpeg', ['-v', 'error', '-re', '-f', 'lavfi', '-i',
    'color=d=600', '-f', 'null', '-'], { ...ffLimit('ffmpeg'),
    timeout: 500 });
  const signal = await new Promise((r) => p.on('close', (_c, s) => r(s)));
  assert.equal(signal, 'SIGKILL');
});

const PACKAGES = ['media-gen', 'media-studio', 'audio-check', 'beat-gate',
  'captions', 'edit', 'edit-remote', 'finish', 'finish-editor',
  'image-score', 'layer-stack', 'lift', 'motion-html', 'reader-panel',
  'social-chain', 'social-templates', 'video-fx', 'video-tools', 'vision',
  'watch', 'asset-pipe', 'stranger-test'];
const CALL = new RegExp('\\b(spawn|spawnSync|execFile|execFileSync|exec|'
  + 'run)\\(\\s*(["\'](ffmpeg|ffprobe)["\']|[\\w.]+ \\?\\? '
  + '["\'](ffmpeg|ffprobe))', 'g');
// a helper that is handed the program's name
const HANDED = /\b(spawn|execFile|exec|run)\(\s*cmd\b/g;

const sources = (d) => fs.existsSync(d)
  ? fs.readdirSync(d, { recursive: true }).map(String)
    .filter((f) => /\.(ts|mjs)$/.test(f)).map((f) => path.join(d, f)) : [];

test('no call of theirs runs without a limit', () => {
  const root = path.join(import.meta.dirname, '..', 'packages');
  const bare = [];
  let calls = 0;
  for (const p of PACKAGES) {
    for (const file of [...sources(path.join(root, p, 'src')),
      ...sources(path.join(root, p, 'scripts'))]) {
      const text = fs.readFileSync(file, 'utf8');
      for (const m of text.matchAll(CALL)) {
        calls += 1;
        const call = text.slice(m.index, text.indexOf(';', m.index));
        if (!/ffLimit\(|timeoutMs/.test(call)) {
          bare.push(`${path.relative(root, file)}: ${call.slice(0, 40)}`);
        }
      }
      for (const m of /ffmpeg/.test(text) ? text.matchAll(HANDED) : []) {
        const call = text.slice(m.index, text.indexOf(';', m.index));
        if (!/ffLimit\(|timeoutMs/.test(call)) {
          bare.push(`${path.relative(root, file)}: ${call.slice(0, 40)}`);
        }
      }
    }
  }
  assert.ok(calls > 0, 'no call of ffmpeg or ffprobe was seen');
  assert.deepEqual(bare, []);
});
