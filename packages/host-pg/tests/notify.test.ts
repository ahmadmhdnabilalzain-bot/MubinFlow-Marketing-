// A notice is kept in the database: another host reads it, a key is
// taken once, read stays read, and a write that fails is said and traced.
import { describe, expect, it, vi } from "vitest";
import { marketingKeyedId } from "@payroll/marketing/marketing";
import { openPgHost } from "../src";
import { freshHost } from "./kit";
import { notifyContract }
  from "../../marketing/tests/marketing/contracts/small";

const C = "demo-bakery";
const OP = { kind: "operator" } as const;
const put = (key?: string) => ({ to: OP, kind: "to-read" as const,
  refersTo: ["team-queue", "ads-held"],
  ...key ? { idempotencyKey:
    marketingKeyedId("team-matter", C, key) } : {} });

describe("the inbox in the database", () => {
  it("is there for the next host, once for a key, and stays read",
    async () => {
      const { host, db } = await freshHost();
      const first = await host.ports.notify.put(C, put("k-1"));
      expect(first.ok && first.duplicate).toBe(false);
      await host.close();
      const next = await openPgHost(db);
      if (!next.ok) throw new Error(next.message);
      const n = next.host.ports.notify;
      const again = await n.put(C, put("k-1"));
      expect(again.ok && again.duplicate).toBe(true);
      const l = await n.list(C, OP);
      expect(l.ok && l.items).toHaveLength(1);
      const id = l.ok ? l.items[0]!.id : "";
      expect((await n.markRead(C, OP, id)).ok).toBe(true);
      const third = await openPgHost(db);
      const after = third.ok ? await third.host.ports.notify.list(C, OP)
        : undefined;
      expect(after?.ok && after.items.map((i) => i.read)).toEqual([true]);
    });

  it("a write that fails is not sent, and is logged", async () => {
    const { host, db } = await freshHost();
    await db.exec("drop table inbox");
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await host.ports.notify.put(C, put("k-2"));
    expect(r).toMatchObject({ ok: false, code: "store-failed" });
    expect(said.mock.calls.join(" "))
      .toContain("a notice could not be stored");
    said.mockRestore();
  });
});

notifyContract(async () => (await freshHost()).host.ports.notify);
