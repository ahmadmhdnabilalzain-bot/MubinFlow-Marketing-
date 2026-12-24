// Writes one job's prompts as a set (5bq): shows the estimate, then one
// write and one reading, and files each prompt with its record.
// node tools/prompt-set.mjs <set.json> [--model id] [--estimate]
// set.json: {"job":"INT-x","maker":"google/nano-banana-3","brand":"",
// "services":["social"],
// "out":"dir","jobs":[{"id":"sofa","brief":""}]}. Pay for the pictures in
// one process after `fileSet(records.prompts)` (lib/prompt-set.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { estimateSet, writeSet } from './lib/prompt-set.mjs';
import { seatAsk } from './lib/prompt-write.mjs';
import { withUsage } from './lib/usage.mjs';

const [file, ...rest] = process.argv.slice(2);
if (!file) throw new Error('give the set file (see the head of this tool)');
const given = JSON.parse(fs.readFileSync(file, 'utf8'));
// long texts may be written as a list of lines
const text = (s) => [].concat(s ?? '').join(' ');
const set = { ...given, brand: text(given.brand),
  jobs: given.jobs.map((j) => ({ ...j, brief: text(j.brief) })) };
const at = rest.indexOf('--model');
const model = at < 0 ? JSON.parse(fs.readFileSync('org/runtime.json',
  'utf8')).models['generation-specialist'] : rest[at + 1];
const alias = /sonnet/.test(model) ? 'sonnet' : 'opus';
const est = estimateSet(alias, set.maker, set.jobs, set.brand,
  set.services);
console.log(`estimate on ${model}: ${est.toFixed(2)} US dollars for ${
  set.jobs.length} prompts (${(est / set.jobs.length).toFixed(3)} each)`);
if (!rest.includes('--estimate')) {
  const got = await withUsage({ job: set.job, step: 'prompt-set' },
    () => writeSet({ maker: set.maker, jobs: set.jobs, brand: set.brand,
      services: set.services,
      // the asked model writes; the rule reader is always the seat's Opus
      ask: (q) => seatAsk(q.maker ? { ...q, model } : q) }));
  fs.mkdirSync(set.out, { recursive: true });
  fs.writeFileSync(path.join(set.out, 'records.json'), `${JSON.stringify(
    { job: set.job, maker: set.maker, model, estimateUsd: est, ...got },
    null, 1)}\n`);
  console.log(`written ${Object.keys(got.prompts).length}, refused ${
    Object.keys(got.faults).length}, cost ${got.costUsd.toFixed(3)} US `
    + `dollars: ${path.join(set.out, 'records.json')}`);
  if (Object.keys(got.faults).length) {
    console.log(JSON.stringify(got.faults));
    process.exitCode = 1;
  }
}
