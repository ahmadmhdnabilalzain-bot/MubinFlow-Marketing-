// Text read back from the finished film: a frame mid-beat is saved and
// read by the OCR; every word that was drawn must come back. An Arabic
// line that was set unjoined or reversed does not read back.
import { marketingVisibleOf as seen } from
  "@payroll/marketing-social-templates";
import path from "node:path";
import type { PieceSpec } from "@payroll/marketing-spec-cost";
import { ffmpeg } from "./ff";
import type { Log } from "./log";
import { wordsOf } from "./ocr-local";
import { CAPTION_BAND, TEXT_BAND, type Band } from "./overlay";
import type { Ocr } from "./types";

export const isArabic = (s: string) => /[؀-ۿ]/.test(s);

/** Words a line must give back: all of a short English line, four in
 * five of a longer one. Arabic is read less surely by the OCR (long
 * joined words slip); two words in three must come back, and a line
 * set unjoined or reversed reads back far worse than that. */
export function need(n: number, lang: "ar" | "en" = "en"): number {
  if (lang === "ar") return n < 3 ? n : Math.ceil(n * 2 / 3);
  return n < 5 ? n : Math.ceil(n * 0.8);
}

export function matched(want: string[], got: string[]): number {
  const pool = [...got];
  return want.filter((w) => {
    const i = pool.indexOf(w);
    if (i >= 0) pool.splice(i, 1);
    return i >= 0;
  }).length;
}

/** A frame of the film at `at` seconds, saved as PNG. */
export async function frameAt(film: string, at: number, out: string) {
  await ffmpeg(["-ss", String(at), "-i", film, "-frames:v", "1", out]);
  return out;
}

/** The band the text sits in, cropped out and read at three sizes; a
 * word read at any one size counts, as the Arabic checker counts it. */
const SCALES = [0.35, 0.5, 0.7];

export async function readBand(png: string, lang: "ar" | "en",
  ocr: Ocr, dir: string, band: Band = TEXT_BAND): Promise<string[]> {
  const got: string[] = [];
  for (const k of SCALES) {
    const out = path.join(dir, `band-${path.basename(png)}-${k}.png`);
    await ffmpeg(["-i", png, "-vf", `crop=iw:ih*${band.h + 0.02}:0:`
      + `ih*${band.y - 0.01},scale=trunc(iw*${k}/2)*2:-2`, "-frames:v",
    "1", out]);
    got.push(...await ocr.words(out, lang));
  }
  return got;
}

/** The whole slide read at three sizes, for a template that puts its
 * words where its layout wants them, not in the fixed band. */
export async function readWhole(png: string, lang: "ar" | "en",
  ocr: Ocr, dir: string): Promise<string[]> {
  const got: string[] = [];
  for (const k of SCALES) {
    const out = path.join(dir, `whole-${path.basename(png)}-${k}.png`);
    await ffmpeg(["-i", png, "-vf", `scale=trunc(iw*${k}/2)*2:-2`,
      "-frames:v", "1", out]);
    got.push(...await ocr.words(out, lang));
  }
  return got;
}

export interface Seen { beat: number; text: string; lang: "ar" | "en";
  want: string[]; got: string[]; ok: boolean }

/** Reads back every beat's text; returns what was seen for each. */
export async function readBack(spec: PieceSpec, secs: number[],
  film: string, ocr: Ocr, dir: string, log: Log): Promise<Seen[]> {
  const out: Seen[] = [];
  for (const [i, b] of spec.beats.entries()) {
    const text = seen(b.text);
    if (!text) continue;
    const at = b.t + (secs[i] as number) * 0.5;
    const png = await frameAt(film, at, path.join(dir, `read-${i}.png`));
    const lang = isArabic(text) ? "ar" : "en";
    const want = wordsOf(text);
    const got = await readBand(png, lang, ocr, dir);
    const ok = matched(want, got) >= need(want.length, lang);
    out.push({ beat: i, text, lang, want, got, ok });
    log.add("readback", `beat ${i + 1} (${lang}): read ${matched(want,
      got)} of ${want.length} words back${ok ? "" : ": FAILED"}`);
  }
  return out;
}

/** A caption cue at its place in the film, in seconds. */
export interface Cued { beat: number; at: number; text: string }

/** Reads back the Arabic captions, each in the middle of its cue. */
export async function readCaptions(cued: Cued[], film: string, ocr: Ocr,
  dir: string, log: Log): Promise<Seen[]> {
  const out: Seen[] = [];
  for (const [n, q] of cued.entries()) {
    if (!isArabic(q.text)) continue;
    const png = await frameAt(film, q.at, path.join(dir, `cue-${n}.png`));
    const want = wordsOf(q.text);
    const got = await readBand(png, "ar", ocr, dir, CAPTION_BAND);
    const ok = matched(want, got) >= need(want.length, "ar");
    out.push({ beat: q.beat, text: q.text, lang: "ar", want, got, ok });
    log.add("readback", `caption of beat ${q.beat + 1}: read `
      + `${matched(want, got)} of ${want.length} words back`
      + `${ok ? "" : ": FAILED"}`);
  }
  return out;
}
