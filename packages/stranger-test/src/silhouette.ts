// How far the silhouette survives: small sizes and a blur series, each
// against the 256 px reference by perceptual hash distance. A size must
// also keep its ink: a hairline that fades to near white at 16 px keeps
// its shape in the hash but not on the screen, so `strength` (how dark
// the darkest pixel still is, against the reference) is gated too.
import { blur, darkest, renderGray, type Gray } from "./gray";
import { distance, hex, phash } from "./hash";
import type { Check } from "./types";

export const REFERENCE_PX = 256;
export const SIZES = [16, 24, 32, 64] as const;
/** Blur in px at the reference size, about 1 to 6 % of its height. */
export const BLURS = [2, 4, 8, 16] as const;
/** Largest hash distance (of 64 bits) that still counts as the same
 * silhouette. Unrelated images average about 32; a mild resize or
 * blur of the same mark stays under about 10; 16 is the half way. */
export const MAX_DISTANCE = 16;
/** Smallest share of the reference ink a size must keep. */
export const MIN_STRENGTH = 0.5;
/** Blur above this sigma is reported but not gated. */
export const GATED_BLUR = 8;

export type Survival = {
  kind: "size" | "blur"; value: number; distance: number;
  strength: number; hash: string; ok: boolean | null; why?: string;
};

function strength(g: Gray, ref: Gray): number {
  const room = 255 - darkest(ref);
  return room <= 0 ? 1 : (255 - darkest(g)) / room;
}

function size(px: number, g: Gray, ref: Gray, rh: Uint8Array): Survival {
  const h = phash(g), d = distance(h, rh), s = strength(g, ref);
  const ok = d <= MAX_DISTANCE && s >= MIN_STRENGTH;
  const why = ok ? undefined : d > MAX_DISTANCE
    ? `silhouette drifts (${d} of 64 bits)`
    : `ink fades to ${Math.round(s * 100)} % of the reference`;
  return { kind: "size", value: px, distance: d, strength: s,
    hash: hex(h), ok, ...(why ? { why } : {}) };
}

function soft(sigma: number, ref: Gray, rh: Uint8Array): Survival {
  const g = blur(ref, sigma), h = phash(g), d = distance(h, rh);
  const gated = sigma <= GATED_BLUR;
  const ok = gated ? d <= MAX_DISTANCE : null;
  return { kind: "blur", value: sigma, distance: d,
    strength: strength(g, ref), hash: hex(h), ok,
    ...(ok === false ? { why: `blurred silhouette drifts (${d}/64)` }
      : {}) };
}

/** Survival of the mark at each size and blur. */
export async function survival(svg: string): Promise<Survival[]> {
  const ref = await renderGray(svg, REFERENCE_PX), rh = phash(ref);
  const out: Survival[] = [];
  for (const px of SIZES) {
    out.push(size(px, await renderGray(svg, px), ref, rh));
  }
  for (const s of BLURS) out.push(soft(s, ref, rh));
  return out;
}

export async function silhouetteCheck(svg: string): Promise<Check> {
  const items = await survival(svg);
  const bad = items.filter((i) => i.ok === false);
  return { id: "silhouette", title: "Small and blurred",
    verdict: bad.length ? "failed" : "passed",
    summary: bad.length
      ? bad.map((b) => `${b.kind} ${b.value}: ${b.why}`).join("; ")
      : `silhouette holds at ${SIZES.join(", ")} px and under blur`,
    evidence: { reference: REFERENCE_PX, maxDistance: MAX_DISTANCE,
      minStrength: MIN_STRENGTH, items } };
}
