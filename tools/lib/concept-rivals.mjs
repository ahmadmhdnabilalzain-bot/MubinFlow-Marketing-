// The rivals of an order (owner rules 4yj, Amendment 12): the biggest
// companies doing the same kind of service, read on their own home
// pages and filed with a date; weak or unread sites are dropped. The
// list is the order's data (`order.rivals.file`, else rivals.json beside
// the signed intake), never a constant, so any client is served the
// same way. Rivals are never named on a page.
import fs from 'node:fs';
import path from 'node:path';

const list = (v) => (Array.isArray(v) ? v : []);
/** At most this many rivals are kept. */
export const RIVALS_MAX = 6;

const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch { return {}; } };

/** The rivals the buyer also sees, as read on their own home pages
 * (`order.rivals.file`, else rivals.json beside the signed intake):
 * { readOn, rivals: [{ name, line }], craft: [{ name, note }] }. */
export function rivalsOf(order) {
  const f = order?.rivals?.file ?? (order?.intake?.file ? path.join(
    path.dirname(path.resolve(order.intake.file)), 'rivals.json') : '');
  const r = f ? read(f) : {};
  return { readOn: r.readOn ?? '', rivals: list(r.rivals).slice(0,
    RIVALS_MAX),
    craft: list(r.craft) };
}

