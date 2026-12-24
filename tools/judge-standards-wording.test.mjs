// The judge-standards generator writes the right article and plural.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8').replace(/\s+/g, ' ');
const files = ['docs/standards/judge-standards.md',
  ...fs.readdirSync(new URL('../skills/judge-standards', import.meta.url))
    .map((n) => `skills/judge-standards/${n}`)];

test('no "a ad" or "1 sectors" in the generated standards', () => {
  for (const f of files) {
    assert.doesNotMatch(read(f), /\b[Aa] (ad|email)\b|\b1 sectors\b/, f);
  }
});
