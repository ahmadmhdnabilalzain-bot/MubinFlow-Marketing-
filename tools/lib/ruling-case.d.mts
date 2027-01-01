export function withOrderWords<T>(of: object,
  read: () => Promise<{ brief: string; words: string[];
    merged?: (later: { from: string; at: string; text: string;
      state?: "open" | "done" | "refused" }[]) => string[] }>,
  work: () => T): T;
export function requireOrderWords(): void;
export function chatFirst<T>(ask: () => T): T | Promise<T>;
export function ruledTask(task: string, at?: object): string;
export function rulingCase(at?: { job?: string; root?: string;
  service?: string }): string;
export function casedSeat<S extends { ask(q: string): unknown }>(
  seat: S, at: object): S;
type LostAt = { role?: string; step?: string; job?: string };
export function onLostRuling(tell: (at: LostAt) => void,
  found?: (at: LostAt) => void): void;
