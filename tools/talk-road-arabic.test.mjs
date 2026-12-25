// The arabic-pass gate road: the manager who rules is sent the work, the
// signed brief, the client's own words and the whole talk. The live seats
// (lib/arabic-say.mjs) are under the owner's judging hold (4oj), so a
// stand-in seat makes their one call, ruledTask, and no model is asked.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { writerGate } from './lib/arabic-talk.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { ruledTask } from './lib/ruling-case.mjs';

const put = (file, v) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(v));
};

function order(root, job) {
  const at = path.join(root, 'internal', job);
  put(path.join(at, 'docs', 'client-brief.json'), { envelope: {
    status: 'signed-off', signOff: {}, clientApproval: {}, version: 2,
    date: '2026-12-01' }, body: { aim: 'A WARM NEIGHBOURHOOD BAKERY' } });
  put(path.join(at, 'order.json'), {
    intake: { kind: 'chat', file: 'intake.json' },
    amendments: [{ date: '2026-12-01', by: 'client',
      said: 'KEEP IT PLAIN AND KIND', changes: [] }] });
}

test('the ruling manager is sent work, brief, client words and talk',
  async () => {
    const root = tempDir('arabic-road-');
    const job = 'INT-arabic';
    order(root, job);
    const asked = [];
    const say = async (role, move, task) => {
      asked.push({ move, sent: ruledTask(task, { job, root }) });
      if (move === 'rule') return ruled('Use the line as the gate has it.');
      if (move === 'have') return had('I have it.');
      if (move === 'mend') return '{"lines":[{"id":"h","ar":"اسألنا!"}]}';
      return JSON.stringify({ settled: false,
        words: 'THE WRITER OBJECTS: it reads as translated.',
        open: [{ id: 'h', why: 'translated' }] });
    };
    const gate = async (list) => ({ approved: true,
      lines: list.map((l) => ({ ...l, ar: `${l.ar}.` })) });
    await writerGate(gate, () => ({ dir: path.join(root, 'talk'), say,
      job }))([{ id: 'h', en: 'Ask us', ar: 'اسألنا' }]);
    const rule = asked.find((a) => a.move === 'rule')?.sent;
    assert.ok(rule, 'no ruling was asked');
    for (const part of [/A WARM NEIGHBOURHOOD BAKERY/,
      /KEEP IT PLAIN AND KIND/, /the work as it stands[\s\S]*اسألنا/,
      /THE WRITER OBJECTS/]) assert.match(rule, part);
  });
