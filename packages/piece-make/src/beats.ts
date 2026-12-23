// Dressing one beat's shot: its colour finish, its text, its captions.
import { marketingVisibleOf as seen } from
  "@payroll/marketing-social-templates";
import path from "node:path";
import { gradeClip } from "@payroll/marketing-finish";
import { buildCues, captionLimits, getProfile, type CaptionWord }
  from "@payroll/marketing-delivery-profiles";
import type { PieceSpec } from "@payroll/marketing-spec-cost";
import { CAPTION_BAND, renderCaptions, renderText, screen, TEXT_BAND,
  type Canvas } from "./overlay";
import type { Log } from "./log";
import type { Refs } from "./types";

export interface Dress { shot: string; seconds: number; beat: number;
  words: CaptionWord[] }

const hasArabic = (s: string) => /[؀-ۿ]/.test(s);

/** The shot after the look from the finishing package. */
async function graded(file: string, refs: Refs, dir: string, log: Log) {
  if (!refs.look) return file;
  const out = path.join(dir, `${path.basename(file, ".mp4")}-look.mp4`);
  const g = await gradeClip({ input: file, look: refs.look, out,
    strength: 0.6 });
  if (!g.ok) throw new Error(`the look was refused: ${JSON.stringify(g)}`);
  log.add("finish", `${path.basename(file)}: look applied, `
    + `${g.proof.proved ? "proved" : "not proved: "
      + g.proof.problems.join("; ")}`);
  return g.file;
}

/** The caption cues of one beat's words, in the beat's own seconds. */
export function cuesOf(spec: PieceSpec, words: CaptionWord[],
  network: string) {
  if (!words.length || !spec.voice) return [];
  const p = getProfile(network)!;
  return buildCues(words, spec.voice.lang,
    captionLimits(p.platform, spec.voice.lang)).map((q) => ({
    text: q.lines.join(" "), start: q.start, end: q.end }));
}

/** Grade, text and captions for one beat's shot; the file back. */
export async function dressShot(spec: PieceSpec, d: Dress, file: string,
  refs: Refs, c: Canvas, dir: string, log: Log): Promise<string> {
  const beat = spec.beats[d.beat]!;
  let cur = await graded(file, refs, dir, log);
  if (beat.text) {
    const shown = seen(beat.text);
    const t = await renderText(shown, d.seconds, refs.brand, c,
      path.join(dir, `text-${d.beat}.mp4`));
    const out = path.join(dir, `dressed-text-${d.beat}.mp4`);
    await screen(cur, t, out, d.seconds, c, TEXT_BAND);
    log.add("text", `beat ${d.beat + 1}: "${shown}" drawn`
      + `${hasArabic(shown) ? " (Arabic, right to left)" : ""}`);
    cur = out;
  }
  const cues = cuesOf(spec, d.words, refs.network);
  if (cues.length) {
    const t = await renderCaptions(cues, d.seconds, refs.brand, c,
      path.join(dir, `cap-${d.beat}.mp4`));
    const out = path.join(dir, `dressed-cap-${d.beat}.mp4`);
    await screen(cur, t, out, d.seconds, c, CAPTION_BAND);
    log.add("captions", `beat ${d.beat + 1}: ${cues.length} caption(s)`);
    cur = out;
  }
  return cur;
}
