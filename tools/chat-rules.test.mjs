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

const { not } = JSON.parse(
  fs.readFileSync('org/chat-rules-not.json', 'utf8'));

const faults = (l, source, inRules = inForce) => {
  const seen = new Set();
  const out = [];
  for (const g of [...l.doors, ...l.dropped, ...l.not]) {
    for (const id of g.ids) {
      if (seen.has(id)) out.push(`${id}: listed twice`);
      if (!inRules.has(id)) out.push(`${id}: not a rule in force`);
      seen.add(id);
    }
    if (!g.file && !(g.why ?? []).join('').trim()) {
      out.push(`${g.ids.join(' ')}: no reason given`);
    }
  }
  for (const id of inRules) {
    if (!seen.has(id)) out.push(`${id}: not classed for the chat`);
  }
  for (const d of l.doors) {
    if (!source(d.file).includes(d.words.join(' '))) {
      out.push(`${d.ids.join(' ')}: ${d.file} no longer says it`);
    }
  }
  return out;
};

test('every rule in force is classed, and each needed one still said', () => {
  assert.deepEqual(faults({ ...list, not }, read), []);
});

test('planted: a new rule not classed turns it red', () => {
  const more = new Set([...inForce, '9zz']);
  assert.deepEqual(faults({ ...list, not }, read, more),
    ['9zz: not classed for the chat']);
});

test('planted: lost line, twice listed, dead id, no reason are seen', () => {
  const bad = { doors: [{ ids: ['5dp', '5dp', '0zz'], file: 'x',
    words: ['Never', 'take'] }], dropped: [{ ids: ['4br'], why: [] }],
  not: [] };
  assert.equal(faults(bad, () => 'nothing',
    new Set(['5dp', '4br'])).length, 4);
});

test('the chat and the Account Manager both read the terms', () => {
  for (const f of ['intake-agents.ts', 'adjust-agent.ts']) {
    assert.match(read(`packages/runner/src/${f}`), /CHAT_TERMS[}\]]/);
  }
});
