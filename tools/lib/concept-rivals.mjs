// The rivals of an order (owner rules 4yj, Amendment 12): the biggest
// companies doing the same kind of service, read on their own home
// pages and filed with a date; weak or unread sites are dropped. The
// list is the order's data (`order.rivals.file`, else rivals.json beside
// the signed intake), never a constant, so any client is served the
// same way. Rivals are never named on a page.
import fs from 'node:fs';
import path from 'node:path';
import { paperPath } from './paper.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch { return {}; } };

const MAX_WORDS = 12;
const TRAILING = /^(and|or|for|with|in|of|the|a|an|to|at|on|&|و|في|من)$/i;

/** The words of the client's kind of service, as a search would carry
 * them: the client's own, a long description cut by rule to its first
 * clause, or to 12 words that do not end on a joining word. Never the
 * sector's id; with no words there is nothing to search. */
export function serviceWords(order) {
  const long = String(order?.sectorWords ?? '').trim();
  const fits = (t) => t.split(/\s+/).length <= MAX_WORDS;
  if (fits(long)) return long;
  const clause = long.split(/[.;:,،؛(\n]|\s[-–—]\s/)[0].trim();
  if (clause.split(/\s+/).length >= 3 && fits(clause)) return clause;
  const words = long.split(/\s+/).slice(0, MAX_WORDS);
  while (words.length > 1 && TRAILING.test(words.at(-1))) words.pop();
  return words.join(' ').replace(/[,.;:،؛]+$/, '');
}

/** Whether a filed list is this order's: a scan says which client and
 * kind of service it was made for; a list filed by hand does not. */
export const scanFits = (order, r) => !r.for
  || (r.for.service === serviceWords(order)
    && (!r.for.client || !order?.client || r.for.client === order.client));

/** The rivals the buyer also sees, as read on their own home pages
 * (`order.rivals.file`, else rivals.json beside the signed intake):
 * { readOn, rivals: [{ name, line }], craft: [{ name, note }] }. */
export function rivalsOf(order) {
  const f = order?.rivals?.file ?? (order?.intake?.file ? path.join(
    path.dirname(paperPath(order, order.intake.file)), 'rivals.json') : '');
  const filed = f ? read(f) : {};
  const r = scanFits(order, filed) ? filed : {};
  return { readOn: r.readOn ?? '', rivals: list(r.rivals),
    craft: list(r.craft) };
}


/** A name and the shorter forms a writer or a picture would use: the
 * web ending dropped ("horizonx"), the maker's name dropped from a long
 * product name ("Dynamics 365"). */
const formsOf = (name) => {
  const bare = name.replace(/\.[a-z]{2,6}$/i, '');
  const words = bare.split(/\s+/);
  return [name, bare, ...(words.length > 2
    ? [words.slice(1).join(' ')] : [])];
};

/** Every form of every rival and craft benchmark of the order: none is
 * ever named on a page or drawn in a picture (4yj). */
export const rivalNames = (order) => {
  const r = rivalsOf(order);
  return [...new Set([...r.rivals, ...r.craft]
    .flatMap((x) => formsOf(String(x.name))))];
};
