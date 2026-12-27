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
import { framed, legalRows } from './site-copy-doc.mjs';
import { completed } from './site-copy-parts.mjs';
import { withFixed } from './site-copy-fixed.mjs';
import { reglossedBody } from './site-copy-gloss.mjs';
import { confirmArabic } from './site-arabic-confirm.mjs';
import { ignored, pointsOf, routed } from './site-copy-points.mjs';
import { revisedPage, revisedRow } from './site-return-page.mjs';
import { LINES_OF, revisedLines } from './site-return-lines.mjs';
import { withLineRules } from './site-return-line-faults.mjs';
import { edited, textAt } from './site-edit-table.mjs';
import { editGroups, exactEdits, keepEdits, reapplied, withProposals }
  from './site-return-edits.mjs';
import { withRulePoints } from './site-return-faults.mjs';

/** The parts a writer rewrites here. The parts that code makes (the claims
 * list, the legal proposals) are added by the router (CODE_MADE). */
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
  const rows = new Map(done.filter((d) => d.name).map((p) =>
    [p.row.path, revisedRow(f, p, said.get(p.group.key))]));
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
  .find((p) => p.path === '/')?.text?.ar?.body
    ?? '')?.[1];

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

/** Points the code itself raises on the version that came back. */
const ruled = (f, body) => [...withLineRules(f, body,
  withRulePoints(f, body, new Map()))].flatMap(([part, its]) =>
  its.map((p, i) => ({ id: `code-${part}-${i + 1}`,
    text: `${part}: ${p.text}` })));

/** The body with every exact correction in it, its new Arabic gated. */
async function corrected(ctx, f, body, a, version) {
  const next = withProposals(edited(body, a.edits), a.proposals);
  const groups = editGroups(f, next, a.edits);
  const said = await gateGroups(ctx, `website-copy-edits-v${version}`,
    groups);
  const put = groups.map((g) => ({ at: g.at, from: textAt(next, g.at),
    to: g.join(said.get(g.key)) })).filter((e) => e.from !== e.to);
  keepEdits(ctx, version, { ...a, edits: [...a.edits, ...put] });
  return edited(next, put);
}

/** `body` with its gloss made and its new Arabic confirmed by the
 * writer; the brief's records then name every gate run. */
async function checked(ctx, order, f, was, body, version) {
  const next = await confirmArabic(ctx, f,
    await reglossedBody(ctx, f, was, body, version), was);
  return { ...next, brief: briefOf(order, f, next, ctx) };
}

/** The document of a version settled by corrections alone. */
async function settled(ctx, order, f, was, body, ask, version) {
  const next = { ...body, brief: briefOf(order, f, body, ctx) };
  return framed(order, f, await checked(ctx, order, f, was, next, version),
    next.legalChanges ?? [], ask.map((u) =>
      `Not changed for ${u.point}: ${u.why}`));
}

export async function returnedCopy(order, given, before, seats) {
  const { envelope } = before;
  const version = envelope.version + 1;
  const ctx = { ...seats, gateRecords: new Set(),
    approved: arabicLinesOf(before.body) };
  conceptOf(order);
  // the concept's own Arabic, else the line version n already carried
  const ar = given.concept.headline.ar || homeH1(before.body);
  const f = { ...given, concept: { ...given.concept,
    headline: { ...given.concept.headline, ar } } };
  const all = pointsOf(envelope, order);
  const asked = all.length ? [...all, ...ruled(f, before.body)] : [];
  const exact = asked.length ? await exactEdits(ctx, f, before.body, asked,
    version) : { edits: [], proposals: [], write: [], ask: [], keep: [] };
  const kept = [...exact.ask, ...exact.keep];
  const body = asked.length ? await corrected(ctx, f, before.body, exact,
    version) : before.body;
  // a rule the corrections left broken is a writer's work after all
  if (asked.length && exact.write.length === 0
    && ruled(f, body).length === 0) {
    return { document: await settled(ctx, order, f, before.body, body,
      kept, version) };
  }
  const points = all.filter((p) => exact.write.some((w) =>
    w.point === p.id));
  const { of, unplaced } = await routed(ctx, f, points, partsOf(body),
    version);
  const done = await revisions(ctx, f, body,
    withLineRules(f, body, withRulePoints(f, body, of)), version);
  const revised = withHeadline(await applied(ctx, f, body, done, version));
  // the legal rows' labels and search text are ours, made as they are now
  const next = await completed(ctx, f, revised,
    formFaults(f, revised).length > 0, legalRows(ctx, f, revised));
  const changes = await legalChanges(ctx, f);
  const { legalChanges: _old, ...rest } = next;
  const fixed = reapplied(ctx, withFixed(f, { ...rest,
    brief: briefOf(order, f, body, ctx),
    ...(changes.length ? { legalChanges: changes } : {}) }));
  const document = framed(order, f,
    await checked(ctx, order, f, before.body, fixed, version), changes,
    [...kept.map((u) => ({ id: u.point, why: u.why })), ...unplaced,
      ...ignored(points, of, body, fixed)]
      .map((u) => `Not changed for ${u.id}: ${u.why}`));
  return { document };
}
