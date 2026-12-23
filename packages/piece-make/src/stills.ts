// A carousel or a picture: the slides from the picture route, text laid
// by motion-html, each slide exported at exactly the network's feed
// size (a cover-fit crop, never a stretch) and checked against the
// delivery profile.
import { readingDrawn } from "./arabic-stop";
import { isArabic } from "./readback";
import path from "node:path";
import { marketingVisibleOf as seen } from
  "@payroll/marketing-social-templates";
import { checkFile } from "@payroll/marketing-delivery-profiles";
import { pictureCount } from "@payroll/marketing-spec-cost";
import { ffmpeg } from "./ff";
import { fixesOf, gateOf, measuresOf } from "./gating";
import { probe } from "./ff";
import { renderText, TEXT_BAND } from "./overlay";
import { frameAt } from "./readback";
import { made, Stop, type Ctx } from "./run";
import { laidSocial } from "./social";
import { together } from "./par";
import type { PieceMade } from "./types";

const TEXT_S = 3;

async function slide(c: Ctx, i: number): Promise<string> {
  const { width: w, height: h } = c.canvas;
  const beat = c.spec.beats[Math.min(i, c.spec.beats.length - 1)]!;
  c.ledger.allow("pictures", 0);
  const p = await c.pool.run(() => c.seams.pictures.picture({
    prompt: beat.picture, index: i, width: w, height: h,
    ...(c.fixes.length > 0 ? { fixes: c.fixes } : {}) }, c.dir));
  c.ledger.charge("pictures", p.costAedMicros);
  const got = await probe(p.file);
  c.log.add("pictures", `slide ${i + 1}: ${got.width}x${got.height} from `
    + `the picture route, fitted to ${w}x${h}`);
  return p.file;
}

/** Cover-fit to the feed size, with the slide's text over a band. */
async function laid(c: Ctx, src: string, text: string, i: number) {
  const { width: w, height: h } = c.canvas;
  const ext = c.profile.container?.[0]?.toLowerCase() === "png"
    ? "png" : "jpg";
  const out = path.join(c.dir, `slide-${i + 1}.${ext}`);
  const cover = `scale=${w}:${h}:force_original_aspect_ratio=increase,`
    + `crop=${w}:${h}`;
  const fit = `${cover},format=yuv420p`;
  if (!text) {
    await ffmpeg(["-i", src, "-vf", fit, "-frames:v", "1", "-q:v", "2",
      out]);
    return out;
  }
  const clip = await renderText(text, TEXT_S, c.refs.brand, c.canvas,
    path.join(c.dir, `text-${i}.mp4`));
  const png = await frameAt(clip, TEXT_S * 0.5,
    path.join(c.dir, `text-${i}.png`));
  const y = Math.round(h * TEXT_BAND.y);
  const bh = Math.round(h * TEXT_BAND.h);
  await ffmpeg(["-i", src, "-i", png, "-filter_complex",
    // Screened in RGB: a screen on the planes of a YUV picture lifts
    // both chroma planes and casts the whole slide magenta.
    `[0:v]${cover},drawbox=x=0:y=${y}:w=iw:h=${bh}:color=black@`
    + `${TEXT_BAND.alpha}:t=fill,format=gbrp[b];[1:v]${cover},format=gbrp[t];`
    + `[b][t]blend=all_mode=screen,format=yuv420p[o]`, "-map", "[o]",
  "-frames:v", "1", "-q:v", "2", out]);
  c.log.add("text", `slide ${i + 1}: "${text}" drawn by motion-html`);
  return out;
}

export async function makeStills(c: Ctx): Promise<PieceMade> {
  const n = pictureCount(c.spec);
  let files: string[] = [];
  const raws = await together(Array.from({ length: n }, (_, i) =>
    () => slide(c, i)));
  if (c.refs.social) files = await laidSocial(c, raws);
  else {
    for (const [i, raw] of raws.entries()) {
      files.push(await laid(c, raw,
        seen(c.spec.beats[i]?.text ?? ""), i));
    }
  }
  for (const f of files) {
    const ck = await checkFile(f, c.profile);
    if (!ck.ok) throw new Stop("export", `${path.basename(f)}: the `
      + `profile ${c.profile.id} refuses it: ${ck.differences.join("; ")}`);
  }
  c.log.add("export", `${n} file(s) at ${c.canvas.width}x`
    + `${c.canvas.height}; the profile check passed`);
  await readStills(c, files);
  const m = await measuresOf(c.spec, files, c.seams);
  const g = await gateOf(m, files, c.refs, c.seams);
  if (!g.pass) throw new Stop("gate", "the beat gate refused delivery",
    fixesOf(g), g, files[0] as string);
  c.log.add("gate", "the beat gate passed on every dimension");
  return made(c, files, m, g, "stills", 0);
}

/** The words each slide draws: its headline, and with a template the
 * Arabic of its other copy. */
function slideTexts(c: Ctx, i: number): string[] {
  const soc = c.refs.social;
  if (!soc) return [seen(c.spec.beats[i]?.text ?? "")].filter(Boolean);
  const beats = c.spec.beats;
  const beat = beats[Math.min(i, beats.length - 1)];
  const head = seen(beat?.text || c.spec.hook);
  const more = Object.values(soc.slides?.[i] ?? {})
    .filter((v): v is string => typeof v === "string").map((v) => seen(v));
  return [...(beat?.text || isArabic(head) ? [head] : []),
    ...more.filter(isArabic)];
}

async function readStills(c: Ctx, files: string[]): Promise<void> {
  const drawn = files.flatMap((_, i) => slideTexts(c, i));
  await readingDrawn(c, drawn, files[0]!, () => readSlides(c, files));
}

async function readSlides(c: Ctx, files: string[]): Promise<void> {
  const { matched, need, readBand, readWhole } = await import("./readback");
  const { wordsOf } = await import("./ocr-local");
  for (const [i, f] of files.entries()) {
    const texts = slideTexts(c, i);
    if (!texts.length) continue;
    const lang = texts.some(isArabic) ? "ar" : "en";
    const read = c.refs.social ? readWhole : readBand;
    const got = await read(f, lang, c.seams.ocr!, c.dir);
    for (const text of texts) {
      const want = wordsOf(text);
      const hit = matched(want, got);
      const ok = hit >= need(want.length, isArabic(text) ? "ar" : "en");
      c.log.add("readback", `slide ${i + 1}: read ${hit} of `
        + `${want.length} words back${ok ? "" : ": FAILED"}`);
      if (!ok) throw new Stop("text", "text did not read back",
        [`slide ${i + 1}: "${text}" read as "${got.join(" ")}"`], null, f);
    }
  }
}
