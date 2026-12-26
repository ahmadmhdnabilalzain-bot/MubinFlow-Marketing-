// A ruled approval through the live seat calls (lib/approval-seats.mjs).
import 'tsx';
import { seatAsk } from '../lib/approval-seats.mjs';
import { approve } from '../lib/approval-run.mjs';
import { counted } from './calls.mjs';
import { matrix } from './approval-kit.mjs';
import fs from 'node:fs';
import { reading, SAME, step } from './plant.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { onDisk } from './shelf.mjs';

const root = new URL('../..', import.meta.url).pathname;
const agents = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'))
  .agents.map((a) => a.id);
const consult = { verdict: 'consult', reasons: ['one doubt'],
  consult: { seat: 'copywriter', question: 'Is the tone right?' } };

/** An approval the flow holds, with what its talks still wait for. */
const heldWords = (talks) => (r) => (r.status === 'held'
  ? `held: ${talkProblems(talks).join('; ')}` : '');

export default async function probe() {
  let readings = 0;
  const answer = counted(async (a) => {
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
  // a review or a consult only reads
  const look = reading(answer);
  const call = (a) => (/"(verdict|stance)"/.test(a.task)
    ? look : answer)(a);
  const talks = onDisk([]);
  await step(() => approve({ artifact: 'copy-deliverable', matrix, agents,
    talks,
    ask: seatAsk({ root, docOf: () => 'The hero line.', call,
      // a stand-in picture: the seats of a visual piece must see one
      look: async () => [{ name: 'page.png', type: 'image/png',
        bytes: Buffer.from('png') }] }),
    order: 'J1', work: () => 'The hero line.',
    rework: counted(async () => {}) }), heldWords(talks), SAME);
  return { third: talks[0] };
}
