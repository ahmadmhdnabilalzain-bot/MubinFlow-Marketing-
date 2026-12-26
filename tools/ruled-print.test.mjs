// What was ruled on is what is worked on: the print of each file of the
// refused work is taken at the ruling and read again before anything is
// made. A file emptied, cut, rewritten, or turned into a folder or a loop
// buys nothing and files one row naming it; back as it was, one is bought.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had } from './lib/had-testkit.mjs';
import { reviewTalk } from './lib/picture-talk.mjs';
import { changedSince, printsOf } from './lib/work-print.mjs';

const STEP = 'website-visuals';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const temp = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'print-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

const SPOIL = {
  'is empty': (f) => fs.writeFileSync(f, ''),
  'is cut short': (f) => fs.writeFileSync(f, 'the'),
  'holds other bytes': (f) => fs.writeFileSync(f, 'a wholly other picture'),
  'is missing': (f) => fs.rmSync(f),
  'is a folder': (f) => { fs.rmSync(f); fs.mkdirSync(f); },
  'is a link that goes round': (f) => { fs.rmSync(f); fs.symlinkSync(f, f); },
};

for (const [how, spoil] of Object.entries(SPOIL)) {
  test(`a print says the file ${how}`, (t) => {
    const file = path.join(temp(t), 'a.png');
    fs.writeFileSync(file, 'the picture ruled');
    const prints = printsOf({ text: 'x', files: [file] });
    assert.equal(changedSince(prints), null);
    spoil(file);
    assert.equal(changedSince(prints)?.how, how);
  });
}

/** One order whose picture `spoil` changes inside the manager's ruling. */
function world(t, spoil) {
  const dir = temp(t);
  fs.mkdirSync(path.join(dir, 'docs'));
  const png = path.join(dir, 'a.png');
  fs.writeFileSync(png, 'one picture');
  const file = path.join(dir, 'order.json');
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', files: [png], orderFileVersion: 1 };
  fs.writeFileSync(file, JSON.stringify({ client: 'c', orderVersion: 1,
    jobNumber: 'J-1', signed: [], records: [made] }));
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  const bought = [];
  const answer = (task) => {
    if (task.includes('"confirmed"')) return had('I have it.');
    if (task.includes('"stands"')) {
      spoil(png);
      return '{"stands":false,"words":"Redraw it."}';
    }
    return '{"settled":false,"words":"The light is flat."}';
  };
  const deps = { jobsRoot: dir, loopCfg: { reviewHold: { held: false } },
    ask: async ({ task }) => ({ model: 'claude-opus-5-6', costUsd: 0,
      units: { tokensIn: 1, tokensOut: 1 }, text: answer(task) }),
    make: async (a) => {
      bought.push(a);
      return { ok: false, code: 'failed', message: 'stand-in' };
    } };
  const flow = { main: async () => {} };
  return { file, png, made, bought, ctx: { file, step: STEP, made, flow,
    jobNumber: 'J-1', deps } };
}

const rows = (w) => (read(w.file).approvals ?? []).filter((r) => r.kind
  === 'held' && r.matter === `${STEP}/file`);

async function ruled(w) {
  for (const version of ['a', 'b', 'c', 'd']) {
    await reviewTalk(w.ctx, { version, ok: false,
      points: ['The light is flat.'] }).catch(() => {});
  }
}

for (const [how, spoil] of [['is empty', SPOIL['is empty']],
  ['holds other bytes', SPOIL['holds other bytes']]]) {
  test(`the ruled picture ${how} before the make: nothing is bought`,
    async (t) => {
      const w = world(t, spoil);
      await ruled(w);
      assert.equal(w.bought.length, 0);
      assert.equal(rows(w).length, 1);
      assert.match(rows(w)[0].why, new RegExp(`a\\.png ${how}`));
      fs.writeFileSync(w.png, 'one picture');
      await ruled(w);
      await ruled(w);
      assert.equal(w.bought.length, 1);
      assert.equal(rows(w).length, 0);
    });
}
