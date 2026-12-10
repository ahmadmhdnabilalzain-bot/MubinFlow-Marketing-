// The accept checks for a talking head: the transcript of the finished
// clip against the script, a mouth rating from the viewer, and the
// attested-usage record for Arabic (`docs/briefs/arabic-proof.md`).
// Gemini is a second pair of eyes, not a native listener (LEDGER 4cx).

const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
const PUNCT = /[.,!?؟،؛:;"'()\[\]«»…\-–—]/g;
const EASTERN = "٠١٢٣٤٥٦٧٨٩";

/** Fold a text so two spellings of one reading compare equal: no
 * diacritics, no tatweel, one alef, Eastern digits as Western, no
 * punctuation, lower case. Words themselves are never changed. */
export function normalise(text: string): string[] {
  return text.normalize("NFKC").replace(DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[٠-٩]/g, (d) => String(EASTERN.indexOf(d)))
    .replace(PUNCT, " ").toLowerCase().split(/\s+/).filter(Boolean);
}

export type Diff = { match: boolean; missing: string[]; extra: string[];
  wordErrors: number };

/** Word-for-word comparison by edit distance over words. `match` is
 * true only for zero errors, which is the rule for Arabic. */
export function transcriptDiff(script: string, heard: string): Diff {
  const a = normalise(script), b = normalise(heard);
  const d: number[][] = Array.from({ length: a.length + 1 },
    (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1,
      d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  const bs = new Set(b), as = new Set(a);
  return { match: d[a.length]![b.length] === 0,
    missing: a.filter((w) => !bs.has(w)),
    extra: b.filter((w) => !as.has(w)), wordErrors: d[a.length]![b.length]! };
}

/** Figures in the script must appear in the heard text as spoken
 * digits or words: report each figure the transcript lacks. */
export function figuresLost(script: string, heard: string): string[] {
  const h = new Set(normalise(heard));
  return normalise(script).filter((w) => /\d/.test(w) && !h.has(w));
}

export type MouthScores = { mouth: number; teeth: number; hands: number };

export type Verdict = { ok: boolean; faults: string[] };

/** Accept a clip: transcript equal, every mouth score 4 or more of 5,
 * and no figure lost. Faults name each reason. */
export function acceptClip(script: string, heard: string,
  s: MouthScores): Verdict {
  const faults: string[] = [];
  const diff = transcriptDiff(script, heard);
  if (!diff.match) faults.push(`transcript differs by ${diff.wordErrors}`
    + ` word(s): missing ${diff.missing.join(" ")}`
    + `, extra ${diff.extra.join(" ")}`);
  for (const f of figuresLost(script, heard)) faults.push(`figure ${f} lost`);
  for (const k of ["mouth", "teeth", "hands"] as const) {
    if (s[k] < 4) faults.push(`${k} scored ${s[k]} of 5`);
  }
  return { ok: faults.length === 0, faults };
}

/** One dialect phrase and the two dated public sources that attest it. */
export type Attestation = { phrase: string;
  sources: { link: string; date: string }[] };

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Attested-usage check for Arabic lines: every dialect phrase has two
 * dated sources; a phrase without them is returned, to be replaced by
 * plain Modern Standard. */
export function unattested(list: readonly Attestation[]): string[] {
  return list.filter((a) => a.sources.filter((s) => DATE.test(s.date)
    && s.link.startsWith("https://")).length < 2).map((a) => a.phrase);
}

/** Arabic for health, finance or religion is plain Modern Standard. */
export const MSA_ONLY_TOPICS = ["health", "finance", "religion"] as const;

export function dialectAllowed(topic: string): boolean {
  return !(MSA_ONLY_TOPICS as readonly string[]).includes(topic);
}
