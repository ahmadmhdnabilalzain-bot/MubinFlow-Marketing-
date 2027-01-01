// A ruling on a made thing: both paid makes are bought, so the thing is
// held for the Account Manager and nothing more is bought, on a rerun too.
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, job } from './lib/gen-loop-testkit.mjs';
import { openGate } from './lib/pre-make.mjs';
import { ruledTask } from './lib/ruling-case.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const judged = (c) => c.task.includes('--- the made thing ---');
const review = (c) => JSON.stringify({ adjustments: judged(c)
  ? [{ what: 'the handle is bent', where: 'left', rule: 'bar' }] : [],
checked: c.segments.map((s) => ({ segment: s.id, reason: 'read' })) });

/** Where a hand part's held rows go. */
const home = () => ({ job: 'JOB-1',
  rows: fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-rows-')) });

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-made-'));
  const seen = { asked: '', makes: 0, filed: null, dir };
  const run = () => generate(job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate(), shelf: { dir, take: true } }), {
    config: config(false),
    folder: { job: 'JOB-1' },
    model: fakeModel({ review,
      confirm: () => '{"settled":false,"words":"Still bent."}',
      adjust: () => JSON.stringify({ outcomes: [{ index: 0,
        status: 'applied', reason: 'straightened' }], text: 'draft v2' }),
      rule: (c) => {
        seen.asked = JSON.stringify(c);
        return ruled('It is not used.', false);
      } }),
    part: { save: (p) => { seen.filed = p.record; }, done: () => {},
      ...home() },
    render: async () => {
      seen.makes += 1;
      return { content: 'made', model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
    } });
  return { seen, run };
}

test('ruled no after two makes: held, nothing bought, also on a rerun',
  async () => {
    const { seen, run } = world();
    const held = /held for the Account Manager: made 2 times/;
    await assert.rejects(run(), held);
    assert.match(seen.asked, /held for the Account Manager and nothing more/);
    const { turns } = seen.filed.talks[0];
    const after = turns.slice(turns.findIndex((x) => x.kind === 'ruling') + 1);
    assert.deepEqual(after.filter((x) => x.kind === 'answer'), []);
    await assert.rejects(run(), held);
    assert.equal(seen.makes, 2);
    const rows = JSON.parse(fs.readFileSync(path.join(seen.dir,
      'held.json'), 'utf8'));
    assert.deepEqual(rows.map((r) => [r.kind, r.to, r.matter]),
      [['held', 'account-manager', 'job-1/made']]);
  });

test('a maker whose thing was made again is not told none was bought',
  async () => {
    const told = [];
    let makes = 0;
    await assert.rejects(generate(job({ kind: 'picture', madeBy: 'gateway',
      premakeConfig: openGate() }), { config: config(false),
      model: fakeModel({ review,
        confirm: () => '{"settled":false,"words":"Still bent."}',
        // mended rows that give no reason: the maker said nothing
        adjust: () => JSON.stringify({ outcomes: [{ index: 0,
          status: 'applied' }], text: `draft v${makes + 1}` }),
        rule: () => ruled('It is not used.', false),
        ack: (c) => {
          told.push({ makes, task: c.task });
          return 'I straightened the handle.';
        } }),
      part: { save: () => {}, done: () => {}, ...home() },
      render: async () => {
        makes += 1;
        return { content: 'made', model: 'm',
          files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
      } }), /is held: .*not confirmed/);
    const after = told.filter((x) => /the judge holds/.test(x.task));
    assert.equal(makes, 2);
    assert.match(after[0].task, /It was made again/);
  });

/** The sheet stays as it was until the ruling: one paid make is left. */
function oneLeft(confirmAfter, { after = 'draft, straight handle',
  same = false } = {}) {
  const seen = { makes: 0, mends: [] };
  let ruledYet = false;
  const made = generate(job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate() }), { config: config(false),
    model: fakeModel({ review,
      confirm: () => (ruledYet && seen.makes === 2 ? confirmAfter
        : '{"settled":false,"words":"Still bent."}'),
      adjust: (c) => {
        seen.mends.push(c.task);
        return JSON.stringify({ outcomes: [{ index: 0, status: 'applied' }],
          text: ruledYet ? after : 'draft v1' });
      },
      ack: (c) => (/--- the ruling ---/.test(c.task) ? had('I have it.')
        : 'I have it.'),
      rule: () => {
        ruledYet = true;
        return ruled('Draw the handle straight.', false);
      } }),
    part: { save: (p) => { seen.filed = p.record; }, done: () => {},
      ...home() },
    render: async () => {
      seen.makes += 1;
      return { content: same ? 'made 1' : `made ${seen.makes}`, model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
    } });
  return { seen, made };
}

test('ruled no with a make left: the maker follows the ruling once more',
  async () => {
    const { seen, made } = oneLeft('{"settled":true,"words":"Straight."}');
    assert.equal((await made).content, 'made 2');
    assert.ok(seen.mends.at(-1).includes('Draw the handle straight.'));
    assert.equal(seen.makes, 2);
  });

test('ruled no, made once more and still refused by the judge: held',
  async () => {
    const { seen, made } = oneLeft('{"settled":false,"words":"Bent."}');
    await assert.rejects(made, /held for the Account Manager/);
    assert.equal(seen.makes, 2);
  });

/** The clock of the talk stands at `minute`. */
const START = Date.parse('2026-12-01T08:00:00Z');
function clock(t, minute = 0) {
  if (minute === 0) {
    mock.timers.enable({ apis: ['Date'], now: START });
    t.after(() => mock.timers.reset());
  } else mock.timers.setTime(START + minute * 60_000);
}

