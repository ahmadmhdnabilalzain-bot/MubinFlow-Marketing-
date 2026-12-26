// A stop our team declares on a client's held change ends the change: the
// piece is what it was, the round is not spent, the client is told in one
// plain sentence, and no row stays open.
import { describe, expect, it } from "vitest";
import { act, rig, stub } from "./social-order-kit";

const row = { order: "o1", matter: "wish-judge/x", why: "x is held",
  clock: true, at: "2026-12-21T08:00:00Z" };

/** The alarms of the held rows, kept in a small store. */
function alarms(r: ReturnType<typeof rig>) {
  const kept = new Map<string, object>();
  const said: { do?: "stop" | undefined } = {};
  const store = (r.e as never as { host: { ports: { store:
    Record<string, unknown> } } }).host.ports.store;
  const answer = () => said.do ? { answer: { reply: { do: said.do },
    words: "stop", by: "lead" } } : {};
  store.get = async (_c: string, col: string, id: string) =>
    col === "alarm" && kept.has(id)
      ? { ok: true, version: 1, record: { ...kept.get(id), ...answer() } }
      : { ok: false, code: "not-found" };
  const put = async (_c: string, _col: string, ...rest: unknown[]) => {
    const rec = rest.find((x) => typeof x === "object") as
      { subject: string };
    kept.set(`talk-held/${rec.subject}`, rec);
    return { ok: true };
  };
  store.create = put;
  store.replace = put;
  return { said, open: () => [...kept.values()]
    .filter((x) => !("closedAt" in x)).length };
}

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
      act(s, { id: "yes", kind: "approve", piece: "p1" } as never);
      await r.tick();
      expect((await r.state())!.pieces[0]!.status).toBe("approved");
    });
});
