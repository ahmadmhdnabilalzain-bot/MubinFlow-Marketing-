// One tick at a time on an order: two that run together would save over
// each other's record and lose a client's word. In one process the order
// is held in memory; where the records can change a key in one step, a
// claim with an end also holds it across processes.
import type { JobEnv } from "./jobs";

const busy = new WeakMap<object, Set<string>>();
const TURN = "social-order-turn";

type Claim = { until: number };
type Changing = { change?(collection: string, key: string,
  step: (held: unknown) => Claim | undefined): Promise<unknown> };

/** Runs `work` unless the order is being worked on already: then it is
 * left to that tick, and the next one finds what is still to do. */
export async function oneAtATime(e: JobEnv, key: string,
  work: () => Promise<void>): Promise<void> {
  const held = busy.get(e.records) ?? busy.set(e.records, new Set())
    .get(e.records)!;
  if (held.has(key)) return;
  held.add(key);
  const records = e.records as unknown as Changing;
  const ms = e.settings.leaseSeconds * 1000;
  const claim = () => records.change!(TURN, key,
    () => ({ until: Date.now() + ms }));
  let beat: ReturnType<typeof setInterval> | undefined;
  try {
    if (records.change) {
      let mine = false;
      await records.change(TURN, key, (was) => {
        if (((was as Claim | undefined)?.until ?? 0) > Date.now()) return;
        mine = true;
        return { until: Date.now() + ms };
      });
      if (!mine) return;
      // a made piece can outlast the claim: it is renewed while working
      beat = setInterval(() => { void claim(); }, ms / 3);
    }
    try { await work(); } finally {
      if (beat) clearInterval(beat);
      if (records.change) await records.change(TURN, key,
        () => ({ until: 0 }));
    }
  } finally {
    held.delete(key);
  }
}
