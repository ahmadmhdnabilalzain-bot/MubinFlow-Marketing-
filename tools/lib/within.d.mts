export function within<T>(ms: number, what: string,
  run: (signal: AbortSignal) => Promise<T>): Promise<T>;
export function limitedFetch(f: typeof fetch, ms: number,
  what: string): typeof fetch;
