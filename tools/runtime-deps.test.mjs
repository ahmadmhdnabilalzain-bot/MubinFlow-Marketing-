// A --prod install still starts the product (LEDGER 5bz): what the running
// server imports is a dependency, never a development one. Without it the
// chat desk does not load and held replies never leave.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const RUNTIME = {
  'package.json': ['@babel/parser', 'gpt-tokenizer', 'playwright', 'three',
    'tsx', 'zod'],
  'apps/web/package.json': ['tsx'],
  'packages/host-prod/package.json': ['tsx'],
};

test('what the running product imports survives a --prod install', () => {
  for (const [file, names] of Object.entries(RUNTIME)) {
    const p = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
    for (const n of names) {
      assert.ok(p.dependencies?.[n], `${file}: ${n} is not a dependency`);
    }
  }
});
