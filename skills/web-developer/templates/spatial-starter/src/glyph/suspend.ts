// Minimal suspense cache: throw the promise until it resolves.
const cache = new Map<string, { value?: unknown; error?: unknown;
  promise: Promise<unknown>; done: boolean }>();

export function suspend<T>(key: string, load: () => Promise<T>): T {
  let e = cache.get(key);
  if (!e) {
    const entry = { done: false, promise: Promise.resolve() as Promise<unknown>,
      value: undefined as unknown, error: undefined as unknown };
    entry.promise = load().then(
      (v) => { entry.value = v; entry.done = true; },
      (err) => { entry.error = err; entry.done = true; },
    );
    cache.set(key, entry);
    e = entry;
  }
  if (!e.done) throw e.promise;
  if (e.error) throw e.error;
  return e.value as T;
}
