// The model ports of one logo order, for the live run and for a host:
// the route writer through the five-step loop, the approval and reader
// seats, and the symbol road's picture and judge. Every call is metered
// in the order's job folder; while a hold stands they refuse.
import './logo-tsx.mjs';
import fs from 'node:fs';
import { briefChain } from './brief-chain.mjs';
import path from 'node:path';
import { claudeAsk as raw } from './claude-ask.mjs';
import { generateWith } from './gen-loop-ports.mjs';
import { orderAsk } from './order-context.mjs';
import { seatAsk } from './approval-seats.mjs';
import { withUsage, writeCap, writeOrderId } from './usage.mjs';
import { buildSystem } from '../media-review.mjs';
import { roundMeter } from './logo-rounds.mjs';
import { symbolPorts } from './logo-symbol-ports.mjs';
import { judgingOpenHere } from './judging-hold.mjs';
import { READER } from './people-read.mjs';
import { writeBrief } from './logo-brief.mjs';
import { writeSignedBrief } from './logo-run.mjs';

const ACTIONS = ['logo-mark', 'colour-type'];
const ROOT = new URL('../..', import.meta.url).pathname;
const AGENTS = JSON.parse(fs.readFileSync(`${ROOT}org/org.json`, 'utf8'))
  .agents.map((a) => a.id);

/** The order file every agent call is given first (4kh, 4px). */
export function orderFileOf(dir, brief, sheet) {
  const at = path.join(dir, 'order-file');
  fs.mkdirSync(at, { recursive: true });
  const put = (f, text) => fs.writeFileSync(path.join(at, f), text);
  put('intake.json', JSON.stringify({ brief, deliverables: { list: ['logo',
    'business cards', 'email signatures', 'stamps'] } }));
  put('business-read.md', `${sheet.tradeName.en}: ${sheet.about.en}\n`);
  put('order.json', JSON.stringify({
    intake: { file: path.join(at, 'intake.json') },
    businessRead: { file: path.join(at, 'business-read.md') } }));
  return path.join(at, 'order.json');
}

/** A set of routes is a generation: the five-step loop (4ty). */
export function routeWriter({ job, orderFile, onAnswer, dir,
  generate = generateWith }) {
  const ask = orderAsk(raw, orderFile);
  let n = 0;
  return async (task) => {
    const r = await generate({ actions: ACTIONS,
      id: `${job}:logo-routes:${n += 1}`,
      kind: 'logo', service: 'logo-and-identity', task }, (c) =>
      withUsage({ job, dir, root: dir, step: `logo-routes-${c.step}`,
        role: 'logo-designer' }, async () => {
        if (dir) roundMeter(dir)('calls');
        const { text: system } = buildSystem('logo-designer');
        return ask({ ...c, system: `${system}\n\n${c.system}` });
      }));
    if (r.held) {
      throw new Error('logo routes: review held (4ts); the draft is not '
        + 'final');
    }
    onAnswer?.(task, r);
    return r.content;
  };
}

/** The reader of the name, small: what is written, and nothing else. */
const readBack = ({ job, dir, call = raw }) => async (png) => {
  if (!judgingOpenHere()) throw new Error('judging is held (4ts)');
  roundMeter(dir)('calls');
  const r = await withUsage({ job, dir, root: dir, step: 'logo-read-back',
    role: 'quality-reviewer', service: 'logo-and-identity',
    actions: ACTIONS }, () => call({ model: READER, actions: ACTIONS,
    system: 'You report what is written in a picture, and nothing else.',
    task: 'What name is written here? Reply with the name only.',
    files: [{ name: 'logo.png', type: 'image/png', bytes: png }] }));
  return r.text.trim();
};

