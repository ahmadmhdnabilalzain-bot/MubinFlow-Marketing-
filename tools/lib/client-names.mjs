// A client's brand and product names, taken from that order's records and
// kept whole, in the client's own letters. Nothing is assumed of a name:
// no house form, no product of anyone else's.
import fs from 'node:fs';
import { briefItemsOf } from './brief-coverage.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

function profileProducts(order) {
  const file = order?.profile?.file;
  if (!file || !fs.existsSync(file)) return [];
  return list(JSON.parse(fs.readFileSync(file, 'utf8')).products)
    .map((p) => (typeof p === 'string' ? p : p?.name));
}

/** The products filed on the order; [] when none is filed. */
export const productsOf = (order) => [...new Set([
  ...briefItemsOf(order, suiteRecordOf(order)), ...profileProducts(order),
  ...list(order?.screenAssets).map((s) => s.product),
].filter(Boolean))];

/** The brand and every product, longest first. */
export const namesOf = (order) => [...new Set([order?.names?.en,
  ...productsOf(order)].filter(Boolean))]
  .sort((a, b) => b.length - a.length);
