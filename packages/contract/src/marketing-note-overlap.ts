// LEDGER 4pk: reference notes teach, they are never templates. The
// twin of tools/lib/note-overlap.mjs (a test holds the two together):
// word 6-gram overlap of a candidate video spec, script or prompt with
// each reference note, and the refusal above 10% against any one.
import type { MarketingMotionNote } from "./marketing-motion-note";

export const MARKETING_NOTE_GRAM = 6;
export const MARKETING_NOTE_MAX_SHARE = 0.1;
const LETTERS = /[^\p{L}\p{N}]+/gu;
type Text = string | string[] | undefined;

const words = (t: unknown) => String(t).toLowerCase()
  .replace(LETTERS, " ").trim().split(" ").filter(Boolean);
const join = (v: Text) => Array.isArray(v) ? v.join(" ") : String(v ?? "");

/** The prose of a note: timeline, sections and sheet, never figures. */
export function marketingNoteProse(n: MarketingMotionNote,
  sections: readonly string[]): string {
  const t = (n.timeline ?? []).flatMap((e) => [e.what, e.direction,
    e.speed, e.easing].map(join));
  const s = sections.map((k) => join(n.sections?.[k]));
  const sh = Object.values(n.sheet ?? {}).map(join);
  return [...t, ...s, ...sh].join(" ");
}

const grams = (w: string[]) => Array.from({ length: Math.max(0, w.length
  - MARKETING_NOTE_GRAM + 1) }, (_, i) => w.slice(i,
  i + MARKETING_NOTE_GRAM).join(" "));

function passages(w: string[], held: Set<string>): string[] {
  const out: { start: number; end: number }[] = [];
  let run: { start: number; end: number } | null = null;
  for (let i = 0; i + MARKETING_NOTE_GRAM <= w.length; i++) {
    if (!held.has(w.slice(i, i + MARKETING_NOTE_GRAM).join(" "))) continue;
    if (run && i <= run.end - MARKETING_NOTE_GRAM + 1) {
      run.end = i + MARKETING_NOTE_GRAM;
    } else { run = { start: i, end: i + MARKETING_NOTE_GRAM };
      out.push(run); }
  }
  return out.map((r) => w.slice(r.start, r.end).join(" "));
}

export type MarketingNoteOverlap = { share: number; by: {
  sha256: string; share: number; passages: string[] }[] };

/** The share of the candidate's 6-grams each note holds, highest first. */
export function marketingNoteOverlap(text: string,
  notes: readonly MarketingMotionNote[], sections: readonly string[]):
  MarketingNoteOverlap {
  const w = words(text);
  const mine = grams(w);
  const by = notes.map((n) => {
    const held = new Set(grams(words(marketingNoteProse(n, sections))));
    const hit = mine.filter((g) => held.has(g)).length;
    return { sha256: n.sha256, share: mine.length === 0 ? 0
      : hit / mine.length, passages: passages(w, held) };
  }).sort((a, b) => b.share - a.share);
  return { share: by[0]?.share ?? 0, by };
}

/** Throws when one note holds more than 10% of the candidate; `own`
 * are the hashes of notes of the same client's own film (exempt). */
export function marketingRefuseCopiedNote(text: string,
  notes: readonly MarketingMotionNote[], sections: readonly string[],
  own: readonly string[] = []): MarketingNoteOverlap {
  const o = marketingNoteOverlap(text, notes, sections);
  const bad = o.by.filter((b) => b.share > MARKETING_NOTE_MAX_SHARE
    && !own.includes(b.sha256));
  if (bad.length > 0) {
    throw new Error("refused (LEDGER 4pk): the text copies a reference "
      + `note, ${(bad[0]!.share * 100).toFixed(0)}% of it (note `
      + `${bad[0]!.sha256.slice(0, 12)}): "${bad[0]!.passages[0] ?? ""}"; `
      + "notes teach, they are not templates");
  }
  return o;
}
