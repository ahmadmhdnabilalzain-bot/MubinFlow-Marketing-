// The live proof scripts are safe to run: they delete nothing a person
// named, and they end when their work is done.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { emptyDir } from './live/empty-dir.mjs';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'safe-'));

test('a run takes a new or empty folder, and refuses one with files', () => {
  const root = tmp();
  const made = emptyDir(path.join(root, 'run'));
  assert.equal(emptyDir(made), made);
  fs.writeFileSync(path.join(made, 'keep.txt'), 'x');
  assert.throws(() => emptyDir(made), /holds files/);
  assert.ok(fs.existsSync(path.join(made, 'keep.txt')));
});

test('no live script deletes the folder named on the command line', () => {
  const live = at('./live');
  const bad = fs.readdirSync(live, { recursive: true }).map(String)
    .filter((f) => f.endsWith('.mjs')).filter((f) => /rmSync\(out\b/
      .test(fs.readFileSync(path.join(live, f), 'utf8')));
  assert.deepEqual(bad, []);
});

test('the stage proof ends by itself', { timeout: 200_000 }, () => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    at('./live/web-reach-stage/proof.mjs'), path.join(tmp(), 'out')],
  { encoding: 'utf8', timeout: 150_000, killSignal: 'SIGKILL',
    env: { ...process.env, NOPAINT: '1' }, cwd: at('..') });
  assert.equal(r.signal, null, 'it was still running and had to be killed');
  assert.equal(r.status, 0, r.stderr.slice(-600));
});
