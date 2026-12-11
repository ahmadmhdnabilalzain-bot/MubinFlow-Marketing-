// At most one request a second to one host, for the whole process.
const last = new Map<string, number>();
const queue = new Map<string, Promise<void>>();

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Waits until a request to `host` may go; `gap` 0 does not wait. */
export function pace(host: string, gap: number): Promise<void> {
  if (gap <= 0) return Promise.resolve();
  const prev = queue.get(host) ?? Promise.resolve();
  const next = prev.then(async () => {
    const wait = (last.get(host) ?? 0) + gap - Date.now();
    if (wait > 0) await sleep(wait);
    last.set(host, Date.now());
  });
  queue.set(host, next);
  return next;
}
