// Style control for pairwise judging: the judge sees both outputs in
// one format and inside one length band, and the lengths are kept so
// length bias can be seen afterwards.
export type Band = { a: string; b: string; lenA: number; lenB: number;
  shownA: number; shownB: number; trimmed: boolean };

/** Plain text: no markdown marks, one blank line between blocks. */
export function plain(s: string): string {
  return s.replace(/\r\n?/g, "\n")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*(?:[-*+]|\d+[.)])\s+/gm, "")
    .replace(/(\*\*|__|`)/g, "")
    .replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** The longest whole-block prefix of `s` within `max` words. */
export function cutTo(s: string, max: number): string {
  const blocks = s.split(/\n{2,}/);
  const keep: string[] = [];
  let n = 0;
  for (const b of blocks) {
    const w = words(b);
    if (n + w > max && keep.length > 0) break;
    keep.push(b);
    n += w;
  }
  const out = keep.join("\n\n");
  return words(out) <= max ? out
    : out.split(/\s+/).slice(0, max).join(" ");
}

/** Reduces both to one format, then trims the longer to within
 * `ratio` times the shorter (default 1.25), at a block edge. */
export function bandOf(x: string, y: string, ratio = 1.25): Band {
  const a = plain(x);
  const b = plain(y);
  const [la, lb] = [words(a), words(b)];
  const lo = Math.min(la, lb);
  const max = Math.max(1, Math.floor(lo * ratio));
  const ca = la > max && lo > 0 ? cutTo(a, max) : a;
  const cb = lb > max && lo > 0 ? cutTo(b, max) : b;
  return { a: ca, b: cb, lenA: la, lenB: lb, shownA: words(ca),
    shownB: words(cb), trimmed: ca !== a || cb !== b };
}
