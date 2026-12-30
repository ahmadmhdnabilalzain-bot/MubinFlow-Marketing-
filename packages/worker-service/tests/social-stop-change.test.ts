// A stop our team declares on a client's held change ends the change: the
// piece is what it was, the round is not spent, the client is told in one
// plain sentence, and no row stays open.
import { describe, expect, it } from "vitest";
import { act, rig, stub } from "./social-order-kit";
import { alarms } from "./social-alarm-kit";

const row = { order: "o1", matter: "wish-judge/x", why: "x is held",
    to: "account-manager" as const,
  clock: true, at: "2026-12-21T08:00:00Z" };

describe("a stop on a held change", () => {
  it.each(["the comment is not read", "the changed piece is not judged"])(
    "ends it where %s", async (when) => {
      const s = stub({}, { count: 1 });
      const r = rig(s);
      const a = alarms(r);
      const real = s.ports.revise;
      await r.tick();
      const before = (await r.state())!.pieces[0]!;
      if (when.startsWith("the comment")) {
        s.ports.revise = async () => ({ held: [row] }) as never;
      } else {
        s.ports.senior = async () => ({ ok: false, held: true,
          reasons: [row.why], rows: [row] });
      }
      act(s, { kind: "comment", piece: "p1", text: "warmer" } as never);
      await r.tick();
      a.said.do = "stop";
      for (let n = 0; n < 3; n++) { r.hours(1); await r.tick(); }
      const p = (await r.state())!.pieces[0]!;
      expect([p.status, p.revised, p.talkHeld, p.request])
        .toEqual(["waiting", 0, undefined, undefined]);
      expect(p.caption).toEqual(before.caption);
      const told = (await r.msgs()).filter((m) =>
        m.key.includes("not-changed"));
      expect(told).toHaveLength(1);
      expect(told[0]!.en).toBe("We did not make this change. Your piece "
        + "is as it was. It goes out only when you approve it.");
      expect(a.open()).toBe(0);
      // the slot is free: the next change is made
      a.said.do = undefined;
      s.ports.revise = real;
      s.ports.senior = async () => ({ ok: true });
      act(s, { id: "next", kind: "comment", piece: "p1",
        text: "cooler" } as never);
      for (let n = 0; n < 2; n++) { r.hours(1); await r.tick(); }
      expect((await r.state())!.pieces[0]!.revised).toBe(1);
    });

  it("tells the client even where the first telling failed, once, and "
    + "never approves the piece by silence", async () => {
      const s = stub({}, { count: 1 });
      let broken = true;
      const r = rig(s);
      const a = alarms(r);
      const put = r.rec.put;
      r.rec.put = async (col: string, key: string, v: unknown) => {
        if (broken && key.includes("not-changed")) {
          broken = false;
          throw new Error("mail is down");
        }
        return put(col, key, v);
      };
      await r.tick();
      s.ports.revise = async () => ({ held: [row] }) as never;
      act(s, { kind: "comment", piece: "p1", text: "warmer" } as never);
      await r.tick();
      a.said.do = "stop";
      for (let n = 0; n < 3; n++) {
        r.hours(1);
        await r.tick().catch(() => {});
      }
      expect(broken).toBe(false);
      expect((await r.msgs()).filter((m) => m.key.includes("not-changed")))
        .toHaveLength(1);
      for (let n = 0; n < 10; n++) { r.hours(24); await r.tick(); }
      expect((await r.state())!.pieces[0]!.status).toBe("waiting");
      // the usual reminder, then our own: it never just sits
      expect((await r.msgs()).filter((m) =>
        m.key.includes("p1/reminder-yes"))).toHaveLength(1);
      expect(await r.rec.get("senior-queue",
        "demo-bakery/o1/p1/waits-yes")).toMatchObject({
        kind: "waits-for-yes", seat: "account-manager", status: "open" });
      act(s, { id: "yes", kind: "approve", piece: "p1" } as never);
      await r.tick();
      expect((await r.state())!.pieces[0]!.status).toBe("approved");
    });

  it("ends the wait for a yes where a later change lands", async () => {
    const s = stub({}, { count: 1 });
    const r = rig(s);
    const a = alarms(r);
    const real = s.ports.revise;
    await r.tick();
    s.ports.revise = async () => ({ held: [row] }) as never;
    act(s, { kind: "comment", piece: "p1", text: "warmer" } as never);
    await r.tick();
    a.said.do = "stop";
    for (let n = 0; n < 2; n++) { r.hours(1); await r.tick(); }
    a.said.do = undefined;
    s.ports.revise = real;
    act(s, { id: "next", kind: "comment", piece: "p1",
      text: "cooler" } as never);
    await r.tick();
    expect((await r.state())!.pieces[0]!.awaitsYes).toBeUndefined();
    for (let n = 0; n < 5; n++) { r.hours(24); await r.tick(); }
    expect((await r.state())!.pieces[0]!.approvedBy).toBe("silence");
  });
});
