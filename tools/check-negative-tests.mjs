#!/usr/bin/env node
// Lists the tests that only check that something is absent.
//   node tools/check-negative-tests.mjs [path-part]
import { fileURLToPath } from 'node:url';
import { negativeOnlyUnder } from './lib/negative-tests.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const want = process.argv[2] ?? '';
const found = negativeOnlyUnder(ROOT).filter((t) => t.file.includes(want));
for (const t of found) console.log(`${t.file}:${t.line} ${t.name}`);
console.log(`negative-only tests: ${found.length}`);
