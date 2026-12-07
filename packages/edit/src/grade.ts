// Colour and light. A grade is data; `gradeFilter` turns it into an
// FFmpeg filter chain, and the same numbers are what `matchGrade` and
// `autoExpose` return. Maths is on encoded RGB, in this order: gain
// (exposure and white balance), lift, gamma, contrast about mid-gray,
// then saturation. Exposure is a multiplier of 2^(stops / 2.2), the
// linear-light gain under a 2.2 power curve.
import { z } from "zod";
import type { Measures } from "./stats";

const ch = z.tuple([z.number().min(-0.5).max(0.5),
  z.number().min(-0.5).max(0.5), z.number().min(-0.5).max(0.5)]);
const mult = z.tuple([z.number().min(0.2).max(4), z.number().min(0.2)
  .max(4), z.number().min(0.2).max(4)]);

/** A primary correction; every field is optional and neutral if left. */
export const gradeSchema = z.strictObject({
  exposure: z.number().min(-4).max(4).default(0),
  /** Kelvin-like warmth, -1 (cool) to 1 (warm), and tint, -1 to 1. */
  temperature: z.number().min(-1).max(1).default(0),
  tint: z.number().min(-1).max(1).default(0),
  contrast: z.number().min(0.4).max(2.5).default(1),
  saturation: z.number().min(0).max(3).default(1),
  lift: ch.default([0, 0, 0]),
  gamma: z.number().min(0.3).max(3).default(1),
  gain: mult.default([1, 1, 1]),
});
export type Grade = z.infer<typeof gradeSchema>;
export type GradeIn = z.input<typeof gradeSchema>;

export const NEUTRAL: Grade = gradeSchema.parse({});

/** A shape inside the frame, as shares of its width and height. */
export const maskSchema = z.strictObject({
  shape: z.enum(["ellipse", "rect"]),
  x: z.number().min(0).max(1), y: z.number().min(0).max(1),
  w: z.number().min(0.02).max(1), h: z.number().min(0.02).max(1),
  feather: z.number().min(0).max(0.5).default(0.1),
  /** True: the grade acts outside the shape (a vignette is that). */
  invert: z.boolean().default(false),
});
export type Mask = z.infer<typeof maskSchema>;

/** A look, kept as a table: a .cube file and how much of it to use. */
export const lookSchema = z.strictObject({
  lut: z.string().min(1), strength: z.number().min(0).max(1).default(1),
  /** Keep skin-coloured pixels as they were (feathered). */
  protectSkin: z.boolean().default(true),
});
export type LookRef = z.infer<typeof lookSchema>;

const f = (n: number) => Number(n.toFixed(5));

/** Per-channel multipliers from exposure, warmth, tint and gain. */
export function gains(g: Grade): [number, number, number] {
  const e = 2 ** (g.exposure / 2.2);
  const w = g.temperature * 0.25;
  const t = g.tint * 0.12;
  const k: [number, number, number] = [(1 + w) * (1 + t / 2),
    (1 - t), (1 - w) * (1 + t / 2)];
  return k.map((v, i) => v * e * g.gain[i]!) as [number, number, number];
}

/** The curve of one channel (0 to 1 in and out). */
export function channelCurve(g: Grade, c: 0 | 1 | 2) {
  const k = gains(g)[c];
  return (x: number): number => {
    const v = Math.max(0, x * k + g.lift[c]);
    const y = (v ** (1 / g.gamma) - 0.5) * g.contrast + 0.5;
    return Math.min(1, Math.max(0, y));
  };
}

/** True when a grade changes nothing. */
export const isNeutral = (g: Grade): boolean =>
  JSON.stringify(g) === JSON.stringify(NEUTRAL);

/** The filter chain of a grade, or "" when it is neutral: one curve
 * of 33 points per channel (smooth between them), then saturation. */
export function gradeFilter(g: Grade): string {
  if (isNeutral(g)) return "";
  const pts = (c: 0 | 1 | 2) => {
    const fn = channelCurve(g, c);
    return Array.from({ length: 33 }, (_, i) =>
      `${f(i / 32)}/${f(fn(i / 32))}`).join(" ");
  };
  const sat = g.saturation === 1 ? ""
    : `,eq=saturation=${f(g.saturation)}`;
  return `format=rgb24,curves=r='${pts(0)}':g='${pts(1)}':b='${pts(2)}'`
    + `:interp=pchip${sat}`;
}

/** A grade that brings `from` to the look of `to` by measure: per
 * channel, out = a * in + b, with a the ratio of spreads and b chosen
 * so the means meet. a is the gain; b is the lift. */
export function matchGrade(from: Measures, to: Measures): Grade {
  const gain = [0, 1, 2].map((c) => {
    const a = to.rgb.std[c]! / Math.max(1e-3, from.rgb.std[c]!);
    return Math.min(4, Math.max(0.2, a));
  }) as [number, number, number];
  const lift = [0, 1, 2].map((c) => Math.min(0.5, Math.max(-0.5,
    to.rgb.mean[c]! - gain[c]! * from.rgb.mean[c]!))) as
    [number, number, number];
  return gradeSchema.parse({ gain, lift });
}

/** A grade to bring a shot to a target exposure without clipping:
 * gain to reach the target median, no further than the highlights
 * allow (the 99th percentile may reach `ceiling`), then gamma for any
 * distance that is left. */
export function autoExpose(m: Measures, o: { target?: number;
  ceiling?: number } = {}): Grade {
  const target = o.target ?? 0.42;
  const ceiling = o.ceiling ?? 0.93;
  const want = target / Math.max(0.02, m.luma.p50);
  const room = ceiling / Math.max(0.02, m.luma.p99);
  const k = Math.min(Math.max(want < 1 ? want : 1, Math.min(want, room)),
    4);
  const mid = Math.min(0.95, m.luma.p50 * k);
  const gamma = mid < target - 0.01
    ? Math.log(mid) / Math.log(target) : 1;
  return gradeSchema.parse({
    exposure: Number((Math.log2(k) * 2.2).toFixed(4)),
    gamma: Number(Math.min(3, Math.max(0.3, gamma)).toFixed(4)) });
}
