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
import { withUsage } from '../lib/usage.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'under-door-'));
/** One command of the step, as the flow runs it: what it was answered is
 * free to the next. */
export const asRun = (step) => command(step);

/** What a request is made of: everything but the road's own functions. */
const plain = (args) => JSON.parse(JSON.stringify(args, (k, v) =>
  (typeof v === 'function' ? undefined : v)) ?? 'null');

export const underDoor = (seat, name) => (...args) => withUsage({ dir,
  job: 'INT-probe', step: name, role: 'probe' }, async () => {
  doorIn();
  let out;
  const door = await answered({ asked: plain(args) }, async () => {
    out = await seat(...args);
    return { result: JSON.stringify({ value: out ?? null }) };
  }, () => true, { unread: true });
  door.returned();
  return out ?? JSON.parse(door.got.result).value;
});
