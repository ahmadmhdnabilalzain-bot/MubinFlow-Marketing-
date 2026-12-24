// Independent review of the posting-date work: a moved slot is taken up,
// and two orders never share the vendor's idempotency key.
import { describe, expect, it } from "vitest";
import { runPostUnit } from "../src/schedule-order";
import { piece, rig } from "./schedule-kit";

const signed = { how: "client-signed-in" as const,
  at: "2026-12-20T09:00:00Z", fingerprint: "f1" };
const at = (publishAt: string) => [piece({ approval: signed, publishAt })];
const OLD = "2026-12-23T15:30:00.000Z";
const NEW = "2026-12-24T15:30:00.000Z";

describe("a slot the calendar moves", () => {
  it("is queued again at its new time and posted", async () => {
    const r = rig({ pieces: at(OLD) });
    await r.tick("2026-12-21T06:00:00.000Z");
    await r.tick("2026-12-21T06:10:00.000Z");
    r.state.pieces = at(NEW);
    await expect(r.drain("2026-12-21T06:20:00.000Z")).rejects.toThrow();
    await r.tick("2026-12-21T06:30:00.000Z");
    expect(await r.drain("2026-12-21T06:40:00.000Z")).toEqual(["posted"]);
  });
});

describe("the vendor's idempotency key", () => {
  it("differs between two orders with the same piece id", async () => {
    const r = rig({ pieces: at(OLD) });
    await r.tick("2026-12-21T06:00:00.000Z");
    await r.tick("2026-12-21T06:10:00.000Z");
    const unit = r.queue[0]!.payload as never;
    const keys: string[] = [];
    const send = r.ports.zernio.post.bind(r.ports.zernio);
    r.ports.zernio.post = async (i) => {
      keys.push(i.idempotencyKey);
      return send(i);
    };
    await r.drain("2026-12-21T06:20:00.000Z");
    const second = await r.records.get("schedule-order",
      "demo-bakery/o1");
    await r.records.put("schedule-order", "demo-bakery/o2", second);
    await runPostUnit(r.e, r.ports, "demo-bakery", "o2",
      { ...(unit as object), order: "o2" } as never,
      "2026-12-21T06:30:00.000Z");
    expect(new Set(keys).size).toBe(2);
  });
});
