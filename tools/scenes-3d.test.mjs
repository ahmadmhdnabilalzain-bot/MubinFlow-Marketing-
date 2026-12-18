// Tests for the real-time scene library (unit env-3d): the scenes are
// the catalogue's env rows, each renders something, and no two match.
import test from 'node:test';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { SCENE_IDS } from './lib/scenes/presets.mjs';
import { shootScenes } from './lib/scenes/shoot.mjs';
import { MARKETING_SCENE_DIR, SOURCE, sceneRow } from './scenes-3d.mjs';

// CI's quick job has no browser: skip the browser tests there.
const chromium = (() => {
  try { return createRequire(import.meta.url)('playwright').chromium; }
  catch { return null; }
})();
const it = chromium ? test : test.skip;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rows = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/horizonx-catalogue/b.json'), 'utf8'));

test('the scenes are exactly the env rows of the catalogue', () => {
  const env = Object.values(rows).filter((r) => r.family === '3d-site'
    && (r.gap?.unit === 'env-3d'
      || (r.ours ?? []).some((f) => f.startsWith('tools/lib/scenes'))))
    .map((r) => r.slug).sort();
  assert.deepEqual([...SCENE_IDS].sort(), env);
  assert.equal(new Set(SCENE_IDS).size, SCENE_IDS.length);
});

test('each scene row names source files that exist', () => {
  for (const f of SOURCE) assert.ok(fs.existsSync(path.join(ROOT, f)), f);
  assert.equal(sceneRow('morpho').demo,
    'tools/lib/scenes/player.html?scene=morpho');
});

it('every scene renders its own, non-blank picture', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'scenes-'));
  const done = await shootScenes(ROOT, SCENE_IDS, [2], out);
  const seen = new Map();
  for (const id of SCENE_IDS) {
    const b = fs.readFileSync(done[id][0]);
    assert.ok(b.length > 12000, `${id} looks blank (${b.length} B)`);
    const h = crypto.createHash('sha256').update(b).digest('hex');
    assert.ok(!seen.has(h), `${id} equals ${seen.get(h)}`);
    seen.set(h, id);
  }
});

it('an unknown scene fails loudly in the page', async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'scenes-'));
  await assert.rejects(() => shootScenes(ROOT, ['no-such-scene'], [2], out),
    /unknown scene|Timeout/);
});

test('the filed covers match the scene list', () => {
  const cat = JSON.parse(fs.readFileSync(path.join(MARKETING_SCENE_DIR,
    'catalogue.json'), 'utf8')).items.map((i) => i.id).sort();
  assert.deepEqual(cat, [...SCENE_IDS].sort());
  for (const id of SCENE_IDS) {
    assert.ok(fs.existsSync(path.join(MARKETING_SCENE_DIR, `${id}.jpg`)), id);
  }
});
