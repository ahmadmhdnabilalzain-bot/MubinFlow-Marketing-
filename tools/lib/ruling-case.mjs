// What a manager who rules is shown beside the talk (LEDGER 5dp): the
// client's brief and the client's own words, read from the order's folder
// in this one place. Where the order has no such thing yet, that is said
// in words with the reason; nothing is cut.
import fs from 'node:fs';
import path from 'node:path';
import { briefOf } from './model-door.mjs';
import { contextParts } from './order-context.mjs';
import { deciding, modelNow } from './ruling-model.mjs';
import { jobDir, usageContext } from './usage.mjs';

const briefSaid = (job, dir) => {
  try { return briefOf(job, dir).text; } catch (e) {
    return `No signed client brief goes with this ruling: ${e.message}.`;
  }
};

function wordsSaid(dir) {
  const file = path.join(dir, 'order.json');
  if (!fs.existsSync(file)) {
    return 'The client\'s own words are not attached: the order has no '
      + 'order.json yet.';
  }
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const { talk, amendments } = contextParts(order);
  const said = [talk, amendments].filter((x) => x && x !== 'none recorded');
  return said.join('\n\n') || 'The client\'s own words are not attached: '
    + 'the order records no conversation and no later change.';
}

/** The brief and the words of the order `at` = { job, root } works on. */
export function rulingCase(at = usageContext()) {
  const dir = at.job && at.root ? jobDir(at.root, at.job) : null;
  const none = 'this call runs outside an order\'s folder';
  return ['--- the client\'s brief ---',
    dir ? briefSaid(at.job, dir) : `No client brief: ${none}.`,
    '--- the client\'s own words ---',
    dir ? wordsSaid(dir) : `No client words: ${none}.`].join('\n\n');
}

/** The call `o` as it goes out: a manager's decision goes on the ruling
 * model with the client's brief and words; any other is left as made. */
export const asDecided = (o) => (deciding()
  ? { ...o, model: modelNow(o.model), task: `${o.task}\n\n${rulingCase()}` }
  : o);
