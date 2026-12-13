// Normalise Arabic for comparison: the same word, written with or
// without marks, alef or yaa variants, or another digit set, matches.
// Code points are written as \u{...} so the source stays readable.
const TASHKEEL = /[\u{64B}-\u{65F}\u{670}\u{6D6}-\u{6ED}]/gu;
const TATWEEL = /\u{640}/gu;
const INVISIBLE =
  /[\u{200B}-\u{200F}\u{202A}-\u{202E}\u{2066}-\u{2069}\u{FEFF}]/gu;
const PUNCT = /[\p{P}\p{S}\u{60C}\u{61B}\u{61F}]/gu;

export function toWesternDigits(s: string): string {
  return s.replace(/[\u{660}-\u{669}\u{6F0}-\u{6F9}]/gu, (c) => {
    const code = c.charCodeAt(0);
    return String(code - (code >= 0x6f0 ? 0x6f0 : 0x660));
  });
}

/** Fold letter variants to one form. */
export function foldLetters(s: string): string {
  return s
    .replace(/[\u{622}\u{623}\u{625}\u{671}]/gu, "\u{627}")
    .replace(/[\u{649}\u{6CC}]/gu, "\u{64A}")
    .replace(/\u{6A9}/gu, "\u{643}");
}

export function normalise(s: string): string {
  return foldLetters(toWesternDigits(s.normalize("NFKC")))
    .replace(INVISIBLE, "").replace(TASHKEEL, "").replace(TATWEEL, "")
    .replace(PUNCT, " ").replace(/\s+/g, " ").trim().toLowerCase();
}

export type Token = { word: string; raw: string; line: number };

/** Words with the line each came from. Empty words are dropped. */
export function tokenise(text: string): Token[] {
  const out: Token[] = [];
  text.split(/\r?\n/).forEach((ln, line) => {
    for (const raw of ln.split(/\s+/)) {
      const word = normalise(raw).replace(/ /g, "");
      if (word) out.push({ word, raw, line });
    }
  });
  return out;
}

export function reverseWord(w: string): string {
  return [...w].reverse().join("");
}
