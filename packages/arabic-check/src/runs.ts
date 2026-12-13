// Arabic runs and the letter classes that decide joining.
export type Run = { text: string; start: number; line: number; n: number };

const LATIN = /[A-Za-z\u{C0}-\u{24F}]/u;
const ARABIC_LETTER = new RegExp("[\u{621}-\u{64A}\u{66E}-\u{6D3}"
  + "\u{6FA}-\u{6FF}\u{FB50}-\u{FDFF}\u{FE70}-\u{FEFC}]", "u");

// Dual-joining letters join on both sides, right-joining on one.
const DUAL = new Set([..."بتثجحخسشصضطظعغفقكلمنهيئى"
  .split(""), ...["\u{67E}", "\u{686}", "\u{6A4}", "\u{6AF}",
  "\u{6A9}", "\u{6CC}"]]);
const RIGHT = new Set([..."آأؤإاةدذرزو".split(""), "\u{698}"]);

export type JoinClass = "dual" | "right" | "none";

export function isArabicLetter(c: string): boolean {
  return ARABIC_LETTER.test(c);
}

export function joinClass(c: string): JoinClass {
  if (DUAL.has(c)) return "dual";
  if (RIGHT.has(c)) return "right";
  return "none";
}

/** Marks that sit on a letter and do not take part in joining. */
export function isTransparent(c: string): boolean {
  return /[\u{64B}-\u{65F}\u{670}\u{6D6}-\u{6ED}]/u.test(c);
}

/** Maximal stretches without Latin letters that hold an Arabic letter. */
export function arabicRuns(text: string): Run[] {
  const out: Run[] = [];
  let start = -1;
  let line = 0;
  let lineAtStart = 0;
  const close = (end: number) => {
    if (start < 0) return;
    const t = text.slice(start, end);
    if ([...t].some(isArabicLetter)) {
      out.push({ text: t, start, line: lineAtStart, n: out.length });
    }
    start = -1;
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i] as string;
    if (c === "\n") { close(i); line++; continue; }
    if (LATIN.test(c)) { close(i); continue; }
    if (start < 0) { start = i; lineAtStart = line; }
  }
  close(text.length);
  return out;
}

/** Line number and column of an offset. */
export function locate(text: string, index: number): number {
  return text.slice(0, index).split("\n").length - 1;
}
