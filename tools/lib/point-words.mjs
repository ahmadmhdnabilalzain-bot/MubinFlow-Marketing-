// A point's words for tools that run under plain node, where the
// contract's TypeScript cannot be loaded. It says what
// marketingPointWords says; tools/point-words.test.mjs holds the two
// alike.

/** A point's words: its five parts; a point stored before them, its
 * text. */
export function pointWords(p) {
  if (p.wrong === undefined) return p.text ?? '';
  return `${p.wrong.replace(/[.\s]+$/, '')}. Where: ${p.where}. It must `
    + `become: ${p.becomes}. How: ${p.how}. Keep: ${p.stays}.`;
}
