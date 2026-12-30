// A ruled talk on the Arabic of a brief (lib/brief-arabic-talk.mjs).
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { atHome } from '../lib/talk-home.mjs';
import { confirmBrief } from '../lib/brief-arabic-talk.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { AR } from '../lib/site-testkit.mjs';
import { makes, MARK, SAME, seesNew, step, walking }
  from './plant.mjs';
import { onDisk } from './shelf.mjs';

const no = JSON.stringify({ settled: false, words: 'Not meant.',
  open: [{ id: 'line-1', why: 'says another thing' }] });

export default async function probe() {
  const ask = counted(async ({ task, system = '' }) => {
    const t = `${system}${task}`;
    const text = () => {
      if (walking() && t.includes(MARK) && !seesNew(t)
        && /"settled"/.test(t) && !/--- the ruling ---/.test(t)) {
        return JSON.stringify({ settled: false,
          words: 'The change is not there.' });
      }
      if (seesNew(t) && !/"confirmed"|--- the ruling ---/.test(t)) {
        return JSON.stringify({ settled: true, words: 'It says it now.',
          putRight: true });
      }
      if (/"confirmed"|--- the ruling ---/.test(t)) return had('I have it.');
      return /"stands"/.test(t) ? ruled('Say the offer only.') : no;
    };
    return { text: text() };
  });
  // a new text each round: the same one twice would hold before a ruling
  let takes = 0;
  const translate = counted(async (some, note) => ({
    ar: [`${AR}${'ا'.repeat(takes += 1)}.${
      makes(note)}`] }));
  // filed in a job, as the order's road does: a held talk tells there
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-job-'));
  const kept = { talks: onDisk(atHome([], { dir, job: 'INT-brief' })),
    open: [] };
  await step(() => confirmBrief({ id: 'x', lines: ['Offer'], ar: [AR], kept,
    ask,
    translate, save: () => {}, seat: 'arabic-editor' }),
    undefined, SAME).catch((e) => e);
  return { third: kept.talks[0] };
}
