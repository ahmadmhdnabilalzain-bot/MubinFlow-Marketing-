// Quota handling kept on our side: calls counted per bucket against
// the figures the pages gave, and "come back after" remembered when
// Google says so. A gated call is refused before anything is sent.
export type Window = { perMinute?: number; perDay?: number };

export type Gate = {
  /** Null when the call may go; else the refusal's words. */
  admit(key: string, w: Window): string | null;
  /** Remember that Google said to come back at `untilMs`. */
  block(key: string, untilMs: number): void;
  /** Refuse `key` after a reported balance of tokens left. */
  low(key: string, remaining: number, untilMs: number): void;
};

export function makeGate(now: () => number): Gate {
  const sent = new Map<string, number[]>();
  const until = new Map<string, number>();
  const count = (list: number[], span: number, at: number) =>
    list.filter((t) => at - t < span).length;
  return {
    admit(key, w) {
      const at = now();
      const b = until.get(key);
      if (b !== undefined && b > at) return "Google said to come back "
        + `after ${new Date(b).toISOString()}; no call was made`;
      const list = (sent.get(key) ?? []).filter((t) => at - t < 864e5);
      if (w.perMinute !== undefined
        && count(list, 60000, at) >= w.perMinute) return "the page's "
        + `limit of ${w.perMinute} calls a minute is reached for this `
        + "target; no call was made";
      if (w.perDay !== undefined && list.length >= w.perDay) {
        return `the page's limit of ${w.perDay} calls a day is `
          + "reached for this target; no call was made";
      }
      list.push(at);
      sent.set(key, list);
      return null;
    },
    block(key, untilMs) { until.set(key, untilMs); },
    low(key, remaining, untilMs) {
      if (remaining <= 0) until.set(key, untilMs);
    },
  };
}
