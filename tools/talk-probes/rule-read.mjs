// Runs the real rule round (mendRound) for the rule-read channel.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import { recordProblems } from '../lib/gen-loop-record.mjs';
import { mendRound } from '../lib/rule-reader.mjs';
import { ruled } from '../lib/had-testkit.mjs';
import { makes, seesNew, step, walking } from './plant.mjs';
import { endsHeld } from './held-end.mjs';
import { released } from './shelf.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { modelOfAgent } from '../lib/seat-model.mjs';

const BAD = 'marked live';
const SECTIONS = [{ id: 's/rules', sha: 'x', listed: ['a.md'],
  files: [{ path: 'a.md', sha: 'y', lines: 1, text: 'Rule A.' }] }];
const opus = (j) => ({ text: JSON.stringify(j),
  model: modelOfAgent('quality-reviewer') });
const fault = { file: 'a.md', line: 1, words: BAD, why: 'a mark',
  fix: 'drop it' };

/** The reader finds the mark while it is there; a seat asked for a
 * ruling or to confirm one answers in words. */
const ask = async (r) => {
  // the reader's own yes on the reworked draft: on the walk only to the
  // draft that carries the change
  if (walking() && r.system.startsWith('Talk.')
    && r.task.includes('"settled"')) {
    return opus({ settled: seesNew(r.task), words: seesNew(r.task)
      ? 'The mark is gone.' : 'The mark is there still.' });
  }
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
/** The folder every caller of the rule read must name. */
const folder = () => {
  const rows = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-'));
  return { rows, kept: path.join(rows, 'rule-reads'), job: 'INT-rr' };
};
const run = (write, o = {}) => mendRound({ sections: SECTIONS,
  ask: counted(ask), write: counted(write),
  role: 'copywriter', drafts: [{ id: 'c1', text: `Ours, ${BAD}.` }],
  ...folder(), ...o });
const got = async (p) => (await p).get('c1').record;
/** Why a draft is blocked, as the command says it: its talks, else the
 * findings still open. */
const why = (r) => talkProblems(r.talks).join('; ') || r.findings
  .map((f) => `${f.file}:${f.line} "${f.words}" (${f.why})`).join('; ');

// no ruling lifts a rule finding: the draft has one row, the code's own and
// no talk's, until it is released and the writer works it again
const STUCK = 'rule-stands-c1';
const held = (asks) => ({ words: 'blocked: a.md:1 "marked live"', asks,
  open: 0, rows: [{ matter: STUCK, talk: false,
    says: 'no ruling lifts a rule: release it' }] });
// the release's work: the writer once, and the two reads of its draft
const freed = { goes: true, own: [STUCK], remade: 3 };

/** An honest writer: it drops the mark only where what it is handed holds
 * the ruling. */
const honest = async (d, found) => {
  const changed = makes(found);
  return changed ? `${d.replace(BAD, 'ready')}${changed}` : d;
};

export default async function probe() {
  await assert.rejects(run(async () => {
    throw new Error('the writer run failed');
  }), /writer run failed/);
  const good = await got(run(async (d) => d.replace(BAD, 'ready')));
  // run again on the same folder; a run that stopped filed its talk there
  // and handed nothing back, so the draft then carries none
  const at = folder();
  let kept;
  endsHeld({ stop: held([2, 1]), late: freed, quiet: freed },
    () => released());
  const never = await step(
    async () => (kept = await got(run(walking() ? honest : async (d) => d,
      at))),
    (r) => (r.status === 'blocked' ? `blocked: ${why(r)}` : ''),
    // run again: the writer now does what was said to it
    () => got(run(walking() ? honest : async (d) => d.replace(BAD, 'ready'),
      { ...at, drafts: [{ id: 'c1', text: `Ours, ${BAD}.`,
        talks: kept?.talks }] })));
  // the record gate on the same read, its talk filed unfinished
  const open = good.talks.map((t) => ({ ...t, state: 'answered' }));
  const gate = (talks) => recordProblems({ version: 2,
    rules: { ...good, talks } }, 'x');
  const clean = gate(good.talks);
  return { block: gate(open).filter((p) => !clean.includes(p)),
    confirmed: good.talks?.[0], third: never.talks?.[0] };
}
