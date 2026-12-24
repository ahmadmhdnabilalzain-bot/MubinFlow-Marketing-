// LEDGER 5bf, 4uf, 4ho (rule hunt, words family): the two rules reach
// every agent's role, and no role or pack offers what they refuse.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ownerLines } from './lib/build-role.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const flat = (s) => s.replace(/\s+/g, ' ');
const roles = fs.readdirSync(path.join(ROOT, 'agents'))
  .map((id) => path.join(ROOT, 'agents', id, 'agent.md'))
  .filter((f) => fs.existsSync(f));

test('5bf, 4uf: the standing rules say both', () => {
  const rules = flat(ownerLines().join(' '));
  assert.match(rules, /none is assumed, added or dropped/);
  assert.match(rules, /the ones this client chose \(5bf\)/);
  assert.match(rules, /run no email or WhatsApp campaign/);
  assert.match(rules, /\(4uf, 4ho\)/);
});

test('5bf, 4uf: every agent role carries them', () => {
  assert.ok(roles.length > 20);
  const block = flat(ownerLines().join(' '));
  const want = ['(5bf)', '(4uf, 4ho)'].map((id) => {
    assert.ok(block.includes(id));
    return id;
  });
  for (const f of roles) {
    const text = flat(fs.readFileSync(f, 'utf8'));
    for (const id of want) assert.ok(text.includes(id), `${f} lacks ${id}`);
  }
});

test('the finder lists a break of each shape, in other words', async () => {
  const { CUES } = await import('./rule-hunt-words-find.mjs');
  const planted = {
    package: 'If both feel too much, offer a first month of ten reels.',
    claim: 'Open the hero calling the shop the city\'s favourite.',
    send: 'On launch day our system texts a voucher to past buyers.',
    language: 'Give every post an Arabic twin beneath the English.',
    person: 'Cast the presenter in a kandura for the offer reel.',
    replies: 'The content package answers WhatsApp within the hour.',
  };
  assert.deepEqual(Object.keys(planted), Object.keys(CUES));
  for (const [id, line] of Object.entries(planted)) {
    assert.match(line, CUES[id], id);
  }
});
