// The card gates (LEDGER 4tb) as one run over the cards of a signed
// sheet: every face by itself, then each person's two faces together.
// The item each gate enforces is in GATES and in org/card-bans.json (a
// test keeps them equal). The rest of the 100 is the judges' rubric.
import { layoutFaults } from './card-ban-layout.mjs';
import { pairFaults } from './card-ban-pair.mjs';
import { textFaults } from './card-ban-text.mjs';

export const GATES = {
  layout: [1, 2, 3, 6, 7, 9, 11, 12, 13, 15, 16, 17, 20, 22, 26, 27, 53, 74,
    91, 92, 96, 97],
  text: [29, 33, 34, 35, 36, 37, 41, 42, 43, 44, 49, 50, 51, 52, 55, 58, 63,
    71, 72, 76, 79, 80, 88, 93, 98],
  pair: [8, 56, 60, 62, 68, 69, 87],
};

/** `cards`: [{ front: Rec, back: Rec }]; `store`: a shop or clinic may
 * print its street address (item 43). Returns { faults, byGate }. */
export function cardBansGate(cards, store = false) {
  const byGate = { layout: [], text: [], pair: [] };
  cards.forEach((c, i) => {
    const at = (f) => `card ${i + 1} ${f}`;
    for (const [name, r] of [['front', c.front], ['back', c.back]]) {
      byGate.layout.push(...layoutFaults(r).map((f) => `${at(name)}: ${f}`));
      byGate.text.push(...textFaults(r, store).map((f) => `${at(name)}: ${f}`));
    }
    byGate.pair.push(...pairFaults(c.front, c.back).map((f) => `${at('')}: `
      + `${f}`));
  });
  return { faults: Object.values(byGate).flat(), byGate };
}
