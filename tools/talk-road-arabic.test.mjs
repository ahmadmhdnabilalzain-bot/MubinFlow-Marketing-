// The arabic-pass gate road with the content door: every message holds the
// points of its kind before it is filed or acted on, a vague one goes back
// with the reasons, and the ruling manager sees the brief, the client's
// words, the work and the whole talk.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { writerGate } from './lib/arabic-talk.mjs';
import { inFull } from './lib/talk-full-testkit.mjs';

const AR = 'اسألنا';
const SENT = [{ id: 'h', en: 'Ask us', ar: AR }];
const flagOf = (task) => (/"settled"/.test(task) ? { settled: false }
  : /"stands"/.test(task) ? { stands: false }
    : /"confirmed"/.test(task) ? { confirmed: true } : {});

/** Every seat first says something vague, then the whole message. */
function world({ mended = () => `${AR}!` } = {}) {
  const log = [];
  const vague = new Set();
  let lines = 0;
  const say = async (role, move, task) => {
    log.push({ role, move, task });
    if (!vague.has(`${role} ${move}`)) {
      vague.add(`${role} ${move}`);
      return 'Make it stronger.';
    }
    const got = JSON.parse(inFull(task, flagOf(task), 'the headline reads '
      + 'as translated'));
    if (move === 'read') got.open = [{ id: 'h', why: 'translated' }];
    if (move === 'mend') got.lines = [{ id: 'h', ar: mended(lines += 1) }];
    return JSON.stringify(got);
  };
  const gate = async (list) => ({ approved: true,
    lines: list.map((l) => ({ ...l, ar: `${l.ar}.` })) });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'full-ar-'));
  const run = () => writerGate(gate, () => ({ dir, say,
    about: () => 'BRIEF: a bakery. CLIENT SAID: keep it warm.' }))(SENT);
  const talks = () => JSON.parse(fs.readFileSync(path.join(dir,
    fs.readdirSync(dir).find((f) => /^talk-.*\.json$/.test(f))))).talks;
  return { log, run, talks };
}

test('every message is whole before it is filed; a vague one goes back',
  async () => {
    const w = world();
    await w.run().catch(() => {});
    const turns = w.talks()[0].turns.filter((t) => t.kind !== 'event');
    assert.ok(turns.length >= 4, `only ${turns.length} turns`);
    for (const t of turns) {
      assert.doesNotMatch(t.text, /^Make it stronger/);
      assert.match(t.text, /piece: /, `${t.kind} is not whole: ${t.text}`);
    }
    const reask = w.log.filter((x) => x.task.includes('Sent back.'));
    assert.ok(reask.length >= 3, 'a vague message was not sent back');
    const no = turns.find((t) => t.kind === 'again');
    assert.match(no.text, /where: [\s\S]*becomes: [\s\S]*how: /);
    assert.match(turns.find((t) => t.kind === 'answer').text, /made: /);
  });

test('the ruling manager sees the brief, the client\'s words, the work '
  + 'and the whole talk', async () => {
  const w = world();
  await w.run().catch(() => {});
  const rule = w.log.find((x) => x.move === 'rule').task;
  assert.match(rule, /CLIENT SAID: keep it warm/);
  assert.match(rule, /Ask us/);
  for (const t of w.talks()[0].turns.filter((x) => x.kind === 'again')) {
    assert.ok(rule.includes(JSON.stringify(t.text).slice(1, -1)));
  }
  assert.match(w.talks()[0].turns.find((t) => t.kind === 'ruling').text,
    /decision: /);
});

test('a writer who never says it whole stops the road', async () => {
  const gate = async (list) => ({ approved: true,
    lines: list.map((l) => ({ ...l, ar: `${l.ar}.` })) });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'full-ar-'));
  await assert.rejects(writerGate(gate, () => ({ dir,
    say: async () => '{"settled":true,"words":"ok"}' }))(SENT),
  /not whole: Sent back\./);
});
