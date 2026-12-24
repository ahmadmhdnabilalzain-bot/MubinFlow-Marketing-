// Proof of what the sector bar changes (LEDGER 5af): our own site's
// order, taken to the concept by the real agents on the subscription,
// with the guides and studies (`with`), without them (`without`: the
// concept gate still asks the point list) or with no bar (`none`). No
// picture or film is made: their hosts are refused here. Everything
// runs on a throwaway copy of the order; the results are filed in
// lab/sector-bar-join/.
//   node --import tsx tools/lib/sector-bar-ab-testkit.mjs with <outdir>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { plantBrief } from './brief-fixture.mjs';
import { CONCEPT_GATES } from './gate-rules-concept.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { makeDispatch } from './visual-flow-make.mjs';
import { makeDeps } from '../visual-flow.mjs';

const [mode, out] = process.argv.slice(2);
if (!['with', 'without', 'none'].includes(mode) || !out) {
  throw new Error('use: sector-bar-ab-testkit.mjs with|without|none <out>');
}
// `none`: the sector bar's concept rule is taken out, so neither the
// points, the guide nor the studies reach any seat.
if (mode === 'none') {
  CONCEPT_GATES.splice(
    CONCEPT_GATES.findIndex((g) => g.id === 'sector-bar'), 1);
}
const PAID = /fal\.run|fal\.ai|higgsfield|elevenlabs|runpod/i;
const real = globalThis.fetch;
globalThis.fetch = (url, init) => {
  const to = String(url?.url ?? url);
  if (PAID.test(to)) throw new Error(`paid host refused in this proof: ${to}`);
  return real(url, init);
};

/** The order as it stood after the brief, before the concept (the same
 * rows cards-test-kit keeps; not imported: it loads stand-in guides). */
function beforeConcept(order) {
  const early = (a) => ['assessment-website', 'council-record',
    'client-brief'].includes(a);
  const keep = (rows) => (rows ?? []).filter((r) => early(r.artifact));
  const { waits, arabicHeadlines, ownerPick, ...rest } = order;
  return { ...rest, signed: (order.signed ?? []).filter(early),
    records: keep(order.records), approvals: keep(order.approvals),
    awaiting: keep(order.awaiting) };
}

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const JOB = 'INT-rehearsal';
const top = fs.mkdtempSync(path.join(os.tmpdir(), `bar-${mode}-`));
const dir = path.join(top, 'order');
fs.cpSync(path.join(ROOT, 'jobs/mubinflow-ae-site'), dir,
  { recursive: true });
const jobs = path.join(top, 'jobs');
fs.mkdirSync(path.join(jobs, 'internal', JOB), { recursive: true });
process.env.MF_JOBS_ROOT = jobs;
process.env.MF_SPEND_ROOT = path.join(jobs, 'spend');
const file = path.join(dir, 'order.json');
// after the brief, with no picked card: the five-concept path
const early = beforeConcept(JSON.parse(fs.readFileSync(file, 'utf8')));
fs.writeFileSync(file, JSON.stringify(early));
plantBrief(jobs, early.orderId);
// Nothing of an earlier concept run may be read as this run's: its
// documents, reviews, run logs, and the store from its first concept
// line on (a prefix of the journal stays whole).
for (const sub of ['docs', 'runs']) {
  for (const f of fs.readdirSync(path.join(dir, sub))) {
    if (f.startsWith('website-concept')) {
      fs.rmSync(path.join(dir, sub, f), { recursive: true });
    }
  }
}
const store = path.join(dir, 'order.json.store/store');
const journal = path.join(store, `${early.orderId}.jsonl`);
const lines = fs.readFileSync(journal, 'utf8').split('\n');
const first = lines.findIndex((l) => l.includes('"website-concept"'));
fs.writeFileSync(journal, `${lines.slice(0, first).join('\n')}\n`);
fs.rmSync(path.join(store, `${early.orderId}.0002.jsonl`), { force: true });
const run = () => makeDispatch('make', file, 'website-concept',
  { 'job-number': JOB, 'jobs-root': jobs },
  { ...makeDeps(), captureProbe: async () => [], ensure: async () => {} });
const started = Date.now();
try {
  await (mode === 'with' ? withOrderFile(file, run) : run());
} finally {
  fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(path.join(dir, 'docs'))) {
    if (/^website-concept/.test(f)) {
      fs.copyFileSync(path.join(dir, 'docs', f), path.join(out, f));
    }
  }
  const at = path.join(jobs, 'internal', JOB);
  for (const [from, to] of [['usage.jsonl', 'usage.jsonl'],
    ['order-file/sector-bar.jsonl', 'sector-bar.jsonl']]) {
    if (fs.existsSync(path.join(at, from))) {
      fs.copyFileSync(path.join(at, from), path.join(out, to));
    }
  }
  fs.cpSync(top, path.join(out, 'work'), { recursive: true });
  console.log(`minutes ${((Date.now() - started) / 60000).toFixed(1)}`);
}
