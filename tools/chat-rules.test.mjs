// The chat and the Account Manager read no scoped rule card, so each rule
// they need is named once in org/chat-rules.json beside the words that
// carry it. A line taken out of a prompt or a door turns this red.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const list = JSON.parse(fs.readFileSync('org/chat-rules.json', 'utf8'));
const rules = fs.readFileSync('docs/ledger/rules-in-force.md', 'utf8');
const inForce = new Set([...rules.matchAll(/^- (\w+):/gm)].map((m) => m[1]));
/** A source's words: joined string pieces, one space, no escapes. */
const flat = (s) => s.replace(/["']\s*\n\s*\+\s*["']/g, '')
  .replace(/\\(["'])/g, '$1').replace(/\s+/g, ' ');
const read = (f) => flat(fs.readFileSync(f, 'utf8'));

const faults = (l, source) => {
  const seen = new Set();
  const out = [];
  for (const id of [...l.doors.flatMap((d) => d.ids), ...l.open]) {
    if (seen.has(id)) out.push(`${id}: listed twice`);
    if (!inForce.has(id)) out.push(`${id}: not a rule in force`);
    seen.add(id);
  }
  for (const d of l.doors) {
    if (!source(d.file).includes(d.words.join(' '))) {
      out.push(`${d.ids.join(' ')}: ${d.file} no longer says it`);
    }
  }
  return out;
};

test('every rule the chat needs is named once, and still said', () => {
  assert.deepEqual(faults(list, read), []);
});

test('planted: a lost line, a twice listed and a dead id are seen', () => {
  const bad = { doors: [{ ids: ['5dp', '5dp', '0zz'], file: 'x',
    words: ['Never', 'take'] }], open: [] };
  assert.equal(faults(bad, () => 'nothing').length, 3);
});
