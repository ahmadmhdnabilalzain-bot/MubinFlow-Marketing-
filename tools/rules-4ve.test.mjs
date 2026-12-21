// LEDGER 4ve: one sub-session may run Fable, for the deep review only.
// Every other brief keeps 4ge (rules-u09.test.mjs): Sonnet or Haiku.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const DIR = process.env.BRIEFS_DIR || 'docs/briefs';
// Briefs the owner ruled onto Fable: 4ve (deep review) and 4vw (pool
// finish, then whole-code audit). Exactly this set; any other fails.
const ALLOWED = ['w-fable-review.md', 'w-fable-pool.md',
  'w-fable-audit.md'];
const ONLY = ALLOWED[0];
const GIVES = new RegExp("\\b(you|workers?|sub-?sessions?|writers?"
  + "|candidates?)\\b[^.\\n]{0,40}\\b(runs?|running|on|uses?|is|are)"
  + "\\s+(claude )?fable\\b", "i");
const NEG = /\b(no|never|not|none|without)\b/i;

const briefs = () => fs.readdirSync(DIR).filter((f) => f.endsWith('.md'));
const read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');

test('4ve: only the deep-review brief puts a worker on Fable', () => {
  const bad = [];
  for (const f of briefs().filter((x) => !ALLOWED.includes(x))) {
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

test('4ve: each listed Fable brief cites 4ve or 4vw', () => {
  for (const f of ALLOWED) {
    const t = read(f);
    assert.match(t, /^ROLE: WORKER/);
    assert.match(t, /LEDGER 4v[ew]/, f);
  }
});
