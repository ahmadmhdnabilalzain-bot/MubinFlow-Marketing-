// The headlines the owner approved for an order (W-SITE-DOCS): the signed
// concept's own, and in Arabic the line the Arabic gate passed for the
// site. Read from the order, never from the piece being judged.
import fs from 'node:fs';
import { withWording } from './client-wording.mjs';
import { headlineOf } from './site-facts.mjs';
import { conceptOf } from './website-makers.mjs';

const copyFile = (order) => (order.records ?? []).findLast((r) =>
  r.artifact === 'website-copy' && r.files?.[0]
  && fs.existsSync(r.files[0]))?.files[0];

/** [] when there is no order or no signed concept. */
export function signedHeadlines(orderFile) {
  if (!orderFile) return [];
  const order = JSON.parse(fs.readFileSync(orderFile, 'utf8'));
  if (!order.signed?.includes('website-concept')) return [];
  const concept = headlineOf(conceptOf(order) ?? {});
  const file = order.signed.includes('website-copy') && copyFile(order);
  const gated = file && JSON.parse(fs.readFileSync(file, 'utf8'))
    .body?.firstScreen?.headline?.ar;
  return withWording([concept.en, gated || concept.ar].filter(Boolean),
    order);
}
