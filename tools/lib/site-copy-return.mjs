// A returned website copy (W-SITE-DOCS): version n+1 starts from version
// n. Each open point is routed to the parts it is about; those are
// revised, the rest is kept word for word without a call, and only
// Arabic lines that changed are gated again.
import { conceptOf } from './website-makers.mjs';
import { rivalsOf } from './concept-rivals.mjs';
import { copyRecord } from './site-copy-record.mjs';
import { LEGAL, slugOf } from './site-facts.mjs';
import { legalChanges } from './site-legal-offer.mjs';
import { formFaults } from './site-contact-form.mjs';
import { arabicLinesOf, gateGroups } from './site-gate-lines.mjs';
import { framed } from './site-copy-doc.mjs';
import { completed } from './site-copy-parts.mjs';
import { withFixed } from './site-copy-fixed.mjs';
import { glossesOf } from './site-copy-gloss.mjs';
import { ignored, pointsOf, routed } from './site-copy-points.mjs';
import { revisedPage, revisedRow } from './site-return-page.mjs';
import { LINES_OF, revisedLines } from './site-return-lines.mjs';
import { withRulePoints } from './site-return-faults.mjs';

/** The parts a point may be routed to: only what is rewritten here. A
 * legal page's text is the client's own, changed only by a proposal, and
 * the claims list is made by code, so neither is a part. */
const partsOf = (body) => [
  ...body.pages.filter((p) => !LEGAL.test(p.heading)).map((p) => p.path),
  ...Object.keys(LINES_OF).filter((k) => body[k])];

/** The pages and line parts with a point, revised, not yet gated. */
async function revisions(ctx, f, body, of, version) {
  const pages = f.pages.map((name) => ({ name, row: body.pages
    .find((p) => p.path === slugOf(name)) }))
    .filter(({ row }) => row && of.get(row.path)?.length);
  const parts = Object.keys(LINES_OF).filter((k) => body[k] && of.get(k)
    ?.length).map((part) => ({ part, field: body[part], points: of.get(part),
    key: part }));
  const faqs = pages.filter(({ row }) => row.faq).map(({ row }) =>
    ({ part: 'faq', field: row.faq, points: of.get(row.path),
      key: `faq-${row.path.slice(1)}`, path: row.path }));
  const all = await Promise.allSettled([
    ...pages.map(({ name, row }) =>
      revisedPage(ctx, f, row, name, of.get(row.path), version)),
    ...[...parts, ...faqs].map(async (x) => {
      const done = await revisedLines(ctx, f, x.part, x.field, x.points,
        version, x.key);
      return { ...done, part: x.part, path: x.path };
    })]);
  const bad = all.filter((d) => d.status === 'rejected');
  if (bad.length > 0) throw new Error(bad.map((b) => b.reason.message)
    .join(' | '));
  return all.map((d) => d.value);
}

/** The body with every revision in it. */
async function applied(ctx, f, body, done, version) {
  const said = await gateGroups(ctx, `website-copy-v${version}`,
    done.map((d) => d.group));
  const pages = done.filter((d) => d.name);
  const stale = pages.map((p) => ({ key: p.group.key,
    arabic: p.group.rebuilt(said.get(p.group.key)).arabic, was: p.row.arabic }))
    .filter((p) => p.arabic !== p.was).map(({ key, arabic }) =>
      ({ key, arabic }));
  const gloss = await glossesOf(ctx, f, stale, `gloss-v${version}`);
  const rows = new Map(pages.map((p) => [p.row.path, revisedRow(f, p,
    said.get(p.group.key), gloss.get(p.group.key))]));
  const built = (d) => d.build(said.get(d.group.key));
  const faq = new Map(done.filter((d) => d.path).map((d) =>
    [d.path, built(d)]));
  return { ...body,
    ...Object.fromEntries(done.filter((d) => d.part && !d.path).map((d) =>
      [d.part, built(d)])),
    pages: body.pages.map((p) => ({ ...rows.get(p.path) ?? p,
      ...(faq.has(p.path) ? { faq: faq.get(p.path) } : {}) })) };
}

const homeH1 = (body) => /^# (.+)$/m.exec(body.pages
  .find((p) => p.path === '/')?.arabic ?? '')?.[1];

/** The first screen's headline is the home page's own H1. */
function withHeadline(body) {
  const h1 = homeH1(body);
  if (!body.firstScreen || !h1) return body;
  return { ...body, firstScreen: { ...body.firstScreen,
    headline: { ...body.firstScreen.headline, ar: h1 } } };
}

/** The writer's brief, its records naming every gate run so far. */
function briefOf(order, f, body, ctx) {
  const before = String(body.brief.records ?? '').match(/gate-[\w-]+/g) ?? [];
  const records = copyRecord(order, f, rivalsOf(order),
    new Set([...before, ...ctx.gateRecords]));
  return { ...body.brief, ...records };
}

export async function returnedCopy(order, given, before, seats) {
  const { envelope, body } = before;
  const version = envelope.version + 1;
  const ctx = { ...seats, gateRecords: new Set(),
    approved: arabicLinesOf(body) };
  conceptOf(order);
  // the concept's own Arabic, else the line version n already carried
  const ar = given.concept.headline.ar || homeH1(body);
  const f = { ...given, concept: { ...given.concept,
    headline: { ...given.concept.headline, ar } } };
  const points = pointsOf(envelope);
  const { of, unplaced } = await routed(ctx, f, points, partsOf(body),
    version);
  const done = await revisions(ctx, f, body,
    withRulePoints(f, body, of), version);
  const revised = withHeadline(await applied(ctx, f, body, done, version));
  const next = await completed(ctx, f, revised,
    formFaults(f, revised).length > 0);
  const changes = await legalChanges(ctx, f);
  const { legalChanges: _old, ...rest } = next;
  const document = framed(order, f, withFixed(f, { ...rest,
    brief: briefOf(order, f, body, ctx),
    ...(changes.length ? { legalChanges: changes } : {}) }), changes,
  [...unplaced, ...ignored(points, of, body, revised)]
    .map((u) => `Not changed for ${u.id}: ${u.why}`.slice(0, 300)));
  return { document };
}
