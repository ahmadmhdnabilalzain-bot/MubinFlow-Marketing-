// The client's delay lines, by the lead's rule: for each delay matter one
// to three lines, all different, the first a day or more into the wait,
// none about paying and none after delivery.
const DAY = 86_400_000;

/** What breaks the rule, of queued messages; `since` is when the wait
 * began and `done` when the order was delivered. */
export function delayFaults(messages, { since, done }) {
  const matters = Map.groupBy(messages.filter((m) =>
    m.key.startsWith('delay/')), (m) => m.key.replace(/\/still$/, ''));
  return [...matters].flatMap(([matter, lines]) => {
    const at = lines.map((m) => Date.parse(m.at)).sort((a, b) => a - b);
    return [
      lines.length > 3 && 'more than three lines',
      new Set(lines.map((m) => m.en)).size < lines.length && 'a line twice',
      since !== undefined && at[0] - since < DAY && 'sent within a day',
      lines.some((m) => /\bpay/i.test(m.en)) && 'speaks of paying',
      done !== undefined && at.at(-1) > done && 'sent after delivery',
    ].filter(Boolean).map((why) => `${matter}: ${why}`);
  });
}
