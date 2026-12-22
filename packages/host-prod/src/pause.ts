/** Waits `ms`, or until the signal aborts (also when it already has). */
export function pause(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise((done) => {
    const end = () => { clearTimeout(t);
      signal.removeEventListener("abort", end); done(); };
    const t = setTimeout(end, ms);
    signal.addEventListener("abort", end, { once: true });
  });
}
