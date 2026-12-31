// One `make arabic-brand-sheet` through the flow's own tool host, on an
// order whose sheet the manager ruled against, with stand-in seats for the
// writer and the producer (USD 0). Its own process (4tr, 4ua):
//   node --import tsx <this file> <order.json> <jobs root> <mode>
// mode: yes | same (the writer changes nothing) | no (the producer refuses)
// | die (the run loses the producer's answer)
// A fifth word names the document and drives the order's clock (makePre of
// the design step) in place of one `make`.
import fs from 'node:fs';
import path from 'node:path';

const [file, jobsRoot, mode, clock] = process.argv.slice(2);
const artifact = clock ?? 'arabic-brand-sheet';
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
    if (mode !== 'same') change(was);
    return JSON.stringify({ body: was });
  }
  if (/^edits-v\d+$/.test(s.step) && mode !== 'same') return edited(s.task);
  if (s.step === 'used-check') {
    if (mode === 'die') throw new Error('the line dropped');
    return JSON.stringify({ settled: mode !== 'no',
      words: mode !== 'no' ? 'The rule says it now.' : 'It does not.' });
  }
  return free(s);
};
const MORE = ' Never a single man.';

/** A sentence more in the first words the document holds. */
function change(body) {
  if (body.register) {
    const { addressRule } = body.register;
    // a writer asked again finds its sentence there and adds nothing
    if (!addressRule.endsWith(MORE)) body.register.addressRule += MORE;
    return;
  }
  lengthen(body);
}

/** The copy's writer: the ruled point done by one exact edit. */
function edited(task) {
  const texts = JSON.parse(task.split('[TEXTS]\n')[1]
    .split('\n[END TEXTS]')[0]);
  const { at, text } = texts.find((t) => /^[ -~]+ [ -~]+ [ -~]+$/
    .test(t.text));
  return JSON.stringify({ edits: [{ point: 'ruled', at, from: text,
    to: `${text} today` }] });
}

/** The first run of words anywhere in the body gets the sentence. */
function lengthen(node) {
  for (const [k, v] of Object.entries(node)) {
    if (typeof v === 'string' && / \w+ /.test(v)) {
      node[k] = `${v} Never a single man.`;
      return true;
    }
    if (v && typeof v === 'object' && lengthen(v)) return true;
  }
  return false;
}
const order = JSON.parse(fs.readFileSync(file, 'utf8'));
const deps = { ...flow.makeDeps(),
  root: path.resolve(import.meta.dirname, '..', '..'), seat,
  pageGate: standInPageGate, loop: config(false),
  session: stand.reviewingSession(order.client,
    { artifact, version: 2, open: () => [] }, []) };
const make = (name) => makeDispatch('make', file, name,
  { 'job-number': order.jobNumber }, deps);
let step;
const port = process.env.RULED_PORT;
if (port) step = await (await import('./site-ruled-port-testkit.mjs'))
  .walk({ file, order, make, log, lose: port === 'lose' });
else if (clock) {
  const { makePre } = await import('./website-order-port.mjs');
  step = await makePre({ main: ([, , name]) => make(name) }, file,
    'website-design', order.jobNumber);
} else await make(artifact);
process.stdout.write(`\n@@${JSON.stringify({ exit: process.exitCode ?? 0,
  step, log })}\n`);
process.exitCode = 0;
