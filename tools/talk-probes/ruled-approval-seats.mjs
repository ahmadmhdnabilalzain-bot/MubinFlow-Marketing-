// A ruled approval through the live seat calls (lib/approval-seats.mjs).
import 'tsx';
import { seatAsk } from '../lib/approval-seats.mjs';
import { approve } from '../lib/approval-run.mjs';
import { counted } from './calls.mjs';
import { matrix } from './approval-kit.mjs';
import fs from 'node:fs';

const root = new URL('../..', import.meta.url).pathname;
const agents = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'))
  .agents.map((a) => a.id);
const consult = { verdict: 'consult', reasons: ['one doubt'],
  consult: { seat: 'copywriter', question: 'Is the tone right?' } };

export default async function probe() {
  let readings = 0;
  const call = counted(async (a) => {
    const t = a.task;
    const said = () => {
      if (t.includes('"confirmed"')) {
        return { confirmed: true, words: 'I have the ruling.' };
      }
      if (t.includes('"stands"')) return { stands: true, words: 'Use it.' };
      if (t.includes('"verdict"')) {
        readings += 1;
        return readings < 5 ? consult
          : { verdict: 'approve', reasons: ['reads well'] };
      }
      if (t.includes('"stance"')) {
        return { stance: 'approve', reasons: ['the tone holds'] };
      }
      return t.includes('"settled"')
        ? { settled: false, words: 'The doubt is still open.' }
        : { words: 'The tone is meant.' };
    };
    return { text: JSON.stringify(said()), model: a.model, costUsd: 0 };
  });
  const talks = [];
  await approve({ artifact: 'copy-deliverable', matrix, agents, talks,
    ask: seatAsk({ root, docOf: () => 'The hero line.', call,
      // a stand-in picture: the seats of a visual piece must see one
      look: async () => [{ name: 'page.png', type: 'image/png',
        bytes: Buffer.from('png') }] }),
    rework: async () => {} });
  return { third: talks[0] };
}
