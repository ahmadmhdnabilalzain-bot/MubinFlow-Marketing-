// Today's date in the UAE (UTC+4), the clock every filed date uses:
// after 20:00 UTC the UAE day is already the next one (am-20).
export const uaeToday = (now = Date.now()) =>
  new Date(now + 4 * 3_600_000).toISOString().slice(0, 10);
