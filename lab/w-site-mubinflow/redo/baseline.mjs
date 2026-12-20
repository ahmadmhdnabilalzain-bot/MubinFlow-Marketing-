// The owner's own test (LEDGER 4qn): one fresh model call that sees
// only the owner's words and the three reference sites, no repository
// rule, no pack. Metered under the order's job number.
import fs from 'node:fs';
import { claudeAsk } from '../../../tools/lib/claude-ask.mjs';
import { withUsage } from '../../../tools/lib/usage.mjs';

const JOB = 'INT-mubinflow-ae-site';
const VISION = 'MubinFlow (mubinflow.ae) is a massive, multi-sector '
  + 'software and technology company, the most advanced in its field, '
  + 'building complete systems for every sector (insurance brokers '
  + 'live; marketing next; six more sectors coming). It must read as '
  + 'an international tech leader, never as a small-business tool.\n\n'
  + 'In the owner\'s words: "we are a software solution company that is '
  + 'literally doing everything for different sectors. ... This is '
  + 'literally the strongest, most advanced tech company in the world '
  + '..." and "the vision should be always really big and ambition. '
  + 'every client would like to have the best thing."';
const TASK = `${VISION}\n\nReference sites I like: lusion.co, `
  + 'obys.agency, horizonx.so.\n\nGive me 5 homepage concepts for '
  + 'mubinflow.ae. For each: the headline in English and in Arabic, a '
  + 'subline, and the idea in one line.';

const r = await withUsage({ job: JOB, step: 'bar-fresh',
  role: 'generation-specialist', root: process.env.MF_JOBS_ROOT },
() => claudeAsk({ model: 'claude-sonnet-5-5',
  system: 'You are a world-class creative director at a top agency.',
  task: TASK }));
fs.writeFileSync(new URL('./baseline-raw.txt', import.meta.url), r.text);
console.log(r.costUsd, r.model);
