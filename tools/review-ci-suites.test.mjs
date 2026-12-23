// Every test file kept in the repository has a job that runs it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8');
const scripts = (f) => JSON.parse(read(f)).scripts;
const ci = read('.github/workflows/check.yml');

test('the gateway and the two images run in the quick job', () => {
  const s = scripts('package.json');
  assert.match(s.test, /npm run test:node/);
  assert.match(s['test:node'], /npm run test:files/);
  assert.match(s.test, /npm run test:py/);
  assert.match(s['test:files'], /engines\/files-gateway\/\*\.test\.mjs/);
  assert.match(s['test:py'], /test:gpu.*test:blender/);
  assert.match(s['test:gpu'], /engines\/gpu-studio/);
  assert.match(s['test:blender'], /engines\/blender-image/);
});

test('the site has its own job', () => {
  assert.match(scripts('site-v2/package.json').test, /tests\/\*\.test\.mjs/);
  assert.match(ci, /working-directory: site-v2\n\s+run: npm ci/);
  assert.match(ci, /working-directory: site-v2\n\s+run: npm test/);
});

test('every Python suite of a package is a leg of the matrix', () => {
  const root = new URL('../packages/', import.meta.url);
  const holds = (dir) => fs.existsSync(dir) && fs.readdirSync(dir,
    { recursive: true }).some((f) => /(^|\/)test_\w+\.py$/.test(f));
  const want = fs.readdirSync(root)
    .filter((p) => holds(new URL(`${p}/py/`, root))).sort();
  const got = /package: \[([^\]]+)\]/.exec(ci)?.[1]
    .split(',').map((x) => x.trim()).sort();
  assert.deepEqual(got, want);
  for (const p of want) {
    assert.match(scripts(`packages/${p}/package.json`)['test:py'],
      /(pytest|unittest)/, p);
  }
});
