import { z } from "zod";
import {
  MARKETING_CAMPAIGN_DOCUMENTS, MARKETING_PIECE_DOCUMENTS,
  MARKETING_PIECE_KINDS, MarketingPeriod,
} from "@payroll/contract";
import { marketingParse } from "./common";
import type { MarketingTrigger } from "./triggers";

/** The kind of slot a calendar row of no readable type is taken as: the
 * documents of a piece that is not a video, as before kinds existed. */
export const MARKETING_DEFAULT_PIECE_KIND = "picture";
type Kind = keyof typeof MARKETING_PIECE_DOCUMENTS;

/** The documents each slot of a released content calendar calls for, of
 * a slot that is not a video. The data names them, by kind of slot. */
export const MARKETING_SLOT_DOCUMENTS =
  MARKETING_PIECE_DOCUMENTS[MARKETING_DEFAULT_PIECE_KIND];

export { MARKETING_CAMPAIGN_DOCUMENTS, MARKETING_PIECE_DOCUMENTS };

const Released = z.object({
  artifact: z.string(),
  version: z.number().int().min(1),
  status: z.string(),
  period: MarketingPeriod,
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

const slug = (name: string): string => name.toLowerCase()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
// A stored document's key is letters, digits and hyphens: a post id
// such as `rim_202612_001` is kept as `rim-202612-001`.
const KEY = /^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/;
const keyOf = (id: string): string => id.replace(/_/g, "-");

/** What a slot says of its piece: the kind of content and the language
 * of its words, each as the calendar's own tables give them. */
type Said = { type?: string | undefined; language?: string | undefined };

/** One value of one table, by the slot's id; a row that does not read
 * says nothing. */
function said(rows: readonly unknown[] | undefined, field: string):
  Map<string, string> {
  const out = new Map<string, string>();
  for (const r of rows ?? []) {
    const p = marketingParse(z.record(z.string(), z.unknown()), r);
    const id = p.ok ? p.data["id"] : undefined;
    const v = p.ok ? p.data[field] : undefined;
    if (typeof id === "string" && typeof v === "string") out.set(id, v);
  }
  return out;
}

const kindOf = (type: string | undefined): Kind => {
  const found = (Object.keys(MARKETING_PIECE_KINDS) as Kind[]).find((k) =>
    (MARKETING_PIECE_KINDS[k] as readonly string[]).includes(type ?? ""));
  return found ?? MARKETING_DEFAULT_PIECE_KIND;
};

/** The kind of a slot (`video` or `picture`) of a released content
 * calendar's body, by the slot's key, or null when the body or the slot
 * cannot be read. The one place a kind is read from a calendar. */
export function marketingSlotKindOf(body: unknown, key: string):
  keyof typeof MARKETING_PIECE_DOCUMENTS | null {
  const s = marketingParse(Slots, body);
  if (!s.ok) return null;
  const slot = s.data.postSlots.find((x) => keyOf(x.id) === key);
  if (!slot) return null;
  return kindOf(said(s.data.postContent, "contentType").get(slot.id));
}

/** The documents a slot of this content calls for. */
export function marketingSlotDocuments(type: string | undefined):
  readonly string[] {
  return MARKETING_PIECE_DOCUMENTS[kindOf(type)];
}

/** The conditions a slot declares of its piece: that it is a video, that
 * it carries Arabic, and that its asset carries copy (when the documents
 * of its kind include a copy deliverable). Sorted. */
export function marketingSlotConditions(s: Said): string[] {
  const kind = kindOf(s.type);
  const held: string[] = [];
  if (kind === "video") held.push("piece-is-video");
  if (s.language === "ar" || s.language === "both") {
    held.push("piece-carries-arabic");
  }
  if ((MARKETING_PIECE_DOCUMENTS[kind] as readonly string[])
    .includes("copy-deliverable")) held.push("asset-carries-copy");
  return held.sort();
}

type Row = { key: string; artifacts: readonly string[];
  conditions?: string[] };

function rowsOf(d: z.output<typeof Released>): Row[] | null {
  if (d.artifact === "content-calendar") {
    const s = marketingParse(Slots, d.body);
    if (!s.ok) return null;
    const types = said(s.data.postContent, "contentType");
    const langs = said(s.data.postMessage, "language");
    return s.data.postSlots.flatMap((x) => {
      const key = keyOf(x.id);
      if (!KEY.test(key)) return [];
      const say = { type: types.get(x.id), language: langs.get(x.id) };
      return [{ key, artifacts: marketingSlotDocuments(say.type),
        conditions: marketingSlotConditions(say) }];
    });
  }
  if (d.artifact === "paid-media-plan") {
    const c = marketingParse(Campaigns, d.body);
    return c.ok ? c.data.structure.campaigns.map((x) => slug(x.name))
      .filter((k) => k.length > 0).map((key) => ({ key,
        artifacts: MARKETING_CAMPAIGN_DOCUMENTS })) : null;
  }
  return null;
}

/** The triggers a client's released documents call for: one for each
 * slot of a released content calendar and each campaign of a released
 * paid media plan, for each document that slot (by its kind of content)
 * or campaign calls for. A slot carries the conditions it declares of
 * its piece. A document that is not released, or whose rows cannot be
 * read, gives none. Pure: the same documents in any order give the same
 * list. */
export function marketingPlanTriggers(
  docs: readonly MarketingReleasedDoc[],
): MarketingTrigger[] {
  const out = new Map<string, MarketingTrigger>();
  if (!Array.isArray(docs)) return [];
  const parsed = docs.map((d) => marketingParse(Released, d))
    .flatMap((p) => p.ok && p.data.status === "released" ? [p.data] : [])
    .sort((a, b) => b.version - a.version
      || a.artifact.localeCompare(b.artifact));
  for (const d of parsed) {
    for (const row of rowsOf(d) ?? []) {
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
  return [...out.entries()].sort(([a], [b]) => a.localeCompare(b))
    .map(([, t]) => t);
}
