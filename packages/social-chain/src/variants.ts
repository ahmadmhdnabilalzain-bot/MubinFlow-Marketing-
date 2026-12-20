// One idea into many on-brand variants (cap map T19): from one brief
// make up to 24 plans that differ in hook, call to action, picture slot
// and family. Every plan has a stable id and trait labels a report can
// read back; a repeat of the same traits is dropped, an over-long line is
// named and left out. No price, no claim: only plans, ready for
// `renderSet`.
import { createHash } from "node:crypto";
import { MARKETING_LIMITS, marketingVisibleOf, type MarketingLang,
  type MarketingSetKind, type MarketingSetPlan, type MarketingShape,
  type MarketingSlideCopy, type MarketingSocialBrand }
  from "@payroll/marketing-social-templates";

export const VARIANT_CAP = 24;

/** What changes between variants. A picture of `null` is brand art. */
export interface VariantAxes {
  hooks: string[];
  ctas: string[];
  pictures: (string | null)[];
  families: string[];
}

export interface VariantBrief {
  kind: MarketingSetKind;
  shape: MarketingShape;
  lang: MarketingLang;
  brand: MarketingSocialBrand;
  business?: string;
  proof?: boolean;
  /** One entry per slide; the hook and call to action are laid over
   * the first slide's headline and the last slide's call to action. */
  slides: MarketingSlideCopy[];
  axes: VariantAxes;
  /** At most VARIANT_CAP; a larger number is held to it. */
  cap?: number;
}

/** What a variant changed, as plain words a report can read back. */
export interface VariantLabels {
  hook: string;
  cta: string;
  picture: string;
  family: string;
}

export interface Variant {
  id: string;
  labels: VariantLabels;
  plan: MarketingSetPlan;
}

export interface Dropped { axis: "hook" | "cta"; value: string;
  why: string }

export interface VariantSet { variants: Variant[]; dropped: Dropped[] }

const norm = (s: string) => s.trim().replace(/\s+/g, " ");
const key = (s: string) => norm(s).toLowerCase();

/** Values once each (case and spacing ignored), in the order given. */
function unique<T>(xs: T[], k: (x: T) => string): T[] {
  const seen = new Set<string>();
  return xs.filter((x) => !seen.has(k(x)) && !!seen.add(k(x)));
}

/** Keeps the lines that fit the slide; names each one that does not. */
function fitting(xs: string[], axis: "hook" | "cta",
  dropped: Dropped[]): string[] {
  const max = axis === "hook" ? MARKETING_LIMITS.headline
    : MARKETING_LIMITS.cta;
  const kept = norm_all(xs).filter((x) => {
    // a hook is counted as a reader sees it: run marks are not letters
    const n = axis === "hook" ? marketingVisibleOf(x).length : x.length;
    const bad = x.length === 0 ? "empty" : n > max
      ? `${n} characters, the limit is ${max}` : "";
    if (bad) dropped.push({ axis, value: x, why: bad });
    return !bad;
  });
  return unique(kept, key);
}
const norm_all = (xs: string[]) => xs.map(norm);

/** The picture's short name for a label: its file name, or brand art. */
export const pictureLabel = (p: string | null): string =>
  p ? p.split(/[\\/]/).pop()! : "brand art";

/** A stable id from the traits only, so the same brief gives the same
 * ids on every run and the id of a variant never depends on its place. */
export function variantId(l: VariantLabels, b: VariantBrief,
  photo: string | null): string {
  const text = JSON.stringify([b.kind, b.shape, b.lang, b.business ?? "",
    l.hook, l.cta, photo, l.family]);
  return "v-" + createHash("sha256").update(text).digest("hex").slice(0, 10);
}

function planOf(b: VariantBrief, l: VariantLabels,
  photo: string | null): MarketingSetPlan {
  const last = b.slides.length - 1;
  return { kind: b.kind, shape: b.shape, lang: b.lang, brand: b.brand,
    family: l.family, ...(b.proof ? { proof: true } : {}),
    ...(b.business ? { business: b.business } : {}),
    slides: b.slides.map((copy, i) => ({
      copy: { ...copy, ...(i === 0 ? { headline: l.hook } : {}),
        ...(i === last ? { cta: l.cta } : {}) },
      ...(i === 0 ? { photo } : {}) })) };
}

/** Every combination, coverage first: the first pass walks the axes
 * side by side so each hook, call to action, picture and family shows up
 * early; the rest follow in a fixed nested order. Lazy: a caller that
 * stops at the cap never builds the other combinations. */
function* ordered(h: string[], c: string[], p: (string | null)[],
  f: string[]): Generator<[number, number, number, number]> {
  const n = Math.max(h.length, c.length, p.length, f.length);
  const walked = new Set<string>();
  for (let i = 0; i < n; i++) {
    const w: [number, number, number, number] =
      [i % h.length, i % c.length, i % p.length, i % f.length];
    walked.add(w.join());
    yield w;
  }
  for (let a = 0; a < h.length; a++) for (let b = 0; b < c.length; b++)
    for (let d = 0; d < p.length; d++) for (let e = 0; e < f.length; e++) {
      if (!walked.has([a, b, d, e].join())) yield [a, b, d, e];
    }
}

/** Up to `cap` (never over 24) variants of one brief. An empty axis is
 * an error: a variant needs at least one hook, call to action, picture
 * slot and family. */
export function variantsOf(b: VariantBrief): VariantSet {
  const dropped: Dropped[] = [];
  const h = fitting(b.axes.hooks, "hook", dropped);
  const c = fitting(b.axes.ctas, "cta", dropped);
  const p = unique(b.axes.pictures, (x) => x ?? "\u0000");
  const f = unique(b.axes.families, (x) => x);
  if (!h.length || !c.length || !p.length || !f.length) {
    throw new Error("variants need a hook, a call to action, a picture "
      + "slot and a family, each at least once");
  }
  const want = Number.isFinite(b.cap) ? Math.floor(b.cap!) : VARIANT_CAP;
  const cap = Math.max(1, Math.min(want, VARIANT_CAP));
  const out: Variant[] = [];
  const ids = new Set<string>();
  for (const [a, e, d, g] of ordered(h, c, p, f)) {
    if (out.length >= cap) break;
    const labels: VariantLabels = { hook: h[a]!, cta: c[e]!,
      picture: pictureLabel(p[d]!), family: f[g]! };
    const id = variantId(labels, b, p[d]!);
    if (ids.has(id)) continue;
    ids.add(id);
    out.push({ id, labels, plan: planOf(b, labels, p[d]!) });
  }
  return { variants: out, dropped };
}

/** The label table as plain rows, one per variant, for a report. */
export function labelRows(v: Variant[]): string[] {
  return v.map((x) => [x.id, x.labels.hook, x.labels.cta,
    x.labels.picture, x.labels.family].join(" | "));
}
