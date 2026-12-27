// Which documents of an order are handed over, to whom, at which version,
// and whether each hand-over is confirmed (hand-over.mjs runs their talks).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { heldNeeds } from './order-wiring.mjs';
import { loadLifecycle } from './split.mjs';
import { against } from './talk-ruling.mjs';
import { keptRefused } from './lift-gate.mjs';
import { awaitsSign, unsigned } from './hand-over-round.mjs';
import { TALK_CHARS, unsettled } from './talks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
export const read = (f) =>
  JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

export const idOf = (d, reader) =>
  `hand-over/${d.artifact}@${d.version}>${reader}`;

/** The documents the order holds signed, latest version of each. */
export function signedDocs(order) {
  const docs = new Map();
  for (const r of order.records ?? []) {
    if (r.kind !== 'sign-off' || r.verdict !== 'approved') continue;
    // a round filed on a ruling goes by its round: its sign-off may carry
    // the order file's version, which did not move
    const redone = (order.records ?? []).some((m) => m.kind === 'make'
      && m.reworked && m.artifact === r.artifact && m.round === r.round);
    docs.set(r.artifact, { artifact: r.artifact,
      version: redone ? r.round : r.version ?? r.round,
      files: r.files ?? [] });
  }
  return [...docs.values()];
}

export function makerOf(order, doc, row) {
  const made = (order.records ?? []).findLast((r) => r.kind === 'make'
    && r.artifact === doc.artifact);
  return made?.role ?? row.producer;
}

const versionOf = (r) => r.version ?? r.round;

/** Says of a hand-over whether it is confirmed and its document stands. */
export function hadOf(order) {
  // ruled and not acted on is not confirmed
  // a ruling of "stands" that lifts nothing settles nothing
  const ids = new Set((order.talks ?? [])
    .filter((t) => !unsettled(t) && !keptRefused(t)).map((t) => t.id));
  // a ruling against a version stands against it for good, acted on or
  // not: what meets it is the next version, filed under its own id
  const ruledAgainst = (at) => (order.talks ?? []).some((t) =>
    t.stands === false && t.id.startsWith(`hand-over/${at}>`));
  return (h, reader) => ids.has(idOf(h, reader))
    && !ruledAgainst(`${h.artifact}@${h.version}`)
    && !against(order.talks, `${h.artifact}@${h.version}`).length;
}

/** The latest made, not yet signed, document of each artifact. */
function draftDocs(order) {
  const docs = new Map();
  for (const r of order.records ?? []) {
    if (r.kind !== 'make' || !r.files?.length || unsigned(order, r)) {
      continue;
    }
    docs.set(r.artifact, { artifact: r.artifact, version: versionOf(r),
      files: r.files });
  }
  return docs;
}

/** What `needs` of a row stand as for a user: the signed document, else
 * the draft where the row works from a draft. */
function docFor(order, row, need) {
  const signed = signedDocs(order).find((d) => d.artifact === need);
  const draft = (row.needs ?? []).some((n) => n.artifact === need
    && n.status === 'draft');
  return signed ?? (draft ? draftDocs(order).get(need) : undefined);
}

/** The drafts `agent` is about to build `artifact` from and has not yet
 * confirmed, as sources to say something on. */
export function draftSources(order, dir, artifact, agent) {
  const org = read('org/org.json');
  const row = loadLifecycle(ROOT, org).data.artifacts[artifact];
  const rows = read('org/artifacts.json').artifacts;
  const had = hadOf(order);
  const signed = new Set(signedDocs(order).map((d) => d.artifact));
  return (row?.needs ?? []).filter((n) => n.status === 'draft'
    && !signed.has(n.artifact)).flatMap((n) => {
    const d = draftDocs(order).get(n.artifact);
    if (!d) return [];
    const maker = makerOf(order, d, rows.find((a) => a.id === d.artifact)
      ?? {});
    const h = { ...d, at: `${d.artifact}@${d.version}`, maker };
    return maker === agent || had(h, agent) ? []
      : [{ ...h, text: textOf(dir, d) }];
  });
}

/** Every (document, user) of an order: whoever made something whose
 * lifecycle row needs the document used it, and confirms it. */
export function handOvers(order) {
  const org = read('org/org.json');
  const agents = new Set(org.agents.map((a) => a.id));
  const life = loadLifecycle(ROOT, org).data.artifacts;
  const rows = read('org/artifacts.json').artifacts;
  const out = new Map();
  for (const r of order.records ?? []) {
    if (r.kind !== 'make' || !life[r.artifact] || !agents.has(r.role)) {
      continue;
    }
    for (const need of heldNeeds(life[r.artifact], order)) {
      const d = docFor(order, life[r.artifact], need);
      if (!d) continue;
      const row = rows.find((a) => a.id === need);
      const h = { ...d, maker: makerOf(order, d, row ?? {}), reader: r.role };
      if (h.maker !== h.reader) out.set(idOf(h, h.reader), h);
    }
  }
  return [...out.values()];
}

/** Why hand-overs still hold the order; [] when every one is confirmed. */
export function handOverProblems(order) {
  const had = hadOf(order);
  return [...awaitsSign(order), ...handOvers(order)
    .filter((h) => !had(h, h.reader))
    .map((h) => `hand-over: ${h.reader} has not confirmed ${h.artifact} `
      + `v${h.version} (hand-overs)`)];
}

/** Records name files from where the tool ran, or beside the order. */
const found = (dir, f) => (fs.existsSync(path.resolve(f))
  ? path.resolve(f) : path.resolve(dir, f));

export function textOf(dir, doc, most = TALK_CHARS) {
  return doc.files.map((f) =>
    `--- ${f} ---\n${fs.readFileSync(found(dir, f), 'utf8')}`).join('\n');
}
