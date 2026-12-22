// The one way to shorten words for a record that has a real ceiling: the
// cut is told where it happens, never silent (owner rule 4za).
const MARK = " [cut]";

/** `text` whole when it fits `max`, else shortened and marked. */
export function marketingToldCut(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - MARK.length)}${MARK}`;
}
