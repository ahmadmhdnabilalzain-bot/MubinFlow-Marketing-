// Ledger debt, worker 2 (LEDGER 4mx): 4tp, a plan is checked against
// the guidelines before anything is made, so every call to a paid
// maker (picture, video, 3D) goes through the one door, which asks the
// pre-make gate first. A raw fetch to a maker's host skips the gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const tracked = (dir) => execFileSync('git', ['ls-files', '-z', dir],
  { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0')
  .filter((f) => f && fs.existsSync(path.join(ROOT, f)));

const MAKER_HOST = new RegExp('queue\\.fal\\.run|[^a-z]fal\\.run'
  + '|api\\.higgsfield|runpod\\.(ai|io)|generativelanguage\\.googleapis');
const RAW_FETCH = /(?<![.\w])fetch\(/;
// A download of a finished file from a result address; it spends nothing.
const DOWNLOADS = new Set(['tools/lib/asset-3d/photo-model.mjs']);

/** Tool files that name a maker's host and call it with a raw fetch. */
export function rawMakerCalls(files) {
  return files.filter((f) => !DOWNLOADS.has(f.path)
    && MAKER_HOST.test(f.text) && RAW_FETCH.test(f.text))
    .map((f) => f.path);
}

const toolFiles = () => tracked('tools')
  .filter((f) => /\.m?js$/.test(f) && !/\.test\.|\/fixtures\//.test(f))
  .map((p) => ({ path: p, text: read(p) }));

test('4tp: no tool calls a maker host except through the door', () => {
  const files = toolFiles();
  assert.ok(files.length > 200);
  assert.deepEqual(rawMakerCalls(files), []);
});

test('4tp: a raw fetch to a maker is caught', () => {
  for (const url of ['https://queue.fal.run/fal-ai/x',
    'https://api.higgsfield.ai/v1', 'https://api.runpod.ai/v2/a/run',
    'https://generativelanguage.googleapis.com/v1/m:generateContent']) {
    const f = { path: 'tools/x.mjs', text: `await fetch('${url}');` };
    assert.deepEqual(rawMakerCalls([f]), ['tools/x.mjs'], url);
  }
  const ok = { path: 'tools/y.mjs',
    text: "await gatedFetch('https://queue.fal.run/a');" };
  assert.deepEqual(rawMakerCalls([ok]), []);
});

test('4tp: the door asks the pre-make gate before it sends a call',
  () => {
    const t = read('tools/lib/usage.mjs');
    const gate = t.indexOf('assertPremake({ kind, madeBy: "gateway"');
    const send = t.indexOf('const noProxy = proxyProblem');
    assert.ok(gate > 0 && send > gate, 'the gate runs before the send');
    assert.match(t.slice(gate - 200, gate),
      /kind === "pictures" \|\| kind === "video"/);
  });
