// A circuit breaker per provider: after repeated read failures it
// opens and refuses reads for a cool-down, then lets one probe
// through. It guards reads only; it never decides on a paid create.
import type { ProviderId } from "./types";

export type BreakerState = "closed" | "open" | "half-open";
export type BreakerOptions = {
  /** Failures in a row that open it. */
  threshold: number; coolDownMs: number; now: () => number;
};

type Slot = { failures: number; openedAt?: number; probing: boolean };

export class Breakers {
  private slots = new Map<ProviderId, Slot>();
  constructor(private o: BreakerOptions) {}

  private slot(p: ProviderId): Slot {
    let s = this.slots.get(p);
    if (!s) { s = { failures: 0, probing: false }; this.slots.set(p, s); }
    return s;
  }

  state(p: ProviderId): BreakerState {
    const s = this.slot(p);
    if (s.openedAt === undefined) return "closed";
    return this.o.now() - s.openedAt >= this.o.coolDownMs
      ? "half-open" : "open";
  }

  /** True when a read may go; in half-open state one probe only. */
  allow(p: ProviderId): boolean {
    const st = this.state(p);
    if (st === "closed") return true;
    const s = this.slot(p);
    if (st === "half-open" && !s.probing) { s.probing = true; return true; }
    return false;
  }

  success(p: ProviderId): void {
    this.slots.set(p, { failures: 0, probing: false });
  }

  failure(p: ProviderId): void {
    const s = this.slot(p);
    s.probing = false;
    s.failures += 1;
    if (s.openedAt !== undefined || s.failures >= this.o.threshold) {
      s.openedAt = this.o.now();
    }
  }
}
