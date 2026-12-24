// The card gates (LEDGER 4tb) as one run over the cards of a signed
// sheet: every face by itself, then each person's two faces together.
// The item each gate enforces is in GATES and in org/card-bans.json (a
// test keeps them equal). The rest of the 100 is the judges' rubric.
import { layoutFaults } from './card-ban-layout.mjs';
import { pairFaults } from './card-ban-pair.mjs';
import { digitalFaults, signatureFaults, surfacePairFaults } from
  './card-ban-surface.mjs';
import { textFaults } from './card-ban-text.mjs';

export const GATES = {
  layout: [1, 2, 3, 6, 7, 9, 11, 12, 13, 15, 16, 17, 20, 22, 26, 27, 53, 74,
    91, 92, 96, 97],
  text: [29, 33, 34, 35, 36, 37, 41, 42, 43, 44, 49, 50, 51, 52, 55, 58, 63,
    71, 72, 76, 79, 80, 88, 98],
  pair: [8, 56, 60, 62, 68, 69, 87],
};

/** The gates of the two screen surfaces (ruling 1): the items each one
 * binds, as in org/card-bans.json. Items 33 to 37, 41 to 44, 49 to 51, 55,
 * 58, 71 and 72 are the print text gates read off a screen record. */
export const SURFACE_GATES = {
  digital: {
    page: [2, 33, 34, 35, 36, 37, 41, 42, 43, 44, 49, 50, 51, 52, 53, 55,
      58, 62, 63, 71, 72, 79, 80, 88, 91],
    pair: [60, 68, 69, 87],
  },
  signature: {
    page: [3, 12, 13, 16, 17, 22, 29, 33, 34, 35, 36, 37, 41, 42, 43, 44,
      49, 50, 51, 52, 55, 58, 62, 63, 71, 72, 76, 79, 80, 88, 96, 97],
    pair: [60, 68, 87],
  },
};

/** Which surfaces each item binds: ["print", "digital", "signature"]. */
export function itemSurfaces() {
  const out = {};
  const add = (n, s) => { (out[n] ??= new Set()).add(s); };
  Object.values(GATES).flat().forEach((n) => add(n, 'print'));
  for (const [s, g] of Object.entries(SURFACE_GATES)) {
    Object.values(g).flat().forEach((n) => add(n, s));
  }
  return Object.fromEntries(Object.keys(out).sort((a, b) => a - b).map(
    (n) => [n, ['print', 'digital', 'signature'].filter((s) => out[n]
      .has(s))]));
}

/** The records of the screen surfaces: `digital` and `signature` are one
 * entry per person, English then Arabic. Returns { faults, byGate }. */
export function surfaceBansGate(recs, store = false) {
  const byGate = { digital: [], signature: [] };
  const run = (key, list, fn) => list.forEach((pair, i) => {
    const at = (r) => `${key} ${i + 1} ${r.lang}`;
    for (const r of pair) {
      byGate[key].push(...fn(r, store).map((f) => `${at(r)}: ${f}`));
    }
    if (pair[1]) byGate[key].push(...surfacePairFaults(pair[0], pair[1])
      .map((f) => `${key} ${i + 1}: ${f}`));
  });
  run('digital', recs.digital ?? [], digitalFaults);
  run('signature', recs.signature ?? [], signatureFaults);
  return { faults: Object.values(byGate).flat(), byGate };
}

/** `cards`: [{ front: Rec, back?: Rec }]; `store`: a shop or clinic may
 * print its street address (item 43). Returns { faults, byGate }. */
export function cardBansGate(cards, store = false) {
  const byGate = { layout: [], text: [], pair: [] };
  cards.forEach((c, i) => {
    const at = (f) => `card ${i + 1} ${f}`;
    for (const [name, r] of [['front', c.front], ['back', c.back]]) {
      if (!r) continue;
      byGate.layout.push(...layoutFaults(r).map((f) => `${at(name)}: ${f}`));
      byGate.text.push(...textFaults(r, store).map((f) => `${at(name)}: ${f}`));
    }
    // a one-language card is a single face: there is no pair to judge
    if (c.back) byGate.pair.push(...pairFaults(c.front, c.back)
      .map((f) => `${at('')}: ${f}`));
  });
  return { faults: Object.values(byGate).flat(), byGate };
}
