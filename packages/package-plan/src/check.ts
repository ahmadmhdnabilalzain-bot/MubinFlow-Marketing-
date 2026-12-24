import type { Beat, PieceKind } from "./types";

export const WORDS_PER_SECOND = 2.5;
export const HOOK_SECONDS = 2;
export const COVER_MAX_WORDS = 7;

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export interface BeatInput {
  kind: PieceKind; durationS: number | null; slides: number | null;
  hook: string; cover: string; beats: Beat[];
}

/** Returns the faults; an empty list means the beats are accepted. */
export function checkBeats(p: BeatInput): string[] {
  const bad: string[] = [];
  const b = p.beats;
  if (!p.hook.trim()) bad.push("hook is empty");
  if (!p.cover.trim()) bad.push("cover is empty");
  else if (words(p.cover) > COVER_MAX_WORDS) {
    bad.push(`cover over ${COVER_MAX_WORDS} words: not readable`
      + " at phone size");
  }
  if (b.length === 0) return [...bad, "no beats"];
  if (b[0]!.t !== 0) bad.push("first beat is not at t=0");
  for (let i = 1; i < b.length; i++) {
    if (b[i]!.t <= b[i - 1]!.t) bad.push(`beat ${i} not after beat ${i - 1}`);
  }
  if (p.kind === "carousel" || p.kind === "story") {
    return bad.concat(slides(p));
  }
  if (p.kind === "picture") {
    if (b.length !== 1) bad.push("a picture has one beat");
    return bad;
  }
  return bad.concat(timed(p));
}

function slides(p: BeatInput): string[] {
  const bad: string[] = [];
  if (p.beats.length !== p.slides) {
    bad.push(`${p.kind} has ${p.beats.length} beats for ${p.slides} `
      + "slides");
  }
  p.beats.forEach((x, i) => {
    if (x.t !== i) bad.push(`slide beat ${i} must have t=${i}`);
  });
  return bad;
}

function timed(p: BeatInput): string[] {
  const bad: string[] = [];
  const d = p.durationS ?? 0;
  const b = p.beats;
  if (d <= 0) return ["film has no duration"];
  b.forEach((x, i) => {
    const end = i + 1 < b.length ? b[i + 1]!.t : d;
    if (x.t >= d) bad.push(`beat ${i} starts at ${x.t}s, past ${d}s`);
    const len = end - x.t;
    if (len <= 0) return;
    const max = Math.floor(len * WORDS_PER_SECOND);
    if (words(x.voice) > max) {
      bad.push(`beat ${i}: ${words(x.voice)} words in ${len}s `
        + `(at most ${max})`);
    }
  });
  const first = b[1] ? b[1].t : d;
  if (first > HOOK_SECONDS) {
    bad.push(`hook beat runs ${first}s, over ${HOOK_SECONDS}s`);
  }
  if (!b[0]!.picture.trim()) bad.push("hook beat has no picture");
  return bad;
}
