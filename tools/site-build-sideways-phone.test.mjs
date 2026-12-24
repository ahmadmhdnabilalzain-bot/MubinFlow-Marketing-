// The site checks look at a phone held sideways too, not only upright.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { layoutFaults } from './lib/site-build/gates.mjs';

const page = '<!doctype html><html lang="en"><head><meta name="viewport" '
  + 'content="width=device-width"><style>body{margin:0}@media '
  + '(orientation:landscape) and (max-height:500px){.wide{width:1200px;'
  + 'height:1px}}</style></head><body><div class="wide"></div></body></html>';

test('a fault only a sideways phone shows is named', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'side-'));
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  const { faults } = await layoutFaults(dir, ['index.html']);
  assert.match(faults.get('index.html').join(),
    /sideways phone: scrolls sideways/);
  fs.rmSync(dir, { recursive: true, force: true });
});
