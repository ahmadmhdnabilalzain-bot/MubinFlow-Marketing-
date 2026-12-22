// In-memory records for the comment tests (get, put, list by prefix).
export function memory() {
  const at = new Map();
  const k = (c, key) => `${c}|${key}`;
  return {
    get: async (c, key) => structuredClone(at.get(k(c, key))) ?? undefined,
    put: async (c, key, v) => { at.set(k(c, key), structuredClone(v)); },
    list: async (c, prefix = '') => [...at.entries()]
      .filter(([x]) => x.startsWith(k(c, prefix)))
      .map(([x, v]) => ({ key: x.slice(c.length + 1),
        value: structuredClone(v) })),
  };
}
