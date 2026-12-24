// The model ports of one logo order, for the live run and for a host:
// the route writer through the five-step loop, the approval and reader
// seats, and the symbol road's picture and judge. Every call is metered
// in the order's job folder; while a hold stands they refuse.
import './logo-tsx.mjs';
import fs from 'node:fs';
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

const ACTIONS = ['logo-mark', 'colour-type'];
const ROOT = new URL('../..', import.meta.url).pathname;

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
      withUsage({ job, step: `logo-routes-${c.step}`,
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
  const r = await withUsage({ job, step: 'logo-read-back',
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
  return withUsage({ job, step: 'logo-approve', role: q.seat,
    service: 'logo-and-identity', actions: ACTIONS }, () => seat(q));
};

/** { ask, seatAsk, readBack, symbols } of one order's folder. */
export function orderPorts({ dir, job, brief, sheet, cap = 3 }) {
  const jobDir = path.join(dir, 'job');
  fs.mkdirSync(jobDir, { recursive: true });
  writeCap(jobDir, cap);
  writeOrderId(jobDir, job);
  const orderFile = orderFileOf(dir, brief, sheet);
  return { ask: routeWriter({ job, orderFile, dir: jobDir }),
    seatAsk: approver({ job, orderFile, dir: jobDir }),
    readBack: readBack({ job, dir: jobDir }),
    symbols: symbolPorts({ job, dir: jobDir, maxUsd: cap }) };
}
