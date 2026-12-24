// The spend ledger: the cost sheet's lines are the expected figures. A
// call is estimated first and counted after; a spend past its line or
// the total is flagged, never stopped (4ys). A call for a line the
// sheet does not have is refused.
import type { Line } from "@payroll/marketing-spec-cost";
import type { Micros, Spend } from "./types";

export class SpendStop extends Error {
  constructor(readonly reason: string) { super(reason); }
}

export class Ledger {
  private spent = new Map<string, Micros>();
  private caps = new Map<string, Micros>();
  private total = 0;
  private cap = 0;
  /** What calls in flight may still cost: counted by `allow`. */
  private held = new Map<string, Micros>();
  private heldTotal = 0;
  readonly flags: string[] = [];

  constructor(lines: Line[],
    private note: (why: string) => void = () => {}) {
    for (const l of lines) {
      if (l.key === "edit") continue; // hours, not a machine call
      this.caps.set(l.key, l.aedMicros);
      this.cap += l.aedMicros;
    }
  }

  /** Refuses a line the sheet lacks; flags a spend past the sheet. */
  allow(key: string, estimate: Micros): void {
    const cap = this.caps.get(key);
    if (cap === undefined) throw new SpendStop(`the sheet has no line ${key}`);
    const have = (this.spent.get(key) ?? 0) + (this.held.get(key) ?? 0);
    if (have + estimate > cap) {
      this.flag(`${key}: ${have + estimate} AED micros would pass the `
        + `sheet's ${cap}`);
    }
    if (this.total + this.heldTotal + estimate > this.cap) {
      this.flag(`the piece would pass the sheet total ${this.cap}`);
    }
  }

  /** A spend past the sheet is flagged, never stopped (4ys). */
  private flag(why: string): void {
    this.flags.push(why);
    this.note(why);
    console.error(`spend flag (the piece goes on): ${why}`);
  }

  /** `allow`, and the estimate is held while the call is in flight, so
   * calls side by side cannot together pass the line; the answer gives
   * the hold back (call it once the call ends, whatever came of it). */
  reserve(key: string, estimate: Micros): () => void {
    this.allow(key, estimate);
    this.held.set(key, (this.held.get(key) ?? 0) + estimate);
    this.heldTotal += estimate;
    let given = false;
    return () => {
      if (given) return;
      given = true;
      this.held.set(key, (this.held.get(key) ?? 0) - estimate);
      this.heldTotal -= estimate;
    };
  }

  /** Books what a call really cost; past a sheet line, it is flagged. */
  charge(key: string, actual: Micros): void {
    this.spent.set(key, (this.spent.get(key) ?? 0) + actual);
    this.total += actual;
    const cap = this.caps.get(key) ?? 0;
    if ((this.spent.get(key) ?? 0) > cap) {
      this.flag(`${key}: spent ${this.spent.get(key)} against `
        + `a sheet line of ${cap}`);
    }
    if (this.total > this.cap) {
      this.flag(`spent ${this.total} against a sheet total of ${this.cap}`);
    }
  }

  report(): Spend {
    const byLine: Spend["byLine"] = {};
    for (const [k, cap] of this.caps) {
      byLine[k] = { spent: this.spent.get(k) ?? 0, cap };
    }
    return { aedMicros: this.total, sheetAedMicros: this.cap, byLine };
  }
}
