import { z } from "zod";
import {
  MARKETING_CAMPAIGN_DOCUMENTS, MARKETING_PIECE_DECLARES,
  MARKETING_STARTS_ON,
  MARKETING_PIECE_DOCUMENTS, MARKETING_PIECE_KINDS,
  MARKETING_PIECE_TYPE_DECLARES,
  MARKETING_PIECE_LANGUAGES, MarketingPeriod, marketingPeriodOf,
} from "@payroll/contract";
import { marketingParse } from "./common";
import type { MarketingTrigger } from "./triggers";

type Kind = keyof typeof MARKETING_PIECE_DOCUMENTS;
type Lang = keyof typeof MARKETING_PIECE_LANGUAGES;
const KINDS = Object.keys(MARKETING_PIECE_KINDS) as Kind[];

/** The documents each slot of a released content calendar calls for, of
 * a slot that is not a video. The data names them, by kind of slot. */
export const MARKETING_SLOT_DOCUMENTS = MARKETING_PIECE_DOCUMENTS.picture;

export { MARKETING_CAMPAIGN_DOCUMENTS, MARKETING_PIECE_DOCUMENTS };

const Released = z.object({
  artifact: z.string(),
  version: z.number().int().min(1),
  status: z.string(),
  period: MarketingPeriod,
  key: z.string().optional(),
  body: z.unknown(),
});
const Slots = z.object({ postSlots: z.array(z.object({
  id: z.string().min(1) })), postContent: z.array(z.unknown()).optional(),
postMessage: z.array(z.unknown()).optional() });
const Campaigns = z.object({ structure: z.object({ campaigns: z.array(
  z.object({ name: z.string().min(1) })) }) });

/** A released document, as the mapping reads it: its identity, its
 * period and its body. Anything not released gives no trigger. */
export type MarketingReleasedDoc = z.input<typeof Released>;

/** A slot that starts nothing, and why. */
export type MarketingSlotBlock = { artifact: "content-calendar";
  version: number; period: string; key: string; why: string };

