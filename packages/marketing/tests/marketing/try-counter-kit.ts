// A counter of tries in memory, with no window: enough for a test.
export function tryCounter() {
  const seen = new Map<string, number>();
  return { hit: async (key: string, max: number) => {
    const n = seen.get(key) ?? 0;
    if (n >= max) return 60;
    seen.set(key, n + 1);
    return 0;
  } };
}
