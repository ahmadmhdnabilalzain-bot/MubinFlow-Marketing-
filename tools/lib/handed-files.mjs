// What the loop hands the model against what reaches the door. A caller's
// closure can add files of its own, which the loop's finished part cannot
// know: such a part is never handed back as done work.
import { AsyncLocalStorage } from 'node:async_hooks';
import crypto from 'node:crypto';

const at = new AsyncLocalStorage();
const print = (f) => crypto.createHash('sha256')
  .update(Buffer.isBuffer(f.bytes) ? f.bytes : String(f.bytes ?? f.path ?? f))
  .digest('hex');

/** `run()` with the files the loop itself hands over; `unseen()` is told
 * when the door gets one more. */
export const handing = (files, unseen, run) => at.run(
  { known: new Set(files.map(print)), unseen }, run);

/** The door: the files of one ask as its caller gave them. */
export function noteHanded(files = []) {
  const now = at.getStore();
  if (now && files.some((f) => !now.known.has(print(f)))) now.unseen();
}
