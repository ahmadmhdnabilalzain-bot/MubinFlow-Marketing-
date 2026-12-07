// Which designed ratio serves a placement, and at what size: never a
// stretch, never a crop the plan did not design. Pure: no files.
import type { DeliveryProfile } from "@payroll/marketing-delivery-profiles";
import type { RatioText } from "./picture-types";

/** The width a placement without a stated size is written at: the
 * product's own choice, the platforms' pages state none. */
export const UNSTATED_WIDTH = 1080;
/** How far a designed ratio may sit from a delivered shape. */
const SAME = 0.005;

/** `4:5` is 0.8; `1.91:1` is 1.91; null for text that is no ratio. */
export function ratioValue(t: RatioText): number | null {
  const m = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(t.trim());
  if (!m) return null;
  const v = Number(m[1]) / Number(m[2]);
  return Number.isFinite(v) && v > 0 ? v : null;
}

/** The ratio of a size, as the text of the nearest designed one. */
export function ratioNamed(w: number, h: number,
  designed: RatioText[]): RatioText | undefined {
  return designed.find((d) => {
    const v = ratioValue(d);
    return v !== null && Math.abs(v - w / h) / v <= SAME;
  });
}

type Range = { min: number; max: number; label: string };

/** What shapes a profile takes: its ratio, else its delivered size's
 * shape, else any. */
export function shapesOf(p: DeliveryProfile): Range | null {
  if (p.ratio) {
    const t = p.ratio.tolerance ?? 0;
    return { min: p.ratio.min * (1 - t) * (1 - SAME),
      max: p.ratio.max * (1 + t) * (1 + SAME), label: p.ratio.label };
  }
  const d = p.pixels?.deliver;
  if (!d) return null;
  const v = d.w / d.h;
  return { min: v * (1 - SAME), max: v * (1 + SAME),
    label: `${d.w}:${d.h}` };
}

export type Shape = { ratio: RatioText; width: number; height: number };

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** The size a placement is written at, for a designed ratio. */
function sizeFor(p: DeliveryProfile, v: number): { w: number; h: number }
  | string {
  const d = p.pixels?.deliver;
  let w = d ? d.w : UNSTATED_WIDTH;
  let h = d && Math.abs(d.w / d.h - v) / v <= SAME ? d.h : even(w / v);
  const max = p.pixels?.max;
  if (max && (w > max.w || h > max.h)) {
    const k = Math.min(max.w / w, max.h / h);
    w = even(w * k); h = even(h * k);
  }
  const min = p.pixels?.min;
  if (min && (w < min.w || h < min.h)) {
    return `${p.id} needs at least ${min.w} x ${min.h} px`;
  }
  return { w, h };
}

/** The designed ratio and size for a placement, or why not. The
 * closest designed ratio to the delivered shape serves it. */
export function shapeFor(p: DeliveryProfile, designed: RatioText[]):
  Shape | string {
  const range = shapesOf(p);
  const d = p.pixels?.deliver;
  const want = d ? d.w / d.h : undefined;
  const fits = designed.flatMap((t) => {
    const v = ratioValue(t);
    return v !== null && (!range || (v >= range.min && v <= range.max))
      ? [{ t, v }] : [];
  }).sort((a, b) => want === undefined ? 0
    : Math.abs(a.v - want) - Math.abs(b.v - want));
  const pick = fits[0];
  if (!pick) {
    return `the plan designed ${designed.length ? designed.join(", ")
      : "no ratio"}; ${p.id} takes ${range?.label ?? "any shape"}: `
      + "that shape was not designed, and a picture is neither "
      + "cropped nor stretched to it";
  }
  const s = sizeFor(p, pick.v);
  return typeof s === "string" ? s : { ratio: pick.t, width: s.w,
    height: s.h };
}
