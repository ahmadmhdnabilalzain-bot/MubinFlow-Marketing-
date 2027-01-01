// LEDGER 5dp: the "words unread" row lists the matters that wait on it; a
// ruled one leaves it and the last one closes it.
import { expect, it } from "vitest";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";
import { marketingMatterSeen }
  from "../../../src/marketing/services/talk-seen";

it("drops each matter as it is ruled, and closes with the last",
  async () => {
    const real = marketingMemoryStore();
    let broken = true;
    const store = new Proxy(real, { get: (t, k) => k !== "list"
      ? Reflect.get(t, k) : (c: string, kind: string, keep?: never) =>
        broken && kind === "intake-chat"
          ? Promise.resolve({ ok: false, code: "unavailable",
            message: "down" })
          : t.list(c, kind as never, keep) });
    const read = (matter: string) => marketingMatterSeen(store, "c1",
      undefined, "work", false, { matter });
    const row = async () => {
      const l = await real.list("c1", "alarm");
      return l.ok ? l.records.map((r) => r.record as
        { figures: string; closedAt?: string }) : [];
    };
    for (const m of ["talk-a", "talk-b", "talk-a"]) {
      await expect(read(m)).rejects.toThrow();
    }
    expect(await row()).toHaveLength(1);
    expect((await row())[0]!.figures)
      .toContain("Matters waiting: talk-a, talk-b.");
    broken = false;
    await read("talk-a");
    expect((await row())[0]!.figures).toContain("Matters waiting: talk-b.");
    expect((await row())[0]!.closedAt).toBeUndefined();
    await read("talk-b");
    expect((await row())[0]!.closedAt).toBeDefined();
  });

it("lists both matters that fail at one moment on a closed row",
  async () => {
    const real = marketingMemoryStore();
    let broken = true;
    const store = new Proxy(real, { get: (t, k) => k !== "list"
      ? Reflect.get(t, k) : (c: string, kind: string, keep?: never) =>
        broken && kind === "intake-chat"
          ? Promise.resolve({ ok: false, code: "unavailable",
            message: "down" })
          : t.list(c, kind as never, keep) });
    const read = (matter: string) => marketingMatterSeen(store, "c1",
      undefined, "work", false, { matter });
    await expect(read("talk-a")).rejects.toThrow();
    broken = false;
    await read("talk-a");
    broken = true;
    await Promise.allSettled([read("talk-b"), read("talk-c")]);
    const l = await real.list("c1", "alarm");
    const figures = l.ok ? l.records.map((r) =>
      (r.record as { figures: string }).figures).join() : "";
    expect(figures).toMatch(/Matters waiting: talk-b, talk-c\./);
  });
