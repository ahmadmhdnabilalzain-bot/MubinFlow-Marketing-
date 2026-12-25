// The largest comparison the engine takes: n words, n never-differ words
// and n / 4 protected terms, the same text on both sides.
const LETTERS = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";

export function largestCompare(n: number) {
  const words = Array.from({ length: n }, (_, i) =>
    "كلمة" + LETTERS[i % 28] + LETTERS[Math.floor(i / 28) % 28]).join(" ");
  const terms = Array.from({ length: n / 4 }, (_, i) => `مصطلح${i}`
    .replace(/\d/g, (d) => LETTERS[Number(d)]!));
  const never = Array.from({ length: n }, (_, i) => `ممنوع${i}`
    .replace(/\d/g, (d) => LETTERS[Number(d)]!));
  return { script: words, transcript: words, protectedTerms: terms,
    neverDiffer: never };
}
