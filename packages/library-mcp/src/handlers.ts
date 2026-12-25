// The tools as plain functions over a catalogue: each takes checked
// input and returns data or a clean refusal, never a thrown error.
import { readFileSync } from "node:fs";
import path from "node:path";
import { designMd, parseIdentity } from "@payroll/marketing-brand-kit";
import { marketingCounts, type MarketingCatalogue } from "./catalogue";
import { MARKETING_TUNING, marketingExportAs, marketingOfferedFormats,
  type MarketingFormat } from "./export";
import { marketingScoreItems } from "./score";
import { MARKETING_KINDS, marketingFault, type MarketingBrief,
  type MarketingItem, type MarketingKind, type MarketingResult }
  from "./types";
import { marketingDrawnReason, marketingEffectRefusal, type PresetName }
  from "@payroll/marketing-site-shaders";

/** An item without its full text: what lists and searches return. */
export const marketingPublic = (i: MarketingItem): Omit<MarketingItem,
  "text"> => { const { text: _t, ...rest } = i; return rest; };

const MAX_TEXT = 40_000;
const HEX = /^#[0-9a-fA-F]{6}$/;

const sorted = (xs: string[]) => [...new Set(xs)].sort();

/** The words search understands, read from the catalogue itself. */
function marketingVocabulary(c: MarketingCatalogue) {
  return { moods: sorted(c.items.flatMap((i) => i.moods)),
    stacks: sorted(c.items.flatMap((i) => i.stacks)),
    weights: ["light", "standard", "rich"],
    idForm: "<kind>/<name>, for example effect/beams" };
}

/** The offset of the next page, or null when this one is the last. */
const nextOffset = (offset: number, shown: number, total: number) =>
  offset + shown < total ? offset + shown : null;

export function marketingStatus(c: MarketingCatalogue) {
  return { ok: true as const, counts: marketingCounts(c),
    vocabulary: marketingVocabulary(c),
    total: c.items.length, exportFormats: marketingOfferedFormats(),
    billing: "free: no quota, no paid model call in any tool",
    quota: { limited: false, exportsLeft: null, downloadsLeft: null,
      note: "nothing counts against a limit: search, inspect and "
        + "export are all free" },
    kinds: MARKETING_KINDS };
}

export function marketingBrowse(c: MarketingCatalogue,
  a: { kind?: MarketingKind; offset?: number; limit?: number }) {
  if (!a.kind) {
    const groups = MARKETING_KINDS.map((k) => ({ kind: k,
      count: c.items.filter((i) => i.kind === k).length }));
    return { ok: true as const, groups };
  }
  const all = c.items.filter((i) => i.kind === a.kind);
  const offset = a.offset ?? 0, limit = a.limit ?? 25;
  const items = all.slice(offset, offset + limit).map(marketingPublic);
  return { ok: true as const, kind: a.kind, total: all.length, offset,
    nextOffset: nextOffset(offset, items.length, all.length), items };
}

export function marketingSearch(c: MarketingCatalogue,
  b: MarketingBrief & { offset?: number; limit?: number }) {
  const hits = marketingScoreItems(c.items, b);
  const offset = b.offset ?? 0, limit = b.limit ?? 10;
  const page = hits.slice(offset, offset + limit).map((h) => ({
    id: h.item.id, kind: h.item.kind, title: h.item.title,
    summary: h.item.summary, score: h.score, reasons: h.reasons }));
  return { ok: true as const, total: hits.length, offset,
    nextOffset: nextOffset(offset, page.length, hits.length),
    hits: page };
}

/** Edit distance between two short strings. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next.push(Math.min(row[j]! + 1, next[j - 1]! + 1,
        row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)));
    }
    row = next;
  }
  return row[b.length]!;
}

/** Refusal for an id that is not in the catalogue, with near ones. */
function unknown(c: MarketingCatalogue, id: string) {
  const near = c.items.map((i) => ({ id: i.id,
    d: distance(i.id, id) })).filter((x) => x.d <= 4)
    .sort((x, y) => x.d - y.d || (x.id < y.id ? -1 : 1))
    .slice(0, 3).map((x) => x.id);
  return marketingFault("unknown_id", `no item with id "${id}"`,
    near.length ? `did you mean: ${near.join(", ")}` : "use "
      + "marketing_search or marketing_browse to find an id");
}

/** A drawn effect named by id: the plain reason, not "unknown". */
function drawnFault(id: string) {
  const why = id.startsWith("effect/")
    ? marketingDrawnReason(id.slice("effect/".length)) : null;
  return why ? marketingFault("drawn_object", why) : null;
}

