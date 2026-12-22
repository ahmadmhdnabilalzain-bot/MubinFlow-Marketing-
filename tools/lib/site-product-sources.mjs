// What a product's filed sources mention: the materials the order names
// (read from their clones, never copied), and on our own site the
// product brief we keep. Only the names found are kept with the facts.
import fs from 'node:fs';
import { materialsText } from './order-materials.mjs';

const OWN = new URL('../../docs/briefs/site-v3-client/insurance-brokers.md',
  import.meta.url);

/** The text of the filed sources; '' for what cannot be read here, so
 * the client is asked rather than told. */
export function sourceText(order, read = materialsText) {
  let materials = '';
  try {
    materials = read(order);
  } catch (e) {
    console.warn(`site-product-sources: ${e.message}`);
  }
  const own = order.ownSite ? fs.readFileSync(OWN, 'utf8') : '';
  return `${materials}\n${own}`;
}
