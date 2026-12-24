import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  standingFact, spendFact, reviewLines, otherClassLines, callFormLines,
  directorLines, neverRoute,
} from './lib/build-facts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORG = { agents: [
  { id: 'boss', reportsTo: null, manages: ['a', 'b'] },
  { id: 'a', reportsTo: 'boss', manages: [] },
  { id: 'b', reportsTo: 'boss', manages: [] }] };
const text = (l) => l.join(' ').replace(/\s+/g, ' ');
const agent = (id) => fs.readFileSync(
  path.join(ROOT, 'agents', id, 'agent.md'), 'utf8').replace(/\s+/g, ' ');

test('a class says who owns its standing release, or that none does', () => {
  const st = [{ id: 'plan', owner: 'b' }];
  assert.match(standingFact({ standing: "plan" }, st),
    /`plan` covers it, owned by `b`/);
  assert.match(standingFact({ standing: null }, st), /none covers it/);
});

test('only a spending class carries the amount line', () => {
  assert.match(spendFact({ kind: 'paid' }), /string with two decimals/);
  assert.equal(spendFact({ kind: 'internal' }), null);
});

test('review lines name maker, signer and the signer\'s manager', () => {
  const arts = [{ id: 'doc', producer: 'a', reviewers: ['b'], signOff: 'b' }];
  assert.match(text(reviewLines('b', arts, ORG)),
    /you are the signer, under `boss`\. +- `doc` \(you sign\): maker `a`/);
  assert.match(text(reviewLines('a', arts, ORG)), /You review or sign none/);
});

test('other classes: those the pack names, and protective ones nearby', () => {
  const classes = [
    { id: 'go', owner: 'b', kind: 'paid', what: 'Go', level0: 'person',
      from: ['skills/a/SKILL.md'] },
    { id: 'stop', owner: 'b', kind: 'protective', what: 'Stop',
      level0: 'alone', from: ['skills/a/SKILL.md'] }];
  const t = text(otherClassLines('a', classes, [], ORG));
  assert.match(t, /`go`, owned by `b`/);
  assert.match(t, /Protective classes you may need to ask for - `stop`/);
});

test('call forms and the director routes are generated', () => {
  assert.match(text(callFormLines()), /two decimals.*never to what it read/);
  assert.deepEqual(directorLines('a', ORG), []);
  assert.match(text(directorLines('boss', ORG)), /a held piece: you decide it/);
});

test('real files: every role has the new blocks', () => {
  const ids = fs.readdirSync(path.join(ROOT, 'agents'));
  assert.equal(ids.length, 31);
  for (const id of ids) {
    const t = agent(id);
    for (const h of ['### Artifacts you review or sign',
      '### Classes of other roles', '### Worked call forms']) {
      assert.ok(t.includes(h), `${id}: ${h}`);
    }
    assert.match(t, /Client's words:/, id);
    assert.match(t, /request the product never does/, id);
  }
  assert.ok(agent('managing-director')
    .includes('Where your manager rules end'));
  assert.ok(!agent('copywriter').includes('Where your manager rules end'));
  assert.match(agent('ppc-specialist'),
    /optimise-bids-and-budgets.*`amount`, a string with two decimals/);
});

test('the never block routes to the manager; the director decides', () => {
  assert.match(text(neverRoute('a', ORG)), /^Escalate it to your own manager/);
  assert.match(text(neverRoute('boss', ORG)), /^You have no manager/);
  assert.match(agent('copywriter'), /decides, at every level\. Escalate it/);
  assert.match(agent('managing-director'),
    /at every level\. You have no manager: you decide it/);
});
