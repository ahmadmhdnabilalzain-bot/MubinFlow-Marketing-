// The change list of an upgrade order (LEDGER 4py b): against the
// current site, each product, page and service is kept, changed,
// removed or added, with its name. It comes from the signed intake's
// `changeList` and from the order's amendments (the client's later
// words), the latest mark of a name winning. Concepts and builds are
// checked against it: a removed item may not appear, an added one must
// appear in a build.
import { amendmentsOf, changeProblems } from './visual-flow-amend.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ')
  .trim();

/** The change list of an order: the intake's items, then the
 * amendments', one mark per kind and name (the latest wins). */
export function changeListOf(order, intake = {}) {
  const all = [...list(intake?.changeList),
    ...amendmentsOf(order).flatMap((a) => list(a.changes))];
  const by = new Map();
  for (const c of all) by.set(`${c.kind}:${norm(c.name)}`, c);
  return [...by.values()];
}

/** Why an upgrade order's change list is not one; [] when it stands.
 * A new site has none to give. */
export function changeListProblems(order, intake = {}) {
  if (order?.scenario !== 'upgrade') return [];
  const items = changeListOf(order, intake);
  if (items.length === 0) {
    return ['an upgrade order records no change list: each product, '
      + 'page and service of the current site marked keep, change, '
      + 'remove or add (a signed changeList or an amendment)'];
  }
  return items.flatMap((c, i) => changeProblems(c, i + 1));
}

/** The change list as plain lines, for the shared order context. */
export function changeListText(order, intake = {}) {
  return changeListOf(order, intake).map((c) => `- ${c.action} ${c.kind} `
    + `"${c.name}"${c.was ? ` (was "${c.was}")` : ''}`).join('\n');
}

/** How a concept or build departs from the change list: a removed
 * item still shown, and, for a build, an added or kept item missing.
 * `text`: the document or page text. */
export function changeListFaults(order, text, { build = false } = {},
  intake = {}) {
  const hay = norm(text);
  const out = [];
  for (const c of changeListOf(order, intake)) {
    const shown = hay.includes(norm(c.name));
    if (c.action === 'remove' && shown) {
      out.push(`the change list removes ${c.kind} "${c.name}", yet it `
        + 'is shown');
    }
    if (build && ['add', 'keep', 'change'].includes(c.action) && !shown) {
      out.push(`the change list says ${c.action} ${c.kind} "${c.name}"`
        + ', yet the build does not carry it');
    }
  }
  return out;
}
