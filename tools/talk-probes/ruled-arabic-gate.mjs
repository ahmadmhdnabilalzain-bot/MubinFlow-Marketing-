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
import { released } from './shelf.mjs';

const LINE = 'hero.title';
const TALK = 'arabic-pass:gate:talk-arabic-gate-67c460affdb133e2';
// Arabic words are never lifted over their writer's no, and refused bytes
// stay refused: only new wording frees the piece
const heldBy = (words, says, asks) => ({ words, asks, open: 0,
  rows: [{ matter: TALK, talk: true, says }] });
const LATE = heldBy('not lifted', 'is ruled', [2, 2]);
const STOP = heldBy('not lifted', 'is ruled', [2, 1]);
const QUIET = heldBy('nothing new came', 'is ruled', [2, 1]);

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-arabic-'));
  const open = [{ id: LINE, why: 'it says less' }];
  // the order the held row is filed on, as every live caller names it
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'J1' }));
  // the new wording the writer brings once the hold is closed
  let anew = '';
  // `stop` kills the run: the yes comes on the next one, as when late
  endsHeld({ stop: STOP, late: LATE, quiet: QUIET }, async () => {
    anew = ' DONE';
    await released();
  });
  const say = counted(async (role, move, task) => {
    if (move === 'mend') {
      return JSON.stringify({ lines: [{ id: LINE,
        ar: `${AR}${anew || makes(task)}` }] });
    }
    if (move === 'rule') return ruled('Say all of it.');
    if (move === 'have' || /ruling/.test(task)) return had('I have it.');
    return JSON.stringify(anew || seesNew(task)
      ? { settled: true, words: 'It says all of it.', open: [] }
      : { settled: false, words: 'It says less.', open });
  });
  const gate = writerGate(async (lines) => ({ approved: true,
    lines: lines.map((l) => ({ ...l, ar: `${l.ar}.` })) }),
  () => ({ writer: 'copywriter', dir, order, job: 'J1', say,
    piece: 'p' }));
  await step(() => gate([{ id: LINE, en: 'Book a visit', ar: AR }]),
    undefined, SAME)
    .catch((e) => e);
  const file = fs.readdirSync(dir).find((f) => f.startsWith('talk-arabic'));
  return { third: JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))
    .talks[0] };
}
