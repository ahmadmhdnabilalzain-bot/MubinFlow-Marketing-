// The two web scripts must start in a fresh checkout, after
// `pnpm install --frozen-lockfile` alone: from the repository root, with
// plain node, no loader flag and no other step.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');

for (const script of ['web.mjs', 'capture.mjs']) {
  test(`${script} --help runs from the repository root`, () => {
    const r = spawnSync(process.execPath, [`tools/${script}`, '--help'],
      { cwd: ROOT, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^usage: /);
  });
  test(`${script} loads its package before it works`, () => {
    // An address that is refused before any network: the package must
    // load (workspace link and tsx), and the refusal comes from it.
    const r = spawnSync(process.execPath, [`tools/${script}`,
      ...(script === 'web.mjs' ? ['read'] : []), 'http://127.0.0.1/'],
    { cwd: ROOT, encoding: 'utf8', timeout: 60000 });
    assert.doesNotMatch(r.stderr, /Cannot find (module|package)|ERR_MODULE/);
    assert.notEqual(r.status, 0);
  });
}
