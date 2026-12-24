// A stopped turn that runs on can write nothing into the real store
// (LEDGER 5bz): two answers never pass each other.
import { describe, expect, it } from "vitest";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { guardedKit, guardedStore }
  from "../src/server/chat-desk-guard";

const at = "2026-12-24T10:00:00.000Z";
const file = { client: "c1", number: "C-0001", strict: true,
  createdAt: at };

describe("the store of a stopped turn", () => {
  it("refuses create, replace and transaction, and still reads",
    async () => {
      let wanted = true;
      const real = marketingMemoryHost({ start: at }).ports.store;
      const s = guardedStore(real, () => wanted);
      expect((await s.create("c1", "client-file", file)).ok).toBe(true);
      wanted = false;
      const got = await s.get("c1", "client-file", "c1");
      if (!got.ok) throw new Error("not read");
      const writes = [
        await s.replace("c1", "client-file",
          { ...got.record, strict: false }, got.version),
        await s.create("c2", "client-file", { ...file, client: "c2" }),
        await s.transaction("c1", (tx) => tx.replace("c1", "client-file",
          { ...got.record, strict: false }, got.version))];
      expect(writes.map((w) => w.ok ? "written" : w.code))
        .toEqual(["stopped", "stopped", "stopped"]);
      expect(await real.get("c1", "client-file", "c1")).toEqual(got);
    });
});

describe("the files and notices of a stopped turn", () => {
  it("are not published", async () => {
    let wanted = false;
    const made: string[] = [];
    const port = { put: async (name: string) => { made.push(name);
      return { ok: true as const }; } };
    const kit = guardedKit({ ports: { store: {}, files: port,
      notify: port } }, () => wanted);
    await kit.ports.files.put("a-file");
    await kit.ports.notify.put("a-notice");
    expect(made).toEqual([]);
    wanted = true;
    await kit.ports.notify.put("a-notice");
    expect(made).toEqual(["a-notice"]);
  });
});
