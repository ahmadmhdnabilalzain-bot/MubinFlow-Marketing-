import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { atHome } from './talk-home.mjs';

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

/** A list of talks that belongs to a job, as every road's does (LEDGER
 * 5dp): a held talk in it files its row on an order in memory. */
export const jobTalks = (talks = []) => atHome(talks,
  { on: {}, job: 'J-test' });
