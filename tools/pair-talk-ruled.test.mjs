// A ruling against a judged piece is handed to its maker, and only a
// version not judged before meets it (pair, interface and templates beats).
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pairTalk, stopIfRuled } from './lib/pair-talk.mjs';
import { fileBeat, oursOf } from './interface-beat.mjs';
import { reopenHeld } from './talk-reopen.mjs';

const ORDER = 'Set the headline in the heavier face.';

function seats(t, answers = {}) {
  const asked = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pair-ruled-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const say = async (agent, c) => {
    asked.push({ agent, task: c.task });
    const { maker = true, asker = true } = answers;
    if (c.task.startsWith('The manager ruled')) {
      return JSON.stringify({ takes: maker,
        words: maker ? 'I will set it heavier.' : 'I will not.' });
    }
    if (c.task.includes('"settled"')) {
      return JSON.stringify({ settled: asker, words: asker
        ? 'It reads well now.' : 'Still thin.' });
    }
    if (c.task.startsWith('Rule on')) {
      return JSON.stringify({ stands: false, words: ORDER });
    }
    if (c.task.includes('confirm')) {
      return '{"confirmed": true, "words": "understood"}';
    }
    return 'noted';
  };
  return { file: path.join(dir, 'row.json'), say, asked };
}
const handed = (asked) => asked.filter((x) => x.agent === 'logo-designer'
  && x.task.startsWith('The manager ruled'));
const lost = (round, version) => ({ round, version, outcome: 'lose',
  reasons: { verdict: ['weak type'] } });

async function ruled(t, answers) {
  const s = seats(t, answers);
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

const win = (version) => ({ ...lost(9, version), outcome: 'win' });
const checks = (asked) => asked.filter((x) => x.agent === 'creative-director'
  && x.task.includes('"settled"'));

test('the one who asked reads the changed piece again', async (t) => {
  const s = await ruled(t);
  assert.ok((await s.run(win('two'))).acted);
  assert.equal(checks(s.asked).length, 1);
});

test('the asker\'s no sends the work back once more', async (t) => {
  const s = await ruled(t);
  assert.equal((await s.run(lost(9, 'two'))).acted, undefined);
  assert.ok((await s.run(win('three'))).acted);
});

test('a changed piece that still loses twice stays held', async (t) => {
  const s = await ruled(t);
  assert.equal((await s.run(lost(9, 'two'))).acted, undefined);
  assert.equal((await s.run(lost(9, 'three'))).acted, undefined);
  stopIfRuled(await s.run(win('four')));
  assert.equal(process.exitCode, 1);
  process.exitCode = 0;
});

test('the asker\'s second no holds the piece for good', async (t) => {
  const s = await ruled(t, { asker: false });
  for (const v of ['two', 'three', 'four', 'five']) {
    assert.equal((await s.run(win(v))).acted, undefined);
  }
  assert.equal(checks(s.asked).length, 2);
});

test('a maker that refuses leaves the ruling open', async (t) => {
  const s = await ruled(t, { maker: false });
  assert.equal((await s.run(win('two'))).acted, undefined);
  assert.equal((await s.run(win('three'))).acted, undefined);
  // its "no" is a question: answered, it is handed the ruling again
  assert.equal(handed(s.asked).length, 2);
});

test('comments and spacing do not make a new piece', async () => {
  const { versionOf } = await import('./lib/pair-talk.mjs');
  assert.equal(versionOf('<p>a</p>'), versionOf('<p>a</p>\n<!-- x -->\n'));
  assert.equal(versionOf('a { }'), versionOf('a /* y */ { }'));
  assert.notEqual(versionOf('<p>a</p>'), versionOf('<p>b</p>'));
});

test('a person reopens a refused ruling; the maker is asked again',
  async (t) => {
    const answers = { maker: false };
    const s = await ruled(t, answers);
    answers.maker = true;
    assert.equal((await s.run(win('two'))).acted, undefined);
    reopenHeld(s.file, 'Please take it on.');
    assert.equal((await s.run(win('two'))).acted, undefined);
    // handed, asked again on the answer, then on the person's words
    assert.equal(handed(s.asked).length, 3);
    assert.match(handed(s.asked)[2].task, /Please take it on/);
    assert.ok((await s.run(win('three'))).acted);
    process.exitCode = 0;
  });

test('after a reopen the maker hears the words and the judge reads again',
  async (t) => {
    const answers = { asker: false };
    const s = await ruled(t, answers);
    assert.equal((await s.run(win('two'))).acted, undefined);
    assert.equal((await s.run(win('three'))).acted, undefined);
    answers.asker = true;
    reopenHeld(s.file, 'Look once more.');
    assert.ok((await s.run(win('four'))).acted);
    assert.match(handed(s.asked).at(-1).task, /Look once more/);
    process.exitCode = 0;
  });

test('only a held talk is reopened, and only with words', async (t) => {
  const s = await ruled(t);
  assert.throws(() => reopenHeld(s.file, 'Again.'), /no one held talk/);
  const r = await ruled(t, { maker: false });
  assert.throws(() => reopenHeld(r.file, ' '), /needs the words/);
  process.exitCode = 0;
});

test('an old "I will not" is answered once and the maker is asked again',
  async (t) => {
    const answers = { maker: false };
    const s = await ruled(t, answers);
    // the record as it was once filed: the maker's words as a hold
    const kept = JSON.parse(fs.readFileSync(s.file));
    const old = kept.talks.at(-1);
    const from = old.turns.findLastIndex((x) => x.kind === 'ruling') + 1;
    old.turns = [...old.turns.slice(0, from).filter((x) => x.text),
      ...old.turns.slice(from).filter((x) => x.kind === 'confirm'),
      { by: 'logo-designer', kind: 'event', refusal: true,
        text: 'I will not change it.', at: old.turns.at(-1).at }];
    old.asks = {};
    fs.writeFileSync(s.file, JSON.stringify(kept));
    answers.maker = true;
    const before = s.asked.length;
    await s.run(lost(9, 'two'));
    const now = s.asked.slice(before);
    assert.equal(now.filter((x) => x.task.startsWith('Rule on')).length, 1);
    assert.equal(handed(now).length, 1);
    assert.match(now.find((x) => x.task.startsWith('Rule on')).task,
      /I will not change it/);
    process.exitCode = 0;
  });
