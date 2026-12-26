// The card writer's door shape: the rules in force and its passages ride,
// the whole guides do not, and the gates still stop a broken card.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { agentRules, cardKnowledge, cardWriteCall, DIGEST, isCardWrite,
  writerSystem } from './lib/card-write.mjs';
import { loadScope } from './lib/ledger-scope.mjs';
import { ROOT } from './lib/craft-handover.mjs';
import { gateCards, seatsOf } from './lib/concept-cards.mjs';
import { ownOrder } from './lib/cards-test-kit.mjs';
import { withKnowledge, withPassages } from './lib/model-door.mjs';

const seat = seatsOf({})[0];
const shape = { system: writerSystem(seat), files: [], guides: [] };
const full = { prefix: 'G'.repeat(400000), tail: 'guide', guides: 'guide',
  passageBlock: 'the chosen passage', shared: false, checks: [] };

test('only a card writer\'s own words take this door', () => {
  assert.ok(isCardWrite(shape));
  assert.equal(isCardWrite({ ...shape, system: 'a writer' }), false);
  assert.equal(isCardWrite({ ...shape, files: ['x.png'] }), false);
  assert.equal(cardWriteCall({ provider: 'openai', cardWrite: shape }), null);
});

test('the rules in force and the passages ride; the guides do not', () => {
  const k = cardKnowledge(full);
  const system = withKnowledge(shape.system, k, '');
  assert.match(system, /^# Rules in force/);
  assert.ok(!system.includes('GGGG') && system.length < 200000,
    `${system.length}`);
  assert.equal(withPassages('the sheet', k),
    'the chosen passage\n\nthe sheet');
});

const idsIn = (text) => [...text.matchAll(/^- (\w+):/gm)].map((m) => m[1]);
const { scope } = loadScope(ROOT);
const leadOnly = (id) => scope[id] === 'lead';

test('no rule only the lead works by reaches an agent', () => {
  const got = idsIn(cardKnowledge(full).prefix);
  assert.deepEqual(got.filter(leadOnly), []);
});

test('every rule that binds an agent reaches it, whole', () => {
  const whole = fs.readFileSync(path.join(ROOT, DIGEST), 'utf8');
  const mine = idsIn(whole).filter((id) => !leadOnly(id));
  assert.deepEqual(idsIn(agentRules()), mine);
  const entry = (text, id) => text.split(`\n- ${id}:`)[1]?.split('\n- ')[0];
  assert.deepEqual(mine.filter((id) => entry(agentRules(), id)?.trimEnd()
    !== entry(whole, id)?.trimEnd()), []);
});

test('planted: a lead rule let through is seen', () => {
  const whole = fs.readFileSync(path.join(ROOT, DIGEST), 'utf8');
  assert.notDeepEqual(idsIn(whole).filter(leadOnly), []);
});

test('planted: a card that breaks a fact is still dropped', () => {
  const card = { id: 'card-x', idea: 'a', firstScreen: 'b', look: 'c',
    headline: 'MubinFlow Ltd, licence 12345', lead: 'd', motion: 'e',
    suits: 'film', sectorPattern: 'f' };
  const got = gateCards(ownOrder(), [card]);
  assert.equal(got.kept.length, 0);
  assert.ok(got.dropped[0].faults.length > 0);
});
