// An image is published from main only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../.github/workflows/', import.meta.url);

test('every workflow that runs on a push names main only', () => {
  for (const name of fs.readdirSync(dir)) {
    const text = fs.readFileSync(new URL(name, dir), 'utf8');
    const push = /^ {2}push:\n {4}branches: (\[.*\])$/m.exec(text);
    if (/^ {2}push:/m.test(text)) assert.equal(push?.[1], '[main]', name);
  }
});