/** The approval seat of the built kit: the seat sees the pictures. */
const approver = ({ job, orderFile, dir, call = raw }) => async (q, st) => {
  if (!judgingOpenHere()) throw new Error('judging is held (4ts)');
  roundMeter(dir)('calls');
  const seat = seatAsk({ root: ROOT, order: orderFile, call,
    look: async () => q.files, docOf: () => `${q.rubric}\n\nThe kit's `
      + `checks:\n${JSON.stringify(st.get('gates.json', {}))}` });
  return withUsage({ job, dir, root: dir, step: 'logo-approve', role: q.seat,
    service: 'logo-and-identity', actions: ACTIONS }, () => seat(q));
};

/** The order's signed brief, from what really happened: the account
 * manager's pass and the client's own typed words. */
export function signBrief(jobDir, job, s) {
  writeSignedBrief(jobDir, job, { business: s.name, brief: s.text },
    s.name, s.date, { by: s.by, said: s.said });
}

/** The brief's writing and review: intake work, before the order has a
 * brief, so it is metered under its own internal job. */
function briefWriter({ dir, job, orderFile, facts, call = raw }) {
  const jobDir = path.join(dir, 'brief-job');
  const id = `${gateJob(job)}-brief`;
  const metered = (step, role, fn) => {
    fs.mkdirSync(jobDir, { recursive: true });
    return withUsage({ job: id, dir: jobDir, step, role,
      service: 'logo-and-identity', actions: ['client-brief'] }, fn);
  };
  const ask = orderAsk(call, orderFile);
  return () => writeBrief({ id: `${job}:logo-brief`, facts, agents: AGENTS,
    generate: generateWith,
    write: (c) => metered(`logo-brief-${c.step}`, 'client-onboarding',
      () => ask(c)),
    seat: (q, doc) => {
      if (!judgingOpenHere()) throw new Error('judging is held (4ts)');
      const seat = seatAsk({ root: ROOT, order: orderFile, call,
        look: async () => [], docOf: () => doc });
      return metered('logo-brief-approve', q.seat, () => seat(q));
    } });
}

/** The strategy and its judge, each call under the order's meter (5cm);
 * loaded on use, after the .ts hook is in place. */
function chainPorts({ job, dir, orderDir, ask }) {
  let made;
  const real = async () => {
    if (made) return made;
    const { chainSeats } = await import('./social-chain-seats.mjs');
    made = briefChain({ dir: orderDir, jobDir: dir, service: 'logo',
      seats: chainSeats(ask),
      // the strategist is handed the strategy's pages (5cm)
      metered: (step, role, fn) => withUsage({ job, dir, root: dir, step,
        role, service: 'logo-and-identity', actions:
          role === 'marketing-strategist' ? ['strategy'] : ACTIONS }, fn) });
    return made;
  };
  return { above: async (...a) => (await real()).above(...a),
    faults: async (...a) => (await real()).faults(...a) };
}

/** The job number the gateway takes (4la): an agency job number as it
 * is, else an internal one; the order id in the folder keeps it order
 * work (4ys). */
export const gateJob = (job) => (/^C-\d{4}-J\d{3}$/.test(job) ? job
  : `INT-${job.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`);

/** { ask, seatAsk, readBack, symbols } of one order's folder. */
export function orderPorts({ dir, job, brief, sheet, signed, cap = 3,
  // the chain seats' model (a test's stand-in; never paid by default)
  chainAsk = raw }) {
  const jobDir = path.join(dir, 'job');
  fs.mkdirSync(jobDir, { recursive: true });
  writeCap(jobDir, cap);
  writeOrderId(jobDir, job);
  const id = gateJob(job);
  if (signed) signBrief(jobDir, job, signed);
  const orderFile = orderFileOf(dir, brief, sheet);
  return { brief: briefWriter({ dir, job, orderFile,
    facts: { brief, sheet } }),
  ask: routeWriter({ job: id, orderFile, dir: jobDir }),
    seatAsk: approver({ job: id, orderFile, dir: jobDir }),
    readBack: readBack({ job: id, dir: jobDir }),
    symbols: symbolPorts({ job: id, dir: jobDir, maxUsd: cap, orderFile }),
    chain: chainPorts({ job: id, dir: jobDir, orderDir: dir,
      ask: chainAsk }) };
}
