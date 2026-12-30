// The Arabic gate's talks are on the order tools' clock: a side that says
// nothing (reader, writer or the manager above) leaves a held row the
// clock takes up, the next run asks it again, nothing is approved without
// the gate's own yes, and the row goes once the talk is confirmed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { openRows } from './lib/held-rows.mjs';
import { sweepHeld } from './lib/held-sweep.mjs';
import { due } from './lib/talk-due.mjs';
import { onGateShelf } from './lib/talk-shelf.mjs';
import { readKept } from './lib/talks.mjs';

const { marketingArabicApproved } = await import(
  '../packages/arabic-gate/src/approve.ts');
const { CLEAN, failing, LINES, PASS, rewrite, seat } = await import(
  '../packages/arabic-gate/tests/kit.ts');

const AT = '2026-12-25T09:00:00.000Z';
const later = (min) => new Date(Date.parse(AT) + min * 60_000)
  .toISOString();
const MUTE = 'LINE a: ادخل إلى حسابك.';
const good = rewrite('a', 'ادخل إلى حسابك.');
const ruled = JSON.stringify({ stands: true, words: 'It reads well.' });
const fails = failing('a');

function world() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-clock-'));
  const dir = path.join(root, 'internal', 'WL-1');
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"approvals":[]}');
  const run = async ({ editor, writer, ruler = [ruled] }) => {
    return onGateShelf(root, 'WL-1', (talks) => marketingArabicApproved({
      subject: 's', lines: LINES }, {
      editor: seat('arabic-editor', 'sonnet', editor),
      second: seat('second', 'opus', [PASS]),
      writer: seat('writer', 'sonnet', writer),
      ruler: seat('ruler', 'opus', ruler), runTools: async () => CLEAN,
      talks, now: () => AT }));
  };
  const rows = () => sweepHeld(file, 'WL-1')(openRows(file, 'WL-1'));
  const talk = () => readKept(path.join(dir, 'talks', 'arabic-gate',
    'talk-s_editor.json'));
  return { run, rows, talk };
}

const CASES = {
  writer: { who: 'copywriter',
    mute: { editor: [fails], writer: [MUTE], ruler: ['no idea'] } },
  manager: { who: 'creative-director',
    mute: { editor: [fails], writer: [good], ruler: ['no idea'] } },
  reader: { who: 'arabic-editor',
    mute: { editor: [fails, 'hm'], writer: [good], ruler: ['no idea'] } },
};

for (const [name, c] of Object.entries(CASES)) {
  test(`a silent ${name} is held on the clock, asked again, and the row `
    + 'goes on the yes', async () => {
    const w = world();
    const first = await w.run(c.mute);
    assert.equal(first.approved, false);
    assert.equal(w.talk().turns.findLast((x) => x.silent)?.by, c.who);
    assert.equal(due(w.talk(), later(9)), false);
    assert.equal(due(w.talk(), later(10)), true);
    const row = w.rows().find((r) => r.matter === 's:editor');
    assert.equal(row?.clock, true);
    const second = await w.run({ editor: [PASS], writer: [good] });
    assert.equal(second.approved, true);
    assert.equal(w.talk().state, 'confirmed');
    assert.deepEqual(w.rows(), []);
  });
}
