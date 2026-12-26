import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** A stand-in seat's yes to a ruling, as a real seat is asked to give it. */
export const had = (words) => JSON.stringify({ confirmed: true, words });

/** A manager's ruling as a stand-in gives it. */
export const ruled = (words, stands = true) =>
  JSON.stringify({ stands, words });

/** A manager's answer to the take-back question. */
export const tookIt = (words, takeBack = true) =>
  JSON.stringify({ takeBack, words });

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
export const seatsSay = { mode: undefined, asked: 0 };

/** The two seats of a "stands" (lift-ask.mjs) as stand-ins: every sentence
 * of the review a finding of `kind`, its quote the sentence itself.
 * undefined for any other ask. */
export function lifting(task, kind = 'mood') {
  // the ask's own words, never the review or the work under them
  const asking = task.split('--- the review ---')[0];
  const own = asking.includes('"findings":[');
  if (!task.includes('--- the review ---')
    || !own && !asking.includes('"faults":[')) return undefined;
  seatsSay.asked += 1;
  if (seatsSay.mode === 'silent') return '{}';
  if (seatsSay.mode === 'hard') kind = 'defect';
  const review = task.split('--- the review ---\n')[1]
    .split('\n--- the work ---')[0];
  const rows = [...new Set(review.split(/[.!?؟\n]+/).map((s) => s.trim())
    .filter((s) => /\p{L}/u.test(s)))]
    .map((s, i) => ({ [own ? 'finding' : 'fault']: `point ${i + 1}`, kind,
      quote: s, count: 1 }));
  return JSON.stringify({ verdict: 'fault',
    [own ? 'findings' : 'faults']: rows });
}

/** The same answer in the shape a model door gives back, or undefined. */
export const liftingText = (q) => {
  const text = lifting(q.task);
  return text && { text, costUsd: 0, model: q.model, units: {} };
};
