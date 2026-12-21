// Needs a website order did not buy (W-SITE-DOCS). The lifecycle keeps
// every need. A need whose document the order never sold (strategy,
// access checklist, agency recommendation) is met only by the signed
// documents that already hold its substance. Nothing is added to
// `signed`; the sources are recorded on the order under `needsMet`.
// Fails closed: a missing source or field leaves the need unmet.
import fs from 'node:fs';
import path from 'node:path';

const list = (v) => (Array.isArray(v) ? v : []);
const said = (v) => typeof v === 'string' && v.trim() !== '';
const signed = (o, a) => list(o.signed).includes(a);

export function intakeFile(order) {
  const f = order.intake?.file;
  return f && fs.existsSync(path.resolve(f))
    ? JSON.parse(fs.readFileSync(path.resolve(f), 'utf8')) : null;
}

const picked = (o) => list(o.picks).length > 0
  || list(o.ownerPick?.ids).length > 0;

/** The sources that must all stand, each [name, holds(order, intake)]. */
export const MET_BY = {
  'marketing-strategy': [
    ['client-brief (signed)', (o) => signed(o, 'client-brief')],
    ['business read', (o) => said(o.businessRead?.file)],
    ['picked concept', picked]],
  'access-checklist': [
    ['signed intake: domain', (_o, i) => said(i?.floor?.domain?.value)],
    ['signed intake: enquiries',
      (_o, i) => said(i?.floor?.enquiries?.value)]],
  'agency-recommendation': [
    ['deliverables the client confirmed',
      (_o, i) => said(i?.deliverables?.confirmedAt)
        && list(i?.deliverables?.list).length > 0]],
};

/** The services whose orders buy that document themselves. */
const BOUGHT_BY = ['organic-social', 'paid', 'paid-social',
  'paid-search', 'search-optimisation', 'email-and-messaging',
  'conversion'];
const websiteOnly = (order) =>
  !list(order.services).some((s) => BOUGHT_BY.includes(s));

/** The needs of `needs` met from sources, as records. */
export function metFromSources(order, needs) {
  if (!websiteOnly(order)) return [];
  const intake = intakeFile(order);
  return needs.filter((n) => !signed(order, n) && MET_BY[n])
    .filter((n) => MET_BY[n].every(([, holds]) => holds(order, intake)))
    .map((n) => ({ need: n, sources: MET_BY[n].map(([s]) => s) }));
}

/** `signed` as the start check of a website document reads it. */
export const signedWithSources = (order, needs) =>
  [...list(order.signed),
    ...metFromSources(order, needs).map((m) => m.need)];

/** Writes what met each need onto the order (once per need and doc). */
export function recordMet(order, artifact, needs, at) {
  const had = list(order.needsMet);
  const add = metFromSources(order, needs)
    .filter((m) => !had.some((h) => h.need === m.need && h.for === artifact))
    .map((m) => ({ for: artifact, ...m, at }));
  if (add.length > 0) order.needsMet = [...had, ...add];
}
