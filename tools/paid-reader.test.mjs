// What a provider can answer, over many runs of one piece: a paid make is
// collected, never filed broken, never bought twice, and held with a row.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PIECE, seed } from './lib/paid-kill-roads.mjs';
import { submits } from './lib/paid-kill-fal.mjs';

// the 3D model is two paid makes (a picture, its mesh), the logo two
// candidates; speech and music
// answer at once, so there is no job to wait for or fetch again
const PAID = (road) => (['model3d', 'logo'].includes(road) ? 2 : 1);
const SYNC = ['speech', 'music'];
// where the answer is a file fetched from the job
const FILES = (road) => !SYNC.includes(road) && road !== 'words';
const RUN = new URL('./lib/paid-reader-run.mjs', import.meta.url).pathname;

const run = (road, root, MODE = 'ok', HOURS = 0) => new Promise((done) => {
  const p = spawn(process.execPath, ['--import', 'tsx', RUN, road, root],
    { env: { ...process.env, MODE, HOURS: String(HOURS) } });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('close', () => {
    const line = out.split('\n').find((l) => l.startsWith('@@'));
    done(line ? JSON.parse(line.slice(2))
      : { ok: false, why: out.slice(-300) });
  });
});

const fresh = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'paid-reader-'));
  seed(path.join(root, 'work'));
  return root;
};
const sent = (root) => submits(path.join(root, 'fal.log'));
const rows = (root) => fs.readdirSync(path.join(root, 'work'),
  { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && /^(held|order)\.json$/.test(e.name))
  .flatMap((e) => {
    const x = JSON.parse(fs.readFileSync(path.join(e.parentPath, e.name)));
    return Array.isArray(x) ? x : x.approvals ?? [];
  }).filter((r) => r.kind === 'held');
const piece = (road, root) => {
  const f = path.join(root, 'work', PIECE[road]);
  return fs.existsSync(f) ? fs.readFileSync(f) : null;
};
const whole = (road, root) => new RegExp(`made-${PAID(road)}$`)
  .test(piece(road, root)?.toString('latin1') ?? '');

for (const road of Object.keys(PIECE)) {
  for (const mode of SYNC.includes(road) ? [] : ['working', 'gone',
    'down']) {
    test(`${road}: ${mode} twice, then ready: collected`, async () => {
      const root = fresh();
      await run(road, root, mode);
      await run(road, root, mode, 0.2);
      const last = await run(road, root, 'ok', 26);
      assert.equal(last.ok, true, last.why);
      assert.equal(sent(root), PAID(road));
      assert.ok(whole(road, root));
    });
  }
  for (const mode of FILES(road) ? ['cut', 'junk'] : []) {
    test(`${road}: ${mode} bytes are no piece, fetched again`, async () => {
      const root = fresh();
      await run(road, root, mode);
      const bad = piece(road, root);
      assert.equal(bad, null, `filed ${bad?.length} broken bytes`);
      await run(road, root, 'ok', 0.2);
      assert.equal(sent(root), PAID(road));
      assert.ok(whole(road, root));
    });
  }
  for (const mode of SYNC.includes(road) ? ['noid', 'drop', '500']
    : ['working', 'gone', 'down', 'failed', 'noid', 'drop', '500']) {
    test(`${road}: ${mode} for 31 hours ends on one row`, async () => {
      const root = fresh();
      for (const h of [0, 0.2, 1.2, 7, 31]) await run(road, root, mode, h);
      assert.equal(rows(root).length, 1, `sent ${sent(root)}, no row`);
    });
  }
  for (const mode of ['noid', 'drop', '500']) {
    test(`${road}: a lost id (${mode}) is never sent again`, async () => {
      const root = fresh();
      await run(road, root, mode);
      await run(road, root, 'ok', 0.2);
      await run(road, root, 'ok', 26);
      assert.equal(sent(root), 1);
    });
  }
  test(`${road}: two runs at once buy once (24 trials)`, async () => {
    let twice = 0;
    for (let i = 0; i < 24; i += 1) {
      const root = fresh();
      await Promise.all([run(road, root), run(road, root)]);
      if (sent(root) > PAID(road)) twice += 1;
    }
    assert.equal(twice, 0, `bought twice in ${twice} of 24`);
  });
}
