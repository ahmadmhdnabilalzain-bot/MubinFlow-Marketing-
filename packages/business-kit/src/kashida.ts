// Justified Arabic with kashida (the stretch bar, U+0640). Method:
// aliftype/raqim-kashida (MIT) chooses where a word may stretch and
// in what order; this is our own code, written from that idea. A
// stretch goes only after a letter that joins forward and before a
// letter that joins back, never inside lam-alef, never beside a mark.
// Seen-family letters stretch first, then the join before the last
// letter, then the toothed letters, then the rest; each word gets one
// bar before any word gets two. A line is justified only if the font
// really draws the bar (checked by the caller through `measure`).

export const TATWEEL = "ـ";

/** Letters that join to the next letter. */
const DUAL = "بتثجحخسشصضطظعغفقكلمنهيئ";
/** Letters that accept a join from the letter before them. */
const TAKES = DUAL + "اأإآدذرزوؤةى";
const SEEN = "سشصض";
const TOOTH = "بتثنيفقئ";
const LAM_ALEF = "اأإآ";

export type Spot = { at: number; rank: number; word: number };

const isLetter = (c: string | undefined): boolean =>
  !!c && TAKES.includes(c);

function rankOf(w: string, i: number): number {
  const c = w[i]!;
  if (SEEN.includes(c)) return 1;
  if (i + 2 === w.length) return 2;
  return TOOTH.includes(c) ? 3 : 4;
}

/** Places in one word where a bar may go: index of the letter before. */
export function spots(word: string, wi = 0): Spot[] {
  const out: Spot[] = [];
  for (let i = 0; i + 1 < word.length; i++) {
    const c = word[i]!, n = word[i + 1];
    if (!DUAL.includes(c) || !isLetter(n)) continue;
    if (c === "ل" && n && LAM_ALEF.includes(n)) continue;
    out.push({ at: i, rank: rankOf(word, i), word: wi });
  }
  return out.sort((a, b) => a.rank - b.rank || a.at - b.at);
}

export type Fit = { text: string; bars: number; short: boolean };

const MAX_PER_WORD = 3;

function choose(words: string[], count: number): Spot[][] {
  const per = words.map((w, i) => spots(w, i));
  const picked: Spot[][] = words.map(() => []);
  let left = count;
  for (let round = 0; round < MAX_PER_WORD && left > 0; round++) {
    for (let i = 0; i < words.length && left > 0; i++) {
      const s = per[i]![round];
      if (!s) continue;
      picked[i]!.push(s);
      left--;
    }
  }
  return picked;
}

function stretch(word: string, picks: Spot[]): string {
  const at = new Set(picks.map((p) => p.at));
  return [...word].map((c, i) => at.has(i) ? c + TATWEEL : c).join("");
}

/** Stretch one line towards `target`. `measure` gives the width of a
 *  string in the face and size that will draw it. A line already at
 *  or past the target is returned as it is. `short` is true when
 *  the allowed stretch places could not reach the target. */
export function justify(line: string, target: number,
  measure: (s: string) => number): Fit {
  const natural = measure(line);
  const bar = measure(TATWEEL);
  if (natural >= target || bar <= 0) {
    return { text: line, bars: 0, short: natural < target };
  }
  const want = Math.floor((target - natural) / bar);
  const words = line.split(" ");
  const picked = choose(words, want);
  const bars = picked.reduce((a, p) => a + p.length, 0);
  const text = words.map((w, i) => stretch(w, picked[i]!)).join(" ");
  return { text, bars, short: bars < want };
}

/** Wrap greedily, then justify every line but the last. */
export function justifyParagraph(text: string, target: number,
  measure: (s: string) => number): Fit[] {
  const lines: string[] = [];
  let cur = "";
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && measure(next) > target) { lines.push(cur); cur = w; }
    else cur = next;
  }
  if (cur) lines.push(cur);
  return lines.map((l, i) => i === lines.length - 1
    ? { text: l, bars: 0, short: false } : justify(l, target, measure));
}
