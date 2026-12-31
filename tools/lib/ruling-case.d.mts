export function withOrderWords<T>(of: object,
  read: () => Promise<{ brief: string; words: string[] }>,
  work: () => T): T;
export function requireOrderWords(): void;
export function chatFirst<T>(ask: () => T): T | Promise<T>;
export function ruledTask(task: string, at?: object): string;
export function rulingCase(at?: { job?: string; root?: string;
  service?: string }): string;
export function casedSeat<S extends { ask(q: string): unknown }>(
  seat: S, at: object): S;
export function onLostRuling(tell: (at: { role?: string;
  step?: string; job?: string }) => void): void;
