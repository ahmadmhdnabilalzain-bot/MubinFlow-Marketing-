// A card picture that was made stays made: a run that dies before the
// reader has read it reads it next time and buys no other. A silent
// reader costs no picture, and no road asks for ever (card-preview).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { standInWriter } from './lib/card-prompt-write.mjs';
import { previewCard } from './lib/card-preview-run.mjs';
import { had, liftingText } from './lib/had-testkit.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { FORM } from './lib/talk-say.mjs';
import { noAnswer } from './lib/seat-silence.mjs';
import { releaseFile } from './lib/talk-release.mjs';
import { PNG } from './lib/preview-testkit.mjs';

const T0 = Date.parse('2027-01-01T09:00:00.000Z');
const card = { id: 'c1', headline: 'One name. A system.',
  lead: 'Choose your system.',
  firstScreen: 'Real company fleet and client home screens rise.',
  look: '#F4F6F8 on #10151C headline. Inter with IBM Plex Sans Arabic.',
  motion: 'Still.' };
const facts = { products: ['A - One', 'A - Two'], marks: ['Live'],
  actions: ['Start Two', 'Book a demo'], rivals: ['Salesforce'],
  footer: ['DET Licence No. 1633275', '\u00a9 2026 Q'] };
const good = [card.headline, card.lead, ...facts.products,
  ...facts.actions, ...facts.marks, ...facts.footer];
const bad = good.slice(1);
const same = { logo: { differences: [] }, screens: ['client-home',
  'company-fleet'].map((id) => ({ id, differences: [] })) };
const order = { brand: { logo: { file: 'mubinflow-wordmark-paper.svg' } } };

/** A card whose pictures read as `reads` in turn (the last repeats).
 * `state.said()` answers each time the reader is asked to confirm. */
function cardRoad(t, reads) {
  t.mock.timers.enable({ apis: ['Date'], now: T0 });
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'card-mend-'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-mend-f-'));
  const copy = `${out}-dead`;
  t.after(() => [out, dir, copy].forEach((d) =>
    fs.rmSync(d, { recursive: true, force: true })));
  for (const f of ['client-home.png', 'company-fleet.png',
    'mubinflow-wordmark-paper.svg']) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  const state = { said: () => 'yes', sent: 0, reads: 0, asked: [],
    clock: 0, killed: false,
    managerStands: false };
  const die = () => {
    state.killed = true;
    fs.cpSync(out, copy, { recursive: true });
    // a dead run's locks are stale; this process is still alive
    fs.readdirSync(copy, { recursive: true }).map(String)
      .filter((f) => f.endsWith('.lock')).forEach((f) => fs.rmSync(
        path.join(copy, f), { recursive: true, force: true }));
    throw new Error('the run was killed');
  };
  const confirm = () => {
    const got = state.said();
    state.asked.push(got);
    if (got === 'killed') die();
    if (got === 'mute') throw noAnswer('no answer');
    return { text: JSON.stringify({ settled: got === 'yes',
      words: got === 'yes' ? 'It is right.' : 'Still wrong.' }) };
  };
  const ask = async (q) => {
    if (q.prompting) return standInWriter(q);
    if (liftingText(q)) return liftingText(q);
    const say = (text) => ({ text });
    if (q.task.startsWith(TALK_FORM.rule)) {
      return say(JSON.stringify({ stands: state.managerStands,
        words: 'decided by the manager' }));
    }
    if (q.task.startsWith(TALK_FORM.have)) return say(had('I have it.'));
    if (q.task.startsWith(FORM.confirm)) {
      // before any ruling a clean remake is all that gets a yes
      return q.task.includes('"reading"') ? confirm()
        : say('{"settled":false,"words":"it is still wrong"}');
    }
    if (/^(The manager ruled|The reader holds)/.test(q.task)) {
      return say('The lettering has to change.');
    }
    const lines = reads[Math.min(state.reads++, reads.length - 1)];
    return { costUsd: 0.01,
      text: JSON.stringify({ faults: [], ...same, lines }) };
  };
  const d = { model: 'm', ask, image: async () => {
    state.sent += 1;
    return { png: PNG, costUsd: 0.1 };
  } };
  const run = async () => {
    t.mock.timers.setTime(T0 + (state.clock += 5 * 3600_000));
    const row = await previewCard({ ...card, planId: 'call-1' }, { out,
      order, opts: { 'screens-dir': dir, 'brand-dir': dir }, facts }, d)
      .catch((e) => ({ outcome: 'threw', reasons: [e.message] }));
    if (fs.existsSync(copy)) {
      fs.rmSync(out, { recursive: true, force: true });
      fs.renameSync(copy, out);
    }
    return row;
  };
  const talk = () => JSON.parse(fs.readFileSync(
    path.join(out, 'talks-c1.json'), 'utf8'))[0];
  const hand = (name) => fs.writeFileSync(path.join(out, 'c1-handed.png'),
    Buffer.concat([PNG, Buffer.from(name)]));
  return { state, run, talk, hand, die, out };
}

/** Both paid takes faulted and ruled out; a picture is handed in. */
async function handed(t) {
  const w = cardRoad(t, [bad, bad, good]);
  assert.equal((await w.run()).outcome, 'held');
  assert.equal(w.talk().stands, false);
  w.hand('first');
  return w;
}

