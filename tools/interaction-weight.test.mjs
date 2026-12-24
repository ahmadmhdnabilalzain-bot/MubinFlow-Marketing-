// The weight of a page that sends the visitor on while it loads (a root
// that goes to a language) is still counted, in full.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { interactionFaults } from './lib/interaction-check.mjs';

test('it is weighed, not a crash', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'weight-'));
  fs.writeFileSync(path.join(dir, 'big.js'), '/'.repeat(300 * 1024));
  fs.writeFileSync(path.join(dir, 'next.html'), '<p>next</p>');
  fs.writeFileSync(path.join(dir, 'index.html'), '<script src="big.js">'
    + '</script><script>onload = () => location.replace("next.html");'
    + '</script>');
  const faults = await interactionFaults(path.join(dir, 'index.html'),
    { behaviours: [], plan: { weightKb: 100 } });
  assert.ok(faults.some((f) => /desktop: loads 3\d\d KB/.test(f)),
    faults.join('\n'));
});
