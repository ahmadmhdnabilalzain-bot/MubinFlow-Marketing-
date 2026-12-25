// Visuals win (LEDGER 4xp): the fix step of a built site adds and mends,
// it never takes motion, 3D or film off a page. A fix that removes one
// fails here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { FACES } from './fixtures/typeface.mjs';
import { hardenSite } from './lib/site-harden.mjs';

const KEPT = [
  '<canvas data-mf-3d width="300" height="200"></canvas>',
  '<video autoplay muted loop playsinline src="film.mp4"></video>',
  '<model-viewer src="shape.glb" auto-rotate></model-viewer>',
  '@keyframes rise { from { opacity: 0 } to { opacity: 1 } }',
  'animation: rise 1s infinite;',
  '<script src="motion.js"></script>',
];
const page = `<!doctype html><html lang="en"><head><title>t</title>
<style>${KEPT[3]} h1 { ${KEPT[4]} }</style></head><body><main>
<h1>Motion stays</h1>${KEPT[0]}${KEPT[1]}${KEPT[2]}${KEPT[5]}
</main></body></html>`;

test('4xp: the fix step keeps every motion, 3D and film part', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keeps-motion-'));
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  fs.writeFileSync(path.join(dir, 'motion.js'), 'window.moving = 1;');
  await hardenSite(dir, { name: 'Test Co', typeface: FACES });
  const out = fs.readFileSync(path.join(dir, 'index.html'), 'utf8')
    .replace(/\s+/g, ' ');
  for (const part of KEPT) {
    assert.ok(out.includes(part.replace(/\s+/g, ' ')), `lost: ${part}`);
  }
  assert.ok(fs.existsSync(path.join(dir, 'motion.js')));
});
