// One `make arabic-brand-sheet` through the flow's own tool host, on an
// order whose sheet the manager ruled against, with stand-in seats for the
// writer and the producer (USD 0). Its own process (4tr, 4ua):
//   node --import tsx <this file> <order.json> <jobs root> <mode>
// mode: yes | same (the writer changes nothing) | no (the producer refuses)
import fs from 'node:fs';
import path from 'node:path';

const [file, jobsRoot, mode] = process.argv.slice(2);
process.env.MF_JOBS_ROOT = jobsRoot;
process.env.MF_SPEND_ROOT = path.join(jobsRoot, 'spend');
await import('./gen-loop-open-testkit.mjs');
const flow = await import('../visual-flow.mjs');
const { makeDispatch } = await import('./visual-flow-make.mjs');
const { config } = await import('./gen-loop-testkit.mjs');
const stand = await import('./site-standins-testkit.mjs');
const { standInPageGate } = await import('./site-arabic-gate.mjs');

const log = [];
const free = stand.standInSeat([]);
const seat = async (s) => {
  log.push({ step: s.step, role: s.role, task: s.task });
  if (s.step.startsWith('ruled-')) {
    const was = JSON.parse(s.task.split('[DOCUMENT]\n')[1]
      .split('\n[END DOCUMENT]')[0]);
    if (mode !== 'same') was.register.addressRule += ' Never a single man.';
    return JSON.stringify({ body: was });
  }
  if (s.step === 'used-check') {
    return JSON.stringify({ settled: mode !== 'no',
      words: mode !== 'no' ? 'The rule says it now.' : 'It does not.' });
  }
  return free(s);
};
const order = JSON.parse(fs.readFileSync(file, 'utf8'));
await makeDispatch('make', file, 'arabic-brand-sheet',
  { 'job-number': order.jobNumber }, { ...flow.makeDeps(),
    root: path.resolve(import.meta.dirname, '..', '..'), seat,
    pageGate: standInPageGate, loop: config(false),
    session: stand.reviewingSession(order.client,
      { artifact: 'arabic-brand-sheet', version: 2, open: () => [] }, []) });
process.stdout.write(`\n@@${JSON.stringify({ exit: process.exitCode ?? 0,
  log })}\n`);
process.exitCode = 0;
