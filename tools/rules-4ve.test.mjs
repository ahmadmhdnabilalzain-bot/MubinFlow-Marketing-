// LEDGER 4ve: one sub-session may run Fable, for the deep review only.
// Every other brief keeps 4ge (rules-u09.test.mjs): Sonnet or Haiku.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const DIR = process.env.BRIEFS_DIR || 'docs/briefs';
const ONLY = 'w-fable-review.md';
const GIVES = new RegExp("\\b(you|workers?|sub-?sessions?|writers?"
  + "|candidates?)\\b[^.\\n]{0,40}\\b(runs?|running|on|uses?|is|are)"
  + "\\s+(claude )?fable\\b", "i");
const NEG = /\b(no|never|not|none|without)\b/i;

const briefs = () => fs.readdirSync(DIR).filter((f) => f.endsWith('.md'));
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

test('4ve: only the deep-review brief puts a worker on Fable', () => {
  const bad = [];
  for (const f of briefs().filter((x) => x !== ONLY)) {
    for (const [i, l] of read(f).split('\n').entries()) {
      if (GIVES.test(l) && !NEG.test(l)) bad.push(`${f}:${i + 1}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('4ve: the deep-review brief cites 4ve and is a worker brief', () => {
  const t = read(ONLY);
  assert.match(t, /^ROLE: WORKER/);
  assert.match(t, /LEDGER 4ve/);
  assert.ok(GIVES.test(t), 'it names Fable for its own session');
});
