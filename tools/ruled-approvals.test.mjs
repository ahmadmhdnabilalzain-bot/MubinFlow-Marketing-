// A ruling on an approval starts the piece's maker by itself; a piece the
// program does not make waits on one row that says how to hand it in.
// The real `approve` command, stand-in seats, USD 0.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { approveCommand } from './lib/approve-command.mjs';

const ART = 'marketing-strategy';
const PIC = 'website-build';
const WORDS = 'RULED: cut line one and keep the price.';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-'));

/** `made`: what the program's maker writes when asked to make again. */
function world(subject, name, body) {
  const doc = path.join(tmp(), name);
  fs.writeFileSync(doc, body);
  let order = { jobNumber: 'J1', signed: [], records: [{ artifact: subject,
    kind: 'make',
    role: subject === PIC ? 'web-developer' : 'marketing-strategist',
    files: [doc] }] };
  const asked = [];
  let verdict = 'return';
  const ask = async (i) => {
    asked.push(i);
    if (i.kind === 'review') return { verdict, reasons: ['line one is long'] };
    if (i.kind === 'remake') return { words: `new text ${asked.length}` };
    if (i.kind === 'rule') return { stands: false, words: WORDS };
    if (i.kind === 'answer') return { words: 'I changed it.',
      confirmed: true };
    return { confirmed: true, words: 'I have it.', settled: false };
  };
  const run = async () => {
    // the command the row names is this process's own: a stand-in here
    const { argv } = process;
    const script = path.join(path.dirname(doc), 'approve.cjs');
    fs.writeFileSync(script, "process.stdout.write('handed in')");
    process.argv = [argv[0], script];
    const { log, error } = console;
    console.log = () => {};
    console.error = () => {};
    try {
      await approveCommand('o.json', subject, {}, {
        read: () => structuredClone(order), write: (_f, o) => { order = o; },
        needsOf: () => ({ needs: [] }), ask });
    } finally {
      Object.assign(console, { log, error });
      process.argv = argv;
      process.exitCode = 0;
    }
  };
  const ruled = () => order.talks?.find((t) => t.stands === false);
  const toRuling = async () => {
    for (let n = 0; n < 14 && !ruled(); n += 1) await run();
    assert.ok(ruled(), 'no ruling was reached');
  };
  const rows = () => (order.approvals ?? []).filter((r) => r.kind === 'held'
    && r.matter === ruled().id);
  const count = (kind) => asked.filter((a) => a.kind === kind).length;
  return { doc, run, ruled, toRuling, rows, count, asked,
    order: () => order, pass: () => { verdict = 'approve'; } };
}

test('a program-made document is made again with the ruling', async () => {
  const w = world(ART, 'strategy.json', '{"v":1}');
  await w.toRuling();
  await w.run();
  const remade = w.asked.filter((a) => a.kind === 'remake'
    && a.question.includes(WORDS));
  assert.equal(remade.length, 1, 'the maker did not start once');
  assert.ok(w.ruled().acted);
});

test('a piece the program does not make: one row, then handed in',
  async () => {
    const w = world(PIC, 'concept.png', 'first picture');
    await w.toRuling();
    for (const n of [1, 2]) {
      await w.run();
      assert.equal(w.count('remake'), 0, `run ${n}: bought`);
      assert.equal(w.rows().length, 1, `run ${n}: rows`);
    }
    const [row] = w.rows();
    assert.equal(row.clock, true);
    // the row's command, typed into a shell that holds nothing, runs
    const typed = row.why.slice(row.why.indexOf('cd '));
    assert.match(execFileSync('env', ['-i', '/bin/sh', '-c', typed],
      { encoding: 'utf8' }), /^handed in/);
    for (const part of [WORDS, 'web-developer', 'node ']) {
      assert.ok(row.why.includes(part), `row lacks ${part}: ${row.why}`);
    }
    assert.ok(!w.ruled().acted);
    // the maker hands the new piece in beside the old
    const next = path.join(path.dirname(w.doc), 'concept-2.png');
    fs.writeFileSync(next, 'second picture');
    w.order().records.push({ artifact: PIC, kind: 'make',
      role: 'web-developer', files: [next] });
    w.pass();
    const before = w.count('review');
    await w.run();
    assert.ok(w.ruled().acted, 'the new piece did not act on the ruling');
    assert.ok(w.count('review') > before, 'not back to the judge');
    assert.equal(w.rows().length, 0);
  });

const MARK = 'CHANGED-AS-RULED-7Q';

/** The command with its real seat calls; the judge passes only a document
 * that carries the mark, which stands in the work alone. */
