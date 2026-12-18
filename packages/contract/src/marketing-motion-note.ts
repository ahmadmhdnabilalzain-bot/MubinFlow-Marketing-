// A motion note (LEDGER 4or, 4os, 4ou): the rules a note must meet and
// the text a model reads in the place of a film. Pure; the same rules as
// tools/lib/motion-notes.mjs, both read from org/motion-note-rules.json.
import type {
  MarketingFloorAspect, MarketingPictures,
} from "./marketing-floor-aspects";

export type MarketingNoteRules = { minWords: number; wordsPerBlock: number;
  blockSeconds: number; freeSeconds: number; maxGapSeconds: number;
  sections: string[]; soundSections: string[] };
type MarketingNoteRow = { start: number; end: number; what: string;
  direction: string; speed: string; easing: string; smooth: boolean };
export type MarketingNoteBox = { x: number; y: number; w: number;
  h: number };
export type MarketingMotionNote = { sha256: string; measured: Record<string,
  number | string | boolean | number[] | null>; timeline: MarketingNoteRow[];
  sections: Record<string, string | string[]>;
  arabicCaptions?: { at: number; box: MarketingNoteBox }[] };

const text = (v: unknown): string => Array.isArray(v) ? v.join(" ")
  : String(v ?? "");
const words = (v: unknown) => text(v).trim().split(/\s+/)
  .filter(Boolean).length;
const NONE = /^\W*(none|nothing|n\/a|not applicable|no)\W*$/i;
const ARABIC = new RegExp("[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF"
  + "\\uFB50-\\uFDFF\\uFE70-\\uFEFF]");

/** Why a note may not be used ([] when it may). */
export function marketingNoteProblems(n: MarketingMotionNote,
  r: MarketingNoteRules): string[] {
  const m = n.measured;
  const d = m.durationS as number;
  const rows = [...(n.timeline ?? [])].sort((a, b) => a.start - b.start);
  if (!(d > 0) || rows.length === 0) return ["no duration or timeline"];
  const out: string[] = [];
  let total = 0;
  for (const e of rows) {
    for (const k of ["what", "direction", "speed", "easing"] as const) {
      const w = words(e[k]);
      if (w === 0) out.push(`an entry has no ${k}`);
      total += w;
    }
  }
  for (const k of r.sections) {
    const t = text(n.sections?.[k]);
    if (words(t) === 0) out.push(`section ${k} is empty`);
    const sound = r.soundSections.includes(k) && m.hasAudio === false;
    const cut = k === "transitions" && m.cutCount === 0;
    if (NONE.test(t) && !sound && !cut) out.push(`section ${k} is none`);
    total += words(t);
  }
  let end = 0, gap = 0;
  for (const e of rows) { gap = Math.max(gap, e.start - end);
    end = Math.max(end, e.end); }
  if (Math.max(gap, d - end) > r.maxGapSeconds) out.push("a timeline gap");
  const blocks = Math.ceil(Math.max(0, d - r.freeSeconds) / r.blockSeconds);
  const floor = r.minWords + r.wordsPerBlock * blocks;
  if (total < floor) out.push(`${total} words; ${floor} needed`);
  if (ARABIC.test(JSON.stringify(n))) out.push("Arabic script");
  return out;
}

const f1 = (n: unknown) => Number(n).toFixed(1);
const NAMES: Record<string, string> = { sfx: "SFX", cta: "call to action",
  endingLoop: "ending and loop", voiceover: "voice-over" };

/** What a model reads in the place of the film. */
export function marketingNoteText(label: string,
  n: MarketingMotionNote, r: MarketingNoteRules): string {
  const m = n.measured;
  const sound = m.hasAudio ? `sound ${m.sampleRateHz} Hz, loudness `
    + `${m.loudnessLufs} LUFS` : "no sound track";
  const head = `${label}: a film, given as notes and figures\n`
    + `Measured by code (true): ${f1(m.durationS)} s, ${m.width}x`
    + `${m.height} (${m.aspectRatio}), frame rate ${m.fpsStated} stated `
    + `and ${m.fpsAverage} average, ${m.frames} frames, `
    + `${m.duplicateFrames} repeating the one before, ${m.droppedFrames} `
    + `dropped, ${m.cutCount} cuts at [${(m.cutTimes as number[])
      .join(", ")}] s, ${sound}.\nWritten by a reader that watched it and `
    + "judged nothing:\n";
  const rows = [...n.timeline].sort((a, b) => a.start - b.start).map((e) =>
    `${f1(e.start)}-${f1(e.end)} s: ${text(e.what)} Direction: `
    + `${text(e.direction)}. Speed: ${text(e.speed)}. Easing: `
    + `${text(e.easing)}. ${e.smooth ? "Smooth" : "Not smooth"}.`);
  const parts = r.sections.map((k) => `${NAMES[k] ?? k}: `
    + text(n.sections[k]));
  return `${head}${rows.join("\n")}\n${parts.join("\n")}`;
}


/** The evidence a film reference has when its note is valid: it is seen,
 * judged on motion; every other aspect is marked absent. */
export function marketingVideoEvidence(sha: string,
  aspects: readonly string[]): MarketingPictures {
  const marks: NonNullable<MarketingPictures["aspects"]> = {};
  for (const a of aspects as MarketingFloorAspect[]) {
    marks[a] = a === "motion" ? "pictures" : "absent";
  }
  return Object.assign([`org/motion-notes/${sha}.json`], { aspects: marks });
}
