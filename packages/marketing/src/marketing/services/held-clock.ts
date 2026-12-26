// The one clock of a held row: three askings at once, then 10 minutes,
// 1, 6 and 12 hours after the row was raised, then every further six.

/** Minutes after the hold that asking `n` (from 0) of the slots is due. */
export const marketingHeldDueAfter = (n: number) =>
  n === 0 ? 10 : n === 1 ? 60 : 360 * (n - 1);

const AT_ONCE = 3;

/** How many askings of a row raised at `since` are due by `now`. */
export function marketingHeldAskings(since: string, now: string): number {
  const minutes = (Date.parse(now) - Date.parse(since)) / 60_000;
  let n = 0;
  while (marketingHeldDueAfter(n) <= minutes) n += 1;
  return AT_ONCE + n;
}
