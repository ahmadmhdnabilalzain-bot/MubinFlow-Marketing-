// How long a script takes to say, and how many words fit a scene.
// Counts the words as the voice says them, not as they are written: a
// figure is several words, spelled letters are one each, a pause costs
// words. Does the same job as the timing tools of
// digitalsamba/agent-video-toolkit (word budgets, pace tiers, sync of
// scene length to the measured voice); written by us, no code copied.

/** Words per minute for each pace. A script for a set length is planned
 * at "standard", 2.5 words a second; no faster pace is offered. */
export const PACE = { slow: 125, standard: 150 } as const;
export type Pace = keyof typeof PACE;

/** Words read as words even when written in capitals. */
export const SAID_AS_WORDS = new Set(["VAT", "SIM", "NASA", "OPEC",
  "COVID", "IKEA", "WIFI", "PIN"]);

const SMALL = ["zero", "one", "two", "three", "four", "five", "six",
  "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen",
  "fourteen", "fifteen", "sixteen", "seventeen", "eighteen",
  "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty",
  "seventy", "eighty", "ninety"];

/** The words a whole number is read as, in English. */
export function numberWords(n: number): string[] {
  if (n < 20) return [SMALL[n]!];
  if (n < 100) {
    return [TENS[Math.floor(n / 10)]!,
      ...(n % 10 === 0 ? [] : [SMALL[n % 10]!])];
  }
  const parts: [number, string][] = [[1e9, "billion"], [1e6, "million"],
    [1e3, "thousand"], [100, "hundred"]];
  for (const [size, name] of parts) {
    if (n >= size) {
      const rest = n % size;
      return [...numberWords(Math.floor(n / size)), name,
        ...(rest === 0 ? [] : numberWords(rest))];
    }
  }
  return [];
}

export type CountOptions = { lang?: string; said?: Set<string> };

/** How many words the voice says for one written token. */
export function tokenWords(tok: string, o: CountOptions = {}): number {
  const t = tok.replace(/^[^\p{L}\p{N}%]+|[^\p{L}\p{N}%]+$/gu, "");
  if (t === "") return 0;
  const pct = t.endsWith("%") ? 1 : 0;
  const num = t.replace(/%$/, "").replace(/,/g, "");
  if (/^\d+(\.\d+)?$/.test(num)) return numberCount(num, o) + pct;
  if (/^[A-Z]{2,5}$/.test(t) && !(o.said ?? SAID_AS_WORDS).has(t)) {
    return t.length;
  }
  return 1 + pct;
}

function numberCount(num: string, o: CountOptions): number {
  const [whole, frac] = num.split(".");
  if ((o.lang ?? "en") !== "en") {
    return Math.ceil(num.replace(".", "").length / 2);
  }
  const w = numberWords(Number(whole)).length;
  return frac === undefined ? w : w + 1 + frac.length;
}

const PAUSE = /\[pause\s+(\d+(?:\.\d+)?)s\]/gi;

/** The seconds of pause a script marks, and the text without marks. */
export function splitPauses(text: string):
{ text: string; pauseSeconds: number } {
  let total = 0;
  const clean = text.replace(PAUSE, (_m, s: string) => {
    total += Number(s);
    return " ";
  });
  return { text: clean, pauseSeconds: total };
}

/** Words as spoken in a script, pause marks left out. */
export function spokenWords(text: string, o: CountOptions = {}): number {
  const { text: t } = splitPauses(text);
  return t.split(/\s+/).reduce((n, tok) => n + tokenWords(tok, o), 0);
}

/** Seconds to say a script at a pace, pauses included. */
export function speechSeconds(text: string, pace: Pace | number =
  "standard", o: CountOptions = {}): number {
  const wpm = typeof pace === "number" ? pace : PACE[pace];
  const p = splitPauses(text);
  return spokenWords(p.text, o) / (wpm / 60) + p.pauseSeconds;
}

/** Words that fit `seconds`, after `pauseSeconds` of silence. */
export function wordBudget(seconds: number, pauseSeconds = 0,
  pace: Pace | number = "standard"): number {
  const wpm = typeof pace === "number" ? pace : PACE[pace];
  if (wpm > PACE.standard) throw new RangeError("a script for a set "
    + `length is planned at 2.5 words a second, not ${wpm / 60}`);
  return Math.max(0, Math.floor((seconds - pauseSeconds) * wpm / 60));
}

/** The pace a measured voice really ran at, in words per minute. */
export function calibrate(words: number, measuredSeconds: number,
  pauseSeconds = 0): number {
  const s = measuredSeconds - pauseSeconds;
  return s <= 0 ? 0 : Math.round(words / (s / 60));
}
