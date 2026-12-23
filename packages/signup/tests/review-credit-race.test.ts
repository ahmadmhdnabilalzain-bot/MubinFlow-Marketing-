// Two orders chosen at the same moment: one of them gets the study
// credit, never both.
import { describe, expect, it } from "vitest";
import { payByEvent, signedUp, world } from "./kit";

describe("the study credit, two orders at once", () => {
  it("is used by one order only", async () => {
    const w = world({ fee: "250.00" });
    await w.ready;
    const { client } = await signedUp(w);
    const s = await w.flow.startStudy(client);
    if (!s.ok || !s.order) throw new Error("no study order");
    await payByEvent(w, client, s.order.id);
    // a first order took the credit at sign-up in the kit: none yet,
    // because the study was paid after it
    const two = await Promise.all(["2027-03-01", "2027-06-01"].map(
      (start) => w.flow.choose(client, "standard",
        { start, days: 45 })));
    const credits = two.map((r) => r.ok ? r.order.creditFils : -1);
    expect(credits.sort()).toEqual([0, 25_000]);
    const study = (await w.book.order(client, s.order.id))!;
    const holder = two.find((r) => r.ok && r.order.creditFils > 0);
    expect(holder?.ok && holder.order.id).toBe(study.creditedTo);
  });
});