function judged(makes) {
  const doc = path.join(tmp(), 'strategy.json');
  fs.writeFileSync(doc, '{"v":1}');
  let order = { jobNumber: 'J1', signed: [], records: [{ artifact: ART,
    kind: 'make', role: 'marketing-strategist', files: [doc] }] };
  const file = path.join(path.dirname(doc), 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const seen = [];
  const call = async ({ model, task }) => {
    const shown = task.split('\n\nDocument:\n')[1]
      ?.split('\n\nEarlier positions:')[0] ?? '';
    let said = { words: 'I hold to it.' };
    if (task.includes('"<the whole changed document>"')) {
      said = { words: makes };
    } else if (task.includes('"verdict":"approve"')) {
      seen.push(shown);
      said = { verdict: shown.includes(MARK) ? 'approve' : 'return',
        reasons: ['read it'] };
    } else if (task.includes('"stands"')) {
      said = { stands: false, words: WORDS };
    } else if (task.includes('"confirmed"')) {
      said = { confirmed: true, words: 'I have it.' };
    }
    return { text: JSON.stringify(said), model, costUsd: 0 };
  };
  const run = async () => {
    const { log, error } = console;
    Object.assign(console, { log: () => {}, error: () => {} });
    try {
      await approveCommand(file, ART, {}, { call,
        read: () => structuredClone(order),
        write: (f, o) => {
          order = o;
          fs.writeFileSync(f, JSON.stringify(o));
        },
        needsOf: () => ({ needs: [] }) });
    } finally {
      Object.assign(console, { log, error });
      process.exitCode = 0;
    }
  };
  return { run, seen, order: () => order };
}

for (const [name, makes, passes] of [
  ['the new work itself', `{"v":2,"note":"${MARK}"}`, true],
  ['the old work again', '{"v":1}', false]]) {
  test(`after a ruling the asker is shown ${name}`, async () => {
    const w = judged(makes);
    for (let n = 0; n < 16 && !(w.order().signed ?? []).includes(ART); n += 1) {
      await w.run();
    }
    assert.equal((w.order().signed ?? []).includes(ART), passes);
    assert.equal(w.seen.some((d) => d.includes(MARK)), passes);
  });
}

/** A visual piece: the judge passes only attached picture bytes that carry
 * the mark, whatever any words say. */
function seeing() {
  const dir = tmp();
  const picture = (name, bytes) => {
    const at = path.join(dir, name);
    fs.writeFileSync(at, bytes);
    return at;
  };
  const file = path.join(dir, 'order.json');
  let order = { jobNumber: 'J1', signed: [], records: [{ artifact: PIC,
    kind: 'make', role: 'web-developer',
    files: [picture('page.png', 'the first picture')] }] };
  fs.writeFileSync(file, JSON.stringify(order));
  const shown = [];
  const call = async ({ model, task, files }) => {
    let said = { words: `I hold to it. ${MARK}` };
    if (task.includes('"verdict":"approve"')) {
      const marked = (files ?? []).some((f) => String(f.bytes)
        .includes(MARK));
      shown.push((files ?? []).map((f) => String(f.bytes)).join('|'));
      said = { verdict: marked ? 'approve' : 'return',
        reasons: ['looked'] };
    } else if (task.includes('"stands"')) {
      said = { stands: false, words: WORDS };
    } else if (task.includes('"confirmed"')) {
      said = { confirmed: true, words: 'I have it.' };
    }
    return { text: JSON.stringify(said), model, costUsd: 0 };
  };
  const run = async () => {
    const { log, error } = console;
    Object.assign(console, { log: () => {}, error: () => {} });
    try {
      await approveCommand(file, PIC, {}, { call,
        read: () => structuredClone(order),
        write: (f, o) => {
          order = o;
          fs.writeFileSync(f, JSON.stringify(o));
        },
        needsOf: () => ({ needs: [] }) });
    } finally {
      Object.assign(console, { log, error });
      process.exitCode = 0;
    }
  };
  const handIn = (name, bytes) => order.records.push({ artifact: PIC,
    kind: 'make', role: 'web-developer', files: [picture(name, bytes)] });
  return { run, shown, handIn, order: () => order };
}

for (const [name, bytes, passes] of [
  ['the new picture', `a second picture ${MARK}`, true],
  ['the old picture under a new name', 'the first picture', false]]) {
  test(`a picture handed in: the asker is shown ${name}`, async () => {
    const w = seeing();
    const ruled = () => w.order().talks?.find((t) => t.stands === false);
    for (let n = 0; n < 16 && !ruled(); n += 1) await w.run();
    assert.ok(ruled());
    await w.run();
    w.handIn('page-2.png', bytes);
    const from = w.shown.length;
    for (let n = 0; n < 4; n += 1) await w.run();
    assert.equal((w.order().signed ?? []).includes(PIC), passes);
    assert.equal(Boolean(ruled().acted), passes);
    if (passes) {
      assert.ok(w.shown.slice(from).every((s) => s.includes(MARK)));
    }
  });
}