/** The judge's call dies once, on the thing made on the ruling; then
 * `answer`. A call that breaks is an unanswered ask: asked again, and
 * nothing is bought again. */
async function diesOnce(answer) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-dies-'));
  const seen = { makes: 0, reads: 0 };
  let ruledYet = false;
  const run = () => generate(job({ kind: 'picture', madeBy: 'gateway',
    premakeConfig: openGate(), shelf: { dir, take: true } }), {
    config: config(false), folder: { dir },
    model: fakeModel({ review,
      confirm: () => {
        if (!ruledYet || seen.makes < 2) {
          return '{"settled":false,"words":"Still bent."}';
        }
        seen.reads += 1;
        if (seen.reads === 1) throw new Error('the judge run failed');
        return answer;
      },
      adjust: () => JSON.stringify({ outcomes: [{ index: 0,
        status: 'applied' }],
      text: ruledYet ? 'draft, straight handle' : 'draft v1' }),
      ack: (c) => (/--- the ruling ---/.test(c.task) ? had('I have it.')
        : 'I have it.'),
      rule: () => {
        ruledYet = true;
        return ruled('Draw the handle straight.', false);
      } }),
    render: async () => {
      seen.makes += 1;
      return { content: `made ${seen.makes}`, model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from('x') }] };
    } });
  return { seen, run };
}

test('the judge dies on the remade thing: asked again on the clock, passed',
  async (t) => {
    clock(t);
    const { seen, run } = await diesOnce(
      '{"settled":true,"words":"Straight."}');
    await assert.rejects(run(), /gave no answer on the new work/);
    clock(t, 10);
    assert.equal((await run()).content, 'made 2');
    assert.deepEqual([seen.reads, seen.makes], [2, 2]);
  });

test('the judge dies on the remade thing: asked again on the clock, held',
  async (t) => {
    clock(t);
    const { seen, run } = await diesOnce(
      '{"settled":false,"words":"Bent."}');
    await assert.rejects(run(), /gave no answer on the new work/);
    clock(t, 10);
    await assert.rejects(run(), /held for the Account Manager/);
    await assert.rejects(run(), /held for the Account Manager/);
    assert.deepEqual([seen.reads, seen.makes], [2, 2]);
  });

test('an unreadable confirmation is asked again of the judge itself',
  async (t) => {
    clock(t);
    let drawn = 0;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-twice-'));
    let ruledYet = false;
    const reads = [];
    const run = () => generate(job({ kind: 'picture', madeBy: 'gateway',
      premakeConfig: openGate(), shelf: { dir, take: true } }), {
      config: config(false), folder: { dir },
      model: fakeModel({ review,
        confirm: () => {
          if (!ruledYet) return '{"settled":false,"words":"Still bent."}';
          reads.push(1);
          return reads.length === 1 ? 'hm'
            : '{"settled":true,"words":"Straight."}';
        },
        adjust: () => JSON.stringify({ outcomes: [{ index: 0,
          status: 'applied' }],
        text: ruledYet ? 'draft, straight handle' : 'draft v1' }),
        ack: (c) => (/--- the ruling ---/.test(c.task) ? had('I have it.')
          : 'I have it.'),
        rule: () => {
          ruledYet = true;
          return ruled('Draw the handle straight.', false);
        } }),
      render: async () => ({ content: `made ${drawn += 1}`, model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from('x') }] }) });
    // rule (b): an unreadable reply is a silence, asked again when due
    await assert.rejects(run(), /gave no answer on the new work/);
    const made = drawn;
    clock(t, 10);
    const out = await run();
    assert.equal(out.content, `made ${drawn}`);
    assert.equal(drawn, made);
    assert.equal(reads.length, 2);
  });

test('the manager who rules on a made thing is sent the sheet and it',
  async () => {
    let drawn = 0;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-sent-'));
    const sent = [];
    let ruledYet = false;
    await generate(job({ kind: 'picture', madeBy: 'gateway',
      premakeConfig: openGate(), shelf: { dir, take: true } }), {
      config: config(false), folder: { dir },
      model: fakeModel({ review,
        confirm: () => (ruledYet ? '{"settled":true,"words":"Good."}'
          : '{"settled":false,"words":"Still bent."}'),
        adjust: () => JSON.stringify({ outcomes: [{ index: 0,
          status: 'applied' }],
        text: ruledYet ? 'draft, straight handle' : 'draft v1' }),
        ack: (c) => (/--- the ruling ---/.test(c.task) ? had('I have it.')
          : 'I have it.'),
        rule: (c) => {
          ruledYet = true;
          sent.push(ruledTask(c.task));
          return ruled('Draw the handle straight.', false);
        } }),
      render: async () => ({ content: `made ${drawn += 1}`, model: 'm',
        files: [{ name: 'x.png', bytes: Buffer.from('x') }] }) });
    assert.match(sent[0], /the work as it stands ---/);
    assert.match(sent[0].split('the work as it stands')[1], /draft v1/);
    assert.match(sent[0], /attached: x\.png/);
  });

test('ruled no: a sheet that differs only in spacing buys nothing',
  async () => {
    const { seen, made } = oneLeft('{"settled":true,"words":"Straight."}',
      { after: ' draft   v1 ' });
    await assert.rejects(made, /held for the Account Manager|not acted on/);
    assert.equal(seen.makes, 1);
  });

test('ruled no: the same thing made again is not put to the judge',
  async () => {
    const { seen, made } = oneLeft('{"settled":true,"words":"Straight."}',
      { same: true });
    await assert.rejects(made, /held for the Account Manager|not acted on/);
    assert.equal(seen.makes, 2);
  });
