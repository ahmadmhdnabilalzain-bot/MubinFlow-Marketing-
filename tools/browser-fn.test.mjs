// am-38: functions run in the browser must not depend on the name
// helper tsx adds. The capture runs through the loader the order run
// uses (`node --import tsx`), on a local page, and no evaluate may
// throw; the shim defines the helper under every numbered name.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { NAME_SHIM } from '../packages/site-look/src/name-shim.mjs';
import { captureFaults } from './lib/preview-capture-probe.mjs';

test('am-38: a capture of a local page under node --import tsx runs '
  + 'every browser function without a ReferenceError', async () => {
  const faults = await captureFaults(170000);
  assert.deepEqual(faults, []);
}, { timeout: 200000 });

test('am-38: the name shim defines the helper under every name tsx '
  + 'can number, and returns the function itself', () => {
  const window = {};
  vm.runInNewContext(NAME_SHIM, { window });
  for (const n of ['__name', '__name2', '__name22', '__name999']) {
    assert.equal(typeof window[n], 'function', n);
  }
  const f = () => 1;
  assert.equal(window.__name22(f, 'f'), f);
});

const probe = (mode) => spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/browser-fn-probe.mjs', mode], { encoding: 'utf8',
  timeout: 150000 });

test('am-38: a browser function wrapped by the tsx name helper fails in '
  + 'a bare page and runs once the page has the shim', () => {
  const bare = probe('bare');
  assert.match(bare.stdout, /__name\d* is not defined/, bare.stdout);
  const shim = probe('shim');
  assert.match(shim.stdout, /^ok T:2/, shim.stdout + shim.stderr);
}, { timeout: 320000 });
