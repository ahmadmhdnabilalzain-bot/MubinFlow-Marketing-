import { countWords } from "../words";

export interface Hit {
  index: number;
  words: string;
  why: string;
}

const DASH = /—| – | -- /g;
const AR_LETTER = /[ء-ي]/;

/** Family 7: dashes where a full stop was wanted, in short copy. */
export function dashes(text: string): Hit[] {
  const n = countWords(text);
  const found = [...text.matchAll(DASH)];
  const long = n >= 150;
  if (long && found.length <= n / 150) return [];
  const out: Hit[] = found.map((m) => ({ index: m.index ?? 0,
    words: m[0].trim(), why: "family 7, dash joining clauses" }));
  for (const m of text.matchAll(/^.*$/gmu)) {
    const line = m[0];
    const at = line.indexOf(" - ");
    if (at >= 0 && AR_LETTER.test(line)) {
      out.push({ index: (m.index ?? 0) + at + 1, words: "-",
        why: "family 7, Latin dash inside an Arabic line" });
    }
  }
  return out;
}

function sentences(text: string): { index: number; text: string }[] {
  return [...text.matchAll(/[^.؟?!\n]+/gu)]
    .map((m) => ({ index: m.index ?? 0, text: m[0] }))
    .filter((s) => s.text.trim().length > 0);
}

/** Family 7: three or more sentences opening on the same stiff word. */
export function stiffOpeners(text: string): Hit[] {
  const re = /^\s*(?:[إأ]نّ?|حيث)(?=\s)/u;
  const hits = sentences(text).filter((s) => re.test(s.text));
  if (hits.length < 3) return [];
  const third = hits[2]!;
  return [{ index: third.index, words: third.text.trim().split(/\s+/)[0]!,
    why: "family 7, sentences all opening the same way" }];
}

/** Family 7: four sentences in a row of the same length. */
export function evenRhythm(text: string): Hit[] {
  const list = sentences(text).map((s) => ({ ...s,
    n: countWords(s.text) }));
  for (let i = 0; i + 3 < list.length; i++) {
    const run = list.slice(i, i + 4);
    const ns = run.map((s) => s.n);
    if (Math.min(...ns) >= 5 && Math.max(...ns) - Math.min(...ns) <= 1) {
      return [{ index: run[0]!.index, words: run[0]!.text.trim(),
        why: "family 7, four sentences of one length" }];
    }
  }
  return [];
}

/** Family 6: an emoji at the start of every line. */
export function emojiLines(text: string): Hit[] {
  const lead = /^\s*\p{Extended_Pictographic}/u;
  const lines = [...text.matchAll(/^.+$/gmu)];
  const marked = lines.filter((m) => lead.test(m[0]));
  if (marked.length < 3 || marked.length < lines.length - 1) return [];
  const first = marked[0]!;
  return [{ index: first.index ?? 0, words: first[0].trim().slice(0, 20),
    why: "family 6, an emoji before each line" }];
}

/** Family 6: a hashtag block longer than the caption. */
export function hashtagBlock(text: string): Hit[] {
  const tags = [...text.matchAll(/#[\p{L}\p{N}_]+/gu)];
  if (tags.length < 3) return [];
  const rest = countWords(text.replace(/#[\p{L}\p{N}_]+/gu, " "));
  if (tags.length <= rest) return [];
  return [{ index: tags[0]!.index ?? 0, words: tags[0]![0],
    why: "family 6, hashtags outnumber the words" }];
}

/** Family 10: Arabic-Indic and Western digits in one piece. */
export function mixedNumerals(text: string): Hit[] {
  if (!/[٠-٩]/.test(text) || !AR_LETTER.test(text)) return [];
  const west = text.match(/(?<![\p{L}\p{N}])\d+/u);
  if (!west) return [];
  return [{ index: west.index ?? 0, words: west[0],
    why: "family 10, Arabic-Indic and Western digits mixed" }];
}
