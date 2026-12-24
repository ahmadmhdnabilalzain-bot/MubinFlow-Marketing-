// A change asked of a logo may change its symbol (4qr): the agent sends a
// new written idea, and it goes down the road of a first one (5be). The
// agent is shown ideas and never paths, and no path it sends is taken.
import { makeSymbol } from './logo-symbol-road.mjs';

const WORDS = ['says', 'why', 'rivals', 'subject'];

export const SYMBOL_CHANGE = ' To change the symbol itself, add "symbol" '
  + 'with a new written idea ({"says","why","rivals","subject"}, never a '
  + 'drawing); leave "symbol" out to keep it.';

/** The route as the agent reads it. */
export const shownRoute = ({ lettering: _l, ...r }) => (r.symbol
  ? { ...r, symbol: r.symbol.idea } : r);

/** The new idea in the agent's reply, or null when the symbol stays. */
export function newIdea(reply, now) {
  const sent = reply?.symbol;
  if (!now.symbol || !sent || !WORDS.some((k) => k in sent)) return null;
  const idea = Object.fromEntries(WORDS.map((k) => [k, sent[k]]));
  return JSON.stringify(idea) === JSON.stringify(Object.fromEntries(
    WORDS.map((k) => [k, now.symbol.idea[k]]))) ? null : idea;
}

/** The symbol maker of one adjustment: one budget for all its tries,
 * and each new symbol unlike every other route of the order. */
export function redesigner({ symbols, sector, routes, base }) {
  let budget = symbols?.maxUsd;
  const taken = routes.filter((r) => r.id !== base && r.symbol)
    .map((r) => ({ id: r.id, d: r.symbol.master.d }));
  return async (idea) => {
    if (!symbols) {
      return { ok: false, faults: ['no picture maker is wired: a symbol is '
        + 'never drawn by code (5be)'] };
    }
    const made = await makeSymbol(idea, { sector, taken,
      ports: { ...symbols, maxUsd: budget } });
    budget -= made.spentUsd;
    return made;
  };
}
