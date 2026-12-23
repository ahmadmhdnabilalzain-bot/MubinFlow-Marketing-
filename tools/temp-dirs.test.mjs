// A test's temporary copy is removed when its process ends, also after a
// failure: copies of the whole job once filled the disk.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ROOT } from './lib/cards-test-kit.mjs';

const child = (end) => spawnSync(process.execPath, ['--input-type=module',
  '-e', `import fs from 'node:fs';
  import { tempDir } from './tools/lib/cards-test-kit.mjs';
  const d = tempDir('temp-dirs-');
  fs.mkdirSync(d + '/inside');
  process.stdout.write(d);
  ${end}`], { cwd: ROOT, encoding: 'utf8' });

test('the folder is gone after a clean run and after a failure', () => {
  for (const [end, status] of [['', 0], ['throw new Error("x");', 1]]) {
    const r = child(end);
    assert.equal(r.status, status, r.stderr);
    assert.match(r.stdout, /temp-dirs-/);
    assert.equal(fs.existsSync(r.stdout), false, r.stdout);
  }
});

test('the tests that copy the job or the door use the helper', () => {
  for (const f of ['review-expand.test.mjs', 'cards-expand.test.mjs',
    'model-door.test.mjs', 'no-gemini-arabic.test.mjs',
    'door-cache.test.mjs', 'lib/make-testkit.mjs']) {
    const s = fs.readFileSync(`${ROOT}/tools/${f}`, 'utf8');
    assert.match(s, /\btempDir\(/, f);
    assert.doesNotMatch(s, /mkdtemp/, f);
  }
});
