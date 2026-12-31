// One `make website-copy` through the flow's own host, where a reviewer
// returns the first version with a blocking point and is never content
// with the writer's answer. Stand-in seats, USD 0. Its own process per
// run (4tr, 4ua):
//   node --import tsx <this file> <order.json> <jobs root> <have> <stands>
// have: yes | no (the side that will not confirm it has the ruling)
import fs from 'node:fs';
import path from 'node:path';

const [file, jobsRoot, have, stands] = process.argv.slice(2);
process.env.MF_JOBS_ROOT = jobsRoot;
process.env.MF_SPEND_ROOT = path.join(jobsRoot, 'spend');
await import('./gen-loop-open-testkit.mjs');
const flow = await import('../visual-flow.mjs');
const { makeDispatch } = await import('./visual-flow-make.mjs');
const { config } = await import('./gen-loop-testkit.mjs');
const stand = await import('./site-standins-testkit.mjs');
const { lifting } = await import('./had-testkit.mjs');
const { signs } = await import('./make-testkit.mjs');
const { standInPageGate } = await import('./site-arabic-gate.mjs');

const steps = [];
const free = stand.standInSeat([]);
const say = (o) => JSON.stringify(o);

/** Told the manager's ruling, a writer with `ROAD_MEND` set changes the
 * line: new work, for the reviewer to read. */
const mended = { edits: [{ point: 'ruled',
  at: 'pages/0/callsToAction/0/label/en',
  from: 'Send the form', to: 'Send us the form' }], proposals: [], write: [],
ask: [], keep: [] };

/** The writer keeps each point as it stands: its answer is the talk. */
const kept = (task) => ({ edits: [], proposals: [], write: [], ask: [],
  keep: [...task.split('[END POINTS]')[0].matchAll(/^- ([\w-]+):/gm)]
    .map((m) => ({ point: m[1], why: 'It reads as written.' })) });

const SAID = {
  'talk-returns': (s) => ({ verdicts: JSON.parse(s.task).map(({ id }) =>
    ({ id, settled: false, words: 'It still reads as translated.' })) }),
  'talk-answer': () => ({ done: 'The line now reads as written.' }),
  'talk-rule': () => ({ stands: stands === 'true',
    words: 'Keep the line as the writer has it.' }),
  'talk-have': () => ({ confirmed: have === 'yes', words: have === 'yes'
    ? 'I have it.' : 'I do not have it.' }),
};
const seat = async (s) => {
  steps.push(s.step);
  // what each seat was handed, for a test that reads it
  if (process.env.ROAD_TASKS) fs.appendFileSync(process.env.ROAD_TASKS,
    `${say({ step: s.step, role: s.role, task: s.task })}\n`);
  // the two seats of a "stands": "reads as translated" is a matter of taste
  const lift = lifting(s.task);
  if (lift) return lift;
  if (s.step.startsWith('edits-')) {
    const obeys = process.env.ROAD_MEND && s.task.includes('- ruled:');
    return say(obeys ? mended : kept(s.task));
  }
  if (s.step === 'used-check' && process.env.ROAD_MEND) {
    return say({ settled: true, words: 'The new line meets my point.' });
  }
  const said = SAID[s.step.startsWith('talk-have') ? 'talk-have' : s.step];
  return said ? say(said(s)) : free(s);
};

const order = JSON.parse(fs.readFileSync(file, 'utf8'));
const raised = path.join(jobsRoot, 'raised');
const END = { reason: 'finished', turns: 1, costMicros: 0,
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };
const BLOCK = { id: 'g1', kind: 'blocking', ground: 'rule',
  rule: 'Plain words.', where: 'The first line of the first page.',
  wrong: 'It reads as translated, against the plain words rule.',
  becomes: 'The line reads as a person here would say it.',
  how: 'Say the same thing in everyday words.',
  stays: 'Every other line stays as it is.' };
const review = (r, version, said) => r.dispatch('review_record', {
  client: order.client, ref: { artifact: 'website-copy', version },
  ...said });

/** Version 1: one reviewer's blocking point. Later: its raiser closes
 * it; any other reviewer agrees. */
async function reviews(r, version) {
  await stand.readAll(r, order.client, 'website-copy');
  if (!fs.existsSync(raised)) {
    fs.writeFileSync(raised, '');
    return review(r, version, { verdict: 'change', points: [BLOCK] });
  }
  if (version > 1) {
    const out = await review(r, version, { verdict: 'agree', closes: [{
      point: 'g1', how: 'fixed', words: 'Seen in this version.' }] });
    if (out.text.includes('"ok":true')) return out;
  }
  return review(r, version, { verdict: 'agree' });
}

/** The signer returns version 1 and passes a later one. */
const session = { run: async (r) => {
  const version = Number(/version to write or act on: (\d+)/
    .exec(r.first)?.[1] ?? 1);
  if (r.tools.some((t) => t.name === 'signoff_decide')) {
    return signs(order.client, 'website-copy',
      version === 1 ? 'return' : 'pass', version).run(r);
  }
  if (r.first.includes('Confirm or not')) {
    r.emit({ kind: 'message', text: say({ settled: true,
      words: 'This version meets my point.' }) });
    return END;
  }
  // run 1 ends at the writer's turn: the next run rebuilds by code
  if (!/step: review/.test(r.first)) {
    throw new Error('planted: the run stops at the writer');
  }
  await reviews(r, version);
  return END;
} };

await makeDispatch('make', file, 'website-copy',
  { 'job-number': order.jobNumber }, { ...flow.makeDeps(),
    root: path.resolve(import.meta.dirname, '..', '..'), seat,
    pageGate: standInPageGate, loop: config(false), session });
const after = JSON.parse(fs.readFileSync(file, 'utf8'));
console.log(`ROAD ${say({ refused: Boolean(process.exitCode), steps,
  talks: (after.talks ?? []).filter((t) => t.channel === 'site-return')
    .map((t) => ({ id: t.id, state: t.state })),
  held: (after.approvals ?? []).filter((a) => a.kind === 'held')
    .map((a) => a.matter),
  awaiting: (after.awaiting ?? []).map((a) => a.artifact) })}`);
process.exit(0);
