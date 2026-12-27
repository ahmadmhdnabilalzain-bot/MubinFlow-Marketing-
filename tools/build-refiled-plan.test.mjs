// A repaired build is filed the way a first build is: the flow's gate
// wants the media plan the order's records give, so the filing writes it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { LIVE_RICH } from './lib/rich-media-fixture.mjs';
import { buildPlanProblems } from './lib/rich-media-record.mjs';
import { fileMade } from './lib/website-steps.mjs';

/** A built folder with a live scene and no plan, as a rebuild leaves it. */
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refile-'));
  const site = path.join(dir, 'build');
  fs.mkdirSync(path.join(site, 'js'), { recursive: true });
  fs.writeFileSync(path.join(site, 'js', 'scene.js'),
    "canvas.getContext('webgl2'); loader.load('product.glb');\n");
  fs.writeFileSync(path.join(site, 'product.glb'), 'a supplied model');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ records: [{
    artifact: 'website-design', kind: 'make', richMedia: LIVE_RICH }] }));
  return { file, site };
}

test('a rebuilt site is filed with its media plan', async () => {
  const w = world();
  // the flow's own gate, as `build` runs it
  const flow = { main: async () => {
    const bad = buildPlanProblems(JSON.parse(fs.readFileSync(w.file)), w.site);
    if (bad.length) {
      console.log(`REFUSED ${bad.join('; ')}`);
      process.exitCode = 1;
    }
  } };
  const made = { records: [{ artifact: 'website-build',
    buildDir: 'build' }] };
  const got = await fileMade('website-build', made, { file: w.file, flow });
  assert.equal(got.message, undefined);
  assert.equal(got.ok, true);
});
