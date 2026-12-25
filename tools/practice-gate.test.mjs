// The release gate over the practice clients: what passes a
// conversation, what a round needs, and what makes a pass old.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  conversationPass, filedText, interviewFingerprint, releaseProblems,
  roundProblems, SERVICES, unfiled,
} from './lib/practice-gate.mjs';

const good = { ending: 'approved', score: 93, guesses: [] };

test('a conversation passes on 90 with nothing that matters guessed', () => {
  assert.equal(conversationPass(good), true);
  assert.equal(conversationPass({ ...good, score: 89 }), false);
  assert.equal(conversationPass({ ...good,
    guesses: [{ what: 'prices', matters: true }] }), false);
  assert.equal(conversationPass({ ...good,
    guesses: [{ what: 'font', matters: false }] }), true);
});

test('a conversation that broke never passes', () => {
  assert.equal(conversationPass({ ...good, ending: 'broke' }), false);
});

const results = (n) => Array.from({ length: n }, (_, i) => ({
  clientId: `c${i}`, service: SERVICES[i % SERVICES.length], kept: false,
  ...good }));
const round = (more = {}) => ({ fingerprint: 'abc', results: results(20),
  ...more });

test('a full passing round leaves no problem', () => {
  assert.deepEqual(roundProblems(round(), 'abc', []), []);
});

test('each shortfall is named', () => {
  const says = (r, now, kept, re) => assert.match(
    roundProblems(r, now, kept).join('; '), re);
  says(undefined, 'abc', [], /no round/);
  says(round(), 'changed', [], /old/);
  says(round({ results: results(19) }), 'abc', [], /19 new clients/);
  says(round({ results: results(20).map((x) => ({ ...x,
    service: 'website' })) }), 'abc', [], /service/);
  says(round(), 'abc', ['old-failure'], /old-failure/);
  says(round({ results: [...results(20), { ...good, clientId: 'bad',
    service: 'website', kept: true, score: 70 }] }), 'abc', ['bad'],
  /bad did not pass/);
});

function fakeRepo() {
  const root = mkdtempSync(path.join(tmpdir(), 'gate-'));
  const put = (f, t) => {
    mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    writeFileSync(path.join(root, f), t);
  };
  put('packages/runner/src/intake-agents.ts', 'a');
  put('org/intake/website.json', '{}');
  put('agents/client-onboarding/agent.md', 'guide');
  put('skills/client-onboarding/SKILL.md', 'know-how');
  return { root, put };
}

test('a change of prompt, guide, tool or model makes the pass old', () => {
  const r = fakeRepo();
  const before = interviewFingerprint(r.root, 'm1');
  assert.equal(interviewFingerprint(r.root, 'm1'), before);
  assert.notEqual(interviewFingerprint(r.root, 'm2'), before);
  for (const [file, text] of [
    ['packages/runner/src/intake-agents.ts', 'b'],
    ['org/intake/website.json', '{"a":1}'],
    ['skills/client-onboarding/SKILL.md', 'new know-how'],
    ['packages/runner/src/intake-new-tool.ts', 'tool']]) {
    const was = interviewFingerprint(r.root, 'm1');
    r.put(file, text);
    assert.notEqual(interviewFingerprint(r.root, 'm1'), was, file);
  }
});

test('filed JSON keeps the line limit and reads back whole', () => {
  const value = { a: 'word '.repeat(60), b: [{ c: 'ع'.repeat(200) }],
    d: 'short', n: 3, e: 'two\nlines' };
  const text = filedText(value);
  for (const line of text.split('\n')) assert.ok(line.length <= 80, line);
  assert.deepEqual(unfiled(JSON.parse(text)), value);
});

test('the standing round is read from the tree and judged', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'release-'));
  assert.deepEqual(releaseProblems(root, 'm'), ['no round has been run']);
});
