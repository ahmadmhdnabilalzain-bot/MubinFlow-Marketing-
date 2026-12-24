// We host and deploy nothing (4qt, 4rz): the rules list shows no
// replaced half of 4lo or 4dv as still in force.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const text = fs.readFileSync(new URL('../docs/ledger/rules-in-force.md',
  import.meta.url), 'utf8');
const rule = (id) => new RegExp(`^- ${id}: (?:.*\\n)(?:  .*\\n)*`, 'm')
  .exec(text)?.[0].replace(/\s+/g, ' ') ?? '';

test('4lo does not say we deploy', () => {
  assert.match(rule('4lo'), /never host or deploy/);
  assert.doesNotMatch(rule('4lo'), /deploy it live|goes live|fix them before/);
});

test('4dv does not say we upload to a client\'s host', () => {
  assert.match(rule('4dv'), /no host access/);
  assert.doesNotMatch(rule('4dv'), /upload/);
});
