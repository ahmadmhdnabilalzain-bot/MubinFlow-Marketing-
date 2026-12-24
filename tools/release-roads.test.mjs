// LEDGER 4kv: every road that hands out a file goes through release(), or
// is named with its reason. A new road that does neither fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CHANNELS, channelsCarryingFiles, conceptsGated, routeFiles,
  unblocked } from './lib/release-roads.mjs';
import { mayGoClean, release } from './lib/release.mjs';
import { readMark } from './lib/watermark.mjs';

test('4kv: no road sends a file without release()', () => {
  assert.deepEqual(unblocked(routeFiles()), []);
  assert.ok(conceptsGated());
});

test('4kv: a planted road that sends the original is caught', () => {
  const planted = ['client/raw/[job]/route.ts',
    'return new Response(original);'];
  assert.deepEqual(unblocked([planted]), [planted[0]]);
});

const ROOT = fileURLToPath(new URL('../', import.meta.url));

test('4kv: one stand-in order, preview to delivery', async () => {
  const pic = fs.readFileSync(path.join(ROOT,
    'docs/references/owner-heroes/owner-r1.jpg'));
  const file = { bytes: pic, type: 'image/jpeg', id: 'INT-standin' };
  for (const facts of [{}, { paid: true }, { approved: true },
    { approved: 'yes', paid: 1 }]) {
    const out = await release(file, facts);
    assert.notDeepEqual(out.bytes, pic, JSON.stringify(facts));
    assert.equal(await readMark(out.bytes), 'INT-standin'.slice(0, 12));
  }
  const done = await release(file, { approved: true, paid: true });
  assert.deepEqual(done.bytes, pic);
  assert.ok(mayGoClean({ own: true }));
  assert.equal(await release({ ...file, type: 'application/zip' }, {}), null);
});

test('4kv: mail and chat messages carry no file', () => {
  const real = CHANNELS.map((f) => [f, fs.readFileSync(f, 'utf8')]);
  assert.deepEqual(channelsCarryingFiles(real), []);
  assert.deepEqual(channelsCarryingFiles([['x.ts',
    'type M = { attachments?: Uint8Array[] };']]), ['x.ts']);
});

test('4kv: a film is marked frame by frame until both', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'film-'));
  const file = path.join(dir, 'f.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
    'color=c=0x224466:s=320x240:d=1:r=10', '-pix_fmt', 'yuv420p', file]);
  const film = fs.readFileSync(file);
  const frame = (bytes, at) => {
    const f = path.join(dir, 'x.mp4');
    fs.writeFileSync(f, bytes);
    return execFileSync('ffmpeg', ['-v', 'error', '-ss', at, '-i', f,
      '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-']);
  };
  const changed = (a, b) => a.filter((v, i) => Math.abs(v - b[i]) > 8)
    .length / a.length;
  const file4 = { bytes: film, type: 'video/mp4', id: 'C-0042-J007' };
  const shown = await release(file4, { approved: false, paid: true });
  for (const at of ['0', '0.8']) {
    assert.ok(changed(frame(film, at), frame(shown.bytes, at)) > 0.01);
  }
  const clean = await release(file4, { approved: true, paid: true });
  assert.ok(clean.bytes.equals(film));
});
