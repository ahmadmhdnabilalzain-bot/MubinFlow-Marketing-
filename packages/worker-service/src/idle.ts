/** Waits `ms`, or until told to stop (also when already told). Takes its
 * listener off again: a host waits thousands of times a day. */
export function idle(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return Promise.resolve();
  return new Promise((done) => {
    const end = () => { clearTimeout(t);
      signal.removeEventListener("abort", end); done(); };
    const t = setTimeout(end, ms);
    signal.addEventListener("abort", end, { once: true });
  });
}
