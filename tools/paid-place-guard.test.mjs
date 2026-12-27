// Every paid ask names its place (order, job, piece, take): a second run
// finds the first by it, whatever either one wrote. Each seeded road is
// run once and every paid record it writes is read. A road that asks by
// its words alone is listed here; the list is empty.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROADS, seed } from './lib/paid-kill-roads.mjs';

const RUN = new URL('./lib/paid-kill-run.mjs', import.meta.url).pathname;
const SEEN = new URL('./lib/paid-seen.mjs', import.meta.url).href;

function unplaced(road) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-guard-'));
  seed(path.join(root, 'work'));
  const seen = path.join(root, 'seen.jsonl');
  const p = spawnSync(process.execPath, ['--import', 'tsx', '--import',
    SEEN, RUN, road, root, '0'], { encoding: 'utf8',
    env: { ...process.env, PAID_SEEN: seen } });
  assert.match(p.stdout, /@@\{"ok":true/, p.stdout.slice(-400) + p.stderr);
  const records = fs.readFileSync(seen, 'utf8').split('\n')
    .filter(Boolean).map((l) => JSON.parse(l));
  assert.ok(records.length, `${road}: no paid record seen`);
  fs.rmSync(root, { recursive: true, force: true });
  return records.filter((r) => !r.placed)
    .map((r) => `${road}: ${r.how?.endpoint ?? r.how?.by} ${r.piece}`);
}

test('no paid road asks by its words alone', () => {
  assert.deepEqual([...new Set(Object.keys(ROADS).flatMap(unplaced))], []);
});

// Every file that can send for money imports the door or its records. Each
// is listed with what proves it; a new one is red until it is seeded too.
const PROVED = {
  'tools/lib/paid-call.mjs': 'the door',
  'tools/lib/paid-queue-door.mjs': 'the queue shape of the door',
  'tools/lib/paid-sweep.mjs': 'looks only, never sends',
  'tools/lib/paid-pictures.mjs': 'the previews piece lock, never sends',
  'tools/lib/paid-film-parts.mjs':
    'releases or closes held records, never sends: '
    + 'tools/social-remake-door.test.mjs',
  'tools/lib/asset-3d/photo-model.mjs': 'road model3d',
  'tools/lib/fal-scribe.mjs': 'road words',
  'packages/media-gen/src/queue-film.ts': 'roads of fal pictures and film',
  'packages/media-gen/src/eleven-common.ts': 'roads speech and music',
  'packages/media-gen/src/matte-runpod.ts':
    'keyed by the source: media-gen/tests/matte.test.ts',
  'packages/media-gen/src/runpod-studio-film.ts':
    'keyed by the page: media-gen/tests/runpod-studio-film.test.ts',
  'packages/edit-remote/src/remote.ts':
    'keyed by the timeline: edit-remote/tests/remote.test.ts',
  'packages/edit-remote/src/open-pods.ts': 'ends pods only, never sends',
};
const DOOR = /\b(paidCall|queuedOnce|claim)\b[^;]*?from\s*['"][^'"]*paid-/;

test('every file that imports the door is listed with its proof', () => {
  const dirs = ['tools/lib', ...fs.readdirSync('packages')
    .map((p) => `packages/${p}/src`).filter((d) => fs.existsSync(d))];
  const found = dirs.flatMap((d) => fs.readdirSync(d, { recursive: true })
    .map((n) => `${d}/${n}`))
    .filter((f) => /\.(mjs|ts)$/.test(f) && !/paid-(kill|folder|two)|testkit/
      .test(f))
    .filter((f) => DOOR.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(found.filter((f) => !PROVED[f]).sort(), []);
});
