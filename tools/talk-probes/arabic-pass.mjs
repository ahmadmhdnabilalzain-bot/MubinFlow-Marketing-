// Runs the real copy step (websiteCopy) for the arabic-pass channel. The
// seats and the Arabic gate are stand-ins; the order is made up.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { websiteCopy } from '../lib/site-copy-doc.mjs';
import { FACTS, ORDER, ctxOf } from '../lib/site-testkit.mjs';

const LINE = 'contactForm.send.ar';
const BETTER = 'أرسلوا الطلب';

/** One made-up order; `said(n)`: the writer's n-th reading, or a throw. */
function world(said) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'arabic-talk-'));
  const ctx = ctxOf(dir);
  const plain = ctx.seat;
  let readings = 0;
  ctx.seat = async (spec) => {
    if (spec.step.startsWith('arabic-talk-confirm')) {
      const settled = said(readings += 1);
      return JSON.stringify({ settled, words: settled
        ? 'Each line says what was meant.' : 'The button says less.',
      open: settled ? [] : [{ id: LINE, why: 'say it is the request' }] });
    }
    if (spec.step.startsWith('arabic-talk-mend')) {
      return JSON.stringify({ lines: [{ id: LINE, ar: BETTER }] });
    }
    if (spec.step.startsWith('arabic-talk-')) {
      return JSON.stringify({ words: 'I have it: the button stays short.' });
    }
    return plain(spec);
  };
  const talk = () => {
    const file = fs.readdirSync(dir).find((f) => f.startsWith('talk-arabic'));
    return JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')).talks[0];
  };
  return { run: () => websiteCopy(ORDER, FACTS, ctx), talk };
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
  assert.equal(document.body.contactForm.send.ar, BETTER);
  const never = world(() => false);
  await never.run();
  return { block, confirmed: good.talk(), third: never.talk() };
}
