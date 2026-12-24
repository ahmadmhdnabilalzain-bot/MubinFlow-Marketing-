// The aspects a reference is studied on (LEDGER 4nu): copy, imagery,
// type, colour, layout, motion, icons, texture, templates, menus,
// interaction, forms, Arabic, speed and the phone. Each kind of piece
// has the aspects that apply to it (org/reference-floor.json). A
// category is closed for a kind only when every reference that has
// pictures has each applicable aspect as pictures or marked absent with
// a reason; a missing aspect means not closed, and nothing passes. Nine
// aspects are scored by the ten points of the floor; the other six are
// scored beside them, and a piece below the best reference on any one
// fails.
import { z } from "zod";
import type { MarketingFloorCriterion } from "./marketing-floor-verdict";
import floor from "../../../org/reference-floor.json";

export const MARKETING_FLOOR_ASPECTS = ["copy", "imagery", "type",
  "colour", "layout", "motion", "icons", "texture", "templates", "menus",
  "interaction", "forms", "arabic", "speed", "phone"] as const;
export type MarketingFloorAspect = typeof MARKETING_FLOOR_ASPECTS[number];

/** The aspects the ten points already score, by the point. */
export const MARKETING_ASPECT_POINT: Partial<Record<MarketingFloorAspect,
  MarketingFloorCriterion>> = { imagery: "imagery", type: "type",
  colour: "colour", layout: "layout", motion: "motion",
  menus: "navigation", interaction: "interaction", speed: "speed",
  phone: "phone" };

/** The four a still picture cannot show: they are scored from a
 * recording, probe facts, lab figures and phone captures (LEDGER 4nt). */
export const MARKETING_LIVE_ASPECTS = ["motion", "interaction", "speed",
  "phone"] as const;
export type MarketingLiveAspect = typeof MARKETING_LIVE_ASPECTS[number];

/** The aspects scored beside the ten points. */
export const MARKETING_EXTRA_ASPECTS = MARKETING_FLOOR_ASPECTS.filter(
  (a) => MARKETING_ASPECT_POINT[a] === undefined);
export type MarketingExtraAspect = typeof MARKETING_EXTRA_ASPECTS[number];
export const MarketingExtraAspect = z.enum(
  MARKETING_EXTRA_ASPECTS as [MarketingExtraAspect, ...MarketingExtraAspect[]]);

/** How one aspect of one reference stands: pictures, or absent. */
export type MarketingAspectMark = "pictures" | "absent";
/** A reference's pictures; its aspects ride on the list. */
export type MarketingPictures = readonly string[] & {
  aspects?: Partial<Record<MarketingFloorAspect, MarketingAspectMark>> };

/** The aspects that apply to a kind of piece. */
export const marketingAspectsOf = (kind: string):
  readonly MarketingFloorAspect[] => (floor.aspects as Record<string,
  MarketingFloorAspect[]>)[kind] ?? [];

type Entry = { pictures?: unknown; aspects?: Record<string, unknown>;
  notSeen?: unknown };

/** One evidence entry as pictures with their aspects; an entry marked
 * notSeen has no picture. */
export function marketingPicturesOf(e: Entry | null | undefined):
  MarketingPictures {
  const p = e?.pictures;
  const pics = e?.notSeen || !Array.isArray(p) ? []
    : p.filter((x) => typeof x === "string") as string[];
  const marks: NonNullable<MarketingPictures["aspects"]> = {};
  for (const a of MARKETING_FLOOR_ASPECTS) {
    const v = e?.aspects?.[a] as { pictures?: unknown; absent?: unknown }
      | undefined;
    if (Array.isArray(v?.pictures) && v.pictures.length > 0) {
      marks[a] = "pictures";
    } else if (typeof v?.absent === "string" && v.absent.trim() !== "") {
      marks[a] = "absent";
    }
  }
  return Object.assign(pics, { aspects: marks });
}

type Ev = Readonly<Record<string, MarketingPictures>>;

/** Why a category is not closed for a kind: each reference judged that
 * lacks an applicable aspect. [] when every aspect is covered. */
export function marketingCategoryProblems(kind: string, ids: string[],
  evidence: Ev): string[] {
  const need = marketingAspectsOf(kind);
  return ids.flatMap((id) => {
    const have = evidence[id]?.aspects ?? {};
    const lack = need.filter((a) => have[a] === undefined);
    return lack.length === 0 ? []
      : [`category not closed: ${id} lacks ${lack.join(", ")}`];
  });
}

/** Why a verdict does not judge the aspects of its kind: ours needs a
 * score on each aspect a reference shows (as pictures), and each
 * such reference needs one too. */
export function marketingAspectCoverage(v: { kind: string;
  arabic?: boolean | undefined;
  ours: Record<string, number | null>;
  aspects: Partial<Record<string, { ours: number | null;
    refs: Record<string, number | null> }>>;
  references: { id: string }[] }, evidence: Ev): string[] {
  const out: string[] = [];
  for (const a of marketingAspectsOf(v.kind)) {
    const shown = v.references.filter((r) =>
      evidence[r.id]?.aspects?.[a] === "pictures");
    if (shown.length === 0 || (a === "arabic" && v.arabic === false)) {
      continue;
    }
    const point = MARKETING_ASPECT_POINT[a];
    if (point !== undefined) {
      if (v.ours[point] === null) out.push(`${a} (${point}) was not `
        + "judged on ours");
      continue;
    }
    const got = v.aspects?.[a];
    if (got?.ours == null) out.push(`${a} was not judged on ours`);
    const gap = shown.filter((r) => got?.refs[r.id] == null);
    if (gap.length > 0) out.push(`${a} was not judged on ${gap.map(
      (r) => r.id).join(", ")}`);
  }
  return out;
}

/** Where ours is below the best reference, aspect by aspect. */
export function marketingAspectFalls(aspects: Partial<Record<string,
  { ours: number | null; refs: Record<string, number | null> }>>) {
  return Object.entries(aspects).flatMap(([aspect, s]) => {
    const hi = Math.max(-1, ...Object.values(s?.refs ?? {}).filter(
      (x): x is number => x !== null));
    return s?.ours != null && hi >= 0 && s.ours < hi
      ? [{ aspect, ours: s.ours, floor: hi }] : [];
  });
}
