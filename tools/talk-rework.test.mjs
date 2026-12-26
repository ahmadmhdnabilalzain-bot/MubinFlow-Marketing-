// After "does not stand" the record's writer reworks it in the run; it
// goes on only changed and taken by the one who asked (LEDGER 5dp).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';
import { handedOver } from './lib/gap-handover.mjs';
import { openingReceipt } from './lib/opening-receipt.mjs';
import { DIRECTOR, openingTalk } from './lib/opening-talk.mjs';
import { WRITER } from './lib/preview-prompt.mjs';

const OLD = 'The study.';
const NEW = 'The study, with the first screen named.';

/** One stand-in for every seat. `again`: what the writer reworks into. */
function seats({ again = NEW, taken = true } = {}) {
  const seen = { reworks: [], asked: [], order: [] };
  const seat = (task) => {
    if (task.includes('cannot stay as it is')) {
      seen.reworks.push(task);
      seen.order.push('make');
      return again;
    }
    if (task.includes('Confirm or not')) {
      seen.asked.push(task);
      return JSON.stringify({ settled: taken, words: 'My answer.' });
    }
    if (task.includes('"stands"')) {
      seen.order.push('ruling');
      return ruled('Name the screen.', false);
    }
    if (task.includes('"confirmed"')) return had('I have it.');
    if (task.includes('"settled"')) {
      return '{"settled":false,"words":"Which screen is first?"}';
    }
    return 'As before.';
  };
  return { ...seen, seat };
}

function job(seat) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-rework-'));
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, '{}');
  return [{ file, order: {}, jobNumber: 'J1' },
    { jobsRoot: root, ask: async (c) => ({ text: seat(c.task),
      costUsd: 0 }) }];
}

/** The studies step's own call. */
async function studies(how) {
  const s = seats(how);
  const got = await openingReceipt(...job(s.seat),
    { actions: ['website:build'], material: OLD });
  return { ...s, got };
}

test('studies choice: the director reworks, the developer takes it',
  async () => {
    const { got, reworks, asked } = await studies();
    assert.equal(got.refusal, undefined, got.refusal?.message);
    assert.ok(reworks[0].includes(OLD), 'not given its own record');
    assert.match(reworks[0], /Name the screen\./);
    assert.match(reworks[0], /Which screen is first\?/);
    assert.match(asked[0], /first screen named/);
    assert.match(got.record, /first screen named/);
  });

test('studies choice: the same record again holds, no one asked',
  async () => {
    for (const again of [OLD, ' The   study.\u200B ', '']) {
      const { got, asked } = await studies({ again });
      assert.match(got.refusal.message, /not acted on/);
      assert.equal(asked.length, 0);
    }
  });

test('studies choice: a rework the developer does not take holds',
  async () => {
    const { got, order } = await studies({ taken: false });
    assert.match(got.refusal.message, /not acted on|did not take/);
    // two makes, and a third only after the manager is called again
    assert.deepEqual(order, ['ruling', 'make', 'make', 'ruling', 'make']);
    assert.doesNotMatch(got.note ?? '', /first screen named/);
  });

const GAP = { action: 'voice-over', is: 'a voice over', why: 'none' };
const notes = (note, channel) => async (how) => {
  const s = seats(how);
  const got = await handedOver([{ gap: GAP, note,
    near: [{ file: 'n.md', body: OLD }] }], { talks: jobTalks(),
    maker: 'film-editor', say: async (_r, _s, t, ch) => (!channel
      || ch === channel ? s.seat(t) : '{"settled":true,"words":"Y"}') });
  return { ...s, got };
};
const SITES = {
  'research notes': notes(undefined),
  'dropped guide': notes('web guide refused: no source', 'guide-dropped'),
  'opening note': async (how) => {
    const s = seats(how);
    return { ...s, got: await openingTalk(...job(s.seat), OLD) };
  },
};

for (const [name, run] of Object.entries(SITES)) {
  test(`${name}: its writer reworks it and the asker takes it`,
    async () => {
      const { got, reworks, asked } = await run();
      assert.ok(reworks[0]?.includes(OLD), 'not given its own record');
      assert.match(reworks[0], /Name the screen\./);
      assert.match(asked[0], /first screen named/);
      assert.match(typeof got === 'string' ? got : got.note,
        /first screen named/);
    });

  test(`${name}: the same record, or a no, holds`, async () => {
    await assert.rejects(run({ again: ' ' }),
      /not acted on|gave no words/);
    await assert.rejects(run({ taken: false }), /not acted on|did not take/);
  });
}

test('opening note: the prompt writer, who uses it, is the one who takes it',
  async () => {
    const s = seats();
    const [ctx, deps] = job(s.seat);
    await openingTalk(ctx, deps, OLD);
    const file = path.join(path.dirname(ctx.file), 'docs',
      'opening-talks.json');
    const [talk] = [JSON.parse(fs.readFileSync(file, 'utf8'))].flat()
      .flatMap((x) => x.talks ?? x);
    const taking = talk.turns.filter((x) => x.takes);
    assert.deepEqual(taking.map((x) => [x.kind, x.by]),
      [['confirm', WRITER]]);
    assert.notEqual(WRITER, DIRECTOR);
    assert.match(s.asked[0], /wrote it again/);
  });

test('a rework longer than a turn may hold is not filed and does not close',
  async () => {
    const long = `first screen ${'x'.repeat(100_001)}`;
    const { got, asked } = await studies({ again: long });
    assert.match(got.refusal?.message ?? '', /nothing is cut|not acted on/);
    assert.equal(asked.length, 0);
    assert.equal(got.record, undefined);
  });
