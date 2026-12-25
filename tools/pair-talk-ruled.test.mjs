// A ruling against a judged piece is handed to its maker, and only a
// version not judged before meets it (pair, interface and templates beats).
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pairTalk } from './lib/pair-talk.mjs';
import { fileBeat, oursOf } from './interface-beat.mjs';

const ORDER = 'Set the headline in the heavier face.';

function seats(t) {
  const asked = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pair-ruled-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const say = async (agent, c) => {
    asked.push({ agent, task: c.task });
    if (c.task.startsWith('Rule on')) {
      return JSON.stringify({ stands: false, words: ORDER });
    }
    if (c.task.includes('confirm')) {
      return '{"confirmed": true, "words": "understood"}';
    }
    return 'I will set it heavier.';
  };
  return { file: path.join(dir, 'row.json'), say, asked };
}
const handed = (asked) => asked.filter((x) => x.agent === 'logo-designer'
  && x.task.includes(ORDER) && !x.task.includes('"confirmed"'));
const lost = (round, version) => ({ round, version, outcome: 'lose',
  reasons: { verdict: ['weak type'] } });

async function ruled(t) {
  const s = seats(t);
  fs.writeFileSync(s.file, '{}');
  let talk;
  const run = async (v) => {
    talk = await pairTalk(s.file, v, { maker: 'logo-designer', say: s.say });
    return talk;
  };
  for (let n = 1; n <= 8 && talk?.stands !== false; n += 1) {
    await run(lost(n, 'one'));
  }
  assert.equal(talk.stands, false);
  return { ...s, run, talk };
}

test('the maker is handed the ruling once; the same piece holds', async (t) => {
  const s = await ruled(t);
  assert.equal(s.talk.acted, undefined);
  assert.equal(handed(s.asked).length, 1);
  const again = await s.run(lost(9, 'one'));
  assert.equal(again.acted, undefined);
  assert.equal(handed(s.asked).length, 1);
});

test('a piece with no fingerprint never meets a ruling', async (t) => {
  const s = await ruled(t);
  assert.equal((await s.run(lost(9, undefined))).acted, undefined);
});

test('a changed piece meets the ruling and stops nothing', async (t) => {
  const s = await ruled(t);
  const talk = await s.run({ ...lost(9, 'two'), outcome: 'win' });
  assert.ok(talk.acted, JSON.stringify(talk.turns.at(-1)));
  assert.ok(talk.turns.some((x) => x.text === 'I will set it heavier.'));
  const { ruledMet } = await import('./lib/judge-talk.mjs');
  assert.equal(ruledMet(talk), true);
});

test('filing a new verdict keeps what was ruled on', async (t) => {
  const s = seats(t);
  fs.writeFileSync(s.file, JSON.stringify({ ruledOn: { a: 1 } }));
  await fileBeat(s.file, { pair: 'p', date: 'd', outcome: 'ours',
    version: 'x', rounds: [] }, s.say);
  assert.deepEqual(JSON.parse(fs.readFileSync(s.file)).ruledOn.a, 1);
});

test('a live reply alone never makes the interface a new piece', async () => {
  const of = async (reply, tool) => {
    const lib = async () => ({ marketingConnect: async () => ({
      getServerVersion: () => 1, getServerCapabilities: () => 2,
      getInstructions: () => 'use it', close: async () => {},
      listTools: async () => ({ tools: [tool] }),
      callTool: async () => ({ content: [{ text: reply }] }) }) });
    return oursOf({ mcp: { list: true, calls: [{ name: 'status' }] } },
      'http://x', lib);
  };
  const first = await of('at 10:00', 'browse');
  const later = await of('at 10:05', 'browse');
  assert.notEqual(first.text, later.text);
  assert.equal(first.version, later.version);
  assert.notEqual(first.version, (await of('at 10:00', 'search')).version);
});
