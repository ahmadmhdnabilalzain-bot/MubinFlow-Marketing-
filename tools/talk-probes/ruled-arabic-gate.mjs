// A ruled Arabic gate talk (lib/arabic-talk.mjs writerGate).
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writerGate } from '../lib/arabic-talk.mjs';
import { AR } from '../lib/site-testkit.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { makes, SAME, seesNew, step }
  from './plant.mjs';
import { endsHeld } from './held-end.mjs';

const LINE = 'hero.title';
const ROW = 'arabic-pass:gate:talk-arabic-gate-67c460affdb133e2';

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-arabic-'));
  const open = [{ id: LINE, why: 'it says less' }];
  // the order the held row is filed on, as every live caller names it
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'J1' }));
  let ar = AR;
  const say = counted(async (role, move, task) => {
    if (move === 'mend') {
      return JSON.stringify({ lines: [{ id: LINE,
        ar: `${AR}${makes(task)}` }] });
    }
    if (move === 'rule') return ruled('Say all of it.');
    if (move === 'have' || /ruling/.test(task)) return had('I have it.');
    return JSON.stringify(seesNew(task) || ar !== AR
      ? { settled: true, words: 'It says all of it.', open: [] }
      : { settled: false, words: 'It says less.', open });
  });
  const gate = writerGate(async (lines) => ({ approved: true,
    lines: lines.map((l) => ({ ...l, ar: `${l.ar}.` })) }),
  () => ({ writer: 'copywriter', dir, order, job: 'J1', say,
    piece: 'p' }));
  // a reader's fault is never lifted: a late yes leaves the line held, and
  // only new wording that passes frees it
  // not lifted: held as it is, or owed to the writer as a fault to meet
  const held = { words: 'not lifted', asks: [2, 1],
    open: 0, rows: [{ matter: ROW, talk: true, says: 'not lifted' }] };
  endsHeld({ stop: held, late: { ...held, asks: [2, 2] }, quiet: held },
    () => { ar = `${AR} ${AR}`; });
  // the new wording is one the reader passes
  await step(() => gate([{ id: LINE, en: 'Book a visit', ar }]),
    undefined, SAME)
    .catch((e) => e);
  const file = fs.readdirSync(dir).find((f) => f.startsWith('talk-arabic'));
  return { third: JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))
    .talks[0] };
}
