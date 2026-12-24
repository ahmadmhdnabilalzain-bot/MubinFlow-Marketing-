// The rule read's exemption at the gateway (LEDGER 5br): one kind of
// call skips the sector bar, role knowledge and the order file; no other
// call can, and a rule read can neither write nor approve a piece.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findingsOnly, isRuleRead } from './lib/rule-door.mjs';
import { SYSTEM, messageOf } from './lib/rule-reader.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';
import { withStable } from './lib/stable-mark.mjs';

const read = { system: withStable(SYSTEM, ['### a.md\n1| Say less.\n']),
  task: messageOf([{ id: 'draft', text: 'Some copy.',
    notes: [] }]) };

test('only the reader\'s own shape of call is a rule read', () => {
  assert.equal(isRuleRead(read), true);
  for (const bad of [{ ...read, system: 'You write copy.' },
    { ...read, task: 'Write a headline.' },
    { ...read, files: [{ name: 'a.png' }] },
    { ...read, guides: ['skills/x.md'] }]) {
    assert.equal(isRuleRead(bad), false);
  }
});

test('a rule read answers findings only: it writes and approves none',
  () => {
    const ok = '{"findings":[],"notes":[],"setAside":null}';
    assert.equal(findingsOnly(ok), ok);
    for (const bad of ['{"findings":[],"approved":true}',
      '{"text":"New headline."}', 'New headline.']) {
      assert.throws(() => findingsOnly(bad), undefined, bad);
    }
  });

const root = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rule-door-'));
const paid = (extra, ran) => withUsage({ job: 'INT-rule-door',
  step: 'rule-read', role: 'quality-reviewer', service: 'website',
  root: root() }, () => gatedCommand({ provider: 'anthropic',
  model: 'claude-opus-5-6', query: read.task, estimateUsd: 0.01,
  ...extra }, async (k) => {
  ran.push(k);
  return { costUsd: 0, text: '{"findings":[]}' };
}));

test('a website rule read passes with no order, bar or role knowledge',
  async () => {
    const ran = [];
    await paid({ ruleRead: read }, ran);
    assert.deepEqual(ran, [{ prefix: '' }]);
  });

test('the same call without the reader\'s shape goes through the door',
  async () => {
    const ran = [];
    await assert.rejects(paid({}, ran), /carries no order file/);
    await assert.rejects(paid({ ruleRead: { ...read,
      system: 'You write copy.' } }, ran), /only a rule read/);
    assert.equal(ran.length, 0);
  });

test('no other kind of call gets the exemption, even asking for it',
  async () => {
    const ran = [];
    for (const bad of [{ ...read, task: 'Write a headline.' },
      { ...read, files: [{ name: 'a.png' }] },
      { ...read, guides: ['skills/x.md'] }]) {
      await assert.rejects(paid({ ruleRead: bad }, ran), /only a rule/);
    }
    await assert.rejects(paid({ provider: 'google', ruleRead: read,
      model: 'gemini-x' }, ran));
    assert.equal(ran.length, 0);
  });
