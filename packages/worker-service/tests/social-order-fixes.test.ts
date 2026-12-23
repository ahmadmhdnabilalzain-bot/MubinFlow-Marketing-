// FIX-SOCIAL-ORDER (items 1, 3, 4, 5): faults of the social order that
// a paying client would meet. Each test failed before its fix.
import { describe, expect, it } from "vitest";
import { act, rig, stub } from "./social-order-kit";

describe("a paid order is never closed from its payment wait (1)", () => {
  it("moves the record on at payment, with the date of payment",
    async () => {
      const s = stub({}, { paid: false });
      const r = rig(s);
      await r.tick();
      expect((await r.state()).step).toBe("payment");
      r.hours(31 * 24);
      const payDay = r.now();
      s.facts.paid = true;
      await r.tick();
      const rec = await r.state();
      expect(rec.step).not.toBe("payment");
      expect(rec.since).toBe(payDay);
      expect(rec.made).toBe(true);
    });
});

describe("a second act on a piece in one tick is answered (3)", () => {
  it("tells the client a piece is being revised, and settles both",
    async () => {
      const s = stub();
      const r = rig(s);
      await r.tick();
      act(s, { kind: "comment", piece: "p1", text: "Make it warmer" });
      act(s, { kind: "approve", piece: "p1" });
      await r.tick();
      expect((await r.state()).pieces[0].status).toBe("waiting");
      expect(s.settled).toEqual(["a0", "a1"]);
      expect(await r.keys()).toContain("p1/busy/a1");
      expect(s.calls.revise).toBe(1);
    });
  it("tells the client a piece is approved already", async () => {
    const s = stub();
    const r = rig(s);
    await r.tick();
    act(s, { kind: "approve", piece: "p1" });
    act(s, { kind: "comment", piece: "p1", text: "Change the colour" });
    await r.tick();
    expect((await r.state()).pieces[0].status).toBe("approved");
    expect(await r.keys()).toContain("p1/busy/a1");
    expect(s.calls.revise).toBe(0);
  });
});

describe("a held piece is released, or its hold is told (4)", () => {
  const stuck = (p: { id: string }, nth: number) =>
    p.id === "p2" && nth <= 4 ? ["tone is off"] : [];
  it("keeps the reasons, tells the agency, and does not ask the seat "
    + "again within a day", async () => {
    const s = stub({ senior: stuck });
    const r = rig(s);
    await r.tick();
    const p2 = (await r.state()).pieces[1];
    expect(p2.status).toBe("held");
    expect(p2.reasons).toEqual(["tone is off"]);
    const q = await r.rec.get<any>("senior-queue",
      "demo-bakery/o1/p2/held");
    expect(q).toMatchObject({ kind: "piece-held", status: "open",
      reasons: ["tone is off"] });
    const asked = s.calls.senior;
    r.hours(2); await r.tick();
    expect(s.calls.senior).toBe(asked);
  });
  it("releases it once the seat passes it, then the order delivers",
    async () => {
      const s = stub({ senior: stuck });
      const r = rig(s);
      await r.tick();
      r.hours(25); await r.tick();
      expect((await r.state()).pieces[1].status).toBe("held");
      r.hours(25); await r.tick();
      expect((await r.state()).pieces[1].status).toBe("waiting");
      expect(await r.keys()).toContain("p2/preview/first");
      for (const id of ["p1", "p2", "p3"]) {
        act(s, { kind: "approve", piece: id });
      }
      await r.tick();
      expect(s.calls.deliver).toBe(1);
      expect((await r.state()).done).toBe(true);
    });
});

describe("a crash midway through the first set makes nothing twice (5)",
  () => {
    it("keeps each made piece, so the retry does not remake the set",
      async () => {
        const s = stub({ seniorThrowsOn: "p2" });
        const r = rig(s, { seniorThrowsOn: "p2" });
        await r.tick();
        const mid = await r.state();
        expect(mid.made).toBeFalsy();
        expect(mid.pieces.map((p: { id: string }) => p.id))
          .toEqual(["p1", "p2", "p3"]);
        expect(s.calls.make).toBe(1);
        r.hours(3); await r.tick();
        const rec = await r.state();
        expect(rec.made).toBe(true);
        expect(s.calls.make).toBe(1);
        expect(s.seen["p1"]).toBe(1);
        const previews = (await r.keys()).filter((k) =>
          /preview/.test(k));
        // the month is shown whole, with one email (4wm)
        expect(previews).toEqual(["month/preview"]);
      });
    it("does not remake when the mail fails after a piece was shown",
      async () => {
        const s = stub({ mailThrowsOn: 4 });
        const r = rig(s, { mailThrowsOn: 4 });
        await r.tick();
        r.hours(3); await r.tick();
        expect(s.calls.make).toBe(1);
        expect((await r.state()).made).toBe(true);
        expect((await r.state()).pieces.map((p: { status: string }) =>
          p.status)).toEqual(["waiting", "waiting", "waiting"]);
      });
  });

describe("the close survives the job's own save (2)", () => {
  it("a close made during a tick is not undone by the tick", async () => {
    const s = stub();
    const r = rig(s);
    const { closeSocialOrder } = await import("../src/social-order-close");
    const real = s.ports.senior;
    s.ports.senior = async (...a) => {
      await closeSocialOrder(r.rec, "demo-bakery", "o1", r.now());
      return real(...a);
    };
    await r.tick();
    expect((await r.state()).closed).toBe(true);
    const asked = s.calls.senior;
    r.hours(3); await r.tick();
    expect(s.calls.senior).toBe(asked);
  });
});
