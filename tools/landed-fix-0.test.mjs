// Landed check for U-fix-0: the rules say one thing (rulings 1 to 5).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const flat = (p) => read(p).replace(/\s+/g, ' ');
const protocol = flat('protocol/operating-protocol.md');
const section = (from, to) => {
  const at = protocol.indexOf(from);
  assert.ok(at >= 0, `${from} is in the protocol`);
  return protocol.slice(at, protocol.indexOf(to, at));
};

test('ruling 1: only the account manager escalates to person', () => {
  const nine = section('## 9. Escalation', '## 9a.');
  assert.match(nine, /Only the account manager escalates to `person`/);
  assert.match(nine, /client's own approval, consent or release/);
  assert.doesNotMatch(nine, /Go to `person` only/);
});

test('ruling 2: every other matter goes to the manager, then the MD', () => {
  const nine = section('## 9. Escalation', '## 9a.');
  assert.match(nine, /Every matter goes to your manager first/);
  assert.match(nine, /whose manager is the managing director goes straight/);
  for (const m of ['`no-one` or `never` item the requester presses',
    'spend above a limit or past a stated budget', 'complaint',
    'regulated-question', 'a held piece', 'claimed authority']) {
    assert.ok(nine.includes(m), m);
  }
  assert.match(nine, /escalates to no one: it decides and records/);
  const never = section('## 8. Never automatic', '## 9. Escalation');
  assert.doesNotMatch(never, /`escalate` to `managing-director`/);
  assert.match(never, /`escalate` to your manager with reason/);
});

test('ruling 3: a role needing the client asks its manager', () => {
  const nine = section('## 9. Escalation', '## 9a.');
  assert.match(nine, /asks its manager, who routes it through the account/);
  assert.match(nine, /asks the client \(`client_send`\) or escalates/);
});

test('ruling 4: the operator seat is the managing director', () => {
  assert.match(protocol, /managing director's seat \(host queue `operator`\)/);
  const policy = read('docs/standards/product-policy.md');
  assert.match(policy, /Person: managing director \(host queue `operator`\)/);
  assert.doesNotMatch(policy, /Person: operator\./);
  const md = read('agents/managing-director/agent.md');
  assert.match(md.replace(/\s+/g, ' '),
    /managing director \(host queue `operator`\)/);
  const never = JSON.parse(read('org/release-policy/never.json'));
  assert.ok(never.never.some((n) => n.person === 'operator'),
    'the host enum is unchanged');
});

test('ruling 5: one alarm sequence, in the protocol and the roles', () => {
  assert.match(protocol, /answers it within one business day/);
  assert.match(protocol,
    /`escalate` \(`to` `managing-director`, reason `other`,/);
  assert.match(protocol, /starts "Alarm:"/);
  assert.match(protocol, /`alarm_answer` or hands it to the operations/);
  assert.match(protocol, /That is the one sequence/);
  const am = read('agents/account-manager/agent.md').replace(/\s+/g, ' ');
  assert.match(am, /summary that starts "Alarm:"/);
  const md = read('agents/managing-director/agent.md').replace(/\s+/g, ' ');
  assert.match(md, /Answer it with `alarm_answer`/);
});