const latin = (name: string): string => name.toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
/** A short, stable mark of a whole name (FNV-1a). */
function mark(name: string): string {
  let h = 0x811c9dc5;
  for (const c of name) {
    h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}
/** A campaign's key, from its name. One written in another script, in
 * whole or in part, carries its mark, so that two such names never share
 * a key. */
export function marketingCampaignKey(name: string): string {
  const whole = name.normalize("NFKC").trim();
  const other = [...whole].some((c) => c > "\x7f" && /[\p{L}\p{N}]/u.test(c));
  if (!other) return latin(whole);
  return [latin(whole).slice(0, 49), mark(whole)].filter(Boolean)
    .join("-").replace(/^(?=[0-9a-f]{8}$)/, "c-");
}
// A stored document's key is letters, digits and hyphens: a post id
// such as `rim_202612_001` is kept as `rim-202612-001`.
const KEY = /^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/;
const keyOf = (id: string): string => id.replace(/_/g, "-");
const MONTH = /^[a-z0-9]{2,8}_(\d{4})(\d{2})_\d{3}$/;

/** The values of one field of the rows of one table, by the slot's id. */
function said(rows: readonly unknown[] | undefined, field: string):
  Map<string, unknown[]> {
  const out = new Map<string, unknown[]>();
  for (const r of rows ?? []) {
    const p = marketingParse(z.record(z.string(), z.unknown()), r);
    const id = p.ok ? p.data["id"] : undefined;
    if (typeof id !== "string") continue;
    out.set(id, [...(out.get(id) ?? []), p.ok ? p.data[field] : undefined]);
  }
  return out;
}

const kindOfType = (type: unknown): Kind | null => KINDS.find((k) =>
  (MARKETING_PIECE_KINDS[k] as readonly string[]).includes(type as string))
  ?? null;
const isLang = (v: unknown): v is Lang => typeof v === "string"
  && Object.hasOwn(MARKETING_PIECE_LANGUAGES, v);

/** What a slot says of its piece, or why it cannot be read: every row
 * of its content and message tables must say a type and a language the
 * data knows. A slot with several rows is a video when any row is, and
 * carries Arabic when any row says so. */
export type MarketingSlotSaid =
  | { ok: true; kind: Kind; conditions: string[] }
  | { ok: false; why: string };

export function marketingSlotSays(types: readonly unknown[] | undefined,
  languages: readonly unknown[] | undefined): MarketingSlotSaid {
  if (!types?.length) return { ok: false, why: "it has no content row" };
  if (!languages?.length) return { ok: false, why: "it has no message row" };
  const kinds = types.map(kindOfType);
  if (kinds.includes(null)) {
    return { ok: false, why: "its content type is not one the data knows" };
  }
  if (!languages.every(isLang)) {
    return { ok: false, why: "its language is not one the data knows" };
  }
  const kind = kinds.includes("video" as Kind) ? "video" as Kind
    : kinds[0] as Kind;
  const held = new Set<string>([...MARKETING_PIECE_DECLARES[kind],
    ...languages.flatMap((l) => MARKETING_PIECE_LANGUAGES[l])]);
  // A still picture's own conditions; a slot that is a video has none.
  if (kind === "picture") {
    const byType = MARKETING_PIECE_TYPE_DECLARES as Record<string,
      readonly string[] | undefined>;
    for (const t of types) {
      for (const c of byType[String(t)] ?? []) held.add(c);
    }
  }
  // A slot of several rows declares what any one of its rows declares.
  for (const k of kinds as Kind[]) {
    for (const c of MARKETING_PIECE_DECLARES[k]) held.add(c);
  }
  return { ok: true, kind, conditions: [...held].sort() };
}

/** The kind of a slot (`video` or `picture`) of a released content
 * calendar's body, by the slot's key, or null when the body, the slot or
 * what it says cannot be read. The one place a kind is read. */
export function marketingSlotKindOf(body: unknown, key: string): Kind | null {
  const s = marketingParse(Slots, body);
  const slot = s.ok ? s.data.postSlots.find((x) => keyOf(x.id) === key)
    : undefined;
  if (!s.ok || !slot) return null;
  const r = marketingSlotSays(said(s.data.postContent, "contentType")
    .get(slot.id), said(s.data.postMessage, "language").get(slot.id));
  return r.ok ? r.kind : null;
}

/** Does the period touch this calendar month, "2026-12"? A slot's id
 * names the month it falls in; a period may run across two or more. */
function inPeriod(period: string, month: string): boolean {
  const p = marketingPeriodOf(period);
  return p !== null && month >= p.start.slice(0, 7)
    && month <= p.end.slice(0, 7);
}

type Row = { key: string; artifacts: readonly string[];
  conditions?: string[] };

function slotsOf(d: z.output<typeof Released>, body: z.output<typeof Slots>):
  { rows: Row[]; blocked: MarketingSlotBlock[] } {
  const types = said(body.postContent, "contentType");
  const langs = said(body.postMessage, "language");
  const made = said(body.postContent, "made");
  const count = new Map<string, number>();
  for (const x of body.postSlots) {
    count.set(keyOf(x.id), (count.get(keyOf(x.id)) ?? 0) + 1);
  }
  const rows: Row[] = [];
  const blocked: MarketingSlotBlock[] = [];
  for (const x of body.postSlots) {
    const key = keyOf(x.id);
    const said_ = marketingSlotSays(types.get(x.id), langs.get(x.id));
    const m = MONTH.exec(x.id);
    const why = !KEY.test(key) ? "its id is not a usable key"
      : (count.get(key) ?? 0) > 1 ? "another slot has the same key"
        : !m ? "its id does not say a month"
          : !inPeriod(d.period, `${m[1]}-${m[2]}`)
            ? "its month is not in the calendar's period"
            : said_.ok ? null : said_.why;
    if (why !== null || !said_.ok) {
      blocked.push({ artifact: "content-calendar", version: d.version,
        period: d.period, key, why: `The slot starts nothing: ${why}.` });
    } else {
      // The creative brief's choice, written in the calendar: a piece
      // made by a model declares it, and starts its generation plan.
      const generated = (made.get(x.id) ?? []).includes("generated");
      rows.push({ key, artifacts: MARKETING_PIECE_DOCUMENTS[said_.kind],
        conditions: generated ? [...said_.conditions,
          "piece-is-generated"].sort() : said_.conditions });
    }
  }
  return { rows, blocked };
}

function rowsOf(d: z.output<typeof Released>):
  { rows: Row[]; blocked: MarketingSlotBlock[] } | null {
  if (d.artifact === "content-calendar") {
    const s = marketingParse(Slots, d.body);
    return s.ok ? slotsOf(d, s.data) : null;
  }
  if (d.artifact === "paid-media-plan") {
    const c = marketingParse(Campaigns, d.body);
    return c.ok ? { blocked: [], rows: c.data.structure.campaigns
      .map((x) => marketingCampaignKey(x.name))
      .filter((k) => k.length > 0).map((key) => ({
        key, artifacts: MARKETING_CAMPAIGN_DOCUMENTS })) } : null;
  }
  return null;
}

const parsedOf = (docs: readonly MarketingReleasedDoc[]) =>
  (Array.isArray(docs) ? docs : []).map((d) => marketingParse(Released, d))
    .flatMap((p) => p.ok ? [p.data] : [])
    .sort((a, b) => b.version - a.version
      || a.artifact.localeCompare(b.artifact));

type Rule = { when: "submitted" | "signed-off" | "released";
  starts: readonly string[];
  each?: { path: readonly string[]; name: string };
  /** The rule holds only where the body lists this condition at the
   * path; the started documents carry it as their own. */
  declares?: { path: readonly string[]; is: string } };
const RULES = MARKETING_STARTS_ON as Record<string, readonly Rule[]>;
const REACHED: Record<Rule["when"], readonly string[]> = {
  submitted: ["in-review", "signed-off", "released"],
  "signed-off": ["signed-off", "released"], released: ["released"] };

/** The rows of a table at a path of a body, or none. */
function tableAt(body: unknown, path: readonly string[]): unknown[] {
  let at: unknown = body;
  for (const k of path) {
    at = (at as Record<string, unknown> | null | undefined)?.[k];
  }
  return Array.isArray(at) ? at : [];
}

/** What a document that has reached a status starts: each document its
 * row names, with the document's own key, or one for each row of a table
 * of its body, keyed by the row's name. */
function startedBy(d: z.output<typeof Released>): Row[] {
  const out: Row[] = [];
  for (const rule of RULES[d.artifact] ?? []) {
    if (!REACHED[rule.when].includes(d.status)) continue;
    const said = rule.declares
      ? tableAt(d.body, rule.declares.path).includes(rule.declares.is)
      : true;
    if (!said) continue;
    const keys = rule.each
      ? tableAt(d.body, rule.each.path).map((r) => marketingCampaignKey(String(
        (r as Record<string, unknown> | null)?.[rule.each?.name ?? ""]
        ?? ""))).filter((k) => k.length > 0)
      : d.key === undefined ? [] : [d.key];
    for (const key of keys) {
      out.push({ key, artifacts: rule.starts, ...(rule.declares
        ? { conditions: [rule.declares.is] } : {}) });
    }
  }
  return out;
}

/** The triggers a client's released documents call for, and the slots
 * that start nothing and why. One trigger for each slot of a released
 * content calendar and each campaign of a released paid media plan, for
 * each document that slot (by its kind of content) or campaign calls
 * for. A slot carries the conditions it declares of its piece; a slot
 * whose rows do not read, or whose id is not its calendar's month or is
 * shared, starts nothing. Pure: the same documents in any order give the
 * same lists. */
export function marketingPlanSlots(docs: readonly MarketingReleasedDoc[]):
  { triggers: MarketingTrigger[]; blocked: MarketingSlotBlock[] } {
  const out = new Map<string, MarketingTrigger>();
  const blocked = new Map<string, MarketingSlotBlock>();
  for (const d of parsedOf(docs)) {
    const got = d.status === "released" ? rowsOf(d) : null;
    const more = startedBy(d);
    const rows2 = [...(got?.rows ?? []), ...more];
    for (const b of got?.blocked ?? []) {
      if (!blocked.has(`${b.period}/${b.key}`)) {
        blocked.set(`${b.period}/${b.key}`, b);
      }
    }
    for (const row of rows2) {
      if (blocked.has(`${d.period}/${row.key}`)) continue;
      for (const artifact of row.artifacts) {
        const id = `${artifact}/${d.period}/${row.key}`;
        if (out.has(id)) continue;
        out.set(id, { artifact, key: row.key, period: d.period,
          from: { document: { artifact: d.artifact,
            version: d.version } },
          ...(row.conditions?.length ? { conditions: row.conditions }
            : {}) });
      }
    }
  }
  const by = <T>(m: Map<string, T>) => [...m.entries()]
    .sort(([a], [b]) => a.localeCompare(b)).map(([, t]) => t);
  return { triggers: by(out), blocked: by(blocked) };
}

/** The triggers of `marketingPlanSlots`. */
export function marketingPlanTriggers(
  docs: readonly MarketingReleasedDoc[],
): MarketingTrigger[] {
  return marketingPlanSlots(docs).triggers;
}
