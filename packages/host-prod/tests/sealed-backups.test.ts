// Kept copies are sealed, and deleted by the rule.
import { describe, expect, it } from "vitest";
import { sealedBackups } from "../src/sealed-backups";

const master = Buffer.alloc(32, 7);
function world() {
  const rows = new Map<string, string>();
  let at = Date.parse("2026-12-23T00:00:00Z");
  const store = sealedBackups({ get: async (k) => rows.get(k),
    put: async (k, v) => { rows.set(k, v); },
    keys: async (p) => [...rows.keys()].filter((k) => k.startsWith(p)),
    drop: async (k) => { rows.delete(k); } }, master,
  () => new Date(at).toISOString());
  return { rows, store, days: (n: number) => { at += n * 86_400_000; } };
}
const copy = { files: [{ path: "index.html",
  bytes: new TextEncoder().encode("their secret page") }], notes: [],
  limits: [] };

describe("the kept copies", () => {
  it("are sealed for the one client and read back whole", async () => {
    const w = world();
    const job = w.store.for("J-1");
    await job.put("cafe", "k1", copy);
    expect([...w.rows.values()].join()).not.toContain(
      Buffer.from("their secret page").toString("base64"));
    expect((await job.get("cafe", "k1"))!.files[0]!.bytes)
      .toEqual(copy.files[0]!.bytes);
    const moved = w.rows.get("cafe/J-1/k1")!;
    w.rows.set("shop/J-1/k1", moved);
    await expect(job.get("shop", "k1")).rejects.toThrow();
  });
  it("keep two, and drop older ones after 30 days", async () => {
    const w = world();
    const job = w.store.for("J-1");
    for (const k of ["k1", "k2", "k3"]) await job.put("cafe", k, copy);
    await job.retire("cafe", ["k3", "k2"]);
    w.days(29);
    expect(await w.store.sweep()).toBe(0);
    w.days(2);
    expect(await w.store.sweep()).toBe(1);
    expect(await job.get("cafe", "k1")).toBeUndefined();
    expect(await job.get("cafe", "k2")).toBeDefined();
  });
  it("keep a copy that is put again after it was retired", async () => {
    const w = world();
    const job = w.store.for("J-1");
    await job.put("cafe", "k1", copy);
    await job.retire("cafe", []);
    w.days(29);
    await job.put("cafe", "k1", copy);
    w.days(2);
    expect(await w.store.sweep()).toBe(0);
    expect(await job.get("cafe", "k1")).toBeDefined();
  });
  it("all go with the client's data", async () => {
    const w = world();
    await w.store.for("J-1").put("cafe", "k1", copy);
    await w.store.for("J-2").put("shop", "k1", copy);
    await w.store.forgetClient("cafe");
    expect([...w.rows.keys()]).toEqual(["shop/J-2/k1"]);
  });
});

describe("the sweep", () => {
  it("opens no copy, and one bad mark stops no other", async () => {
    const rows = new Map<string, string>();
    const read: string[] = [];
    let at = Date.parse("2026-12-23T00:00:00Z");
    const store = sealedBackups({ get: async (k) => (read.push(k),
      rows.get(k)), put: async (k, v) => { rows.set(k, v); },
      keys: async (p) => [...rows.keys()].filter((k) => k.startsWith(p)),
      drop: async (k) => { rows.delete(k); } }, master,
    () => new Date(at).toISOString());
    for (const k of ["k1", "k2"]) await store.for("J-1").put("cafe", k, copy);
    await store.for("J-1").retire("cafe", []);
    rows.set("retired/cafe/J-1/k1", "not a date");
    at += 31 * 86_400_000;
    read.length = 0;
    await expect(store.sweep()).rejects.toThrow(/retired/);
    expect(rows.has("cafe/J-1/k2")).toBe(false);
    expect(read.every((k) => k.startsWith("retired/"))).toBe(true);
  });
});
