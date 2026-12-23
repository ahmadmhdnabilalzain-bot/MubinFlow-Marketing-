// Audit: a settlement's entry is in the trail even after a failed write.
import { describe, expect, it } from "vitest";
import { marketingMeter } from "../../../src/marketing";
import { addPiece, rig, uid } from "./kit";

describe("settling again after the trail failed", () => {
  it("writes the missing entry, once", async () => {
    const r: any = await rig();
    await addPiece(r, 1, { state: "dropped" });
    let down = true;
    const audit = r.host.ports.audit;
    const ports = { ...r.ports, audit: { ...audit,
      list: audit.list.bind(audit),
      append: async (c: string, e: unknown) => down
        ? { ok: false, code: "write-failed", message: "down" }
        : audit.append(c, e) } };
    const meter = marketingMeter(ports as any, r.settings);
    const settle = () => meter.settle({ client: r.client, piece: uid(1) });
    expect((await settle()).ok).toBe(false);
    down = false;
    expect(await settle()).toMatchObject({ ok: true, already: true });
    await settle();
    const t: any = await audit.list(r.client);
    expect(t.entries).toHaveLength(1);
  });
});
