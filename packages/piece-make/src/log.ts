import type { LogEntry } from "./types";

/** A log of every choice, in the order made. */
export class Log {
  readonly entries: LogEntry[] = [];
  add(step: string, note: string): void {
    this.entries.push({ at: new Date().toISOString(), step, note });
  }
}
