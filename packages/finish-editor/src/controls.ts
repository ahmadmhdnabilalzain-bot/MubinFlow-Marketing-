// The finishing controls: five tone adjustments and an auto level.
// Nothing here is a look or a pack; each is a number the client sets
// on their own picture. Values outside a range are clamped to it.
import { clientLine } from "../../../org/client-arabic/lines";
import {
  marketingAutoLevel, marketingRaster, type MarketingRaster,
} from "@payroll/marketing-image-effects";

export type FinishControl = { key: string; min: number; max: number;
  step: number; def: number; en: string; ar: string };

const WORDS = (k: string) => clientLine(`finish-controls.${k}`);
const control = (key: string): FinishControl => ({ key, min: -1, max: 1,
  step: 0.05, def: 0, en: WORDS(key).en, ar: WORDS(key).ar });

/** The labels live in the gated store (group `finish-controls`): the
 * Arabic shows only once its gate record passes, else the English. */
export const FINISH_CONTROLS: readonly FinishControl[] = [
  control("exposure"), control("contrast"), control("saturation"),
  control("warmth"),
];

export type FinishValues = { exposure: number; contrast: number;
  saturation: number; warmth: number; autoLevel: boolean };

/** The values from anything a form or a link may hold. */
export function finishValues(raw: Record<string, unknown> = {}):
  FinishValues {
  const num = (c: FinishControl): number => {
    const v = Number(raw[c.key]);
    return Number.isFinite(v) ? Math.min(c.max, Math.max(c.min, v)) : c.def;
  };
  const [exposure, contrast, saturation, warmth] =
    FINISH_CONTROLS.map(num) as [number, number, number, number];
  const a = raw.autoLevel;
  return { exposure, contrast, saturation, warmth,
    autoLevel: a === true || a === "1" || a === "on" };
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** The picture with the values applied; alpha is kept. */
export function finishAdjust(src: MarketingRaster, v: FinishValues):
  MarketingRaster {
  const base = v.autoLevel ? marketingAutoLevel(src) : src;
  const out = marketingRaster(base.width, base.height,
    new Float32Array(base.data));
  const gain = 2 ** v.exposure;
  const slope = 1 + v.contrast;
  const d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    const px = [0, 1, 2].map((k) =>
      ((d[i + k] ?? 0) * gain - 0.5) * slope + 0.5);
    const lum = 0.2126 * px[0]! + 0.7152 * px[1]! + 0.0722 * px[2]!;
    d[i] = clamp(lum + (px[0]! - lum) * (1 + v.saturation)
      + v.warmth * 0.08);
    d[i + 1] = clamp(lum + (px[1]! - lum) * (1 + v.saturation));
    d[i + 2] = clamp(lum + (px[2]! - lum) * (1 + v.saturation)
      - v.warmth * 0.08);
  }
  return out;
}
