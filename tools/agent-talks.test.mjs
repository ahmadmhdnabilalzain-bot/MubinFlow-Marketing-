import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { listFaults, talkSites, unbuilt } from './lib/agent-talks.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const LIST = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/agent-talks.json'), 'utf8'));

test('every way one agent reaches another is on the list', () => {
  assert.deepEqual(listFaults(LIST, ROOT), []);
});

test('a new channel that is not on the list is found', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'talks-'));
  const put = (f, text) => {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), text);
  };
  put('tools/lib/new-judge.mjs', 'await claudeAsk({ model });\n');
  put('packages/x/src/new-task.ts', 'await tx.create(c, "task", t);\n');
  put('tools/lib/plain.mjs', 'export const a = 1;\n');
  assert.deepEqual(talkSites(root), ['packages/x/src/new-task.ts',
    'tools/lib/new-judge.mjs']);
  const faults = listFaults({ gates: {}, channels: [], noTalk: [] }, root);
  assert.equal(faults.length, 2);
  fs.rmSync(root, { recursive: true, force: true });
});

test('a row with no confirmation is refused', () => {
  const bad = structuredClone(LIST);
  delete bad.channels[0].confirm;
  assert.ok(listFaults(bad, ROOT).includes(
    `${bad.channels[0].id}: no confirm`));
});

test('every channel on the list has its confirmation built', () => {
  assert.deepEqual(unbuilt(LIST, ROOT), []);
});
