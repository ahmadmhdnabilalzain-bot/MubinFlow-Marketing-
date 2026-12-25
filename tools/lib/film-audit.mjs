// A watch of a film is an audit of each shot (LEDGER 5au), never a
// summary: every stretch between the cuts code measured has its own
// timeline entry, and no entry runs over a cut. The aspects each entry
// and section must fill are held by motion-notes.mjs.

/** The model reads at 10 frames a second; a cut may be off by two. */
export const CUT_SLACK = 0.25;

/** What the audit lacks or gets wrong; [] when each shot is covered and
 * the times agree with `note.measured.cutTimes`. */
export function auditProblems(note) {
  const { cutTimes, durationS } = note.measured;
  const rows = Array.isArray(note.timeline) ? note.timeline : [];
  const edges = [0, ...cutTimes, durationS];
  const missing = edges.slice(1).flatMap((to, i) => {
    const from = edges[i];
    const seen = rows.some((e) => e.start >= from - CUT_SLACK
      && e.start < to - CUT_SLACK);
    return seen || to - from <= CUT_SLACK ? []
      : [`shot ${i + 1} (${from}-${to} s) has no entry of its own`];
  });
  const over = rows.flatMap((e) => cutTimes.filter((c) => e.start
    < c - CUT_SLACK && e.end > c + CUT_SLACK).map((c) => `the entry at `
    + `${e.start}-${e.end} s runs over the cut at ${c} s`));
  return [...missing, ...over];
}
