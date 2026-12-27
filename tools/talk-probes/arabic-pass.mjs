// Runs the real copy step (websiteCopy) and the real return step
// (returnedCopy) for the arabic-pass channel. The seats and the Arabic
// gate are stand-ins; the order is made up.
import { ruled } from '../lib/had-testkit.mjs';
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteCopy } from '../lib/site-copy-doc.mjs';
import { returnedCopy } from '../lib/site-copy-return.mjs';
import { returnSeats, returnedOf } from '../lib/site-return-testkit.mjs';
import { AR, FACTS, ORDER, ctxOf } from '../lib/site-testkit.mjs';
import { makes, SAME, step, walking } from './plant.mjs';

const LINE = 'contactForm.send.ar';
const ORDERED = 'Say it is the request.';
// the change in Arabic words: the gate refuses a new figure in a line
const NOW = ' الآن';

/** One made-up order; `said(n)`: the writer's n-th reading, or a throw. */
function world(said) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arabic-talk-'));
  const ctx = ctxOf(dir);
  const plain = ctx.seat;
  let readings = 0;
  ctx.seat = async (spec) => {
    if (spec.step.startsWith('arabic-talk-confirm')) {
      const settled = said(readings += 1)
        || (walking() && spec.task.includes(NOW));
      return JSON.stringify({ settled, words: settled
        ? 'Each line says what was meant.' : 'The button says less.',
      open: settled ? [] : [{ id: LINE, why: 'say it is the request' }] });
    }
    if (spec.step.startsWith('arabic-talk-mend')) {
      // after a ruling the line comes back changed: new work
      const told = walking() ? makes(spec.task)
        : spec.task.includes('which you follow');
      const ar = told ? `${AR}${NOW}` : AR;
      return JSON.stringify({ lines: [{ id: LINE, ar }] });
    }
    if (spec.step.startsWith('arabic-talk-rule')) {
      return ruled(ORDERED, false);
    }
    if (spec.step.startsWith('arabic-talk-')) {
      return JSON.stringify(
        { confirmed: true, words: 'I have it: the button stays short.' });
    }
    return plain(spec);
  };
  ctx.seat = counted(ctx.seat);
  const talk = () => {
    const file = fs.readdirSync(dir).find((f) => f.startsWith('talk-arabic'));
    return JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).talks[0];
  };
  return { run: () => websiteCopy(ORDER, FACTS, ctx), talk };
}

/** A returned version is held the same way as the first, and the same
 * command run again, the writer back, takes its talk to the end. */
async function onReturn(document) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arabic-back-'));
  const seats = returnSeats(dir, () => {
    throw new Error('the writer run failed');
  });
  seats.seat = counted(seats.seat);
  await assert.rejects(returnedCopy(ORDER, FACTS, returnedOf(document),
    seats), /writer run failed; talk arabic-pass:.*not confirmed/);
  const back = returnSeats(dir);
  back.seat = counted(back.seat);
  await returnedCopy(ORDER, FACTS, returnedOf(document), back);
  assert.equal(back.seen.calls.length, 1, 'only the reading is bought');
}

export default async function probe() {
  let down = true;
  const good = world((n) => {
    if (n === 1) return false;
    if (down) throw new Error('the writer run failed');
    return true;
  });
  const block = await good.run().then(() => [], (e) => [e.message]);
  assert.equal(good.talk().state, 'answered');
  down = false;
  const { document } = await good.run();
  assert.equal(document.body.contactForm.send.ar, AR);
  await onReturn(document);
  const never = world(() => false);
  await step(() => never.run(), undefined, SAME);
  return { block, confirmed: good.talk(), third: never.talk() };
}