test('killed before the read of a paid remake: read, not bought again',
  async (t) => {
    const w = cardRoad(t, [bad, good]);
    const says = ['killed'];
    w.state.said = () => says.shift() ?? 'yes';
    await w.run();
    assert.ok(w.state.killed);
    const row = await w.run();
    assert.equal(row.outcome, 'passed', row.reasons.join('; '));
    assert.equal(w.state.sent, 2, 'the two takes, no third');
    assert.deepEqual(w.state.asked, ['killed', 'yes']);
  });

test('killed before the read of a handed picture: it is read', async (t) => {
  const w = await handed(t);
  const says = ['killed'];
  w.state.said = () => says.shift() ?? 'yes';
  await w.run();
  assert.ok(w.state.killed);
  const row = await w.run();
  assert.equal(row.outcome, 'passed', row.reasons.join('; '));
  assert.ok(w.talk().acted, JSON.stringify(w.talk().turns.slice(-5)));
  assert.equal(w.state.sent, 2);
});

test('killed at the first change after the yes: the talk closes',
  async (t) => {
    const w = await handed(t);
    const rename = fs.renameSync;
    let armed = false;
    t.mock.method(fs, 'renameSync', (from, to) => {
      rename(from, to);
      if (!armed || !/(talks|pictures)-c1\.json$/.test(String(to))) return;
      armed = false;
      w.die();
    });
    w.state.said = () => {
      armed = !w.state.killed;
      return 'yes';
    };
    await w.run();
    assert.ok(w.state.killed);
    const row = await w.run();
    assert.equal(row.outcome, 'passed', row.reasons.join('; '));
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns.slice(-5)));
  });

test('silent, then no, then yes: no picture is lost or bought', async (t) => {
  const w = await handed(t);
  const says = ['mute', 'no'];
  w.state.said = () => says.shift() ?? 'yes';
  await w.run();
  assert.ok(!w.talk().acted);
  await w.run();
  assert.deepEqual(w.state.asked, ['mute', 'no']);
  w.hand('second');
  const row = await w.run();
  assert.equal(row.outcome, 'passed', row.reasons.join('; '));
  assert.ok(w.talk().acted, JSON.stringify(w.talk().turns.slice(-5)));
  assert.equal(w.state.sent, 2);
});

test('a reader silent for ever is not asked for ever', async (t) => {
  const w = await handed(t);
  w.state.said = () => 'mute';
  for (let i = 0; i < 8; i += 1) await w.run();
  assert.equal(w.state.asked.length, 4, JSON.stringify(w.state.asked));
  assert.equal(w.state.sent, 2);
  assert.ok(w.talk().turns.some((x) => x.takes),
    'the manager reads in the reader\'s place');
});

test('a no on a handed picture keeps the card held', async (t) => {
  const w = await handed(t);
  w.state.said = () => 'no';
  for (let i = 0; i < 2; i += 1) {
    assert.equal((await w.run()).outcome, 'held');
  }
  assert.deepEqual(w.state.asked, ['no'], 'a refused picture is read once');
  assert.ok(!w.talk().acted, JSON.stringify(w.talk().turns.slice(-4)));
});

const unmetOf = (w) => JSON.parse(fs.readFileSync(
  path.join(w.out, 'pictures-c1.json'), 'utf8')).pictures
  .filter((p) => p.unmet).length;

test('the manager reads in a silent reader\'s place and says yes',
  async (t) => {
    const w = await handed(t);
    w.state.said = () => 'mute';
    w.state.managerStands = true;
    let row;
    for (let i = 0; i < 8 && row?.outcome !== 'passed'; i += 1) {
      row = await w.run();
    }
    assert.equal(w.state.asked.length, 4);
    assert.equal(row.outcome, 'passed', row.reasons.join('; '));
    assert.equal(unmetOf(w), 0);
    assert.equal(w.state.sent, 2);
  });

test('the ruling taken back after the reader\'s no: the card passes',
  async (t) => {
    const w = await handed(t);
    w.state.said = () => 'no';
    assert.equal((await w.run()).outcome, 'held');
    // the engine's own take-back, filed on the talk as the manager's
    const { marketingTalkRuledAgain } = await import(
      '../packages/engine/src/marketing/index.ts');
    const { tookBack } = await import('./lib/talk-second.mjs');
    const file = path.join(w.out, 'talks-c1.json');
    const [talk] = JSON.parse(fs.readFileSync(file, 'utf8'));
    const at = new Date().toISOString();
    const back = marketingTalkRuledAgain(tookBack(talk, at), talk.ruler,
      'It may stand as it is.', at, true);
    assert.ok(back.ok, back.why);
    fs.writeFileSync(file, JSON.stringify([back.talk]));
    const row = await w.run();
    assert.equal(row.outcome, 'passed', row.reasons.join('; '));
    assert.equal(unmetOf(w), 0);
    assert.equal(w.state.sent, 2);
  });

test('released after two noes, the accepted take is the card', async (t) => {
  const w = await handed(t);
  const says = ['no', 'no'];
  w.state.said = () => says.shift() ?? 'yes';
  await w.run();
  w.hand('second');
  await w.run();
  releaseFile(path.join(w.out, 'talks-c1.json'), 'One more try.',
    'account-manager', w.talk().id);
  const row = await w.run();
  assert.deepEqual(w.state.asked, ['no', 'no', 'yes']);
  assert.equal(row.outcome, 'passed', row.reasons.join('; '));
  assert.equal(w.state.sent, 3, 'the release buys its one take, no more');
});
