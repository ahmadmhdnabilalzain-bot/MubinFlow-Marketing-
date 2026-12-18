// Settings -> the numbers the GLSL reads. Pure: no GL here, so a test
// can check every setting reaches a uniform.
import { parseHex } from "@payroll/marketing-site-shaders";
import { LOOK_SLOTS, LOOP_SECONDS } from "./glsl";
import type { MarketingLookSchema, MarketingLookSettings }
  from "./schema";
import type { MarketingLookRow, MarketingTechnique } from "./types";

export type MarketingLookUniforms = {
  s: Float32Array; n: number; g: number; e: number;
  c: Float32Array; b: [number, number, number]; speed: number;
};

/** The loop angle: a whole 2pi every LOOP_SECONDS at speed 1. */
export const marketingLookAngle = (timeS: number, speed: number): number =>
  ((timeS * speed) / LOOP_SECONDS) * Math.PI * 2;

export function marketingLookUniforms(row: MarketingLookRow,
  t: MarketingTechnique, schema: MarketingLookSchema,
  v: MarketingLookSettings): MarketingLookUniforms {
  const s = new Float32Array(LOOK_SLOTS);
  t.fallback.forEach((x, i) => { s[i] = x; });
  s[10] = row.seed[0]; s[11] = row.seed[1];
  const num = (k: string) => Number(v[k]);
  let n = 0, g = 0, e = 0, speed = 1;
  for (const c of schema.controls) {
    if (c.kind !== "range") continue;
    if (c.role === "param") s[c.slot] = num(c.key);
    else if (c.role === "stops") n = num(c.key);
    else if (c.role === "grain") g = num(c.key);
    else speed = num(c.key);
  }
  if (v["grainEnabled"] === "off") g = 0;
  row.choices.filter((k) => k.key !== "edges"
    && k.key !== "grainEnabled").forEach((k, j) => {
    s[12 + j] = k.options.indexOf(String(v[k.key])); });
  if (v["edges"] === "on") e = 1;
  const cols = row.colours.map((_, i) => parseHex(String(
    v[`colour${i}`])));
  // u_c[i] is colour input i; the backdrop is also in u_b. The ramp
  // runs over the colours that are not the backdrop.
  if (cols.length === 0) cols.push([0, 0, 0]);
  if (!row.stops) n = cols.length - (t.backdrop < 0 ? 0 : 1);
  const c = new Float32Array(15);
  for (let i = 0; i < 5; i++)
    c.set(cols[Math.min(i, cols.length - 1)]!, i * 3);
  const b = cols[Math.max(t.backdrop, 0)] ?? [0, 0, 0];
  return { s, n, g, e, c, b: [...b] as [number, number, number],
    speed };
}
