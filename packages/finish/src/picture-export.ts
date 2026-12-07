// `exportPicture`: a signed design deliverable's master, written for
// each platform placement through its delivery profile: the format,
// colour space, size and ratio the profile states. Where the plan
// designed a layout for a ratio the composition is rendered again at
// it; a ratio the plan did not design is refused, never cropped or
// stretched to. The profile's checker and a colour check run on every
// file; one that fails is removed and refused. It never throws.
import fs from "node:fs";
import path from "node:path";
import {
  checkFile, getProfile, measureFile, type DeliveryProfile,
} from "@payroll/marketing-delivery-profiles";
import { colourCheck } from "./picture-check";
import { encodePicture } from "./picture-encode";
import {
  ratioNamed, ratioValue, shapeFor, type Shape,
} from "./picture-ratio";
import type {
  PictureAnswer, PictureFile, PictureRefusal, PictureRequest,
  PictureSource, RatioText,
} from "./picture-types";

type Placement = { p: DeliveryProfile; shape: Shape };
type Made = { file: string; from: "master" | "re-rendered" };

/** The placements the request can serve, and the refusals of those it
 * cannot (an unknown profile, a film's profile, an undesigned ratio,
 * a count of pictures the placement does not take). */
function placements(q: PictureRequest) {
  const ok: Placement[] = []; const no: PictureRefusal[] = [];
  const many = q.pictures.length;
  for (const id of q.profiles) {
    const p = getProfile(id);
    if (!p) { no.push({ profile: id, why: `no delivery profile "${id}"` });
      continue; }
    if (p.kind !== "image") { no.push({ profile: id, why: `${id} is for `
      + `a ${p.kind}; a picture is exported to an image placement` });
    continue; }
    const need = p.items ? [p.items.min ?? 1, p.items.max ?? 99] : [1, 1];
    if (many < need[0]! || many > need[1]!) { no.push({ profile: id,
      why: `${id} takes ${need[0] === need[1] ? "one picture"
        : `${need[0]} to ${need[1]} pictures`}; ${many} given` });
    continue; }
    const s = shapeFor(p, q.designedRatios);
    if (typeof s === "string") no.push({ profile: id, why: s });
    else ok.push({ p, shape: s });
  }
  return { ok, no };
}

/** The largest size each ratio is wanted at, over the placements. */
function largest(pl: Placement[]) {
  const by = new Map<RatioText, { width: number; height: number }>();
  for (const { shape: s } of pl) {
    const had = by.get(s.ratio);
    if (!had || s.width > had.width) by.set(s.ratio,
      { width: s.width, height: s.height });
  }
  return by;
}

const near = (a: number, b: number) => Math.abs(a - b) / b <= 0.005;

/** A lossless picture at a ratio and at least a size: the master if
 * it is of that ratio, else the composition rendered again. */
async function lossless(src: PictureSource, ratio: RatioText,
  want: { width: number; height: number }): Promise<Made | string> {
  const own = ratioValue(src.master.ratio) === ratioValue(ratio);
  let made: Made = { file: src.master.file, from: "master" };
  if (!own) {
    if (!src.render) return `the plan designed ${ratio} but no layout `
      + "can be rendered for it here";
    const r = await src.render({ ratio, ...want });
    if (!r.ok) return `the layout for ${ratio}: ${r.message}`;
    made = { file: r.file, from: "re-rendered" };
  }
  const m = await measureFile(made.file);
  if (m.format !== "png" || !m.width || !m.height) {
    return `the ${made.from} for ${ratio} is not a lossless PNG`;
  }
  if (!near(m.width / m.height, ratioValue(ratio) ?? 0)) {
    return `the ${made.from} is ${m.width} x ${m.height}, not ${ratio}`;
  }
  return m.width < want.width ? `the ${made.from} for ${ratio} is `
    + `${m.width} px wide; the largest size wanted is ${want.width} and `
    + "a picture is not enlarged" : made;
}

async function one(q: PictureRequest, pl: Placement, slide: number,
  from: Made): Promise<PictureFile | PictureRefusal> {
  const { p, shape: s } = pl;
  const ext = p.formats.includes("jpg") ? "jpg" : "png";
  const to = path.join(q.out, `${p.id}-${slide + 1}.${ext}`);
  const encoding = await encodePicture(p, from.file, s.width, s.height, to);
  const [checked, colour] = [await checkFile(to, p), await colourCheck(
    from.file, to, s.width, s.height, q.brandColours, q.bounds)];
  const why = [...checked.differences, ...colour.problems];
  if (why.length > 0) {
    fs.rmSync(to, { force: true });
    return { profile: p.id, slide, why: why.join("; ") };
  }
  return { profile: p.id, slide, file: to, ratio: s.ratio,
    width: s.width, height: s.height, bytes: fs.statSync(to).size,
    from: from.from, encoding, checked, colour };
}

/** Writes the files of a picture, or a carousel's slides in order. */
export async function exportPicture(q: PictureRequest):
  Promise<PictureAnswer> {
  const files: PictureFile[] = [];
  try {
    fs.mkdirSync(q.out, { recursive: true });
    const { ok, no } = placements(q);
    const refusals = [...no];
    const sizes = largest(ok);
    for (const [slide, src] of q.pictures.entries()) {
      const made = new Map<RatioText, Made | string>();
      for (const [ratio, want] of sizes) {
        made.set(ratio, await lossless(src, ratio, want));
      }
      for (const pl of ok) {
        const m = made.get(pl.shape.ratio)!;
        if (typeof m === "string") {
          refusals.push({ profile: pl.p.id, slide, why: m });
          continue;
        }
        const r = await one(q, pl, slide, m);
        if ("file" in r) files.push(r); else refusals.push(r);
      }
    }
    return refusals.length === 0 ? { ok: true, files }
      : { ok: false, refusals, files };
  } catch (e) {
    return { ok: false, files, refusals: [{ why: String(
      (e as Error)?.message ?? e).slice(0, 400) }] };
  }
}
