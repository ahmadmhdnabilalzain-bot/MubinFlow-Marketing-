// LEDGER 4ni: shadcn/ui's MIT notice stays while its files stay, and no
// Aceternity UI source is in the tree. Planted faults must fail.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { aceternityFaults, shadcnFaults } from './lib/no-aceternity.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIRS = ['packages', 'tools', 'apps', 'engines', 'library'];
const SELF = ['tools/lib/no-aceternity.mjs', 'tools/no-aceternity.test.mjs'];

test('4ni: the tree holds none of Aceternity UI', () => {
  assert.deepEqual(aceternityFaults(root, DIRS, SELF), []);
});
test('4ni: shadcn/ui keeps its MIT notice', () => {
  assert.deepEqual(shadcnFaults(root), []);
  assert.ok(fs.readdirSync(path.join(root, 'library/shadcn/ui')).length);
});

function temp() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ace-'));
  fs.mkdirSync(path.join(d, 'packages/x'), { recursive: true });
  return d;
}
test('4ni: a file named like theirs fails', () => {
  const d = temp();
  fs.writeFileSync(path.join(d, 'packages/x/3d-card.tsx'), 'export {}');
  assert.match(aceternityFaults(d, ['packages'])[0], /file name/);
});
test('4ni: a component name of theirs fails', () => {
  const d = temp();
  fs.writeFileSync(path.join(d, 'packages/x/a.tsx'),
    'export const BackgroundBeams = () => null;');
  assert.match(aceternityFaults(d, ['packages'])[0], /BackgroundBeams/);
});
test('4ni: shadcn files without the notice fail', () => {
  const d = temp();
  fs.mkdirSync(path.join(d, 'library/shadcn/ui'), { recursive: true });
  fs.writeFileSync(path.join(d, 'library/shadcn/ui/button.tsx'), 'x');
  assert.equal(shadcnFaults(d).length, 2);
  fs.writeFileSync(path.join(d, 'library/shadcn/NOTICE.md'),
    'shadcn/ui is MIT');
  fs.writeFileSync(path.join(d, 'library/shadcn/LICENCE.shadcn-ui.md'),
    'MIT License\n\nCopyright (c) 2023 shadcn');
  assert.deepEqual(shadcnFaults(d), []);
});
