// "Deleted" must hold although D1 can be restored: the row is unreadable
// without its own key, and the key lives outside D1 and goes with it.
import { describe, expect, test } from "vitest";
import { sealer, type Keys } from "../src/seal";

function kv() {
  const map = new Map<string, string>();
  const ttl: number[] = [];
  const keys: Keys = {
    get: async (k) => map.get(k) ?? null,
    put: async (k, v, o) => { map.set(k, v); ttl.push(o.expirationTtl); },
    delete: async (k) => { map.delete(k); },
  };
  return { map, ttl, keys };
}

describe("a held request", () => {
  test("is not readable in the database", async () => {
    const s = sealer(kv().keys, 600);
    const sealed = await s.seal("a", "name: TEST person");
    expect(sealed).not.toContain("TEST");
    expect(await s.open("a", sealed)).toBe("name: TEST person");
  });
  test("cannot be read once its key is gone", async () => {
    const m = kv();
    const s = sealer(m.keys, 600);
    const sealed = await s.seal("a", "secret");
    await s.forget("a");
    expect([m.map.size, await s.open("a", sealed)]).toEqual([0, null]);
  });
  test("a second send of one id keeps the first readable", async () => {
    const s = sealer(kv().keys, 600);
    const first = await s.seal("a", "one");
    await s.seal("a", "one");
    expect(await s.open("a", first)).toBe("one");
  });
  // one unreadable row must not stop the run that delivers the others
  test("under another key it reads as nothing, not an error", async () => {
    const m = kv();
    const s = sealer(m.keys, 600);
    const sealed = await s.seal("a", "one");
    await s.forget("a");
    await s.seal("a", "two");
    expect(await s.open("a", sealed)).toBeNull();
    expect(await s.open("a", "torn")).toBeNull();
  });
  test("the key expires by itself", async () => {
    const m = kv();
    await sealer(m.keys, 600).seal("a", "x");
    expect(m.ttl).toEqual([600]);
  });
});
