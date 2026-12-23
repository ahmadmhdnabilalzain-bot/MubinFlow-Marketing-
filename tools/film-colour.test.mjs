// Every writer of a film a client may receive ends its filter chain with
// the shared Rec.709 marking (tools/lib/rec709.mjs): newer ffmpeg no
// longer takes it from the output options.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { END_709, rgbTo709 } from './lib/rec709.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILM = /libx264|libvpx|prores_ks/;
const MARK = /\b(TAG_709|END_709|rgbTo709)\b/;

// files that name an encoder and write no film of their own for a client
const NOT_DELIVERED = {
  'packages/delivery-profiles/src/check.ts': 'reads a file',
  'packages/edit/src/layers-studio.ts': 'lossless plate, composited after',
  'packages/edit/src/smart-cut.ts': 'joined by copy: keeps the source tags',
  'packages/finish/src/grade-frames.ts': 'its users end their own chains',
  'packages/piece-make/src/recorded-takes.ts': 'recorded stand-in takes',
  'packages/studio/src/prepare.ts': 'decodes a source',
  'tools/lib/genfilm-proof-doors.mjs': 'stand-in films of a proof',
  'tools/lib/motion-gemini.mjs': 'small copy a model looks at',
  'tools/lib/motion-segments.mjs': 'small copy a model looks at',
  'tools/lib/reframe-cases.mjs': 'test fixtures',
  'tools/lib/social-motion-files-fixtures.mjs': 'test fixtures',
  'tools/lib/visit/agent/recorder.mjs': 'our own look at a site, for study',
};

function sources(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.(ts|mjs)$/.test(e.name)
      && !/\.(test\.mjs|d\.mts)$/.test(e.name))
    .map((e) => path.join(e.parentPath, e.name))
    .filter((f) => !f.includes('node_modules'));
}

const writers = () => [
  ...fs.readdirSync(path.join(ROOT, 'packages'))
    .flatMap((p) => sources(path.join(ROOT, 'packages', p, 'src'))),
  ...sources(path.join(ROOT, 'packages/studio/three-d/src')),
  ...sources(path.join(ROOT, 'tools/lib')),
].filter((f) => FILM.test(fs.readFileSync(f, 'utf8')))
  .map((f) => path.relative(ROOT, f).split(path.sep).join('/'));

test('every film writer ends with the shared marking', () => {
  const found = writers();
  assert.ok(found.length > 20, `only ${found.length} writers found`);
  const bare = found.filter((f) => !NOT_DELIVERED[f]
    && !MARK.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  assert.deepEqual(bare, []);
});

test('the marking is on the film, from RGB and from YUV', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'colour-'));
  for (const [name, src, vf] of [
    ['rgb', 'color=c=0x1F6FEB:s=64x64:d=0.2,format=rgb24', rgbTo709()],
    ['yuv', 'testsrc2=s=64x64:d=0.2,format=yuvj420p', END_709]]) {
    const out = path.join(dir, `${name}.mp4`);
    execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', src, '-vf',
      vf, '-pix_fmt', 'yuv420p', '-c:v', 'libx264', out]);
    const got = execFileSync('ffprobe', ['-v', 'error', '-select_streams',
      'v', '-show_entries', 'stream=color_range,color_space,'
      + 'color_primaries,color_transfer', '-of', 'default=nw=1', out],
    { encoding: 'utf8' });
    assert.deepEqual(got.trim().split('\n').sort(), ['color_primaries=bt709',
      'color_range=tv', 'color_space=bt709', 'color_transfer=bt709'], name);
  }
  fs.rmSync(dir, { recursive: true, force: true });
});
