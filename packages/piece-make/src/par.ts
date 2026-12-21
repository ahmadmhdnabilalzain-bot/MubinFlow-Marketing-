// Vendor calls of one piece side by side, never more than a limit
// (W-CAPACITY). A piece that asked for its slides, shots, clips and
// takes one after another made a 23-take reel in a line of waits; here
// they are asked for together, and the pool holds the number in flight.

/** Most calls of one piece in flight, unless the references say. */
export const PIECE_PARALLEL = 6;

/** A pool of `n` places; `run` waits for one, makes the call, gives
 * the place back. */
export class Pool {
  private free: number;
  private waiting: (() => void)[] = [];
  peak = 0;

  constructor(readonly size: number) { this.free = Math.max(1, size); }

  async run<T>(call: () => Promise<T>): Promise<T> {
    if (this.free <= 0) await new Promise<void>((r) => this.waiting
      .push(r));
    else this.free--;
    this.peak = Math.max(this.peak, Math.max(1, this.size) - this.free);
    try { return await call(); } finally {
      const next = this.waiting.shift();
      if (next) next(); else this.free++;
    }
  }
}

/** Runs every call to its end, then answers in order; when some failed
 * it throws the first failure (in order) once all have ended, so no
 * call goes on spending after the piece has stopped. */
export async function together<T>(calls: (() => Promise<T>)[]):
Promise<T[]> {
  const done = await Promise.allSettled(calls.map((c) => c()));
  const bad = done.find((d) => d.status === "rejected");
  if (bad) throw (bad as PromiseRejectedResult).reason;
  return done.map((d) => (d as PromiseFulfilledResult<T>).value);
}
