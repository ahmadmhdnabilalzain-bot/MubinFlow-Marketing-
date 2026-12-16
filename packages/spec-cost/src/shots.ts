// Step 9: a shot list from a piece's beats. Each beat becomes one shot
// with a class, a size, an angle, a lens, a move and seconds, and the
// model chosen from media-gen's route table (cheapest allowed route).
import {
  cheapestRoute, LENS_OF, routeTable,
  type Angle, type Move, type RouteRow, type Size,
} from "@payroll/marketing-media-gen";
import type { PieceSpec } from "./shapes";

export type ShotClass = "hero" | "product" | "people" | "plate";

export interface ShotLine {
  id: string; beat: number; cls: ShotClass;
  size: Size; angle: Angle; lens: string; move: Move;
  seconds: number; picture: string;
  mode: "text-to-video" | "image-to-video";
  model: string; route: RouteRow;
}

const PEOPLE = new RegExp("\\b(mother|mum|father|dad|parents?|baby|"
  + "babies|child|children|toddler|woman|man|family)\\b", "i");
const PLATE = new RegExp("\\b(plate|background|backdrop|empty room|"
  + "exterior|skyline|texture|wall|ambience)\\b", "i");
const HERO = /\b(hero|reveal|logo|final|packshot)\b/i;

/** Which coverage class a beat's picture falls in. */
export function classOf(picture: string): ShotClass {
  if (PEOPLE.test(picture)) return "people";
  if (PLATE.test(picture)) return "plate";
  return HERO.test(picture) ? "hero" : "product";
}

const LOOK: Record<ShotClass, { size: Size; angle: Angle; move: Move }> = {
  hero: { size: "close-up", angle: "low", move: "push-in" },
  product: { size: "medium", angle: "eye-level", move: "static" },
  people: { size: "medium", angle: "eye-level", move: "handheld" },
  plate: { size: "wide", angle: "high", move: "pan" },
};

/** The footage model every package is costed on: the dearest, so a
 * cheaper model is never the basis of a price (LEDGER 4hi). */
export const COSTING_MODEL = "Seedance 2.5";

/** USD micros a second the footage is costed at, until the agency has
 * its own ByteDance access; a dearer route price still wins (4hi). */
export const COSTING_MICROS_PER_S = 1_000_000;

/** Product and hero shots start from a still of the product; people
 * and plates from words. */
const MODEL: Record<ShotClass, { job: "film-from-still"
  | "film-from-words"; model: string }> = {
  hero: { job: "film-from-still", model: COSTING_MODEL },
  product: { job: "film-from-still", model: COSTING_MODEL },
  people: { job: "film-from-words", model: COSTING_MODEL },
  plate: { job: "film-from-words", model: COSTING_MODEL },
};

/** A row serves a short side when it is size "any" or at least that
 * many lines high ("720p" serves 720, not 1080). */
function serves(r: RouteRow, shortSide: number): boolean {
  const n = /^(\d+)p$/.exec(r.size);
  return !n || Number(n[1]) >= shortSide;
}

function route(cls: ShotClass, shortSide: number): RouteRow {
  const m = MODEL[cls];
  const rows = routeTable().filter((r) => serves(r, shortSide));
  const c = cheapestRoute(m.job, m.model, {}, { rows });
  if (!c) throw new Error(`no allowed route for ${m.model} ${m.job}`);
  return c.best;
}

/** Seconds each beat is on screen: to the next beat, the last to the
 * end of the piece. */
export function beatSeconds(spec: PieceSpec): number[] {
  const end = spec.durationS ?? 0;
  return spec.beats.map((b, i) => {
    const next = spec.beats[i + 1]?.t ?? end;
    return Math.max(0, Math.round((next - b.t) * 10) / 10);
  });
}

/** The shot list of a reel (one shot a beat), with routes that serve
 * `shortSide` pixels (default 1080). Stills, carousels and motion
 * pieces have no film shots. */
export function planShots(spec: PieceSpec, shortSide = 1080):
ShotLine[] {
  if (spec.kind !== "reel") return [];
  const secs = beatSeconds(spec);
  return spec.beats.map((b, i) => {
    const cls = classOf(b.picture);
    const look = LOOK[cls];
    const r = route(cls, shortSide);
    return { id: `${spec.id}-s${i + 1}`, beat: i, cls, ...look,
      lens: LENS_OF[look.size].id, seconds: secs[i]!,
      picture: b.picture, route: r, model: MODEL[cls].model,
      mode: MODEL[cls].job === "film-from-still"
        ? "image-to-video" : "text-to-video" };
  });
}
