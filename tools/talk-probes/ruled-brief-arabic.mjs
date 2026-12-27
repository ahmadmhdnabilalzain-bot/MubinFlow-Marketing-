// A ruled talk on the Arabic of a brief (lib/brief-arabic-talk.mjs).
import 'tsx';
import { confirmBrief } from '../lib/brief-arabic-talk.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { counted } from './calls.mjs';
import { AR } from '../lib/site-testkit.mjs';
import { makes, SAME, step, walking } from './plant.mjs';
import { onDisk } from './shelf.mjs';

const no = JSON.stringify({ settled: false, words: 'Not meant.',
  open: [{ id: 'line-1', why: 'says another thing' }] });

const NOW = ' الآن';
const yes = JSON.stringify({ settled: true, words: 'Meant.', open: [] });

export default async function probe() {
  const ask = counted(async ({ task, system = '' }) => {
    const t = `${system}${task}`;
    const text = () => {
      if (/"confirmed"|--- the ruling ---/.test(t)) return had('I have it.');
      if (/"stands"/.test(t)) return ruled('Say the offer only.');
      return walking() && task.includes(NOW) ? yes : no;
    };
    return { text: text() };
  });
  const translate = counted(async (...a) => ({ ar: [`${AR}.${
    makes(a) ? NOW : ''}`] }));
  const kept = { talks: onDisk([]), open: [] };
  await step(() => confirmBrief({ id: 'x', lines: ['Offer'], ar: [AR], kept,
    ask,
    translate, save: () => {}, seat: 'arabic-editor' }),
    undefined, SAME).catch((e) => e);
  return { third: kept.talks[0] };
}
