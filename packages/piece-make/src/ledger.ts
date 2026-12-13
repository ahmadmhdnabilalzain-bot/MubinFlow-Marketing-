// The spend ledger: the cost sheet's lines are the caps. A call is
// estimated first and refused when it would go over its line or the
// total; a line already over its cap stops the piece at once.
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

  constructor(lines: Line[]) {
    for (const l of lines) {
      if (l.key === "edit") continue; // hours, not a machine call
      this.caps.set(l.key, l.aedMicros);
      this.cap += l.aedMicros;
    }
  }

  /** Throws SpendStop when a call of `estimate` is not allowed. */
  allow(key: string, estimate: Micros): void {
    const cap = this.caps.get(key);
    if (cap === undefined) throw new SpendStop(`the sheet has no line ${key}`);
    const have = this.spent.get(key) ?? 0;
    if (have + estimate > cap) {
      throw new SpendStop(`${key}: ${have + estimate} AED micros would go `
        + `over the sheet's ${cap}`);
    }
    if (this.total + estimate > this.cap) {
      throw new SpendStop(`the piece would go over the sheet total `
        + `${this.cap}`);
    }
  }

  /** Books what a call really cost; over a cap, it stops the piece. */
  charge(key: string, actual: Micros): void {
    this.spent.set(key, (this.spent.get(key) ?? 0) + actual);
    this.total += actual;
    const cap = this.caps.get(key) ?? 0;
    if ((this.spent.get(key) ?? 0) > cap) {
      throw new SpendStop(`${key}: spent ${this.spent.get(key)} against `
        + `a sheet line of ${cap}`);
    }
    if (this.total > this.cap) {
      throw new SpendStop(`spent ${this.total} against a sheet total of `
        + `${this.cap}`);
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
