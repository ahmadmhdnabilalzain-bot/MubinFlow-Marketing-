// A probe's stand-in put UNDER the paid door: the road asks the door, the
// door keeps the answer in a scratch folder of this process, and the
// stand-in (with its counter) is reached only where something is bought.
// The door's own store is used (paid-answers.mjs); the request is what the
// road hands its seat, whole. `name` tells the seats of one probe apart.
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { answered, command, doorIn } from '../lib/paid-answers.mjs';
import { inTalk } from '../lib/paid-held.mjs';
import { withUsage } from '../lib/usage.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'under-door-'));
/** One command of the step, as the flow runs it: what it was answered is
 * free to the next. */
export const asRun = (step) => command(step);

/** What a request is made of: everything but the road's own functions. */
const plain = (args) => JSON.parse(JSON.stringify(args, (k, v) =>
  (typeof v === 'function' ? undefined : v)) ?? 'null');

/** The words the seat is asked, and the work the call declares. */
const askedIn = (args) => {
  const given = args.flatMap((a) => (typeof a === 'string' ? [a]
    : [a?.task].filter((t) => typeof t === 'string')));
  return { task: given.join('\n'), work: args.find((a) => a?.work)?.work };
};
/** What the seat said, as the door reads it. */
const textOf = (v) => (typeof v === 'string' ? v
  : typeof v?.text === 'string' ? v.text : JSON.stringify(v ?? null));

/** Which world of a probe an object stands for. */
const worlds = new WeakMap();
let count = 0;
const worldOf = (o) => worlds.get(o) ?? worlds.set(o, count += 1).get(o);

/** `work`: the seat makes (its call declares work in the flow). `world`:
 * the object the probe's world is kept in, so that a talk's question is
 * kept by that world's turn; with none it goes to the seat every time. */
/** A world has a job and a folder of its own, as an order does: the same
 * talk id and turn in another world is another question. */
const at = (world) => {
  const job = world ? `INT-probe-${worldOf(world)}` : 'INT-probe';
  return { job, dir: path.join(dir, job) };
};

export const underDoor = (seat, name, { work, world } = {}) => (...args) =>
  withUsage({ ...at(world), step: name, role: 'probe',
    service: 'website' }, async () => {
  const made = work || askedIn(args).work;
  if (inTalk() && !made && !world) return seat(...args);
  doorIn();
  let out;
  const request = { ...askedIn(args), asked: plain(args),
    ...(made && { work: made }) };
  const door = await answered(request, async () => {
    out = await seat(...args);
    return { result: textOf(out), value: plain([out])[0] };
  }, () => true, { unread: true });
  door.returned();
  return out ?? door.got.value;
});
