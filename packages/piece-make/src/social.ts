// The social path of stills: a template family lays the brand, the
// picture and the copy of each slide (packages/social-templates), at the
// network's exact size, and the words are read back from the whole
// slide. A slide whose text spills its box stops the piece.
import path from "node:path";
import { marketingFamilyOf, marketingPickFamily, marketingRenderSet,
  type MarketingSetPlan, type MarketingShape }
  from "@payroll/marketing-social-templates";
import { ffmpeg, probe } from "./ff";
import { isArabic } from "./readback";
import { Stop, type Ctx } from "./run";

function shapeOf(c: Ctx): MarketingShape {
  const r = c.canvas.height / c.canvas.width;
  return r > 1.5 ? "9:16" : r > 1.1 ? "4:5" : "1:1";
}

/** The plan the templates are asked for, one slide per picture. */
export function planOf(c: Ctx, raws: string[]): MarketingSetPlan {
  const soc = c.refs.social!;
  const beats = c.spec.beats;
  const lang = isArabic(beats.map((b) => b.text).join(" ")) ? "ar" : "en";
  const fam = soc.family ? marketingFamilyOf(soc.family, soc.proof)
    : marketingPickFamily(soc.sector, soc.clientKey, soc.taken ?? []);
  const kind = c.spec.kind === "picture" ? "post"
    : c.spec.kind === "story" ? "story" : "carousel";
  return { kind, shape: shapeOf(c), lang, brand: soc.brand, family: fam.id,
    ...(soc.proof ? { proof: true } : {}),
    ...(soc.business ? { business: soc.business } : {}),
    slides: raws.map((photo, i) => {
      const beat = beats[Math.min(i, beats.length - 1)]!;
      const more = soc.slides?.[i] ?? {};
      const headline = beat.text || c.spec.hook;
      return { photo, lang: isArabic(headline) ? "ar" as const : "en" as
        const, copy: { ...more, headline } };
    }) };
}

/** Lays every slide; returns the files at the canvas size. */
export async function laidSocial(c: Ctx, raws: string[]): Promise<string[]> {
  const plan = planOf(c, raws);
  const ext = c.profile.container?.[0]?.toLowerCase() === "png"
    ? "png" : "jpg";
  const dir = path.join(c.dir, "social");
  let made;
  try {
    made = await marketingRenderSet(plan, dir, { ext });
  } catch (e) {
    throw new Stop("text", `the template refused: ${(e as Error).message}`,
      ["shorten the copy of the slide named, or ask for a family with "
        + "more room"]);
  }
  const files: string[] = [];
  for (const [i, m] of made.entries()) {
    files.push(await exact(c, m.file, i, ext));
  }
  c.log.add("text", `${files.length} slide(s) laid by the ${plan.family} `
    + `family (${plan.shape}, ${plan.lang}), no text spilled`);
  return files;
}

/** The slide at exactly the canvas size (a cover-fit, never a stretch). */
async function exact(c: Ctx, f: string, i: number, ext: string) {
  const { width: w, height: h } = c.canvas;
  const got = await probe(f);
  if (got.width === w && got.height === h) return f;
  const out = path.join(c.dir, `slide-${i + 1}.${ext}`);
  await ffmpeg(["-i", f, "-vf", `scale=${w}:${h}:force_original_aspect_`
    + `ratio=increase,crop=${w}:${h},format=yuv420p`, "-frames:v", "1",
  "-q:v", "2", out]);
  return out;
}