/** The settings an effect export takes, with their allowed ranges. */
function marketingControls(it: MarketingItem) {
  return [{ name: "colours", required: true, min: 2, max: 6,
    detail: "#rrggbb brand colours in order: ground first, then the "
      + "body and light colours" },
  { name: "format", required: false, values: marketingOfferedFormats(),
    detail: "html by default" },
  { name: "elementId", required: false, detail: "id of the element "
    + "the effect fills" },
  ...(it.needsPictures ? [{ name: "atlas", required: true, detail:
    "url of the picture atlas of the order, for the card faces" }] : []),
  { name: "poster", required: false, detail: "still shown while the "
    + "effect loads or when motion is reduced" },
  ...Object.entries(MARKETING_TUNING).map(([name, t]) => ({ name,
    required: false, type: "number", ...t }))];
}

export function marketingInspect(c: MarketingCatalogue, id: string):
  MarketingResult<{ item: Omit<MarketingItem, "text">;
    exportFormats?: MarketingFormat[]; controls?: unknown[];
    next: string }> {
  const it = c.byId.get(id);
  if (!it) return drawnFault(id) ?? unknown(c, id);
  const base = { ok: true as const, item: marketingPublic(it) };
  return it.kind === "effect" ? { ...base,
    exportFormats: marketingOfferedFormats(),
    controls: marketingControls(it),
    next: "marketing_export_effect with brand colours" }
    : { ...base, next: "marketing_read_entry for the full text" };
}

export type MarketingExportArgs = { id: string; colours: string[];
  format?: MarketingFormat; elementId?: string; atlas?: string;
  poster?: string; scrollRate?: number; maxDpr?: number };

export function marketingExport(c: MarketingCatalogue,
  a: MarketingExportArgs):
  MarketingResult<{ id: string; format: MarketingFormat; text: string;
    bytes: number; formatsOffered: MarketingFormat[] }> {
  const it = c.byId.get(a.id);
  if (!it) return drawnFault(a.id) ?? unknown(c, a.id);
  if (it.kind !== "effect") return marketingFault("not_exportable",
    `${a.id} is a ${it.kind}, not an effect`,
    "use marketing_read_entry for its text");
  const bad = a.colours.find((h: string) => !HEX.test(h));
  if (bad !== undefined) return marketingFault("bad_colour",
    `"${bad}" is not a #rrggbb hex colour`);
  const needs = marketingEffectRefusal(
    a.id.slice("effect/".length) as PresetName, a.atlas);
  if (needs) return marketingFault("atlas_needed", needs,
    "pass atlas, the url of the order's picture atlas");
  const format = a.format ?? "html";
  const opts = { ...(a.elementId ? { id: a.elementId } : {}),
    ...(a.atlas ? { atlas: a.atlas } : {}),
    ...(a.poster ? { poster: a.poster } : {}),
    ...(a.scrollRate !== undefined ? { scrollRate: a.scrollRate } : {}),
    ...(a.maxDpr !== undefined ? { maxDpr: a.maxDpr } : {}) };
  const text = marketingExportAs(format,
    a.id.slice("effect/".length) as PresetName, a.colours, opts);
  const offered = marketingOfferedFormats();
  if (text === null) return marketingFault("format_unavailable",
    `${format} export is not offered yet`,
    `offered now: ${offered.join(", ")}`);
  return { ok: true, id: a.id, format, text,
    bytes: Buffer.byteLength(text), formatsOffered: offered };
}

export function marketingReadEntry(c: MarketingCatalogue, id: string):
  MarketingResult<{ id: string; title: string; text: string;
    truncated: boolean }> {
  const it = c.byId.get(id);
  if (!it) return drawnFault(id) ?? unknown(c, id);
  if (it.kind === "effect") return marketingFault("not_text",
    `${id} is an effect`, "use marketing_export_effect");
  const full = it.text ?? readFileSync(path.join(c.root, it.source),
    "utf8");
  const truncated = full.length > MAX_TEXT;
  return { ok: true, id, title: it.title,
    text: truncated ? full.slice(0, MAX_TEXT) : full, truncated };
}

export function marketingDesign(args: { identity: unknown;
  space?: number; radius?: number[] }):
  MarketingResult<{ name: string; text: string }> {
  let id;
  try { id = parseIdentity(args.identity); }
  catch (e) { return marketingFault("invalid_identity",
    e instanceof Error ? e.message.slice(0, 600) : String(e),
    "send the signed identity object, see packages/brand-kit"); }
  const x = { ...(args.space ? { space: args.space } : {}),
    ...(args.radius ? { radius: args.radius } : {}) };
  return { ok: true, name: id.name, text: designMd(id, x) };
}
