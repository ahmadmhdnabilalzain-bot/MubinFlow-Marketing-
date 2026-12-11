// At most one request a second to one host, for the page loads and
// the files this package asks for itself. `sleep` and `now` are
// seams for tests.
export type Gate = { wait(host: string): Promise<void> };

export function makeGate(gapMs = 1000,
  now: () => number = Date.now,
  sleep: (ms: number) => Promise<void> = (ms) =>
    new Promise((ok) => setTimeout(ok, ms))): Gate {
  const next = new Map<string, number>();
  return { wait: async (host) => {
    const at = Math.max(now(), next.get(host) ?? 0);
    next.set(host, at + gapMs);
    if (at > now()) await sleep(at - now());
  } };
}
