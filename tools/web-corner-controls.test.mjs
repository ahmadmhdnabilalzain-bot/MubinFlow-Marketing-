// The sound toggle and the motion pause control share a corner: the
// toggle must clear the pause button with the 8 px gap (the web-reach
// live run found Pause taking the click meant for Sound).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const px = (text, re) => Number(re.exec(text)?.[1]);

test('the sound toggle sits clear above the pause control', () => {
  const pause = read('tools/lib/web-runtime/pause.ts');
  const audio = read('packages/site-runtime/src/web-b/audio/index.ts');
  const top = px(pause, /inset-block-end:(\d+)px/)
    + px(pause, /min-block-size:(\d+)px/);
  const bottom = 16 * px(audio, /inset-block-end:([\d.]+)rem/);
  assert.ok(bottom >= top + 8, `toggle at ${bottom}px, pause to ${top}px`);
});
