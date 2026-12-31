// What the host calls of ruling-case.mjs.
export function withChatWriter<T>(write: () => Promise<void>,
  work: () => T): T;
export function chatFirst<T>(ask: () => T): T | Promise<T>;
export function rulingCase(at?: { job?: string; root?: string }): string;
export function casedSeat<S extends { ask: (q: string) => unknown }>(
  seat: S, at: { job?: string; root?: string }): S & {
    ask: (q: string) => Promise<unknown> };
