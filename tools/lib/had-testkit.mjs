import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { atHome } from './talk-home.mjs';
import { ALL_POINTS, pointsFor } from './points-testkit.mjs';

/** A stand-in seat's yes to a ruling, as a real seat is asked to give it. */
export const had = (words) => JSON.stringify({ confirmed: true, words,
  points: pointsFor('answer') });

/** A manager's ruling as a stand-in gives it. */
export const ruled = (words, stands = true) =>
  JSON.stringify({ stands, words, points: pointsFor('decision') });

/** A manager's answer to the take-back question. */
export const tookIt = (words, takeBack = true) =>
  JSON.stringify({ takeBack, words, points: ALL_POINTS });

/** One stand-in seat for every move of a talk: what `prompt` asks for. */
export const toTalk = (prompt, words, stands = true) => {
  if (/"stands"/.test(prompt)) return ruled(words, stands);
  if (!/"confirmed"/.test(prompt)) return words;
  // no seat takes a version while faults are listed against it
  return /"faults":\[\\?"/.test(prompt)
    ? JSON.stringify({ confirmed: false, words }) : had(words);
};

/** A talk seat of the rule reader: `words` in the shape the move asks. A
 * ruling here does not let the draft stand. */
export const ruleSeat = (q, words) => {
  const asked = `${q.system}${q.task}`;
  if (/"settled"/.test(q.system)) {
    return JSON.stringify({ settled: true, words });
  }
  return /"stands"|"confirmed"/.test(asked) ? toTalk(asked, words, false)
    : JSON.stringify({ words });
};

/** Where a test's rule round files: a new job folder. */
export const ruleFolder = () => {
  const rows = fs.mkdtempSync(path.join(os.tmpdir(), 'rule-round-'));
  return { kept: path.join(rows, 'rule-reads'), rows, job: 'INT-test' };
};

/** For the walk over every road: both seats name a hard fault, or say
 * nothing readable. `asked` counts the questions they were put. */
// `walk`: the walk of every road is on
export const seatsSay = { mode: undefined, asked: 0, walk: false };

/** The two seats of a "stands" (lift-ask.mjs) as stand-ins: every sentence
 * of the review a finding of `kind`, its quote the sentence itself. `kind`
 * may name each sentence's own kind; one it does not name is hard, and
 * 'none' finds no fault. undefined for any other ask. */
/** True where a walk needs the probe's finding to be one of taste, so that
 * a "stands" may end it: the lift walk, and a yes that comes late. */
export const tasteCase = () => seatsSay.walk
  || /^(late|quiet|stop)/.test(process.env.TALK_PLANT ?? '');

/** A sentence that finds no fault: a real seat marks it "none". */
const PRAISE = /^(read|the hook works well|الافتتاحية جميلة)$/i;

export function lifting(task, kind = 'mood') {
  if (!task.includes('--- the sentences ---')) return undefined;
  seatsSay.asked += 1;
  if (seatsSay.mode === 'silent') return '{}';
  if (seatsSay.mode === 'hard') kind = 'defect';
  const listed = task.split('--- the sentences ---\n')[1]
    .split('\n--- the work ---')[0].split('\n');
  return JSON.stringify({ verdict: 'fault', sentences: listed.map((line) => {
    const [, n, quote] = /^(\d+)\. (.*)$/.exec(line);
    const own = typeof kind === 'string' ? kind : kind[quote] ?? 'defect';
    return { n: Number(n), quote,
      faults: own === 'none' || PRAISE.test(quote) ? 'none'
        : [{ fault: `point ${n}`, kind: own }] };
  }) });
}

/** The concept bar's finding: five that look alike, a fault of style. */
export const ALIKE = { 'the five look alike': 'style',
  'they still look alike': 'style', 'Say it again': 'none' };

/** The same answer in the shape a model door gives back, or undefined. */
export const liftingText = (q) => {
  const text = lifting(q.task);
  return text && { text, costUsd: 0, model: q.model, units: {} };
};

/** A list of talks that belongs to a job, as every road's does (LEDGER
 * 5dp): a held talk in it files its row on an order in memory. */
export const jobTalks = (talks = []) => atHome(talks,
  { on: {}, job: 'J-test' });
