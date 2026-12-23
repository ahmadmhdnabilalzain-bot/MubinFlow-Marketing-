// A window the client was told is a promise. A later change of choice
// never brings approval forward: what waits keeps the longest window it
// was told. Where the change moves a date the client is told the new
// one, and an item told that nothing goes without their answer is
// counted only from when that notice was really sent.

/** What an item was told: its hours, or null for "not without your
 * answer"; `from`, when a later notice started its window. */
export type Told = { told?: number | null; from?: string | undefined };

/** The window to judge `item` by, kept on it; null when silence may
 * not approve it now. `sent` is when the latest notice of a change
 * went, or null while it has not. */
export function promisedHours(item: Told, now: number | null,
  sent: string | null): number | null {
  if (now === null) {
    item.told = null;
    delete item.from;
    return null;
  }
  if (item.told === null) {
    if (sent === null) return null;
    item.from = sent;
    item.told = now;
  } else item.told = Math.max(item.told ?? now, now);
  return item.told;
}

/** Whether a change of choice moves a date already told. */
export const movesDate = (was: number | null, now: number | null) =>
  was !== now && (was === null || now === null || now > was);
