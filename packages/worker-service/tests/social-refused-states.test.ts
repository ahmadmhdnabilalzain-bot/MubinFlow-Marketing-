// A piece that was turned down, by our own seat or by the client, is
// never approved by silence, never delivered and, when our seat turned
// it down, never shown: over the order's states.
import { describe, expect, it } from "vitest";
import { act, rig, stub } from "./social-order-kit";

const run = async (r: ReturnType<typeof rig>, hours: number, n = 6) => {
  for (let i = 0; i < n; i++) { await r.tick(); r.hours(hours); }
};

describe("a turned-down piece", () => {
  it("our seat returns: held, never shown, never delivered", async () => {
    const s = stub({ senior: (p) => (p.id === "p2" ? ["not right"] : []) },
      { count: 2 });
    const r = rig(s);
    await run(r, 49);
    const rec = await r.state();
    const bad = rec.pieces.find((p: any) => p.id === "p2");
    expect(bad.status).toBe("held");
    expect(bad.shownAt).toBeUndefined();
    expect(bad.approvedAt).toBeUndefined();
    expect(rec.delivered).toBeFalsy();
    expect(s.calls.deliver).toBe(0);
    expect((await r.keys()).filter((k) => k.startsWith("p2/preview")))
      .toEqual([]);
  });

  it("the client turns down: not approved by silence or delivered",
    async () => {
      // the change is never passed by our seat
      const s = stub({ senior: (p) => (p.caption.en!.includes("(no")
        ? ["still wrong"] : []) }, { count: 1 });
      const r = rig(s);
      await run(r, 1, 2);
      act(s, { piece: "p1", kind: "comment", text: "no, not this" });
      await run(r, 49);
      const rec = await r.state();
      expect(rec.pieces[0].status).toBe("revising");
      expect(rec.pieces[0].approvedAt).toBeUndefined();
      expect(rec.delivered).toBeFalsy();
      expect(s.calls.deliver).toBe(0);
      // and it is not the base of another new set
      expect(s.calls.make).toBe(1);
    });
});
