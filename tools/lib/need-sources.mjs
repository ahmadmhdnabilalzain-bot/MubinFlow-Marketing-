// Needs a website order did not buy (W-SITE-DOCS). The lifecycle keeps
// every need. A need whose document the order never sold (strategy,
// access checklist, agency recommendation) is met only by the signed
// sources that already hold its substance, field by field. Fails closed:
// one missing field leaves the need unmet. Nothing is added to `signed`;
// what met it is recorded on the order under `needsMet`. No budget or
// forecast is made up to meet anything.
import fs from 'node:fs';
import path from 'node:path';
import { mustRead } from './named-intake.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const said = (v) => typeof v === 'string' && v.trim() !== '';
const signed = (o, a) => list(o.signed).includes(a);

/** The order's signed intake; null when the file is another order's,
 * or one the client has not confirmed. */
export function intakeFile(order) {
  const f = order.intake?.file;
  if (!f) return null;
  if (!fs.existsSync(path.resolve(f))) {
    mustRead(order, 'ENOENT');
    return null;
  }
  // a stand-in brief is a text file, never a signed intake
  if (order.intake.kind === 'stand-in') return null;
  let i;
  try {
    i = JSON.parse(fs.readFileSync(path.resolve(f), 'utf8'));
  } catch (e) {
    mustRead(order, e);
    throw e;
  }
  const own = i.order === (order.orderId ?? order.client)
    && said(i.signedBy) && said(i.clientConfirmedAt);
  return own ? i : null;
}

const floor = (key) => ({ source: 'signed intake',
  field: `floor.${key}.value`,
  holds: (_o, i) => said(i?.floor?.[key]?.value) });

/** What must all stand for a need to be met. */
export const MET_BY = {
  'marketing-strategy': [
    { source: 'client-brief', field: 'signed: client-brief',
      holds: (o) => signed(o, 'client-brief') },
    { source: 'business read', field: 'businessRead.file',
      holds: (o) => said(o.businessRead?.file) },
    { source: 'picked concept', field: 'picks or ownerPick.ids',
      holds: (o) => list(o.picks).length > 0
        || list(o.ownerPick?.ids).length > 0 }],
  'access-checklist': [floor('domain'), floor('enquiries')],
  'agency-recommendation': [
    { source: 'confirmed deliverables', field: 'deliverables.confirmedAt',
      holds: (_o, i) => said(i?.deliverables?.confirmedAt) },
    { source: 'confirmed deliverables', field: 'deliverables.list',
      holds: (_o, i) => list(i?.deliverables?.list).length > 0 }],
};

/** The services whose orders buy those documents themselves. */
const BOUGHT_BY = ['organic-social', 'paid', 'paid-social',
  'paid-search', 'search-optimisation', ];
const websiteOnly = (order) =>
  !list(order.services).some((s) => BOUGHT_BY.includes(s));

const open = (order, needs) => (websiteOnly(order)
  ? needs.filter((n) => !signed(order, n) && MET_BY[n]) : []);

const missing = (order, intake, need) => MET_BY[need]
  .filter((r) => !r.holds(order, intake)).map((r) => r.field);

/** The needs of `needs` met from sources, as records. */
export function metFromSources(order, needs) {
  const intake = intakeFile(order);
  return open(order, needs)
    .filter((n) => missing(order, intake, n).length === 0)
    .map((n) => ({ need: n,
      sources: [...new Set(MET_BY[n].map((r) => r.source))],
      fields: MET_BY[n].map((r) => r.field) }));
}

/** Why a need that sources could meet is still unmet. */
export function unmetLines(order, artifact, needs) {
  const intake = intakeFile(order);
  return open(order, needs).flatMap((n) => missing(order, intake, n)
    .map((f) => `make-needs: ${artifact}: ${n} has no source, `
      + `missing ${f}`));
}

/** Needs the lifecycle asks "signed off", not client approved: the
 * agency's signer has signed them and the client's approval is still to
 * come (`awaiting`). Making may carry on; the build still needs both. */
export function agencySigned(order, row) {
  const plain = [...list(row?.needs), ...list(row?.needsWhen)]
    .filter((n) => !n.clientApproved).map((n) => n.artifact);
  return list(order.awaiting).map((a) => a.artifact)
    .filter((a) => plain.includes(a));
}

/** `signed` as the start check of a website document reads it. */
export const signedWithSources = (order, needs, row) =>
  [...list(order.signed), ...agencySigned(order, row),
    ...metFromSources(order, needs).map((m) => m.need)];

/** Writes what met each need onto the order (once per need and doc). */
export function recordMet(order, artifact, needs, at) {
  const had = list(order.needsMet);
  const add = metFromSources(order, needs)
    .filter((m) => !had.some((h) => h.need === m.need && h.for === artifact))
    .map((m) => ({ for: artifact, ...m, at }));
  if (add.length > 0) order.needsMet = [...had, ...add];
}
