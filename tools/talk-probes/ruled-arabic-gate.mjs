// A ruled Arabic gate talk (lib/arabic-talk.mjs writerGate).
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writerGate } from '../lib/arabic-talk.mjs';
import { AR } from '../lib/site-testkit.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { makes, SAME, step, walking } from './plant.mjs';

const LINE = 'hero.title';
const NOW = ' الآن';

export default async function probe() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-arabic-'));
  const open = [{ id: LINE, why: 'it says less' }];
  // the order the held row is filed on, as every live caller names it
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'J1' }));
  const say = counted(async (role, move, task) => {
    if (move === 'mend') {
      const ar = makes(task) ? `${AR}${NOW}` : AR;
      return JSON.stringify({ lines: [{ id: LINE, ar }] });
    }
    if (move === 'rule') return ruled('Say all of it.');
    if (move === 'have' || /ruling/.test(task)) return had('I have it.');
    const ok = walking() && task.includes(NOW);
    return JSON.stringify({ settled: ok, words: ok ? 'All of it is said.'
      : 'It says less.', open: ok ? [] : open });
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
