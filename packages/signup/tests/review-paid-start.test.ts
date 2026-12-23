// The work a payment starts is started once, even when starting it
// failed the first time.
import { describe, expect, it } from "vitest";
import { handleCallback, type PayEvent } from "../src";
import { signedUp, world } from "./kit";

const URLS = { success: "/ok", cancel: "/no" };

describe("the paid work, when its start fails", () => {
  it("is started by the provider's retry, and only once", async () => {
    const w = world();
    await w.ready;
    const { client, order } = await signedUp(w);
    await w.flow.pay(client, order.id, URLS);
    const o = (await w.book.order(client, order.id))!;
    const starts: string[] = [];
    let down = true;
    const send = (id: string, kind: PayEvent["kind"] = "paid") => {
      const c = w.pay.call({ id, kind, session: o.session!, client,
        period: o.id, amount: o.grossFils - o.creditFils,
        currency: "AED" });
      return handleCallback({ book: w.book, pay: w.pay.port,
        supplier: w.supplier, now: w.now, onPaid: async (x) => {
          if (down) throw new Error("queue down");
          starts.push(x.id);
        } }, c.body, c.signature);
    };
    await expect(send("evt-1")).rejects.toThrow("queue down");
    expect((await w.book.order(client, o.id))!.state).toBe("paid");
    down = false;
    expect(await send("evt-1")).toMatchObject({ ok: true,
      applied: false });
    await send("evt-1");
    await send("evt-2");
    expect(starts).toEqual([o.id]);
    expect((await w.book.order(client, o.id))!.startedAt).toBeDefined();
    expect(await w.book.invoices(client)).toHaveLength(1);
  });
});
