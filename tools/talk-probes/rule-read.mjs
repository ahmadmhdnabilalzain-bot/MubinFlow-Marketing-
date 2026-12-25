// Runs the real rule round (mendRound) for the rule-read channel.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { recordProblems } from '../lib/gen-loop-record.mjs';
import { mendRound } from '../lib/rule-reader.mjs';
import { ruled } from '../lib/had-testkit.mjs';
import { SAME, step } from './plant.mjs';
import { talkProblems } from '../lib/talks.mjs';

const BAD = 'marked live';
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];
const opus = (j) => ({ text: JSON.stringify(j), model: 'claude-opus-5-6' });
const fault = { file: 'a.md', line: 1, words: BAD, why: 'a mark',
  fix: 'drop it' };

/** The reader finds the mark while it is there; a seat asked for a
 * ruling or to confirm one answers in words. */
const ask = async (r) => {
  if (!r.system.startsWith('Rule read.')) {
    const words = 'The mark goes; the writer drops it.';
    if (r.system.includes('"settled"')) {
      return opus({ settled: true, words: 'The mark is gone.' });
    }
    return opus(r.system.includes('"confirmed"')
      ? { confirmed: true, words } : { stands: true, words });
  }
  return opus({ findings: r.task.split('--- your')[0].includes(BAD)
    ? [fault] : [], notes: [], setAside: null });
};
const run = (write, o = {}) => mendRound({ sections: SECTIONS,
  ask: counted(ask), write: counted(write),
  role: 'copywriter', drafts: [{ id: 'c1', text: `Ours, ${BAD}.` }], ...o });
/** A round that files, as the flow's own does: the same command again. */
const filing = () => {
  const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'rule-read-'));
  return () => got(run(async (d) => d, { kept, job: 'INT-probe' }));
};
const got = async (p) => (await p).get('c1').record;

export default async function probe() {
  await assert.rejects(run(async () => {
    throw new Error('the writer run failed');
  }), /writer run failed/);
  const good = await got(run(async (d) => d.replace(BAD, 'ready')));
  const never = await step(filing(), (r) => r.status === 'blocked'
    && `blocked: ${talkProblems(r.talks).join('; ')}` || '', SAME);
  // the record gate on the same read, its talk filed unfinished
  const open = good.talks.map((t) => ({ ...t, state: 'answered' }));
  const gate = (talks) => recordProblems({ version: 2,
    rules: { ...good, talks } }, 'x');
  const clean = gate(good.talks);
  return { block: gate(open).filter((p) => !clean.includes(p)),
    confirmed: good.talks?.[0], third: never.talks?.[0] };
}
