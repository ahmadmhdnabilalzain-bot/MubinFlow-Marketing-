import type { Cue, Language, Word } from "./schema";

export type CueOptions = {
  language?: Language;
  /** Most characters on one caption. Arabic joins words with spaces
   * and never breaks inside one, so the count is of the joined text. */
  maxChars?: number;
  /** Most seconds one caption stays up. */
  maxSeconds?: number;
  /** A pause this long (seconds) always ends a caption. */
  breakGap?: number;
  /** Shortest time a caption stays up, if the next one allows it. */
  minSeconds?: number;
};

const SENTENCE_END = /[.!?؟…]$/u;
const CLAUSE_END = /[,;:،؛]$/u;

function join(words: Word[]): string {
  return words.map((w) => w.text).join(" ");
}

function shouldBreak(
  cur: Word[], next: Word | undefined, o: Required<CueOptions>,
): boolean {
  if (!next) return true;
  const last = cur[cur.length - 1]!;
  const gap = next.start - last.end;
  const span = next.end - cur[0]!.start;
  const chars = join(cur).length + 1 + next.text.length;
  if (gap >= o.breakGap) return true;
  if (SENTENCE_END.test(last.text)) return true;
  if (span > o.maxSeconds || chars > o.maxChars) return true;
  return CLAUSE_END.test(last.text) && join(cur).length > o.maxChars / 2;
}

/** Group a word list into captions. Cues never overlap and always run
 * forwards, so `packages/motion-html` captions accept them as they are. */
export function wordsToCues(words: Word[], opts: CueOptions = {}): Cue[] {
  const o: Required<CueOptions> = {
    language: opts.language ?? "en",
    maxChars: opts.maxChars ?? (opts.language === "ar" ? 34 : 42),
    maxSeconds: opts.maxSeconds ?? 4.5,
    breakGap: opts.breakGap ?? 0.8,
    minSeconds: opts.minSeconds ?? 0.6,
  };
  const cues: Cue[] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    if (!shouldBreak(cur, words[i + 1], o)) return;
    cues.push({ text: join(cur), start: cur[0]!.start, end: w.end });
    cur = [];
  });
  return settle(cues, o.minSeconds);
}

/** Hold short cues a little longer when the next one starts later, and
 * nudge any touching or overlapping times so each is strictly forwards. */
function settle(cues: Cue[], minSeconds: number): Cue[] {
  return cues.map((c, i) => {
    const next = cues[i + 1];
    let end = Math.max(c.end, c.start + minSeconds);
    if (next) end = Math.min(end, next.start);
    if (end <= c.start) end = c.start + 0.01;
    return { ...c, end: round(end), start: round(c.start) };
  });
}

function round(n: number): number {
  return Math.round(n * 1000) / 1000;
}
