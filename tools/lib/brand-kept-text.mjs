// LEDGER 4pu: a brand is not translated. When the order's Arabic name
// is the brand kept in Latin letters (`names.arKept`), no document made
// for the order holds the brand in Arabic letters. The rule is the
// Arabic gate's own (packages/arabic-gate/src/brand-kept.ts).
import {
  marketingKeptBrandFaults,
} from '../../packages/arabic-gate/src/brand-kept.ts';
import { textOf } from './make-meta.mjs';

/** The brand an order keeps in Latin letters, or null. */
export const keptBrandOf = (order) => order?.names?.arKept === true
  && /[A-Za-z]/.test(order.names.en ?? '') ? order.names.en : null;

/** What a produced document (or text) says of the brand in Arabic
 * letters, one fault a line of it. `v`: the document body or text. */
export function brandKeptFaults(order, v) {
  const name = keptBrandOf(order);
  if (name === null) return [];
  const lines = textOf(v).split('\n').map((ar, i) => ({ id: `line ${i + 1}`,
    ar }));
  return marketingKeptBrandFaults(lines, { name }).map((f) => `${f.line}: `
    + `${f.message} ("${f.excerpt}"; write "${name}" as it is, LEDGER 4pu)`);
}
