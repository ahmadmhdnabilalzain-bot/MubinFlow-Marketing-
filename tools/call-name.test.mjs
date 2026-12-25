// The owner, 25 December 2026: the old way of calling an agent is
// removed. A call names its channel; one that names none is refused.
// And every seat call offers the open talk, save the two named readers.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { knownSteps, unnamedProblem } from './lib/call-name.mjs';
import { NO_OPEN_ASK } from './lib/open-talk.mjs';
import { FRESH_SYSTEM, freshTask } from './lib/fresh-eyes.mjs';
import { SYSTEM } from './lib/rule-reader.mjs';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const DOOR = pathToFileURL(path.join(ROOT, 'tools/lib/claude-ask.mjs'));

test('a call planted the old way is refused and costs nothing',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'old-way-'));
    const file = path.join(dir, 'planted.mjs');
    fs.writeFileSync(file, `import { claudeAsk } from '${DOOR}';\n`
      + 'export const old = (channel) => claudeAsk({ model: \'x\', '
      + 'task: \'t\', ...(channel ? { channel } : {}) });\n');
    const { old } = await import(pathToFileURL(file));
    await assert.rejects(old(),
      /names no channel and no work; pass one of `channel:`/);
    await assert.rejects(old('made-up'), /"made-up" is no channel/);
    fs.rmSync(dir, { recursive: true, force: true });
  });

test('a named channel passes; the list holds only real callers', () => {
  assert.equal(unnamedProblem({ channel: 'open-talk' }), null);
  assert.match(unnamedProblem({}), /names no channel and no work/);
  for (const f of read('org/talk-unnamed.json').callers) {
    assert.ok(fs.existsSync(path.join(ROOT, f)), `${f} is gone`);
  }
});

test('own work names a known step whose result a row hands on', () => {
  assert.equal(unnamedProblem({ work: 'website-copy' }), null);
  assert.equal(unnamedProblem({ work: 'draft' }), null);
  assert.equal(unnamedProblem({ work: 'bench' }), null);
  assert.match(unnamedProblem({ work: 'chat-with-a-friend' }),
    /is no known step/);
  assert.match(unnamedProblem({ work: 'final' }), /no row is named/);
  assert.match(unnamedProblem({ work: 'draft', channel: 'open-talk' }),
    /names both/);
});

test('the work data names real steps and rows, each closed run why',
  () => {
    const data = read('org/talk-work.json');
    const ids = read('org/talk-channels.json').channels.map((c) => c.id);
    assert.ok(Object.keys(data.handedOn).length >= 100);
    assert.equal(data.closed.length, 3);
    for (const [step, row] of Object.entries(data.handedOn)) {
      assert.ok(knownSteps().includes(step), `${step} is no step`);
      assert.ok(ids.includes(row), `${step}: ${row} is no row`);
    }
    for (const c of data.closed) assert.ok(c.reason.join(' ').length > 20);
  });

test('every agent of the roster is offered the open talk', async () => {
  const w = openTalkWorld();
  const ids = read('org/org.json').agents.map((a) => a.id);
  for (const role of ids) {
    await w.run(() => 'Done.', `s-${role}`, 'Do the work.', role);
    const { system } = w.seen.at(-1);
    assert.match(system, /Ask whoever knows before you guess/, role);
  }
  assert.equal(w.seen.length, ids.length);
});

test('only the two named readers are not offered it', async () => {
  assert.deepEqual(NO_OPEN_ASK.map((x) => x.seat),
    ['rule read', 'blind read']);
  const reads = [[SYSTEM, '--- the draft ---\nWords.'],
    [FRESH_SYSTEM, freshTask([])]];
  for (const [i, [system, task]] of reads.entries()) {
    assert.ok(NO_OPEN_ASK[i].is({ system, task, files: [], guides: [] }),
      NO_OPEN_ASK[i].seat);
  }
});

test('a seat that does not ask sends what was sent before, plus the '
  + 'invite', async () => {
  const w = openTalkWorld();
  await w.run(() => 'Done.');
  const [{ system, task }] = w.seen;
  const invite = /Ask whoever knows[^\n]*/.exec(system)[0];
  const rest = system.replace(`${invite}\n\n`, '');
  assert.equal(rest.includes('Ask whoever knows'), false);
  assert.ok(rest.includes('Answer in one line.'));
  assert.equal(task.endsWith('Write the hero line of the home page.'), true);
});
