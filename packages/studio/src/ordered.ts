// An ordered pool: items are produced by several workers at once,
// handed on one at a time in index order, and never more than
// `window` ahead of the one being handed on (so memory is bounded).

export interface OrderedOptions {
  workers: number;
  /** Most items produced but not yet handed on. */
  window?: number;
}

/** Runs `produce(i, worker)` for 0..count-1 on `workers` lanes and
 * calls `sink(item, i)` in index order. A failure in either stops the
 * run and rejects; nothing is handed on after it. */
export async function orderedPool<T>(
  count: number,
  produce: (index: number, worker: number) => Promise<T>,
  sink: (item: T, index: number) => Promise<void>,
  opts: OrderedOptions,
): Promise<void> {
  const window = Math.max(opts.window ?? opts.workers * 3, opts.workers);
  const ready = new Map<number, T>();
  let next = 0;
  let written = 0;
  let failure: unknown = null;
  let waiting: (() => void)[] = [];
  const poke = () => {
    const w = waiting;
    waiting = [];
    w.forEach((f) => f());
  };
  const waitForChange = () => new Promise<void>((r) => { waiting.push(r); });

  const lane = async (worker: number) => {
    while (failure === null && next < count) {
      if (next - written >= window) { await waitForChange(); continue; }
      const i = next++;
      try { ready.set(i, await produce(i, worker)); } catch (e) {
        failure ??= e;
      }
      poke();
    }
    poke();
  };
  const drain = async () => {
    while (failure === null && written < count) {
      if (!ready.has(written)) { await waitForChange(); continue; }
      const item = ready.get(written) as T;
      ready.delete(written);
      try { await sink(item, written); } catch (e) { failure ??= e; }
      written++;
      poke();
    }
  };
  await Promise.all([drain(), ...Array.from({ length: opts.workers },
    (_, w) => lane(w))]);
  if (failure !== null) throw failure;
}
