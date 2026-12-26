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

export const underDoor = (seat, name) => (...args) => withUsage({ dir,
  job: 'INT-probe', step: name, role: 'probe' }, async () => {
  // a talk's question goes to the seat: the probes' worlds share talk ids
  // and turns, and one scratch folder would answer one from another
  if (inTalk() && !askedIn(args).work) return seat(...args);
  doorIn();
  let out;
  const request = { ...askedIn(args), asked: plain(args) };
  const door = await answered(request, async () => {
    out = await seat(...args);
    return { result: textOf(out), value: plain([out])[0] };
  }, () => true, { unread: true });
  door.returned();
  return out ?? door.got.value;
});
