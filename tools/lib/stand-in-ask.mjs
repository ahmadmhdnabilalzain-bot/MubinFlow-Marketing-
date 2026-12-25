// The one refusal every stand-in for the model shares: what claudeAsk
// itself would refuse (claude-pair's `pairRefusal`), and a model other
// than the one org/runtime.json gives the seat that is asking. Refusals
// are kept, so a walk fails even where the code swallows the throw.
import fs from 'node:fs';
import { pairRefusal } from './claude-pair.mjs';
import { usageContext } from './usage.mjs';

const { models } = JSON.parse(fs.readFileSync(
  new URL('../../org/runtime.json', import.meta.url), 'utf8'));
const bare = (m) => String(m).replace(/\[1m\]$/, '');

export const refusedAsks = () => (globalThis.mfRefusedAsks ??= []);

function whyNot(q, role) {
  const why = pairRefusal(q.model);
  if (why) return why;
  const want = models[role];
  return want && bare(q.model) !== want
    ? `${role} is asked on ${q.model}; org/runtime.json gives it ${want}`
    : null;
}

/** Where the question came from: the first frames of our own code. */
const from = () => new Error().stack.split('\n').slice(1)
  .filter((l) => !/stand-in-ask\.mjs|node_modules|node:/.test(l))
  .slice(0, 3).map((l) => l.trim().replace(/^at /, '')).join(' < ');

/** `ask` as a walk may use it in place of claudeAsk. */
export function standIn(ask) {
  return async (q) => {
    const why = whyNot(q, q.role ?? usageContext().role);
    if (why) {
      refusedAsks().push(`${why} (step ${q.step ?? '-'}) < ${from()}`);
      throw new Error(why);
    }
    return ask(q);
  };
}
