// LEDGER 5bf: every order form asks which language, and requires it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../org/intake/', import.meta.url);

test('5bf: every order form requires the language question', () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  assert.ok(files.length >= 10);
  for (const f of files) {
    const set = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
    const q = set.stages.flatMap((s) => s.questions)
      .find((x) => x.field === 'language');
    assert.equal(q?.required, true, `${f} does not require it`);
  }
});
