import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { readYavg } from './flash-screen.mjs';

function fakeFfmpeg(body) {
  const dir = mkdtempSync(join(tmpdir(), 'ff-'));
  writeFileSync(join(dir, 'ffmpeg'), `#!${process.execPath}\n${body}`);
  chmodSync(join(dir, 'ffmpeg'), 0o755);
  process.env.PATH = `${dir}${delimiter}${process.env.PATH}`;
}

test('a long film is read to its last frame', () => {
  fakeFfmpeg(`process.stdout.write('x'.repeat(60).concat(
    ' lavfi.signalstats.YAVG=100\\n').repeat(40000));`);
  assert.equal(readYavg('a.mp4').length, 40000);
});

test('a film ffmpeg cannot finish gets no verdict', () => {
  fakeFfmpeg(`console.log('lavfi.signalstats.YAVG=100');
    process.exitCode = 1;`);
  assert.throws(() => readYavg('a.mp4'), /did not finish/);
});
