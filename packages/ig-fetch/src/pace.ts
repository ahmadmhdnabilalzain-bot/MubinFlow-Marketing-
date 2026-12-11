// One request every `gapMs` per host; doubling back-off after a
// refusal, up to a ceiling. Clock and sleep are injected for tests.
export interface PacerOptions {
  gapMs?: number;
  maxBackoffMs?: number;
  maxTries?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

export class Pacer {
  readonly gapMs: number;
  readonly maxBackoffMs: number;
  readonly maxTries: number;
  private last = new Map<string, number>();
  private now: () => number;
  private sleep: (ms: number) => Promise<void>;

  constructor(o: PacerOptions = {}) {
    this.gapMs = o.gapMs ?? 3000;
    this.maxBackoffMs = o.maxBackoffMs ?? 600_000;
    this.maxTries = o.maxTries ?? 5;
    this.now = o.now ?? Date.now;
    this.sleep = o.sleep ?? ((ms) =>
      new Promise((r) => setTimeout(r, ms)));
  }

  /** Waits until this host may be asked again, then books the slot. */
  async turn(host: string): Promise<void> {
    const at = this.last.get(host);
    if (at !== undefined) {
      const wait = at + this.gapMs - this.now();
      if (wait > 0) await this.sleep(wait);
    }
    this.last.set(host, this.now());
  }

  /** Wait before try number `attempt` (1 = first retry). */
  backoffMs(attempt: number): number {
    return Math.min(this.gapMs * 2 ** attempt, this.maxBackoffMs);
  }

  wait(ms: number): Promise<void> { return this.sleep(ms); }
}
