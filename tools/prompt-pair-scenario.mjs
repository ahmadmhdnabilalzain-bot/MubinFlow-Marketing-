// The five filed records of a written set, paid through the real gateway
// with a stand-in reader and a stand-in vendor: no paid call leaves this
// machine (4tz, 4kg).
//   node tools/prompt-pair-scenario.mjs
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { guidelinesOf } from './lib/plan-guidelines.mjs';
import { standInAsk } from './lib/prompt-pair-testkit.mjs';
import { fileSet, rereadSet } from './lib/prompt-set.mjs';
// the gateway, written as usage-conflicts.test.mjs reads it: every call
// below to a paid host goes through it, to a stand-in vendor
import { gatedFetch, jobDir, USAGE_FILE, withUsage, writeCap }
  from "./lib/usage.mjs";

const read = (f) => JSON.parse(fs.readFileSync(
  `docs/verification/prompt-set/${f}`, 'utf8').trim());
const set = read('showcase-set.json');
const filed = read('showcase-records.jsonl');
const text = (s) => [].concat(s).join(' ');
const jobs = set.jobs.map((j) => ({ id: j.id, brief: text(j.brief) }));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pair-scenario-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const dir = jobDir(root, set.job);
writeCap(dir, 100);
// the set's two calls as that session's job shows them: no text marks
const [writer, reading] = [filed.prompts.room.record.writerCallId,
  filed.prompts.room.record.reviewCallId];
for (const [callId, kind] of [[writer, 'maker-write'],
  [reading, 'rule-read']]) {
  fs.appendFileSync(path.join(dir, USAGE_FILE), `${JSON.stringify({
    callId, outcome: 'ok', delivered: true, kind })}\n`);
}
let sent = 0;
globalThis.fetch = async () => {
  sent += 1;
  return new Response('{"request_id":"stand-in"}', { status: 200 });
};
const pay = async (road, planId, prompt) => {
  const before = sent;
  const ctx = { job: set.job, step: road.split(' ')[0],
    role: 'generation-specialist', service: 'social-content', root, planId,
    actions: ['picture-product'], checklist: guidelinesOf().files };
  try {
    await withUsage(ctx, () => gatedFetch(
      'https://queue.fal.run/google/nano-banana-3',
      { method: 'POST', body: JSON.stringify({ prompt }) }));
    console.log(`PAID    ${road} (${sent - before} call out)`);
  } catch (e) {
    console.log(`REFUSED ${road}: ${e.message.replace(/^usage refused: /, '')
      .replace(/^job \S+ /, '').slice(0, 120)}`);
  }
};

fileSet(filed.prompts);
for (const [id, made] of Object.entries(filed.prompts)) {
  await pay(`${id} as filed`, made.record.writerCallId, made.prompt);
}
const got = await rereadSet({ maker: set.maker, jobs, records: filed,
  kept: path.join(dir, 'rule-reads'), rows: dir, job: set.job,
  brand: text(set.brand), services: set.services,
  ask: standInAsk({ job: set.job, root }, () => ({})) });
console.log(`reread: ${Object.keys(got.prompts).length} passed, ${
  Object.keys(got.faults).length} refused, ${got.rulesHeld.files} files and ${
  got.rulesHeld.lines} lines held`);
for (const [id, made] of Object.entries(got.prompts)) {
  await pay(`${id} changed`, made.record.writerCallId,
    `${made.prompt} At night.`);
  await pay(`${id} reread`, made.record.writerCallId, made.prompt);
}
console.log(`vendor calls that went out: ${sent}`);
