// Who holds a paid job's record: one holder at a time, released when done,
// and a holder that died does not keep it.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { claim, jobKey, scope } from './lib/paid-jobs.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'owner-'));
const lib = new URL('./lib/paid-jobs.mjs', import.meta.url).href;
const child = (code) => execFileSync('node', ['--input-type=module', '-e',
  `import { claim } from '${lib}';\n${code}`], { encoding: 'utf8' });

test('a second caller is told it is in progress, before any put', () => {
  const dir = tmp();
  const a = claim(dir, 'k');
  const b = claim(dir, 'k');
  assert.equal(a.held, true);
  assert.equal(b.held, false);
  assert.equal(b.busy, true);
  const other = child(`process.stdout.write(String(claim(
    ${JSON.stringify(dir)}, 'k').busy));`);
  assert.equal(other, 'true');
  a.done();
});

test('done releases it, to this process and to another', () => {
  const dir = tmp();
  const a = claim(dir, 'k');
  a.put({ id: 'j1' });
  a.done();
  const got = child(`const c = claim(${JSON.stringify(dir)}, 'k');
    process.stdout.write(c.held + ':' + c.rec.id);`);
  assert.equal(got, 'true:j1');
  assert.equal(claim(dir, 'k').held, true);
});

test('a holder that died does not keep it', () => {
  const dir = tmp();
  assert.throws(() => child(`const c = claim(${JSON.stringify(dir)}, 'k');
    c.put({ id: 'j2' }); process.kill(process.pid, 'SIGKILL');`));
  const c = claim(dir, 'k');
  assert.equal(c.held, true);
  assert.equal(c.rec.id, 'j2');
});

test('a record past the provider\'s keeping time is not read', () => {
  const dir = tmp();
  const a = claim(dir, 'k');
  a.put({ id: 'old', keepMs: 1, at: Date.now() - 10 });
  a.done();
  assert.equal(claim(dir, 'k').rec, null);
});

test('the key of one client is never the key of another', () => {
  assert.notEqual(jobKey('x', scope('C-0001')), jobKey('x',
    scope('C-0002')));
});
