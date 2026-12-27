// An order's inbox is not answered while a talk about the order is open.
import { ADS_ORDER_STATE } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { repliesStep } from "../src";
import { pgRecords } from "../src/kv";
import { freshDb, host } from "./kit";

const AT = "2026-12-01T09:00:00Z";

describe("replies while a talk is open", () => {
  it("asks first, then reads the inbox once confirmed", async () => {
    const db = await freshDb(), h = await host(db);
    const open = [{ id: "t-1", client: "a", state: "open", turns: [],
      channel: "consult", order: "o1" }];
    let settled = false;
    h.ports.store.operatorViewClientIds = async () =>
      ({ ok: true, clients: ["a"] }) as never;
    h.ports.store.list = async (_c: string, kind: string,
      keep?: (r: never) => boolean) => ({ ok: true, records:
      (kind === "consult" && !settled ? open : [])
        .filter((r) => !keep || keep(r as never))
        .map((record) => ({ record, version: 1 })) }) as never;
    await pgRecords(db, h.time.iso).put(ADS_ORDER_STATE, "a/o1",
      { step: "running", launched: { meta: { at: AT } } });
    let read = 0;
    const step = repliesStep(h, { order: { orders: async () => ["o1"] },
      replies: { inbox: async () => { read += 1;
        return []; } } } as never);
    await step.run().catch(() => undefined);
    expect(read).toBe(0);
    settled = true;
    await step.run().catch(() => undefined);
    expect(read).toBe(1);
  });
});
