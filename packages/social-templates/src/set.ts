// A whole piece as slides: a post is one, a carousel is a cover, inner
// slides and a closing slide, a story is three frames. Where the rules
// of each kind live (sizes, counts, which layout a slide takes).
import fs from "node:fs";
import path from "node:path";
import type { Browser } from "playwright-core";
import { launch, renderSlide } from "./render";
import { MARKETING_SHAPES, type Lang, type MarketingShape,
  type Rendered, type SlideCopy, type SlideInput, type SocialBrand }
  from "./types";

export type SetKind = "post" | "carousel" | "story";

export interface SetPlan {
  kind: SetKind;
  /** Feed 1:1 or 4:5 for a post or a carousel; a story is 9:16. */
  shape: MarketingShape;
  lang: Lang;
  brand: SocialBrand;
  family: string;
  proof?: boolean;
  /** Business the pictures were made for; a mismatch is refused. */
  business?: string;
  /** One entry per slide, in order. */
  slides: { copy: SlideCopy; photo?: string | null; lang?: Lang }[];
}

export const STORY_FRAMES = 3;

function shapeRule(p: SetPlan): void {
  const feed = p.shape === "1:1" || p.shape === "4:5";
  if (p.kind === "story" && p.shape !== "9:16") {
    throw new Error("a story is 9:16");
  }
  if (p.kind !== "story" && !feed) {
    throw new Error(`a ${p.kind} is 1:1 or 4:5, not ${p.shape}`);
  }
}

/** The slide inputs of a plan, with each slide's layout chosen. */
export function slidesOf(p: SetPlan): SlideInput[] {
  shapeRule(p);
  const n = p.slides.length;
  if (p.kind === "post" && n !== 1) throw new Error("a post is one slide");
  if (p.kind === "carousel" && (n < 2 || n > 10)) {
    throw new Error("a carousel is 2 to 10 slides");
  }
  if (p.kind === "story" && n !== STORY_FRAMES) {
    throw new Error(`a story is ${STORY_FRAMES} frames`);
  }
  return p.slides.map((s, i) => ({
    role: p.kind === "post" ? "post" : p.kind === "story" ? "story"
      : i === 0 ? "cover" : i === n - 1 ? "closing" : "inner",
    shape: p.shape, lang: s.lang ?? p.lang, brand: p.brand, family: p.family,
    ...(p.proof ? { proof: true } : {}),
    ...(p.business ? { business: p.business } : {}),
    copy: s.copy, photo: s.photo ?? null, index: i + 1, total: n }));
}

/** Renders every slide into `dir` as slide-1.jpg, slide-2.jpg, ...
 * and returns them in order. A slide whose text spills is an error
 * naming the slide and what spilled, unless `allowSpill` is set. */
export async function renderSet(p: SetPlan, dir: string,
  o: { ext?: "jpg" | "png"; browser?: Browser; allowSpill?: boolean } = {}):
  Promise<Rendered[]> {
  const inputs = slidesOf(p);
  fs.mkdirSync(dir, { recursive: true });
  const b = o.browser ?? await launch();
  const out: Rendered[] = [];
  try {
    for (const [i, inp] of inputs.entries()) {
      const f = path.join(dir, `slide-${i + 1}.${o.ext ?? "jpg"}`);
      const r = await renderSlide(inp, f, b);
      if (r.overflow.length && !o.allowSpill) {
        throw new Error(`slide ${i + 1} (${inp.role}, ${p.family}): `
          + r.overflow.join("; "));
      }
      out.push(r);
    }
  } finally {
    if (!o.browser) await b.close();
  }
  return out;
}

export const sizeOf = (s: MarketingShape) => MARKETING_SHAPES[s];
